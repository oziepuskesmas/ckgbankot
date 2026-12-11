/**
 * APLIKASI INFO CKG - PUSKESMAS BANJARAN KOTA
 * Module: Sub-Menu Laporan Program (PTM, Merokok, Ausrem, Rematri)
 */

const laporanProgramState = {
  activeTab: 'bnba', // 'bnba' | 'ptm' | 'merokok' | 'ausrem' | 'rematri'
  mode: {
    ptm: 'umum',     // 'umum' | 'sekolah'
    merokok: 'umum'  // 'umum' | 'sekolah'
  },
  page: {
    sekolah: 1,
    ptm: 1,
    merokok: 1,
    ausrem: 1,
    rematri: 1
  },
  pageSize: 25,
  fallbackGratis: [],
  fallbackSekolah: [],
  loadingGratis: false,
  loadingSekolah: false
};

function lpEsc(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function lpNum(val) {
  if (val === null || val === undefined || val === '' || val === '-') return NaN;
  const n = parseFloat(String(val).replace(',', '.').replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : NaN;
}

function lpGetSekolahList() {
  if (typeof sekolahRecords !== 'undefined' && Array.isArray(sekolahRecords) && sekolahRecords.length > 0) {
    return sekolahRecords;
  }
  return laporanProgramState.fallbackSekolah;
}

function lpGetGratisList() {
  if (typeof ckgGratisRecords !== 'undefined' && Array.isArray(ckgGratisRecords) && ckgGratisRecords.length > 0) {
    return ckgGratisRecords;
  }
  return laporanProgramState.fallbackGratis;
}

async function lpEnsureGratisData(force = false) {
  if (!force && lpGetGratisList().length > 0) return;
  if (laporanProgramState.loadingGratis) return;
  laporanProgramState.loadingGratis = true;
  try {
    if (typeof fetchCkgGratisFromCloud === 'function') {
      await fetchCkgGratisFromCloud(false);
    }
    if (lpGetGratisList().length === 0) {
      const res = await fetch('/api/ckg-gratis');
      if (res.ok) {
        const json = await res.json();
        if (json && json.success && Array.isArray(json.data)) {
          laporanProgramState.fallbackGratis = json.data;
        }
      }
    }
  } catch (e) {
    console.warn('[LaporanProgram] Gagal memuat data CKG Gratis:', e);
  } finally {
    laporanProgramState.loadingGratis = false;
  }
}

async function lpEnsureSekolahData(force = false) {
  if (!force && lpGetSekolahList().length > 0) return;
  if (laporanProgramState.loadingSekolah) return;
  laporanProgramState.loadingSekolah = true;
  try {
    if (typeof fetchSekolahFromCloud === 'function') {
      await fetchSekolahFromCloud(false);
    }
    if (lpGetSekolahList().length === 0) {
      const res = await fetch('/api/sekolah');
      if (res.ok) {
        const json = await res.json();
        if (json && json.success && Array.isArray(json.data)) {
          laporanProgramState.fallbackSekolah = json.data;
        }
      }
    }
  } catch (e) {
    console.warn('[LaporanProgram] Gagal memuat data CKG Sekolah:', e);
  } finally {
    laporanProgramState.loadingSekolah = false;
  }
}

function lpGetAge(item) {
  const u = lpNum(item.usia ?? item.umur);
  if (Number.isFinite(u) && u >= 0) return u;
  const dob = item.tanggal_lahir || item.dob || '';
  if (!dob) return NaN;
  const d = new Date(dob);
  if (isNaN(d.getTime())) return NaN;
  const diff = Date.now() - d.getTime();
  return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
}

function lpExtractMonthYear(dateStr) {
  if (!dateStr) return { month: '', year: '' };
  const s = String(dateStr).trim();
  let m = s.match(/^(\d{4})-(\d{2})/);
  if (m) return { year: m[1], month: m[2] };
  m = s.match(/^(\d{2})[\/-](\d{2})[\/-](\d{4})/);
  if (m) return { year: m[3], month: m[2] };
  return { month: '', year: '' };
}

function lpParseTtdCount(ttdLogs) {
  if (!ttdLogs) return 0;
  if (Array.isArray(ttdLogs)) return ttdLogs.length;
  if (typeof ttdLogs === 'string') {
    try {
      const arr = JSON.parse(ttdLogs);
      return Array.isArray(arr) ? arr.length : 0;
    } catch (_) {
      return 0;
    }
  }
  return 0;
}

function lpIsSmoker(val) {
  const s = String(val || '').trim().toLowerCase();
  if (!s || s === '-' || s === 'tidak' || s === 'tidak merokok' || s === 'bukan perokok' || s === 'no' || s === '0') {
    return false;
  }
  return true;
}

function lpClassifyPtm(r) {
  const sis = lpNum(r.td_sistolik ?? r.sistol);
  const dia = lpNum(r.td_diastolik ?? r.diastol);
  const gula = lpNum(r.gula_darah ?? r.gula);
  const kol = lpNum(r.kolesterol);
  const imt = lpNum(r.imt);
  const statusImt = String(r.status_imt || '').toLowerCase();

  const isHipertensi = (Number.isFinite(sis) && sis >= 140) || (Number.isFinite(dia) && dia >= 90);
  const isGulaTinggi = Number.isFinite(gula) && gula >= 200;
  const isKolTinggi = Number.isFinite(kol) && kol >= 200;
  const isObesitas = (Number.isFinite(imt) && imt >= 25) || statusImt.includes('obesitas') || statusImt.includes('gemuk');

  const flags = [];
  if (isHipertensi) flags.push('Hipertensi');
  if (isGulaTinggi) flags.push('Gula Tinggi');
  if (isKolTinggi) flags.push('Kolesterol Tinggi');
  if (isObesitas) flags.push('IMT Berlebih/Obesitas');

  return { isHipertensi, isGulaTinggi, isKolTinggi, isObesitas, hasRisk: flags.length > 0, flags };
}

function lpGetUniqueSorted(arr, getter) {
  const set = new Set();
  arr.forEach(item => {
    const v = String(getter(item) || '').trim();
    if (v && v !== '-') set.add(v);
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

function lpSchoolLevel(sekolahName) {
  const s = String(sekolahName || '').toUpperCase();
  if (/\b(SD|SDN|SDIT|MI|MIS|MIN)\b/.test(s)) return 'SD';
  if (/\b(SMP|SMPN|MTS|MTSS|MTSN)\b/.test(s)) return 'SMP';
  if (/\b(SMA|SMAN|SMK|SMKN|MA|MAS|MAN)\b/.test(s)) return 'SMA';
  return 'Lainnya';
}

/* ==========================================================================
   TAB & MODE SWITCHERS
   ========================================================================== */

async function switchLaporanSubTab(tabName) {
  laporanProgramState.activeTab = tabName;

  document.querySelectorAll('.laporan-subtab-btn').forEach(btn => {
    const isActive = btn.dataset.tab === tabName;
    btn.classList.toggle('active', isActive);
  });

  ['bnba', 'sekolah', 'ptm', 'merokok', 'ausrem', 'rematri'].forEach(t => {
    const el = document.getElementById(`laporanTab-${t}`);
    if (el) el.style.display = (t === tabName) ? 'block' : 'none';
  });

  if (tabName === 'bnba') {
    if (typeof renderLaporanView === 'function') renderLaporanView();
    return;
  }

  await renderLaporanProgramTab(tabName);
}

async function setLaporanProgramMode(tabName, mode) {
  laporanProgramState.mode[tabName] = mode;
  laporanProgramState.page[tabName] = 1;
  await renderLaporanProgramTab(tabName);
}

async function refreshLaporanProgramTab(tabName) {
  if (tabName === 'ptm' || tabName === 'merokok') {
    if (laporanProgramState.mode[tabName] === 'umum') {
      await lpEnsureGratisData(true);
    } else {
      await lpEnsureSekolahData(true);
    }
  } else {
    await lpEnsureSekolahData(true);
  }
  await renderLaporanProgramTab(tabName);
  if (typeof showToast === 'function') showToast('Data laporan berhasil diperbarui.', 'success');
}

function changeLaporanProgramPage(tabName, delta) {
  laporanProgramState.page[tabName] = Math.max(1, (laporanProgramState.page[tabName] || 1) + delta);
  renderLaporanProgramTab(tabName);
}

/* ==========================================================================
   FILTER READERS & SHELL RENDERERS
   ========================================================================== */

function lpVal(id) {
  return document.getElementById(id)?.value || '';
}

function lpBuildPaginationBar(tabName, total, page, pageSize) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);
  return `
    <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; margin-top:12px; padding-top:10px; border-top:1px solid #e2e8f0; font-size:12.5px; color:#64748b;">
      <div>Menampilkan <strong>${start}–${end}</strong> dari <strong>${total.toLocaleString('id-ID')}</strong> data</div>
      <div style="display:flex; align-items:center; gap:6px;">
        <button type="button" class="btn btn-secondary btn-sm" ${page <= 1 ? 'disabled' : ''} onclick="changeLaporanProgramPage('${tabName}', -1)">
          <i class="bi bi-chevron-left"></i> Sebelumnya
        </button>
        <span style="font-weight:700; color:#0f172a; padding:0 6px;">Hal ${page} / ${totalPages}</span>
        <button type="button" class="btn btn-secondary btn-sm" ${page >= totalPages ? 'disabled' : ''} onclick="changeLaporanProgramPage('${tabName}', 1)">
          Selanjutnya <i class="bi bi-chevron-right"></i>
        </button>
      </div>
    </div>
  `;
}

function lpBuildMonthOptions(selected) {
  const months = [
    ['01', 'Januari'], ['02', 'Februari'], ['03', 'Maret'], ['04', 'April'],
    ['05', 'Mei'], ['06', 'Juni'], ['07', 'Juli'], ['08', 'Agustus'],
    ['09', 'September'], ['10', 'Oktober'], ['11', 'November'], ['12', 'Desember']
  ];
  return `<option value="">-- Semua Bulan --</option>` +
    months.map(([v, l]) => `<option value="${v}" ${selected === v ? 'selected' : ''}>${l}</option>`).join('');
}

function lpBuildOptions(list, defaultLabel, selected) {
  return `<option value="">${lpEsc(defaultLabel)}</option>` +
    list.map(v => `<option value="${lpEsc(v)}" ${selected === v ? 'selected' : ''}>${lpEsc(v)}</option>`).join('');
}

/* ==========================================================================
   MAIN RENDERER DISPATCHER
   ========================================================================== */

async function renderLaporanProgramTab(tabName) {
  const container = document.getElementById(`laporanTab-${tabName}`);
  if (!container) return;

  const needsGratis = (tabName === 'ptm' || tabName === 'merokok') && laporanProgramState.mode[tabName] === 'umum';
  if (needsGratis && lpGetGratisList().length === 0) {
    container.innerHTML = `<div style="padding:36px; text-align:center; color:#64748b;"><i class="bi bi-arrow-repeat spin"></i> Memuat data Cek Kesehatan Gratis...</div>`;
    await lpEnsureGratisData();
  } else if (!needsGratis && lpGetSekolahList().length === 0) {
    container.innerHTML = `<div style="padding:36px; text-align:center; color:#64748b;"><i class="bi bi-arrow-repeat spin"></i> Memuat data CKG Sekolah...</div>`;
    await lpEnsureSekolahData();
  }

  if (tabName === 'sekolah') renderLaporanSekolahTab(container);
  else if (tabName === 'ptm') renderLaporanPtm(container);
  else if (tabName === 'merokok') renderLaporanMerokok(container);
  else if (tabName === 'ausrem') renderLaporanAusrem(container);
  else if (tabName === 'rematri') renderLaporanRematri(container);
}

/* ==========================================================================
   0. LAPORAN CKG SEKOLAH (REKAP LENGKAP DATA CKG SEKOLAH)
   ========================================================================== */

function getFilteredLaporanSekolahData() {
  const search = lpVal('lpSekSearch').trim().toLowerCase();
  const jenjang = lpVal('lpSekJenjang');
  const sekolah = lpVal('lpSekSekolah');
  const kelas = lpVal('lpSekKelas');
  const tahun = lpVal('lpSekTahun');
  const status = lpVal('lpSekStatus');

  let list = lpGetSekolahList();
  if (jenjang) list = list.filter(r => lpSchoolLevel(r.sekolah) === jenjang);
  if (sekolah) list = list.filter(r => (r.sekolah || '') === sekolah);
  if (kelas) list = list.filter(r => (r.kelas || '') === kelas);
  if (tahun) list = list.filter(r => String(r.tahun_skrining || '2026') === tahun);
  if (status === 'diperiksa') list = list.filter(r => Boolean(r.is_examined));
  else if (status === 'belum') list = list.filter(r => !r.is_examined);

  if (search) {
    list = list.filter(r =>
      String(r.nama || '').toLowerCase().includes(search) ||
      String(r.nik || '').toLowerCase().includes(search) ||
      String(r.sekolah || '').toLowerCase().includes(search) ||
      String(r.petugas_entry || '').toLowerCase().includes(search)
    );
  }
  return list;
}

function renderLaporanSekolahTab(container) {
  const prev = {
    search: lpVal('lpSekSearch'),
    jenjang: lpVal('lpSekJenjang'),
    sekolah: lpVal('lpSekSekolah'),
    kelas: lpVal('lpSekKelas'),
    tahun: lpVal('lpSekTahun'),
    status: lpVal('lpSekStatus')
  };

  const raw = lpGetSekolahList();
  const sekolahOpts = lpGetUniqueSorted(raw, r => r.sekolah);
  const kelasOpts = lpGetUniqueSorted(raw, r => r.kelas);
  const tahunOpts = lpGetUniqueSorted(raw, r => r.tahun_skrining || '2026');

  const data = getFilteredLaporanSekolahData();
  const total = data.length;
  const examined = data.filter(r => Boolean(r.is_examined)).length;
  const unexamined = total - examined;
  const sehatCount = data.filter(r => String(r.status_kesehatan || 'Sehat').toLowerCase().includes('sehat')).length;

  const pageSize = laporanProgramState.pageSize;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(laporanProgramState.page.sekolah || 1, totalPages);
  laporanProgramState.page.sekolah = page;
  const slice = data.slice((page - 1) * pageSize, page * pageSize);

  const tbody = slice.length === 0
    ? `<tr><td colspan="10" style="text-align:center; padding:32px; color:#64748b;">Tidak ada data CKG Sekolah yang sesuai filter.</td></tr>`
    : slice.map((r, idx) => {
        const no = (page - 1) * pageSize + idx + 1;
        const sis = r.td_sistolik || 0;
        const dia = r.td_diastolik || 0;
        const tensi = (sis && dia) ? `${sis}/${dia}` : '-';
        const statusBadge = r.is_examined
          ? `<span class="badge" style="background:#ecfdf5; color:#059669; border:1px solid #a7f3d0;">Sudah Diperiksa</span>`
          : `<span class="badge" style="background:#f1f5f9; color:#64748b; border:1px solid #cbd5e1;">Belum Diperiksa</span>`;
        return `<tr>
          <td style="text-align:center;">${no}</td>
          <td><strong>${lpEsc(r.sekolah || '-')}</strong><br><small style="color:#64748b;">Kelas ${lpEsc(r.kelas || '-')} (${lpEsc(r.tahun_skrining || '2026')})</small></td>
          <td><strong>${lpEsc(r.nama || '-')}</strong><br><small style="color:#64748b;">${lpEsc(r.nik || '-')}</small></td>
          <td>${lpEsc(r.jk || '-')}<br><small style="color:#64748b;">${lpEsc(r.tanggal_lahir || '-')}</small></td>
          <td>BB: ${lpEsc(r.bb || 0)} / TB: ${lpEsc(r.tb || 0)}<br><small style="color:#64748b;">IMT: ${lpEsc(r.imt || 0)} (${lpEsc(r.status_imt || '-')})</small></td>
          <td>TD: ${lpEsc(tensi)}<br><small style="color:#64748b;">GD: ${lpEsc(r.gula_darah || '-')} | HB: ${lpEsc(r.hb || '-')}</small></td>
          <td><small>Gigi: ${lpEsc(r.gigi || '-')}<br>Mata: ${lpEsc(r.mata || '-')} | Telinga: ${lpEsc(r.telinga || '-')}</small></td>
          <td>${statusBadge}<br><small style="color:#64748b;">${lpEsc(r.status_kesehatan || '-')}</small></td>
          <td>${lpEsc(r.catatan_rujukan || '-')}</td>
          <td>${lpEsc(r.petugas_entry || '-')}<br><small style="color:#64748b;">${lpEsc(r.tanggal_entry || '-')}</small></td>
        </tr>`;
      }).join('');

  container.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
      <div style="font-size:13px; color:#334155;">
        <strong>Rekapitulasi Laporan CKG Sekolah</strong> — Seluruh Data Skrining Kesehatan Siswa Sekolah
      </div>
      <div class="action-buttons-group">
        <button type="button" class="btn btn-emerald btn-sm" onclick="exportLaporanProgramXlsx('sekolah')">
          <i class="bi bi-file-earmark-excel-fill"></i> Ekspor Excel CKG Sekolah
        </button>
        <button type="button" class="btn btn-secondary btn-sm" onclick="refreshLaporanProgramTab('sekolah')">
          <i class="bi bi-arrow-clockwise"></i> Refresh
        </button>
      </div>
    </div>

    <div class="metric-cards-grid" style="margin-bottom:16px;">
      <div class="metric-card-solid bg-blue"><div class="metric-card-info"><span class="metric-card-title">TOTAL DATA SISWA</span><span class="metric-card-value">${total.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-people-fill"></i></div></div>
      <div class="metric-card-solid bg-emerald"><div class="metric-card-info"><span class="metric-card-title">SUDAH DIPERIKSA</span><span class="metric-card-value">${examined.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-check2-circle"></i></div></div>
      <div class="metric-card-solid bg-purple"><div class="metric-card-info"><span class="metric-card-title">BELUM DIPERIKSA</span><span class="metric-card-value">${unexamined.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-hourglass-split"></i></div></div>
      <div class="metric-card-solid bg-cyan"><div class="metric-card-info"><span class="metric-card-title">STATUS SEHAT</span><span class="metric-card-value">${sehatCount.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-heart-pulse"></i></div></div>
    </div>

    <div class="filter-bar-box">
      <div class="filter-item" style="flex:1; min-width:190px;">
        <i class="bi bi-search"></i> Pencarian:
        <input type="text" id="lpSekSearch" class="filter-control" value="${lpEsc(prev.search)}" placeholder="Cari Nama Siswa / NIK / Sekolah / Petugas..." style="width:100%;" oninput="laporanProgramState.page.sekolah=1; renderLaporanProgramTab('sekolah')">
      </div>
      <div class="filter-item">
        <i class="bi bi-building"></i> Jenjang:
        <select id="lpSekJenjang" class="filter-control" onchange="laporanProgramState.page.sekolah=1; renderLaporanProgramTab('sekolah')">
          <option value="" ${prev.jenjang === '' ? 'selected' : ''}>-- Semua Jenjang --</option>
          <option value="SD" ${prev.jenjang === 'SD' ? 'selected' : ''}>SD / MI</option>
          <option value="SMP" ${prev.jenjang === 'SMP' ? 'selected' : ''}>SMP / MTs</option>
          <option value="SMA" ${prev.jenjang === 'SMA' ? 'selected' : ''}>SMA / SMK / MA</option>
        </select>
      </div>
      <div class="filter-item">
        <i class="bi bi-mortarboard"></i> Sekolah:
        <select id="lpSekSekolah" class="filter-control" onchange="laporanProgramState.page.sekolah=1; renderLaporanProgramTab('sekolah')">${lpBuildOptions(sekolahOpts, '-- Semua Sekolah --', prev.sekolah)}</select>
      </div>
      <div class="filter-item">
        <i class="bi bi-tag"></i> Kelas:
        <select id="lpSekKelas" class="filter-control" onchange="laporanProgramState.page.sekolah=1; renderLaporanProgramTab('sekolah')">${lpBuildOptions(kelasOpts, '-- Semua Kelas --', prev.kelas)}</select>
      </div>
      <div class="filter-item">
        <i class="bi bi-calendar-year"></i> Tahun:
        <select id="lpSekTahun" class="filter-control" onchange="laporanProgramState.page.sekolah=1; renderLaporanProgramTab('sekolah')">${lpBuildOptions(tahunOpts, '-- Semua Tahun --', prev.tahun)}</select>
      </div>
      <div class="filter-item">
        <i class="bi bi-check2-square"></i> Status:
        <select id="lpSekStatus" class="filter-control" onchange="laporanProgramState.page.sekolah=1; renderLaporanProgramTab('sekolah')">
          <option value="" ${prev.status === '' ? 'selected' : ''}>-- Semua --</option>
          <option value="diperiksa" ${prev.status === 'diperiksa' ? 'selected' : ''}>Sudah Diperiksa</option>
          <option value="belum" ${prev.status === 'belum' ? 'selected' : ''}>Belum Diperiksa</option>
        </select>
      </div>
    </div>

    <div class="table-responsive" style="max-height:560px; overflow-y:auto;">
      <table class="custom-table">
        <thead>
          <tr>
            <th style="width:45px; text-align:center;">NO</th>
            <th>SEKOLAH & KELAS</th>
            <th>NAMA SISWA & NIK</th>
            <th>JK / TGL LAHIR</th>
            <th>ANTROPOMETRI</th>
            <th>VITAL & LAB</th>
            <th>ORGAN</th>
            <th>PEMERIKSAAN</th>
            <th>RUJUKAN</th>
            <th>PETUGAS & TGL</th>
          </tr>
        </thead>
        <tbody>${tbody}</tbody>
      </table>
    </div>
    ${lpBuildPaginationBar('sekolah', total, page, pageSize)}
  `;
}

/* ==========================================================================
   1. LAPORAN PTM (UMUM = CEK KESEHATAN GRATIS | SEKOLAH = CKG SEKOLAH)
   ========================================================================== */

function getFilteredPtmData() {
  const mode = laporanProgramState.mode.ptm;
  const search = lpVal('lpPtmSearch').trim().toLowerCase();
  const risk = lpVal('lpPtmRisk');

  if (mode === 'umum') {
    const usiaKat = lpVal('lpPtmUsia');
    const bulan = lpVal('lpPtmBulan');
    const tahun = lpVal('lpPtmTahun');
    let list = lpGetGratisList().map(r => ({ ...r, _ptm: lpClassifyPtm(r), _age: lpGetAge(r) }));

    if (usiaKat === 'dewasa') list = list.filter(r => Number.isFinite(r._age) && r._age >= 18 && r._age < 60);
    else if (usiaKat === 'lansia') list = list.filter(r => Number.isFinite(r._age) && r._age >= 60);
    else if (usiaKat === 'umum') list = list.filter(r => !Number.isFinite(r._age) || r._age >= 18);

    if (bulan || tahun) {
      list = list.filter(r => {
        const dt = lpExtractMonthYear(r.tanggal_entry || r.tanggal_periksa || r.created_at);
        if (bulan && dt.month !== bulan) return false;
        if (tahun && dt.year !== tahun) return false;
        return true;
      });
    }
    if (risk === 'hipertensi') list = list.filter(r => r._ptm.isHipertensi);
    else if (risk === 'gula') list = list.filter(r => r._ptm.isGulaTinggi);
    else if (risk === 'kolesterol') list = list.filter(r => r._ptm.isKolTinggi);
    else if (risk === 'obesitas') list = list.filter(r => r._ptm.isObesitas);
    else if (risk === 'risiko') list = list.filter(r => r._ptm.hasRisk);

    if (search) {
      list = list.filter(r =>
        String(r.nama || r.nama_pasien || '').toLowerCase().includes(search) ||
        String(r.nik || '').toLowerCase().includes(search) ||
        String(r.alamat || '').toLowerCase().includes(search)
      );
    }
    return list;
  }

  // mode === 'sekolah'
  const sekolah = lpVal('lpPtmSekolah');
  const kelas = lpVal('lpPtmKelas');
  const tahun = lpVal('lpPtmTahunSekolah');
  let list = lpGetSekolahList().map(r => ({ ...r, _ptm: lpClassifyPtm(r) }));

  if (sekolah) list = list.filter(r => (r.sekolah || '') === sekolah);
  if (kelas) list = list.filter(r => (r.kelas || '') === kelas);
  if (tahun) list = list.filter(r => String(r.tahun_skrining || '2026') === tahun);

  if (risk === 'hipertensi') list = list.filter(r => r._ptm.isHipertensi);
  else if (risk === 'gula') list = list.filter(r => r._ptm.isGulaTinggi);
  else if (risk === 'obesitas') list = list.filter(r => r._ptm.isObesitas);
  else if (risk === 'risiko') list = list.filter(r => r._ptm.hasRisk);

  if (search) {
    list = list.filter(r =>
      String(r.nama || '').toLowerCase().includes(search) ||
      String(r.nik || '').toLowerCase().includes(search) ||
      String(r.sekolah || '').toLowerCase().includes(search)
    );
  }
  return list;
}

function renderLaporanPtm(container) {
  const mode = laporanProgramState.mode.ptm;
  const prev = {
    search: lpVal('lpPtmSearch'),
    risk: lpVal('lpPtmRisk'),
    usia: lpVal('lpPtmUsia'),
    bulan: lpVal('lpPtmBulan'),
    tahun: lpVal('lpPtmTahun'),
    sekolah: lpVal('lpPtmSekolah'),
    kelas: lpVal('lpPtmKelas'),
    tahunSekolah: lpVal('lpPtmTahunSekolah')
  };

  const rawSekolah = lpGetSekolahList();
  const sekolahOpts = lpGetUniqueSorted(rawSekolah, r => r.sekolah);
  const kelasOpts = lpGetUniqueSorted(rawSekolah, r => r.kelas);
  const tahunSekolahOpts = lpGetUniqueSorted(rawSekolah, r => r.tahun_skrining || '2026');

  const data = getFilteredPtmData();
  const total = data.length;
  const hipertensiCount = data.filter(r => r._ptm.isHipertensi).length;
  const gulaCount = data.filter(r => r._ptm.isGulaTinggi).length;
  const kolOrObesCount = mode === 'umum'
    ? data.filter(r => r._ptm.isKolTinggi || r._ptm.isObesitas).length
    : data.filter(r => r._ptm.isObesitas).length;

  const pageSize = laporanProgramState.pageSize;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(laporanProgramState.page.ptm || 1, totalPages);
  laporanProgramState.page.ptm = page;
  const slice = data.slice((page - 1) * pageSize, page * pageSize);

  const filterHtml = mode === 'umum'
    ? `
      <div class="filter-item">
        <i class="bi bi-people"></i> Usia:
        <select id="lpPtmUsia" class="filter-control" onchange="laporanProgramState.page.ptm=1; renderLaporanProgramTab('ptm')">
          <option value="" ${prev.usia === '' ? 'selected' : ''}>-- Semua Usia --</option>
          <option value="umum" ${prev.usia === 'umum' ? 'selected' : ''}>Dewasa & Lansia (≥ 18 thn)</option>
          <option value="dewasa" ${prev.usia === 'dewasa' ? 'selected' : ''}>Dewasa (18 - 59 thn)</option>
          <option value="lansia" ${prev.usia === 'lansia' ? 'selected' : ''}>Lansia (≥ 60 thn)</option>
        </select>
      </div>
      <div class="filter-item">
        <i class="bi bi-calendar3"></i> Bulan:
        <select id="lpPtmBulan" class="filter-control" onchange="laporanProgramState.page.ptm=1; renderLaporanProgramTab('ptm')">${lpBuildMonthOptions(prev.bulan)}</select>
      </div>
      <div class="filter-item">
        <i class="bi bi-calendar-year"></i> Tahun:
        <select id="lpPtmTahun" class="filter-control" onchange="laporanProgramState.page.ptm=1; renderLaporanProgramTab('ptm')">
          <option value="">-- Semua Tahun --</option>
          <option value="2026" ${prev.tahun === '2026' ? 'selected' : ''}>2026</option>
          <option value="2025" ${prev.tahun === '2025' ? 'selected' : ''}>2025</option>
        </select>
      </div>`
    : `
      <div class="filter-item">
        <i class="bi bi-mortarboard"></i> Sekolah:
        <select id="lpPtmSekolah" class="filter-control" onchange="laporanProgramState.page.ptm=1; renderLaporanProgramTab('ptm')">${lpBuildOptions(sekolahOpts, '-- Semua Sekolah --', prev.sekolah)}</select>
      </div>
      <div class="filter-item">
        <i class="bi bi-tag"></i> Kelas:
        <select id="lpPtmKelas" class="filter-control" onchange="laporanProgramState.page.ptm=1; renderLaporanProgramTab('ptm')">${lpBuildOptions(kelasOpts, '-- Semua Kelas --', prev.kelas)}</select>
      </div>
      <div class="filter-item">
        <i class="bi bi-calendar-year"></i> Tahun:
        <select id="lpPtmTahunSekolah" class="filter-control" onchange="laporanProgramState.page.ptm=1; renderLaporanProgramTab('ptm')">${lpBuildOptions(tahunSekolahOpts, '-- Semua Tahun --', prev.tahunSekolah)}</select>
      </div>`;

  const thead = mode === 'umum'
    ? `<tr>
        <th style="width:45px; text-align:center;">NO</th>
        <th>TGL ENTRY</th>
        <th>NAMA PASIEN & NIK</th>
        <th>JK / USIA</th>
        <th>ALAMAT</th>
        <th>TD (TENSI)</th>
        <th>GULA DARAH</th>
        <th>KOLESTEROL</th>
        <th>IMT</th>
        <th>RISIKO PTM</th>
        <th>PETUGAS</th>
      </tr>`
    : `<tr>
        <th style="width:45px; text-align:center;">NO</th>
        <th>SEKOLAH & KELAS</th>
        <th>NAMA SISWA & NIK</th>
        <th>JK</th>
        <th>TD (TENSI)</th>
        <th>GULA DARAH</th>
        <th>HB</th>
        <th>IMT / STATUS</th>
        <th>RISIKO PTM</th>
        <th>STATUS KESEHATAN</th>
      </tr>`;

  const tbody = slice.length === 0
    ? `<tr><td colspan="11" style="text-align:center; padding:32px; color:#64748b;">Tidak ada data PTM (${mode === 'umum' ? 'Cek Kesehatan Gratis' : 'Sekolah'}) yang sesuai filter.</td></tr>`
    : slice.map((r, idx) => {
        const no = (page - 1) * pageSize + idx + 1;
        const sis = r.td_sistolik ?? r.sistol ?? 0;
        const dia = r.td_diastolik ?? r.diastol ?? 0;
        const tensi = (sis && dia) ? `${sis}/${dia}` : '-';
        const riskBadge = r._ptm.hasRisk
          ? `<span class="badge" style="background:#fef2f2; color:#dc2626; border:1px solid #fecaca;">${lpEsc(r._ptm.flags.join(', '))}</span>`
          : `<span class="badge" style="background:#ecfdf5; color:#059669; border:1px solid #a7f3d0;">Normal</span>`;

        if (mode === 'umum') {
          const nama = r.nama || r.nama_pasien || '-';
          const jk = r.jenis_kelamin || r.jk || '-';
          const age = Number.isFinite(r._age) ? `${r._age} thn` : (r.tanggal_lahir || '-');
          return `<tr>
            <td style="text-align:center;">${no}</td>
            <td>${lpEsc(r.tanggal_entry || '-')}</td>
            <td><strong>${lpEsc(nama)}</strong><br><small style="color:#64748b;">${lpEsc(r.nik || '-')}</small></td>
            <td>${lpEsc(jk)} / ${lpEsc(age)}</td>
            <td>${lpEsc(r.alamat || '-')}</td>
            <td><strong>${lpEsc(tensi)}</strong></td>
            <td>${lpEsc(r.gula_darah || '-')}</td>
            <td>${lpEsc(r.kolesterol || '-')}</td>
            <td>${lpEsc(r.imt || '-')}</td>
            <td>${riskBadge}</td>
            <td>${lpEsc(r.petugas_entry || '-')}</td>
          </tr>`;
        }
        return `<tr>
          <td style="text-align:center;">${no}</td>
          <td><strong>${lpEsc(r.sekolah || '-')}</strong><br><small style="color:#64748b;">Kelas ${lpEsc(r.kelas || '-')}</small></td>
          <td><strong>${lpEsc(r.nama || '-')}</strong><br><small style="color:#64748b;">${lpEsc(r.nik || '-')}</small></td>
          <td>${lpEsc(r.jk || '-')}</td>
          <td><strong>${lpEsc(tensi)}</strong></td>
          <td>${lpEsc(r.gula_darah || '-')}</td>
          <td>${lpEsc(r.hb || '-')}</td>
          <td>${lpEsc(r.imt || '-')} <small style="color:#64748b;">(${lpEsc(r.status_imt || '-')})</small></td>
          <td>${riskBadge}</td>
          <td>${lpEsc(r.status_kesehatan || '-')}</td>
        </tr>`;
      }).join('');

  container.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        <span style="font-weight:700; font-size:13px; color:#334155;">Sumber Data PTM:</span>
        <button type="button" class="btn ${mode === 'umum' ? 'btn-primary' : 'btn-secondary'} btn-sm" onclick="setLaporanProgramMode('ptm', 'umum')">
          <i class="bi bi-heart-pulse-fill"></i> PTM Umum (Cek Kesehatan Gratis)
        </button>
        <button type="button" class="btn ${mode === 'sekolah' ? 'btn-primary' : 'btn-secondary'} btn-sm" onclick="setLaporanProgramMode('ptm', 'sekolah')">
          <i class="bi bi-mortarboard-fill"></i> PTM Sekolah
        </button>
      </div>
      <div class="action-buttons-group">
        <button type="button" class="btn btn-emerald btn-sm" onclick="exportLaporanProgramXlsx('ptm')">
          <i class="bi bi-file-earmark-excel-fill"></i> Ekspor Excel PTM (${mode === 'umum' ? 'Umum' : 'Sekolah'})
        </button>
        <button type="button" class="btn btn-secondary btn-sm" onclick="refreshLaporanProgramTab('ptm')">
          <i class="bi bi-arrow-clockwise"></i> Refresh
        </button>
      </div>
    </div>

    <div class="metric-cards-grid" style="margin-bottom:16px;">
      <div class="metric-card-solid bg-blue"><div class="metric-card-info"><span class="metric-card-title">TOTAL DATA PTM (${mode.toUpperCase()})</span><span class="metric-card-value">${total.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-clipboard2-pulse"></i></div></div>
      <div class="metric-card-solid bg-purple"><div class="metric-card-info"><span class="metric-card-title">HIPERTENSI (≥140/90)</span><span class="metric-card-value">${hipertensiCount.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-heart-pulse"></i></div></div>
      <div class="metric-card-solid bg-cyan"><div class="metric-card-info"><span class="metric-card-title">GULA DARAH TINGGI</span><span class="metric-card-value">${gulaCount.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-droplet-half"></i></div></div>
      <div class="metric-card-solid bg-emerald"><div class="metric-card-info"><span class="metric-card-title">${mode === 'umum' ? 'KOLESTEROL / OBESITAS' : 'IMT BERLEBIH / OBESITAS'}</span><span class="metric-card-value">${kolOrObesCount.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-activity"></i></div></div>
    </div>

    <div class="filter-bar-box">
      <div class="filter-item" style="flex:1; min-width:200px;">
        <i class="bi bi-search"></i> Pencarian:
        <input type="text" id="lpPtmSearch" class="filter-control" value="${lpEsc(prev.search)}" placeholder="Cari Nama / NIK / Alamat / Sekolah..." style="width:100%;" oninput="laporanProgramState.page.ptm=1; renderLaporanProgramTab('ptm')">
      </div>
      ${filterHtml}
      <div class="filter-item">
        <i class="bi bi-exclamation-triangle"></i> Risiko:
        <select id="lpPtmRisk" class="filter-control" onchange="laporanProgramState.page.ptm=1; renderLaporanProgramTab('ptm')">
          <option value="" ${prev.risk === '' ? 'selected' : ''}>-- Semua Status --</option>
          <option value="risiko" ${prev.risk === 'risiko' ? 'selected' : ''}>Semua Risiko PTM</option>
          <option value="hipertensi" ${prev.risk === 'hipertensi' ? 'selected' : ''}>Hipertensi (≥140/90)</option>
          <option value="gula" ${prev.risk === 'gula' ? 'selected' : ''}>Gula Darah Tinggi (≥200)</option>
          ${mode === 'umum' ? `<option value="kolesterol" ${prev.risk === 'kolesterol' ? 'selected' : ''}>Kolesterol Tinggi (≥200)</option>` : ''}
          <option value="obesitas" ${prev.risk === 'obesitas' ? 'selected' : ''}>IMT Berlebih / Obesitas</option>
        </select>
      </div>
    </div>

    <div class="table-responsive" style="max-height:560px; overflow-y:auto;">
      <table class="custom-table">
        <thead>${thead}</thead>
        <tbody>${tbody}</tbody>
      </table>
    </div>
    ${lpBuildPaginationBar('ptm', total, page, pageSize)}
  `;
}

/* ==========================================================================
   2. LAPORAN MEROKOK (UMUM = CEK KESEHATAN GRATIS | SEKOLAH = CKG SEKOLAH)
   ========================================================================== */

function getFilteredMerokokData() {
  const mode = laporanProgramState.mode.merokok;
  const search = lpVal('lpSmkSearch').trim().toLowerCase();
  const status = lpVal('lpSmkStatus');

  if (mode === 'umum') {
    const bulan = lpVal('lpSmkBulan');
    const tahun = lpVal('lpSmkTahun');
    let list = lpGetGratisList().map(r => ({ ...r, _isSmoker: lpIsSmoker(r.merokok), _age: lpGetAge(r) }));

    if (bulan || tahun) {
      list = list.filter(r => {
        const dt = lpExtractMonthYear(r.tanggal_entry || r.tanggal_periksa || r.created_at);
        if (bulan && dt.month !== bulan) return false;
        if (tahun && dt.year !== tahun) return false;
        return true;
      });
    }
    if (status === 'ya') list = list.filter(r => r._isSmoker);
    else if (status === 'tidak') list = list.filter(r => !r._isSmoker);

    if (search) {
      list = list.filter(r =>
        String(r.nama || r.nama_pasien || '').toLowerCase().includes(search) ||
        String(r.nik || '').toLowerCase().includes(search) ||
        String(r.alamat || '').toLowerCase().includes(search)
      );
    }
    return list;
  }

  const sekolah = lpVal('lpSmkSekolah');
  const kelas = lpVal('lpSmkKelas');
  const tahun = lpVal('lpSmkTahunSekolah');
  const jenis = lpVal('lpSmkJenis');
  let list = lpGetSekolahList().map(r => ({ ...r, _isSmoker: lpIsSmoker(r.merokok) }));

  if (sekolah) list = list.filter(r => (r.sekolah || '') === sekolah);
  if (kelas) list = list.filter(r => (r.kelas || '') === kelas);
  if (tahun) list = list.filter(r => String(r.tahun_skrining || '2026') === tahun);
  if (jenis) list = list.filter(r => String(r.jenis_rokok || '').trim() === jenis);
  if (status === 'ya') list = list.filter(r => r._isSmoker);
  else if (status === 'tidak') list = list.filter(r => !r._isSmoker);

  if (search) {
    list = list.filter(r =>
      String(r.nama || '').toLowerCase().includes(search) ||
      String(r.nik || '').toLowerCase().includes(search) ||
      String(r.sekolah || '').toLowerCase().includes(search)
    );
  }
  return list;
}

function renderLaporanMerokok(container) {
  const mode = laporanProgramState.mode.merokok;
  const prev = {
    search: lpVal('lpSmkSearch'),
    status: lpVal('lpSmkStatus'),
    bulan: lpVal('lpSmkBulan'),
    tahun: lpVal('lpSmkTahun'),
    sekolah: lpVal('lpSmkSekolah'),
    kelas: lpVal('lpSmkKelas'),
    tahunSekolah: lpVal('lpSmkTahunSekolah'),
    jenis: lpVal('lpSmkJenis')
  };

  const rawSekolah = lpGetSekolahList();
  const sekolahOpts = lpGetUniqueSorted(rawSekolah, r => r.sekolah);
  const kelasOpts = lpGetUniqueSorted(rawSekolah, r => r.kelas);
  const tahunSekolahOpts = lpGetUniqueSorted(rawSekolah, r => r.tahun_skrining || '2026');
  const jenisOpts = lpGetUniqueSorted(rawSekolah, r => r.jenis_rokok);

  const data = getFilteredMerokokData();
  const total = data.length;
  const perokok = data.filter(r => r._isSmoker).length;
  const bukanPerokok = total - perokok;
  const pct = total > 0 ? ((perokok / total) * 100).toFixed(1) : '0.0';

  const pageSize = laporanProgramState.pageSize;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(laporanProgramState.page.merokok || 1, totalPages);
  laporanProgramState.page.merokok = page;
  const slice = data.slice((page - 1) * pageSize, page * pageSize);

  const filterHtml = mode === 'umum'
    ? `
      <div class="filter-item">
        <i class="bi bi-calendar3"></i> Bulan:
        <select id="lpSmkBulan" class="filter-control" onchange="laporanProgramState.page.merokok=1; renderLaporanProgramTab('merokok')">${lpBuildMonthOptions(prev.bulan)}</select>
      </div>
      <div class="filter-item">
        <i class="bi bi-calendar-year"></i> Tahun:
        <select id="lpSmkTahun" class="filter-control" onchange="laporanProgramState.page.merokok=1; renderLaporanProgramTab('merokok')">
          <option value="">-- Semua Tahun --</option>
          <option value="2026" ${prev.tahun === '2026' ? 'selected' : ''}>2026</option>
          <option value="2025" ${prev.tahun === '2025' ? 'selected' : ''}>2025</option>
        </select>
      </div>`
    : `
      <div class="filter-item">
        <i class="bi bi-mortarboard"></i> Sekolah:
        <select id="lpSmkSekolah" class="filter-control" onchange="laporanProgramState.page.merokok=1; renderLaporanProgramTab('merokok')">${lpBuildOptions(sekolahOpts, '-- Semua Sekolah --', prev.sekolah)}</select>
      </div>
      <div class="filter-item">
        <i class="bi bi-tag"></i> Kelas:
        <select id="lpSmkKelas" class="filter-control" onchange="laporanProgramState.page.merokok=1; renderLaporanProgramTab('merokok')">${lpBuildOptions(kelasOpts, '-- Semua Kelas --', prev.kelas)}</select>
      </div>
      <div class="filter-item">
        <i class="bi bi-wind"></i> Jenis Rokok:
        <select id="lpSmkJenis" class="filter-control" onchange="laporanProgramState.page.merokok=1; renderLaporanProgramTab('merokok')">${lpBuildOptions(jenisOpts, '-- Semua Jenis --', prev.jenis)}</select>
      </div>
      <div class="filter-item">
        <i class="bi bi-calendar-year"></i> Tahun:
        <select id="lpSmkTahunSekolah" class="filter-control" onchange="laporanProgramState.page.merokok=1; renderLaporanProgramTab('merokok')">${lpBuildOptions(tahunSekolahOpts, '-- Semua Tahun --', prev.tahunSekolah)}</select>
      </div>`;

  const thead = mode === 'umum'
    ? `<tr>
        <th style="width:45px; text-align:center;">NO</th>
        <th>TGL ENTRY</th>
        <th>NAMA PASIEN & NIK</th>
        <th>JK / USIA</th>
        <th>ALAMAT</th>
        <th>STATUS MEROKOK</th>
        <th>PETUGAS</th>
      </tr>`
    : `<tr>
        <th style="width:45px; text-align:center;">NO</th>
        <th>SEKOLAH & KELAS</th>
        <th>NAMA SISWA & NIK</th>
        <th>JK</th>
        <th>STATUS MEROKOK</th>
        <th>JENIS ROKOK</th>
        <th>INTENSITAS</th>
        <th>JML BATANG</th>
        <th>TAHUN</th>
      </tr>`;

  const tbody = slice.length === 0
    ? `<tr><td colspan="9" style="text-align:center; padding:32px; color:#64748b;">Tidak ada data Merokok (${mode === 'umum' ? 'Cek Kesehatan Gratis' : 'Sekolah'}) yang sesuai filter.</td></tr>`
    : slice.map((r, idx) => {
        const no = (page - 1) * pageSize + idx + 1;
        const badge = r._isSmoker
          ? `<span class="badge" style="background:#fef2f2; color:#dc2626; border:1px solid #fecaca;">${lpEsc(r.merokok || 'Ya')}</span>`
          : `<span class="badge" style="background:#ecfdf5; color:#059669; border:1px solid #a7f3d0;">${lpEsc(r.merokok || 'Tidak')}</span>`;

        if (mode === 'umum') {
          const nama = r.nama || r.nama_pasien || '-';
          const jk = r.jenis_kelamin || r.jk || '-';
          const age = Number.isFinite(r._age) ? `${r._age} thn` : (r.tanggal_lahir || '-');
          return `<tr>
            <td style="text-align:center;">${no}</td>
            <td>${lpEsc(r.tanggal_entry || '-')}</td>
            <td><strong>${lpEsc(nama)}</strong><br><small style="color:#64748b;">${lpEsc(r.nik || '-')}</small></td>
            <td>${lpEsc(jk)} / ${lpEsc(age)}</td>
            <td>${lpEsc(r.alamat || '-')}</td>
            <td>${badge}</td>
            <td>${lpEsc(r.petugas_entry || '-')}</td>
          </tr>`;
        }
        return `<tr>
          <td style="text-align:center;">${no}</td>
          <td><strong>${lpEsc(r.sekolah || '-')}</strong><br><small style="color:#64748b;">Kelas ${lpEsc(r.kelas || '-')}</small></td>
          <td><strong>${lpEsc(r.nama || '-')}</strong><br><small style="color:#64748b;">${lpEsc(r.nik || '-')}</small></td>
          <td>${lpEsc(r.jk || '-')}</td>
          <td>${badge}</td>
          <td>${lpEsc(r.jenis_rokok || '-')}</td>
          <td>${lpEsc(r.intensitas_merokok || '-')}</td>
          <td>${lpEsc(r.jumlah_batang || '-')}</td>
          <td>${lpEsc(r.tahun_skrining || '2026')}</td>
        </tr>`;
      }).join('');

  container.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        <span style="font-weight:700; font-size:13px; color:#334155;">Sumber Data Merokok:</span>
        <button type="button" class="btn ${mode === 'umum' ? 'btn-primary' : 'btn-secondary'} btn-sm" onclick="setLaporanProgramMode('merokok', 'umum')">
          <i class="bi bi-people-fill"></i> Merokok Umum (Cek Kesehatan Gratis)
        </button>
        <button type="button" class="btn ${mode === 'sekolah' ? 'btn-primary' : 'btn-secondary'} btn-sm" onclick="setLaporanProgramMode('merokok', 'sekolah')">
          <i class="bi bi-mortarboard-fill"></i> Merokok Sekolah
        </button>
      </div>
      <div class="action-buttons-group">
        <button type="button" class="btn btn-emerald btn-sm" onclick="exportLaporanProgramXlsx('merokok')">
          <i class="bi bi-file-earmark-excel-fill"></i> Ekspor Excel Merokok (${mode === 'umum' ? 'Umum' : 'Sekolah'})
        </button>
        <button type="button" class="btn btn-secondary btn-sm" onclick="refreshLaporanProgramTab('merokok')">
          <i class="bi bi-arrow-clockwise"></i> Refresh
        </button>
      </div>
    </div>

    <div class="metric-cards-grid" style="margin-bottom:16px;">
      <div class="metric-card-solid bg-blue"><div class="metric-card-info"><span class="metric-card-title">TOTAL TERDATA</span><span class="metric-card-value">${total.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-people"></i></div></div>
      <div class="metric-card-solid bg-purple"><div class="metric-card-info"><span class="metric-card-title">MEROKOK</span><span class="metric-card-value">${perokok.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-fire"></i></div></div>
      <div class="metric-card-solid bg-emerald"><div class="metric-card-info"><span class="metric-card-title">TIDAK MEROKOK</span><span class="metric-card-value">${bukanPerokok.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-shield-check"></i></div></div>
      <div class="metric-card-solid bg-cyan"><div class="metric-card-info"><span class="metric-card-title">PERSENTASE PEROKOK</span><span class="metric-card-value">${pct}%</span></div><div class="metric-card-icon"><i class="bi bi-percent"></i></div></div>
    </div>

    <div class="filter-bar-box">
      <div class="filter-item" style="flex:1; min-width:200px;">
        <i class="bi bi-search"></i> Pencarian:
        <input type="text" id="lpSmkSearch" class="filter-control" value="${lpEsc(prev.search)}" placeholder="Cari Nama / NIK / Sekolah..." style="width:100%;" oninput="laporanProgramState.page.merokok=1; renderLaporanProgramTab('merokok')">
      </div>
      <div class="filter-item">
        <i class="bi bi-funnel"></i> Status:
        <select id="lpSmkStatus" class="filter-control" onchange="laporanProgramState.page.merokok=1; renderLaporanProgramTab('merokok')">
          <option value="" ${prev.status === '' ? 'selected' : ''}>-- Semua Status --</option>
          <option value="ya" ${prev.status === 'ya' ? 'selected' : ''}>Merokok</option>
          <option value="tidak" ${prev.status === 'tidak' ? 'selected' : ''}>Tidak Merokok</option>
        </select>
      </div>
      ${filterHtml}
    </div>

    <div class="table-responsive" style="max-height:560px; overflow-y:auto;">
      <table class="custom-table">
        <thead>${thead}</thead>
        <tbody>${tbody}</tbody>
      </table>
    </div>
    ${lpBuildPaginationBar('merokok', total, page, pageSize)}
  `;
}

/* ==========================================================================
   3. LAPORAN AUSREM (KHUSUS SEKOLAH)
   ========================================================================== */

function getFilteredAusremData() {
  const search = lpVal('lpAusSearch').trim().toLowerCase();
  const jenjang = lpVal('lpAusJenjang');
  const sekolah = lpVal('lpAusSekolah');
  const kelas = lpVal('lpAusKelas');
  const tahun = lpVal('lpAusTahun');
  const status = lpVal('lpAusStatus');

  let list = lpGetSekolahList();
  if (jenjang) list = list.filter(r => lpSchoolLevel(r.sekolah) === jenjang);
  if (sekolah) list = list.filter(r => (r.sekolah || '') === sekolah);
  if (kelas) list = list.filter(r => (r.kelas || '') === kelas);
  if (tahun) list = list.filter(r => String(r.tahun_skrining || '2026') === tahun);

  if (status === 'diperiksa') list = list.filter(r => Boolean(r.is_examined));
  else if (status === 'belum') list = list.filter(r => !r.is_examined);
  else if (status === 'rujukan') {
    list = list.filter(r => (r.catatan_rujukan && r.catatan_rujukan !== '-') || String(r.status_kesehatan || '').toLowerCase().includes('rujuk'));
  }

  if (search) {
    list = list.filter(r =>
      String(r.nama || '').toLowerCase().includes(search) ||
      String(r.nik || '').toLowerCase().includes(search) ||
      String(r.sekolah || '').toLowerCase().includes(search)
    );
  }
  return list;
}

function renderLaporanAusrem(container) {
  const prev = {
    search: lpVal('lpAusSearch'),
    jenjang: lpVal('lpAusJenjang'),
    sekolah: lpVal('lpAusSekolah'),
    kelas: lpVal('lpAusKelas'),
    tahun: lpVal('lpAusTahun'),
    status: lpVal('lpAusStatus')
  };

  const raw = lpGetSekolahList();
  const sekolahOpts = lpGetUniqueSorted(raw, r => r.sekolah);
  const kelasOpts = lpGetUniqueSorted(raw, r => r.kelas);
  const tahunOpts = lpGetUniqueSorted(raw, r => r.tahun_skrining || '2026');

  const data = getFilteredAusremData();
  const total = data.length;
  const examined = data.filter(r => Boolean(r.is_examined)).length;
  const organIssue = data.filter(r => {
    const g = String(r.gigi || '').toLowerCase();
    const m = String(r.mata || '').toLowerCase();
    const t = String(r.telinga || '').toLowerCase();
    return (g && g !== 'tidak ada' && g !== 'normal' && g !== '-') ||
           (m && m !== 'normal' && m !== '-') ||
           (t && !t.includes('tidak ada') && t !== 'normal' && t !== '-');
  }).length;
  const rujukanCount = data.filter(r => (r.catatan_rujukan && r.catatan_rujukan !== '-') || String(r.status_kesehatan || '').toLowerCase().includes('rujuk')).length;

  const pageSize = laporanProgramState.pageSize;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(laporanProgramState.page.ausrem || 1, totalPages);
  laporanProgramState.page.ausrem = page;
  const slice = data.slice((page - 1) * pageSize, page * pageSize);

  const tbody = slice.length === 0
    ? `<tr><td colspan="10" style="text-align:center; padding:32px; color:#64748b;">Tidak ada data Ausrem (Sekolah) yang sesuai filter.</td></tr>`
    : slice.map((r, idx) => {
        const no = (page - 1) * pageSize + idx + 1;
        const sis = r.td_sistolik || 0;
        const dia = r.td_diastolik || 0;
        const tensi = (sis && dia) ? `${sis}/${dia}` : '-';
        return `<tr>
          <td style="text-align:center;">${no}</td>
          <td><strong>${lpEsc(r.sekolah || '-')}</strong><br><small style="color:#64748b;">Kelas ${lpEsc(r.kelas || '-')}</small></td>
          <td><strong>${lpEsc(r.nama || '-')}</strong><br><small style="color:#64748b;">${lpEsc(r.nik || '-')}</small></td>
          <td>${lpEsc(r.jk || '-')}</td>
          <td>BB: ${lpEsc(r.bb || 0)} / TB: ${lpEsc(r.tb || 0)}<br><small style="color:#64748b;">IMT: ${lpEsc(r.imt || 0)} (${lpEsc(r.status_imt || '-')})</small></td>
          <td>TD: ${lpEsc(tensi)}<br><small style="color:#64748b;">GD: ${lpEsc(r.gula_darah || '-')} | HB: ${lpEsc(r.hb || '-')}</small></td>
          <td><small>Gigi: ${lpEsc(r.gigi || '-')}<br>Mata: ${lpEsc(r.mata || '-')} | Telinga: ${lpEsc(r.telinga || '-')}</small></td>
          <td><small>Kebugaran: ${lpEsc(r.kebugaran || '-')}<br>Kuku: ${lpEsc(r.kuku || '-')} | Rokok: ${lpEsc(r.merokok || '-')}</small></td>
          <td>${lpEsc(r.status_kesehatan || '-')}</td>
          <td>${lpEsc(r.catatan_rujukan || '-')}</td>
        </tr>`;
      }).join('');

  container.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
      <div style="font-size:13px; color:#334155;">
        <strong>Laporan Ausrem (Anak Usia Sekolah & Remaja)</strong> — Sumber: Data Skrining CKG Sekolah
      </div>
      <div class="action-buttons-group">
        <button type="button" class="btn btn-emerald btn-sm" onclick="exportLaporanProgramXlsx('ausrem')">
          <i class="bi bi-file-earmark-excel-fill"></i> Ekspor Excel Ausrem
        </button>
        <button type="button" class="btn btn-secondary btn-sm" onclick="refreshLaporanProgramTab('ausrem')">
          <i class="bi bi-arrow-clockwise"></i> Refresh
        </button>
      </div>
    </div>

    <div class="metric-cards-grid" style="margin-bottom:16px;">
      <div class="metric-card-solid bg-blue"><div class="metric-card-info"><span class="metric-card-title">TOTAL SASARAN AUSREM</span><span class="metric-card-value">${total.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-mortarboard"></i></div></div>
      <div class="metric-card-solid bg-emerald"><div class="metric-card-info"><span class="metric-card-title">SUDAH DIPERIKSA</span><span class="metric-card-value">${examined.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-check2-circle"></i></div></div>
      <div class="metric-card-solid bg-cyan"><div class="metric-card-info"><span class="metric-card-title">TEMUAN ORGAN</span><span class="metric-card-value">${organIssue.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-eye"></i></div></div>
      <div class="metric-card-solid bg-purple"><div class="metric-card-info"><span class="metric-card-title">PERLU RUJUKAN</span><span class="metric-card-value">${rujukanCount.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-hospital"></i></div></div>
    </div>

    <div class="filter-bar-box">
      <div class="filter-item" style="flex:1; min-width:190px;">
        <i class="bi bi-search"></i> Pencarian:
        <input type="text" id="lpAusSearch" class="filter-control" value="${lpEsc(prev.search)}" placeholder="Cari Nama Siswa / NIK / Sekolah..." style="width:100%;" oninput="laporanProgramState.page.ausrem=1; renderLaporanProgramTab('ausrem')">
      </div>
      <div class="filter-item">
        <i class="bi bi-building"></i> Jenjang:
        <select id="lpAusJenjang" class="filter-control" onchange="laporanProgramState.page.ausrem=1; renderLaporanProgramTab('ausrem')">
          <option value="" ${prev.jenjang === '' ? 'selected' : ''}>-- Semua Jenjang --</option>
          <option value="SD" ${prev.jenjang === 'SD' ? 'selected' : ''}>SD / MI</option>
          <option value="SMP" ${prev.jenjang === 'SMP' ? 'selected' : ''}>SMP / MTs</option>
          <option value="SMA" ${prev.jenjang === 'SMA' ? 'selected' : ''}>SMA / SMK / MA</option>
        </select>
      </div>
      <div class="filter-item">
        <i class="bi bi-mortarboard"></i> Sekolah:
        <select id="lpAusSekolah" class="filter-control" onchange="laporanProgramState.page.ausrem=1; renderLaporanProgramTab('ausrem')">${lpBuildOptions(sekolahOpts, '-- Semua Sekolah --', prev.sekolah)}</select>
      </div>
      <div class="filter-item">
        <i class="bi bi-tag"></i> Kelas:
        <select id="lpAusKelas" class="filter-control" onchange="laporanProgramState.page.ausrem=1; renderLaporanProgramTab('ausrem')">${lpBuildOptions(kelasOpts, '-- Semua Kelas --', prev.kelas)}</select>
      </div>
      <div class="filter-item">
        <i class="bi bi-calendar-year"></i> Tahun:
        <select id="lpAusTahun" class="filter-control" onchange="laporanProgramState.page.ausrem=1; renderLaporanProgramTab('ausrem')">${lpBuildOptions(tahunOpts, '-- Semua Tahun --', prev.tahun)}</select>
      </div>
      <div class="filter-item">
        <i class="bi bi-check2-square"></i> Status:
        <select id="lpAusStatus" class="filter-control" onchange="laporanProgramState.page.ausrem=1; renderLaporanProgramTab('ausrem')">
          <option value="" ${prev.status === '' ? 'selected' : ''}>-- Semua --</option>
          <option value="diperiksa" ${prev.status === 'diperiksa' ? 'selected' : ''}>Sudah Diperiksa</option>
          <option value="belum" ${prev.status === 'belum' ? 'selected' : ''}>Belum Diperiksa</option>
          <option value="rujukan" ${prev.status === 'rujukan' ? 'selected' : ''}>Perlu Rujukan</option>
        </select>
      </div>
    </div>

    <div class="table-responsive" style="max-height:560px; overflow-y:auto;">
      <table class="custom-table">
        <thead>
          <tr>
            <th style="width:45px; text-align:center;">NO</th>
            <th>SEKOLAH & KELAS</th>
            <th>NAMA SISWA & NIK</th>
            <th>JK</th>
            <th>ANTROPOMETRI</th>
            <th>VITAL & LAB</th>
            <th>ORGAN (GIGI/MATA/TELINGA)</th>
            <th>KEBUGARAN & PERILAKU</th>
            <th>STATUS</th>
            <th>RUJUKAN</th>
          </tr>
        </thead>
        <tbody>${tbody}</tbody>
      </table>
    </div>
    ${lpBuildPaginationBar('ausrem', total, page, pageSize)}
  `;
}

/* ==========================================================================
   4. LAPORAN REMATRI (SISWI PEREMPUAN SEKOLAH)
   ========================================================================== */

function lpIsFemale(r) {
  const jk = String(r.jk || r.jenis_kelamin || '').trim().toUpperCase();
  return jk === 'P' || jk === 'PEREMPUAN' || jk === 'WANITA';
}

function lpAnemiaStatus(hbVal) {
  const hb = lpNum(hbVal);
  if (!Number.isFinite(hb) || hb <= 0) return { checked: false, anemia: false, label: 'Belum Cek' };
  if (hb < 12) return { checked: true, anemia: true, label: `Anemia (${hb} g/dL)` };
  return { checked: true, anemia: false, label: `Normal (${hb} g/dL)` };
}

function getFilteredRematriData() {
  const search = lpVal('lpRemSearch').trim().toLowerCase();
  const jenjang = lpVal('lpRemJenjang');
  const sekolah = lpVal('lpRemSekolah');
  const kelas = lpVal('lpRemKelas');
  const tahun = lpVal('lpRemTahun');
  const anemiaFilter = lpVal('lpRemAnemia');
  const mensFilter = lpVal('lpRemMens');

  let list = lpGetSekolahList()
    .filter(lpIsFemale)
    .map(r => ({
      ...r,
      _anemia: lpAnemiaStatus(r.hb),
      _ttdCount: lpParseTtdCount(r.ttd_logs)
    }));

  if (jenjang) list = list.filter(r => lpSchoolLevel(r.sekolah) === jenjang);
  if (sekolah) list = list.filter(r => (r.sekolah || '') === sekolah);
  if (kelas) list = list.filter(r => (r.kelas || '') === kelas);
  if (tahun) list = list.filter(r => String(r.tahun_skrining || '2026') === tahun);

  if (anemiaFilter === 'anemia') list = list.filter(r => r._anemia.anemia);
  else if (anemiaFilter === 'normal') list = list.filter(r => r._anemia.checked && !r._anemia.anemia);
  else if (anemiaFilter === 'belum') list = list.filter(r => !r._anemia.checked);

  if (mensFilter === 'sudah') list = list.filter(r => String(r.menstruasi || '').toLowerCase().includes('sudah') || String(r.menstruasi || '').toLowerCase() === 'ya');
  else if (mensFilter === 'belum') list = list.filter(r => String(r.menstruasi || '').toLowerCase().includes('belum'));

  if (search) {
    list = list.filter(r =>
      String(r.nama || '').toLowerCase().includes(search) ||
      String(r.nik || '').toLowerCase().includes(search) ||
      String(r.sekolah || '').toLowerCase().includes(search)
    );
  }
  return list;
}

function renderLaporanRematri(container) {
  const prev = {
    search: lpVal('lpRemSearch'),
    jenjang: lpVal('lpRemJenjang'),
    sekolah: lpVal('lpRemSekolah'),
    kelas: lpVal('lpRemKelas'),
    tahun: lpVal('lpRemTahun'),
    anemia: lpVal('lpRemAnemia'),
    mens: lpVal('lpRemMens')
  };

  const rawFemale = lpGetSekolahList().filter(lpIsFemale);
  const sekolahOpts = lpGetUniqueSorted(rawFemale, r => r.sekolah);
  const kelasOpts = lpGetUniqueSorted(rawFemale, r => r.kelas);
  const tahunOpts = lpGetUniqueSorted(rawFemale, r => r.tahun_skrining || '2026');

  const data = getFilteredRematriData();
  const total = data.length;
  const checkedHb = data.filter(r => r._anemia.checked).length;
  const anemiaCount = data.filter(r => r._anemia.anemia).length;
  const ttdCount = data.filter(r => r._ttdCount > 0).length;

  const pageSize = laporanProgramState.pageSize;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(laporanProgramState.page.rematri || 1, totalPages);
  laporanProgramState.page.rematri = page;
  const slice = data.slice((page - 1) * pageSize, page * pageSize);

  const tbody = slice.length === 0
    ? `<tr><td colspan="10" style="text-align:center; padding:32px; color:#64748b;">Tidak ada data Rematri yang sesuai filter.</td></tr>`
    : slice.map((r, idx) => {
        const no = (page - 1) * pageSize + idx + 1;
        const anemiaBadge = r._anemia.anemia
          ? `<span class="badge" style="background:#fef2f2; color:#dc2626; border:1px solid #fecaca;">${lpEsc(r._anemia.label)}</span>`
          : r._anemia.checked
            ? `<span class="badge" style="background:#ecfdf5; color:#059669; border:1px solid #a7f3d0;">${lpEsc(r._anemia.label)}</span>`
            : `<span class="badge" style="background:#f1f5f9; color:#64748b; border:1px solid #cbd5e1;">Belum Cek</span>`;

        return `<tr>
          <td style="text-align:center;">${no}</td>
          <td><strong>${lpEsc(r.sekolah || '-')}</strong><br><small style="color:#64748b;">Kelas ${lpEsc(r.kelas || '-')}</small></td>
          <td><strong>${lpEsc(r.nama || '-')}</strong><br><small style="color:#64748b;">${lpEsc(r.nik || '-')}</small></td>
          <td>${lpEsc(r.tanggal_lahir || '-')}</td>
          <td>BB: ${lpEsc(r.bb || 0)} / TB: ${lpEsc(r.tb || 0)}<br><small style="color:#64748b;">IMT: ${lpEsc(r.imt || 0)} (${lpEsc(r.status_imt || '-')})</small></td>
          <td>${anemiaBadge}</td>
          <td>${lpEsc(r.menstruasi || '-')}</td>
          <td>${r._ttdCount > 0 ? `<span class="badge" style="background:#eff6ff; color:#2563eb; border:1px solid #bfdbfe;">${r._ttdCount}x TTD</span>` : '<span style="color:#94a3b8;">Belum</span>'}</td>
          <td>${lpEsc(r.status_kesehatan || '-')}</td>
          <td>${lpEsc(r.catatan_rujukan || '-')}</td>
        </tr>`;
      }).join('');

  container.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
      <div style="font-size:13px; color:#334155;">
        <strong>Laporan Rematri (Remaja Putri)</strong> — Siswi Perempuan (JK = P) dari CKG Sekolah
      </div>
      <div class="action-buttons-group">
        <button type="button" class="btn btn-emerald btn-sm" onclick="exportLaporanProgramXlsx('rematri')">
          <i class="bi bi-file-earmark-excel-fill"></i> Ekspor Excel Rematri
        </button>
        <button type="button" class="btn btn-secondary btn-sm" onclick="refreshLaporanProgramTab('rematri')">
          <i class="bi bi-arrow-clockwise"></i> Refresh
        </button>
      </div>
    </div>

    <div class="metric-cards-grid" style="margin-bottom:16px;">
      <div class="metric-card-solid bg-blue"><div class="metric-card-info"><span class="metric-card-title">TOTAL SISWI REMATRI</span><span class="metric-card-value">${total.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-person-hearts"></i></div></div>
      <div class="metric-card-solid bg-cyan"><div class="metric-card-info"><span class="metric-card-title">SUDAH CEK HB</span><span class="metric-card-value">${checkedHb.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-droplet-fill"></i></div></div>
      <div class="metric-card-solid bg-purple"><div class="metric-card-info"><span class="metric-card-title">ANEMIA (HB &lt; 12)</span><span class="metric-card-value">${anemiaCount.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-exclamation-triangle"></i></div></div>
      <div class="metric-card-solid bg-emerald"><div class="metric-card-info"><span class="metric-card-title">TERCATAT TTD</span><span class="metric-card-value">${ttdCount.toLocaleString('id-ID')}</span></div><div class="metric-card-icon"><i class="bi bi-capsule"></i></div></div>
    </div>

    <div class="filter-bar-box">
      <div class="filter-item" style="flex:1; min-width:190px;">
        <i class="bi bi-search"></i> Pencarian:
        <input type="text" id="lpRemSearch" class="filter-control" value="${lpEsc(prev.search)}" placeholder="Cari Nama Siswi / NIK / Sekolah..." style="width:100%;" oninput="laporanProgramState.page.rematri=1; renderLaporanProgramTab('rematri')">
      </div>
      <div class="filter-item">
        <i class="bi bi-building"></i> Jenjang:
        <select id="lpRemJenjang" class="filter-control" onchange="laporanProgramState.page.rematri=1; renderLaporanProgramTab('rematri')">
          <option value="" ${prev.jenjang === '' ? 'selected' : ''}>-- Semua Jenjang --</option>
          <option value="SD" ${prev.jenjang === 'SD' ? 'selected' : ''}>SD / MI</option>
          <option value="SMP" ${prev.jenjang === 'SMP' ? 'selected' : ''}>SMP / MTs</option>
          <option value="SMA" ${prev.jenjang === 'SMA' ? 'selected' : ''}>SMA / SMK / MA</option>
        </select>
      </div>
      <div class="filter-item">
        <i class="bi bi-mortarboard"></i> Sekolah:
        <select id="lpRemSekolah" class="filter-control" onchange="laporanProgramState.page.rematri=1; renderLaporanProgramTab('rematri')">${lpBuildOptions(sekolahOpts, '-- Semua Sekolah --', prev.sekolah)}</select>
      </div>
      <div class="filter-item">
        <i class="bi bi-tag"></i> Kelas:
        <select id="lpRemKelas" class="filter-control" onchange="laporanProgramState.page.rematri=1; renderLaporanProgramTab('rematri')">${lpBuildOptions(kelasOpts, '-- Semua Kelas --', prev.kelas)}</select>
      </div>
      <div class="filter-item">
        <i class="bi bi-calendar-year"></i> Tahun:
        <select id="lpRemTahun" class="filter-control" onchange="laporanProgramState.page.rematri=1; renderLaporanProgramTab('rematri')">${lpBuildOptions(tahunOpts, '-- Semua Tahun --', prev.tahun)}</select>
      </div>
      <div class="filter-item">
        <i class="bi bi-droplet"></i> Status HB:
        <select id="lpRemAnemia" class="filter-control" onchange="laporanProgramState.page.rematri=1; renderLaporanProgramTab('rematri')">
          <option value="" ${prev.anemia === '' ? 'selected' : ''}>-- Semua HB --</option>
          <option value="anemia" ${prev.anemia === 'anemia' ? 'selected' : ''}>Anemia (&lt; 12 g/dL)</option>
          <option value="normal" ${prev.anemia === 'normal' ? 'selected' : ''}>Normal (≥ 12 g/dL)</option>
          <option value="belum" ${prev.anemia === 'belum' ? 'selected' : ''}>Belum Cek HB</option>
        </select>
      </div>
      <div class="filter-item">
        <i class="bi bi-calendar-check"></i> Menstruasi:
        <select id="lpRemMens" class="filter-control" onchange="laporanProgramState.page.rematri=1; renderLaporanProgramTab('rematri')">
          <option value="" ${prev.mens === '' ? 'selected' : ''}>-- Semua --</option>
          <option value="sudah" ${prev.mens === 'sudah' ? 'selected' : ''}>Sudah</option>
          <option value="belum" ${prev.mens === 'belum' ? 'selected' : ''}>Belum</option>
        </select>
      </div>
    </div>

    <div class="table-responsive" style="max-height:560px; overflow-y:auto;">
      <table class="custom-table">
        <thead>
          <tr>
            <th style="width:45px; text-align:center;">NO</th>
            <th>SEKOLAH & KELAS</th>
            <th>NAMA SISWI & NIK</th>
            <th>TGL LAHIR</th>
            <th>ANTROPOMETRI</th>
            <th>HB / ANEMIA</th>
            <th>MENSTRUASI</th>
            <th>TTD</th>
            <th>STATUS</th>
            <th>RUJUKAN</th>
          </tr>
        </thead>
        <tbody>${tbody}</tbody>
      </table>
    </div>
    ${lpBuildPaginationBar('rematri', total, page, pageSize)}
  `;
}

/* ==========================================================================
   EXCEL EXPORT (XLSX)
   ========================================================================== */

function exportLaporanProgramXlsx(tabName) {
  if (typeof XLSX === 'undefined') {
    alert('Library Excel (XLSX) belum siap.');
    return;
  }

  let rows = [];
  let filename = `Laporan_${tabName}.xlsx`;
  const today = new Date().toISOString().split('T')[0];

  if (tabName === 'sekolah') {
    const data = getFilteredLaporanSekolahData();
    filename = `Laporan_CKG_Sekolah_${today}.xlsx`;
    rows = data.map((r, i) => ({
      No: i + 1,
      Sekolah: r.sekolah || '-',
      Kelas: r.kelas || '-',
      Tahun: r.tahun_skrining || '2026',
      Nama: r.nama || '-',
      NIK: r.nik || '-',
      JK: r.jk || '-',
      'Tgl Lahir': r.tanggal_lahir || '-',
      'No WhatsApp': r.no_whatsapp || '-',
      Alamat: r.alamat || '-',
      BB: r.bb || 0,
      TB: r.tb || 0,
      LP: r.lp || 0,
      IMT: r.imt || 0,
      'Status IMT': r.status_imt || '-',
      'TD Sistolik': r.td_sistolik || 0,
      'TD Diastolik': r.td_diastolik || 0,
      'Gula Darah': r.gula_darah || '-',
      HB: r.hb || '-',
      Telinga: r.telinga || '-',
      Gigi: r.gigi || '-',
      Mata: r.mata || '-',
      Kuku: r.kuku || '-',
      Kebugaran: r.kebugaran || '-',
      Menstruasi: r.menstruasi || '-',
      Merokok: r.merokok || '-',
      'Status Pemeriksaan': r.is_examined ? 'Sudah Diperiksa' : 'Belum Diperiksa',
      'Status Kesehatan': r.status_kesehatan || '-',
      'Catatan Rujukan': r.catatan_rujukan || '-',
      Petugas: r.petugas_entry || '-',
      'Tgl Entry': r.tanggal_entry || '-'
    }));
  } else if (tabName === 'ptm') {
    const mode = laporanProgramState.mode.ptm;
    const data = getFilteredPtmData();
    filename = `Laporan_PTM_${mode === 'umum' ? 'Umum' : 'Sekolah'}_${today}.xlsx`;
    rows = data.map((r, i) => mode === 'umum'
      ? {
          No: i + 1,
          'Tgl Entry': r.tanggal_entry || '-',
          Nama: r.nama || r.nama_pasien || '-',
          NIK: r.nik || '-',
          JK: r.jenis_kelamin || r.jk || '-',
          Usia: Number.isFinite(r._age) ? r._age : '-',
          Alamat: r.alamat || '-',
          'TD Sistolik': r.td_sistolik ?? r.sistol ?? '-',
          'TD Diastolik': r.td_diastolik ?? r.diastol ?? '-',
          'Gula Darah': r.gula_darah || '-',
          Kolesterol: r.kolesterol || '-',
          IMT: r.imt || '-',
          'Risiko PTM': r._ptm.hasRisk ? r._ptm.flags.join(', ') : 'Normal',
          Petugas: r.petugas_entry || '-'
        }
      : {
          No: i + 1,
          Sekolah: r.sekolah || '-',
          Kelas: r.kelas || '-',
          Nama: r.nama || '-',
          NIK: r.nik || '-',
          JK: r.jk || '-',
          'TD Sistolik': r.td_sistolik || '-',
          'TD Diastolik': r.td_diastolik || '-',
          'Gula Darah': r.gula_darah || '-',
          HB: r.hb || '-',
          IMT: r.imt || '-',
          'Status IMT': r.status_imt || '-',
          'Risiko PTM': r._ptm.hasRisk ? r._ptm.flags.join(', ') : 'Normal',
          'Status Kesehatan': r.status_kesehatan || '-'
        });
  } else if (tabName === 'merokok') {
    const mode = laporanProgramState.mode.merokok;
    const data = getFilteredMerokokData();
    filename = `Laporan_Merokok_${mode === 'umum' ? 'Umum' : 'Sekolah'}_${today}.xlsx`;
    rows = data.map((r, i) => mode === 'umum'
      ? {
          No: i + 1,
          'Tgl Entry': r.tanggal_entry || '-',
          Nama: r.nama || r.nama_pasien || '-',
          NIK: r.nik || '-',
          JK: r.jenis_kelamin || r.jk || '-',
          Usia: Number.isFinite(r._age) ? r._age : '-',
          Alamat: r.alamat || '-',
          'Status Merokok': r.merokok || 'Tidak',
          Petugas: r.petugas_entry || '-'
        }
      : {
          No: i + 1,
          Sekolah: r.sekolah || '-',
          Kelas: r.kelas || '-',
          Nama: r.nama || '-',
          NIK: r.nik || '-',
          JK: r.jk || '-',
          'Status Merokok': r.merokok || 'Tidak',
          'Jenis Rokok': r.jenis_rokok || '-',
          Intensitas: r.intensitas_merokok || '-',
          'Jumlah Batang': r.jumlah_batang || '-',
          Tahun: r.tahun_skrining || '2026'
        });
  } else if (tabName === 'ausrem') {
    const data = getFilteredAusremData();
    filename = `Laporan_Ausrem_Sekolah_${today}.xlsx`;
    rows = data.map((r, i) => ({
      No: i + 1,
      Sekolah: r.sekolah || '-',
      Kelas: r.kelas || '-',
      Nama: r.nama || '-',
      NIK: r.nik || '-',
      JK: r.jk || '-',
      BB: r.bb || 0,
      TB: r.tb || 0,
      LP: r.lp || 0,
      IMT: r.imt || 0,
      'Status IMT': r.status_imt || '-',
      'TD Sistolik': r.td_sistolik || 0,
      'TD Diastolik': r.td_diastolik || 0,
      'Gula Darah': r.gula_darah || '-',
      HB: r.hb || '-',
      Telinga: r.telinga || '-',
      Gigi: r.gigi || '-',
      Mata: r.mata || '-',
      Kuku: r.kuku || '-',
      Kebugaran: r.kebugaran || '-',
      Menstruasi: r.menstruasi || '-',
      Merokok: r.merokok || '-',
      'Status Kesehatan': r.status_kesehatan || '-',
      'Catatan Rujukan': r.catatan_rujukan || '-'
    }));
  } else if (tabName === 'rematri') {
    const data = getFilteredRematriData();
    filename = `Laporan_Rematri_Sekolah_${today}.xlsx`;
    rows = data.map((r, i) => ({
      No: i + 1,
      Sekolah: r.sekolah || '-',
      Kelas: r.kelas || '-',
      Nama: r.nama || '-',
      NIK: r.nik || '-',
      'Tgl Lahir': r.tanggal_lahir || '-',
      BB: r.bb || 0,
      TB: r.tb || 0,
      IMT: r.imt || 0,
      'Status IMT': r.status_imt || '-',
      'Kadar HB': r.hb || '-',
      'Status Anemia': r._anemia.label,
      Menstruasi: r.menstruasi || '-',
      'Jumlah TTD': r._ttdCount,
      'Status Kesehatan': r.status_kesehatan || '-',
      'Catatan Rujukan': r.catatan_rujukan || '-'
    }));
  }

  if (rows.length === 0) {
    if (typeof showToast === 'function') showToast('Tidak ada data untuk diekspor.', 'warning');
    return;
  }

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Laporan');
  XLSX.writeFile(wb, filename);
}

window.switchLaporanSubTab = switchLaporanSubTab;
window.setLaporanProgramMode = setLaporanProgramMode;
window.refreshLaporanProgramTab = refreshLaporanProgramTab;
window.changeLaporanProgramPage = changeLaporanProgramPage;
window.renderLaporanProgramTab = renderLaporanProgramTab;
window.exportLaporanProgramXlsx = exportLaporanProgramXlsx;
