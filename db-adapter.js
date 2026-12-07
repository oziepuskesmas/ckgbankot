import postgres from 'postgres';

/**
 * Translates SQLite `?` placeholders (outside single-quoted string literals)
 * into PostgreSQL `$1, $2, ...` positional parameters.
 */
function toPgPlaceholders(sql) {
  let out = '';
  let idx = 1;
  let inSingleQuote = false;

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (ch === "'") {
      out += ch;
      if (inSingleQuote && sql[i + 1] === "'") {
        out += "'";
        i++;
      } else {
        inSingleQuote = !inSingleQuote;
      }
    } else if (ch === '?' && !inSingleQuote) {
      out += `$${idx++}`;
    } else {
      out += ch;
    }
  }
  return out;
}

/**
 * Normalizes minor SQLite syntax differences to PostgreSQL.
 */
function normalizeSql(rawSql) {
  let sql = rawSql.trim();
  if (/^INSERT\s+OR\s+IGNORE\s+INTO\s+/i.test(sql)) {
    sql = sql.replace(/^INSERT\s+OR\s+IGNORE\s+INTO\s+/i, 'INSERT INTO ');
    if (!/\bON\s+CONFLICT\b/i.test(sql)) {
      sql = sql.replace(/;?\s*$/, '') + ' ON CONFLICT DO NOTHING';
    }
  }
  return toPgPlaceholders(sql);
}

/**
 * Returns true for runtime DDL statements that are already managed via
 * Supabase migrations, avoiding unnecessary round-trips on every request.
 */
function isSkippableDdl(rawSql) {
  const s = rawSql.trim();
  return (
    /^CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS\b/i.test(s) ||
    /^CREATE\s+(?:UNIQUE\s+)?INDEX\s+IF\s+NOT\s+EXISTS\b/i.test(s) ||
    /^ALTER\s+TABLE\s+\S+\s+ADD\s+COLUMN\b/i.test(s)
  );
}

/**
 * Parses a PostgreSQL connection URI safely even if the password contains
 * unencoded special characters (@, #, /, ?, :, etc.).
 */
function parsePgConnectionOptions(connectionString) {
  const raw = String(connectionString || '').trim().replace(/^['"]|['"]$/g, '').trim();
  try {
    const u = new URL(raw);
    return {
      host: u.hostname,
      port: Number(u.port || 5432),
      database: (u.pathname || '/postgres').replace(/^\//, '') || 'postgres',
      username: decodeURIComponent(u.username || 'postgres'),
      password: decodeURIComponent(u.password || ''),
      ssl: 'require'
    };
  } catch (_) {
    // Fallback for passwords with unencoded special characters
    const m = raw.match(/^postgres(?:ql)?:\/\/([^:]+):(.+)@([^:@/]+):(\d+)\/([^?]+)(?:\?.*)?$/i);
    if (!m) {
      throw new Error(`Format DATABASE_URL tidak valid (panjang=${raw.length}). Harus berupa URI lengkap: postgresql://user:password@host:6543/postgres`);
    }
    return {
      username: m[1],
      password: m[2],
      host: m[3],
      port: Number(m[4]),
      database: m[5],
      ssl: 'require'
    };
  }
}

/**
 * Creates a Cloudflare D1-compatible database wrapper backed by Supabase PostgreSQL.
 * @param {string} connectionString - PostgreSQL connection URI (Transaction Pooler recommended).
 */
export function createSupabaseDb(connectionString, isHyperdrive = false) {
  const sql = isHyperdrive
    ? postgres(connectionString, {
        max: 1,
        prepare: false,
        fetch_types: false,
        idle_timeout: 5,
        connect_timeout: 10
      })
    : postgres({
        ...parsePgConnectionOptions(connectionString),
        max: 1,
        prepare: false,
        fetch_types: false,
        idle_timeout: 5,
        connect_timeout: 10
      });

  function makeStatement(rawSql, params = []) {
    return {
      _rawSql: rawSql,
      _params: params,
      bind(...args) {
        return makeStatement(rawSql, args.map(v => (v === undefined ? null : v)));
      },
      async first(colName) {
        if (isSkippableDdl(rawSql)) return null;
        const pgSql = normalizeSql(rawSql);
        const rows = await sql.unsafe(pgSql, this._params);
        if (!rows || rows.length === 0) return null;
        const row = rows[0];
        return colName ? row[colName] : row;
      },
      async all() {
        if (isSkippableDdl(rawSql)) {
          return { success: true, results: [], meta: { changes: 0 } };
        }
        const pgSql = normalizeSql(rawSql);
        const rows = await sql.unsafe(pgSql, this._params);
        return {
          success: true,
          results: Array.from(rows),
          meta: { changes: rows.count ?? 0 }
        };
      },
      async run() {
        if (isSkippableDdl(rawSql)) {
          return { success: true, results: [], meta: { changes: 0 } };
        }
        const pgSql = normalizeSql(rawSql);
        const rows = await sql.unsafe(pgSql, this._params);
        return {
          success: true,
          results: Array.from(rows),
          meta: { changes: rows.count ?? 0 }
        };
      }
    };
  }

  return {
    prepare(rawSql) {
      return makeStatement(rawSql, []);
    },
    async batch(statements) {
      if (!statements || statements.length === 0) return [];
      return await sql.begin(async (tx) => {
        const results = [];
        for (const stmt of statements) {
          if (isSkippableDdl(stmt._rawSql)) {
            results.push({ success: true, results: [], meta: { changes: 0 } });
            continue;
          }
          const pgSql = normalizeSql(stmt._rawSql);
          const rows = await tx.unsafe(pgSql, stmt._params || []);
          results.push({
            success: true,
            results: Array.from(rows),
            meta: { changes: rows.count ?? 0 }
          });
        }
        return results;
      });
    },
    async close() {
      try {
        await sql.end({ timeout: 2 });
      } catch (_) {}
    }
  };
}
