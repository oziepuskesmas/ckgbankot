import fs from 'node:fs';
import readline from 'node:readline';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://kcqfbjzzrgvxlruhvnql.supabase.co';
const SERVICE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const DRY_RUN = process.argv.includes('--dry-run');
const SQL_FILE = process.argv.find(a => a.endsWith('.sql')) || 'backup_d1.sql';

if (!DRY_RUN && !SERVICE_KEY) {
  console.error('ERROR: Set SUPABASE_SERVICE_ROLE_KEY environment variable first.');
  console.error('Contoh PowerShell:');
  console.error('  $env:SUPABASE_SERVICE_ROLE_KEY="sb_secret_..."');
  console.error('  node scripts/migrate_d1_to_supabase.mjs');
  process.exit(1);
}

if (!DRY_RUN && SERVICE_KEY.startsWith('sb_publishable_')) {
  console.error('ERROR: Anda memasukkan Publishable key (sb_publishable_...), bukan Secret key (sb_secret_...)!');
  console.error('Silakan copy key dari bagian "Secret keys" (diawali sb_secret_...) di Supabase Dashboard -> Settings -> API Keys.');
  process.exit(1);
}

// Parse SQLite VALUE list inside VALUES(...)
function parseSqlValues(str) {
  const values = [];
  let i = 0;
  const n = str.length;

  while (i < n) {
    while (i < n && (str[i] === ' ' || str[i] === '\t' || str[i] === ',')) i++;
    if (i >= n) break;

    // Handle replace('...', '\n', char(10)) or nested function expressions emitted by sqlite dump
    if (str.slice(i, i + 8).toLowerCase() === 'replace(') {
      // Parse string inside replace(...) recursively or evaluate simple sqlite replace(..., char(N))
      const exprStart = i;
      let depth = 0;
      let inStr = false;
      while (i < n) {
        if (str[i] === "'" && !inStr) inStr = true;
        else if (str[i] === "'" && inStr) {
          if (str[i + 1] === "'") i++;
          else inStr = false;
        } else if (!inStr) {
          if (str[i] === '(') depth++;
          else if (str[i] === ')') {
            depth--;
            if (depth === 0) { i++; break; }
          }
        }
        i++;
      }
      const expr = str.slice(exprStart, i);
      values.push(evalSqliteExpr(expr));
      continue;
    }

    if (str[i] === "'") {
      i++; // skip opening quote
      let val = '';
      while (i < n) {
        if (str[i] === "'") {
          if (str[i + 1] === "'") {
            val += "'";
            i += 2;
          } else {
            i++; // skip closing quote
            break;
          }
        } else {
          val += str[i];
          i++;
        }
      }
      values.push(val);
    } else {
      let token = '';
      while (i < n && str[i] !== ',') {
        token += str[i];
        i++;
      }
      token = token.trim();
      if (token.toUpperCase() === 'NULL') values.push(null);
      else if (token !== '' && !Number.isNaN(Number(token))) values.push(Number(token));
      else values.push(token);
    }
  }
  return values;
}

function evalSqliteExpr(expr) {
  // Handle nested replace(inner, 'from', char(code))
  const m = expr.match(/^replace\((.+),\s*'([^']*)'\s*,\s*char\((\d+)\)\)$/is);
  if (m) {
    const inner = m[1].trim();
    const base = inner.toLowerCase().startsWith('replace(')
      ? evalSqliteExpr(inner)
      : parseSqlValues(inner)[0];
    const fromStr = m[2];
    const toChar = String.fromCharCode(Number(m[3]));
    return typeof base === 'string' ? base.split(fromStr).join(toChar) : base;
  }
  // Fallback: try parsing first string literal
  const parsed = parseSqlValues(expr);
  return parsed[0] ?? expr;
}

function parseInsertLine(line) {
  const m = line.match(/^INSERT INTO "([a-zA-Z0-9_]+)" \(([^)]+)\) VALUES\((.*)\);$/);
  if (!m) return null;
  const table = m[1];
  if (table === 'sqlite_sequence') return null;
  const cols = m[2].split(',').map(c => c.trim().replace(/^"|"$/g, ''));
  const vals = parseSqlValues(m[3]);
  if (cols.length !== vals.length) {
    throw new Error(`Column/value count mismatch on table ${table}: ${cols.length} vs ${vals.length}`);
  }
  const row = {};
  for (let i = 0; i < cols.length; i++) {
    row[cols[i]] = vals[i];
  }
  return { table, row };
}

const CONFLICT_KEYS = {
  users: 'nama_user',
  user_sessions: 'nama_user',
  announcement: 'id',
  maintenance_settings: 'key',
  kamus_alamat: 'keyword',
  master_sekolah: 'nama',
  master_posyandu: 'nama',
  enco_logs: 'id',
  ckg_records: 'id',
};

async function flushBatch(table, rows) {
  if (!rows.length || DRY_RUN) return;
  const conflictCol = CONFLICT_KEYS[table] || 'id';
  const url = `${SUPABASE_URL}/rest/v1/${table}?on_conflict=${encodeURIComponent(conflictCol)}`;
  const headers = {
    'apikey': SERVICE_KEY,
    'Content-Type': 'application/json',
    'Prefer': 'resolution=merge-duplicates,return=minimal'
  };
  // Legacy JWT (eyJ...) requires Authorization Bearer; new sb_secret_ keys only use apikey header
  if (!SERVICE_KEY.startsWith('sb_secret_')) {
    headers['Authorization'] = `Bearer ${SERVICE_KEY}`;
  }
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(rows)
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Supabase upsert failed on ${table} (${res.status}): ${errText.slice(0, 500)}`);
  }
}

async function main() {
  const rl = readline.createInterface({
    input: fs.createReadStream(SQL_FILE, 'utf8'),
    crlfDelay: Infinity
  });

  const batches = new Map();
  const counts = {};
  let errors = 0;

  for await (const line of rl) {
    if (!line.startsWith('INSERT INTO ')) continue;
    try {
      const parsed = parseInsertLine(line);
      if (!parsed) continue;
      const { table, row } = parsed;
      counts[table] = (counts[table] || 0) + 1;

      if (!batches.has(table)) batches.set(table, []);
      const buf = batches.get(table);
      buf.push(row);

      const batchSize = table === 'enco_pasien' ? 100 : 250;
      if (buf.length >= batchSize) {
        await flushBatch(table, buf.splice(0, buf.length));
        if (counts[table] % 2000 === 0) {
          console.log(`[${table}] ${counts[table]} rows ${DRY_RUN ? 'parsed' : 'migrated'}...`);
        }
      }
    } catch (e) {
      errors++;
      console.error(`Parse/upload error (total ${errors}):`, e.message);
      if (errors > 10) throw e;
    }
  }

  for (const [table, buf] of batches.entries()) {
    if (buf.length > 0) {
      await flushBatch(table, buf.splice(0, buf.length));
    }
  }

  console.log('\n=== SUMMARY ===');
  console.log('Mode:', DRY_RUN ? 'DRY RUN' : 'LIVE IMPORT');
  console.log('Errors:', errors);
  console.table(counts);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
