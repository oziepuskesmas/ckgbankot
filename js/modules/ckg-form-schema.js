/**
 * APLIKASI INFO CKG - PUSKESMAS BANJARAN KOTA
 * Schema Pertanyaan Pemeriksaan CKG Per Kategori Usia & Jenis Kelamin
 * Sumber: Laporan Hasil Scan Portal Sehat Indonesiaku (sehatindonesiaku.kemkes.go.id)
 * Unit: Puskesmas Banjaran Kota | Tanggal Scan: 08 Desember 2026
 */

(function (global) {
  'use strict';

  // Helper pembuat objek pertanyaan ringkas
  const q = (code, label, type, required, extra = {}) => ({
    code,
    label,
    type, // 'radio' | 'number' | 'dropdown'
    required: !!required,
    ...extra
  });

  // Saran datalist Kemenkes untuk field bertipe dropdown (tetap bisa ketik manual)
  const CKG_DROPDOWN_SUGGESTIONS = {
    PPM00000494: ['Tidak Ada / Normal', 'Kramer 1', 'Kramer 2', 'Kramer 3', 'Kramer 4', 'Kramer 5'],
    PPM00000737: ['Tidak Ada / Normal', 'Kramer 1', 'Kramer 2', 'Kramer 3', 'Kramer 4', 'Kramer 5'],
    PPM00000703: ['Normal (Derajat 4 - 7)', 'Pucat / Abnormal (Derajat 1 - 3)'],
    PPM00000051: ['Sesuai Usia', 'Ada Penyimpangan / Perlu Rujukan'],
    PPM00000095: ['Normal', 'Curiga Gangguan Penglihatan / Perlu Rujukan'],
    PPM00000043: ['Sesuai Umur (S)', 'Meragukan (M)', 'Penyimpangan (P)'],
    PPM00000387: ['Tidak ada kontak', 'Kontak serumah', 'Kontak erat'],
    PPM00000493: ['Tidak dilakukan', 'TCM (Tes Cepat Molekuler)', 'Mikroskopis BTA', 'Foto Toraks', 'Mantoux Test / TST', 'IGRA'],
    PPM00000504: ['Tidak dilakukan', 'TCM (Tes Cepat Molekuler)', 'Mikroskopis BTA', 'Foto Toraks', 'Lainnya'],
    PPM00000067: ['SADANIS', 'USG Payudara', 'SADANIS + USG Payudara', 'Tidak Dilakukan'],
    PPM00000082: ['Normal', 'Benjolan / Curiga Kelainan Jinak', 'Curiga Keganasan / Kanker Payudara', 'Tidak Dilakukan'],
    PPM00000146: ['0 - Tidak terkendali/tak teratur (perlu pencahar)', '1 - Kadang-kadang tak terkendali (1x/minggu)', '2 - Terkendali teratur'],
    PPM00000148: ['0 - Tak terkendali/pakai kateter', '1 - Kadang-kadang tak terkendali (hanya 1x/24 jam)', '2 - Mandiri'],
    PPM00000150: ['0 - Butuh pertolongan orang lain', '1 - Mandiri'],
    PPM00000154: ['0 - Tidak mampu', '1 - Perlu ditolong memotong makanan', '2 - Mandiri'],
    PPM00000155: ['0 - Tidak mampu', '1 - Perlu banyak bantuan untuk bisa duduk (2 orang)', '2 - Bantuan minimal (1 orang)', '3 - Mandiri'],
    PPM00000156: ['0 - Tidak mampu', '1 - Bisa pindah dengan kursi roda', '2 - Berjalan dengan bantuan 1 orang', '3 - Mandiri'],
    PPM00000157: ['0 - Tergantung orang lain', '1 - Sebagian dibantu', '2 - Mandiri'],
    PPM00000158: ['0 - Tidak mampu', '1 - Butuh pertolongan', '2 - Mandiri'],
    PPM00000159: ['0 - Tergantung orang lain', '1 - Mandiri'],
    PPM00000116: ['Ya, berubah', 'Tidak berubah', 'Tidak tahu'],
    PPM00000117: ['Ya, berubah', 'Tidak berubah', 'Tidak tahu'],
    PPM00000118: ['Ya, berubah', 'Tidak berubah', 'Tidak tahu'],
    PPM00000119: ['Ya, berubah', 'Tidak berubah', 'Tidak tahu'],
    PPM00000120: ['Ya, berubah', 'Tidak berubah', 'Tidak tahu'],
    PPM00000121: ['Ya, berubah', 'Tidak berubah', 'Tidak tahu'],
    PPM00000123: ['Ya, berubah', 'Tidak berubah', 'Tidak tahu'],
    PPM00000124: ['Ya, berubah', 'Tidak berubah', 'Tidak tahu'],
    PPM00000125: ['Bertahan 10 detik (Skor 1)', 'Tidak bertahan 10 detik (Skor 0)', 'Tidak dilakukan'],
    PPM00000131: ['0 - Asupan makan sangat berkurang', '1 - Asupan makan agak berkurang', '2 - Asupan makan tidak berkurang'],
    PPM00000134: ['0 - Penurunan BB > 3 kg', '1 - Tidak tahu', '2 - Penurunan BB 1 - 3 kg', '3 - Tidak ada penurunan BB'],
    PPM00000136: ['0 - Terbatas di tempat tidur atau kursi', '1 - Mampu bangun dari tempat tidur/kursi tapi tidak bepergian keluar rumah', '2 - Mampu bepergian keluar rumah'],
    PPM00000138: ['0 - Demensia berat atau depresi berat', '1 - Demensia ringan', '2 - Tidak ada masalah psikologis'],
    PPM00000140: ['0 - IMT < 19', '1 - IMT 19 hingga < 21', '2 - IMT 21 hingga < 23', '3 - IMT >= 23'],
    PPM00000143: ['0 - Lingkar betis < 31 cm', '3 - Lingkar betis >= 31 cm']
  };

  // =========================================================================
  // DEFINISI FORM REUSABLE (EXACT SCAN PORTAL SEHAT INDONESIAKU)
  // =========================================================================
  const F = {
    // --- BAYI (0-5 & 6-11 BULAN) ---
    bayi_hep_b: {
      id: 'bayi_hep_b',
      title: 'Riwayat Imunisasi Hepatitis B',
      source: 'Nakes',
      questions: [
        q('PPM00000762', 'Apakah anak sudah mendapatkan imunisasi Hepatitis B saat bayi?', 'radio', true, {
          options: ['Sudah', 'Belum']
        })
      ]
    },
    bayi_berat_lahir: {
      id: 'bayi_berat_lahir',
      title: 'Berat Lahir',
      source: 'Nakes',
      questions: [
        q('PPM00000016', 'Berat Lahir', 'number', true, { placeholder: 'Isi hasil penimbangan saat lahir (gram)' }),
        q('PPM00000033', 'Berat Badan Saat Ini (usia > 24 jam)', 'number', false, { placeholder: 'isikan hasil penimbangan pada usia > 24 jam (gram)' })
      ]
    },
    bayi_pjb: {
      id: 'bayi_pjb',
      title: 'Pemeriksaan Jantung Bawaan',
      source: 'Nakes',
      questions: [
        q('PPM00000038', 'Pemeriksaan PJB - Tangan kanan (Oksimeter)', 'number', true, { placeholder: 'isikan hasil pemeriksaan pulse oksimetri pada tangan kanan (%)' }),
        q('PPM00000047', 'Pemeriksaan PJB - Kaki', 'number', true, { placeholder: 'isikan hasil pemeriksaan Pulse Oksimetri pada kaki (%)' })
      ]
    },
    bayi_darah_tumit: {
      id: 'bayi_darah_tumit',
      title: '1. Pengambilan Darah Tumit',
      source: 'Nakes',
      questions: [
        q('PPM00000225', 'Pengambilan Darah Tumit', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    bayi_hasil_shk: {
      id: 'bayi_hasil_shk',
      title: '2. Hasil Pemeriksaan SHK, G6PD, HAK',
      source: 'Nakes',
      questions: [
        q('PPM00000226', 'Skrining Hipotiroid Kongenital - Hasil pemeriksaan laboratorium (m[IU]/L)', 'radio', false, { options: ['Positif', 'Negatif'] }),
        q('PPM00000024', 'Skrining Defisiensi G6PD - hasil pemeriksaan laboratorium (U/dL)', 'radio', false, { options: ['Positif', 'Negatif'] }),
        q('PPM00000032', 'Skrining Hiperplasia Adrenal Kongenital (HAK) - hasil pemeriksaan laboratorium', 'radio', false, { options: ['Positif', 'Negatif'] })
      ]
    },
    bayi_konfirmasi_shk: {
      id: 'bayi_konfirmasi_shk',
      title: '3. Tes Konfirmasi Pemeriksaan SHK, G6PD, HAK',
      source: 'Nakes',
      questions: [
        q('PPM00000228', 'Apakah dilakukan tes konfirmasi SHK (hanya untuk TSH > 20)', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000231', 'Apakah dilakukan tes konfirmasi Defisiensi G6PD?', 'radio', false, { options: ['Ya', 'Tidak'] }),
        q('PPM00000233', 'Apakah dilakukan tes konfirmasi skrining HAK?', 'radio', false, { options: ['Ya', 'Tidak'] })
      ]
    },
    bayi_edukasi_kuning: {
      id: 'bayi_edukasi_kuning',
      title: 'Edukasi Warna Kulit dan Tinja Bayi',
      source: 'Nakes',
      questions: [
        q('PPM00000036', 'Apakah dilakukan edukasi skrining bayi kuning dan warna tinja bayi?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    bayi_kramer: {
      id: 'bayi_kramer',
      title: 'Hasil Kramer pada Bayi Kuning',
      source: 'Nakes',
      questions: [
        q('PPM00000494', 'Berapa Hasil Kramer pada Bayi Kuning?', 'dropdown', true, { placeholder: 'Pilih atau ketik hasil Kramer' })
      ]
    },
    bayi_warna_tinja: {
      id: 'bayi_warna_tinja',
      title: 'Penilaian Warna Kulit dan Warna Tinja (14-28 hari)',
      source: 'Nakes',
      questions: [
        q('PPM00000212', 'Tanggal Pemeriksaan', 'date', true, {
          dateFormat: 'ddmmyyyy',
          hint: 'Pilih dari kalender — otomatis tersimpan dalam format Portal Sehat Indonesiaku (DDMMYYYY, cth: 05122025).'
        }),
        q('PPM00000737', 'Berapa Hasil Kramer pada Bayi Kuning?', 'dropdown', true, { placeholder: 'Pilih atau ketik hasil Kramer' }),
        q('PPM00000703', 'Berapa hasil derajat penilaian warna tinja bayi?', 'dropdown', true, { placeholder: 'Pilih atau ketik derajat warna tinja' })
      ]
    },

    // --- BALITA / ANAK SHARED ---
    demografi_anak: {
      id: 'demografi_anak',
      title: 'Demografi Anak',
      source: 'Mandiri',
      questions: [
        q('PPM00000299', 'Apakah Anda penyandang disabilitas?', 'radio', true, { options: ['Non disabilitas', 'Penyandang disabilitas'] })
      ]
    },
    imunisasi_balita: {
      id: 'imunisasi_balita',
      title: 'Riwayat Imunisasi Rutin Balita',
      menu: 'Status Imunisasi Rutin Balita',
      source: 'Mandiri',
      questions: [
        q('PPM00000508', 'Apakah anak pernah memperoleh imunisasi saat usia 0 sd 24 bulan', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    fr_gula_anak: {
      id: 'fr_gula_anak',
      title: 'Faktor Risiko Gula Darah Anak',
      source: 'Mandiri',
      questions: [
        q('PPM00000567', 'Apakah Anak Anda pernah dinyatakan diabetes atau kencing manis oleh Dokter?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000240', 'Apakah anak bapak/ibu sering merasa sangat lapar dan makan lebih banyak dari biasanya?', 'radio', true, { options: ['Iya', 'Tidak'] }),
        q('PPM00000241', 'Apakah anak bapak/ibu sering merasa haus meskipun sudah banyak minum?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000244', 'Apakah anak bapak/ibu tetap mengalami penurunan berat badan meskipun nafsu makan meningkat?', 'radio', true, { options: ['Iya', 'Tidak'] }),
        q('PPM00000245', 'Apakah bapak/ibu atau anggota keluarga lainnya (saudara kandung) yang pernah di diagnosis Kencing Manis oleh Dokter?', 'radio', true, { options: ['Iya', 'Tidak'] })
      ]
    },
    gula_darah_anak: {
      id: 'gula_darah_anak',
      title: 'Pemeriksaan Gula Darah Anak',
      source: 'Nakes',
      questions: [
        q('PPM00000567', 'Apakah Anak Anda pernah dinyatakan diabetes atau kencing manis oleh Dokter?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000607', 'Gula Darah Sewaktu (GDS)', 'number', true, {
          placeholder: 'mg/dL',
          hint: 'Isi sesuai hasil pemeriksaan. Untuk usia 3-12 dan 14 tahun serta siswa kelas 8-9 pastikan pemeriksaan & pencatatan hanya dilakukan pada anak yang "Berisiko DM" dari kuesioner mandiri. Dan lakukan pemeriksaan pada semua anak yang "Memiliki Riwayat DM hasil diagnosis dokter".'
        })
      ]
    },
    kusta: {
      id: 'kusta',
      title: 'Pemeriksaan Penyakit Kusta',
      source: 'Nakes',
      questions: [
        q('PPM00000585', 'Apakah tubuh anda ada bercak kulit putih atau merah yang tidak/kurang rasa/ kebal saat disentuh panas/dingin, tidak gatal/ tidak nyeri?', 'radio', true, {
          options: ['Kusta', 'Bukan kusta', 'Meragukan', 'Tidak Ada']
        })
      ]
    },
    frambusia: {
      id: 'frambusia',
      title: 'Pemeriksaan Penyakit Frambusia (untuk daerah endemis atau berisiko frambusia)',
      source: 'Nakes',
      questions: [
        q('PPM00000587', 'Apakah ada papul/nodul/ulkus/krusta papiloma?', 'radio', true, {
          options: ['Suspek frambusia', 'Bukan frambusia', 'Tidak Ada']
        })
      ]
    },
    skabies: {
      id: 'skabies',
      title: 'Pemeriksaan Penyakit Skabies',
      source: 'Nakes',
      questions: [
        q('PPM00000593', 'Apakah ada koreng/ruam/bentol/kudis bergerombol yang gatal terutama di malam hari walaupun sudah diberi bedak atau lotion?', 'radio', true, {
          options: ['Skabies', 'Meragukan', 'Bukan Skabies', 'Tidak Ada']
        })
      ]
    },
    telinga_mata_1_2: {
      id: 'telinga_mata_1_2',
      title: 'Skrining Telinga dan Mata (1-2 tahun)',
      source: 'Nakes',
      questions: [
        q('PPM00000591', 'Apakah ditemukan serumen impaksi?', 'radio', true, { options: ['Tidak ada serumen impaksi', 'Ada serumen impaksi'] }),
        q('PPM00000589', 'Apakah ditemukan infeksi telinga?', 'radio', true, { options: ['Tidak ada infeksi telinga', 'Ada infeksi telinga'] }),
        q('PPM00000051', 'Hasil Tes Daya Dengar', 'dropdown', true, { placeholder: 'Pilih atau ketik hasil Tes Daya Dengar' }),
        q('PPM00000592', 'Apakah ditemukan selaput mata merah atau kornea keruh atau kelopak mata ada benjolan atau susah berkedip atau posisi bola mata juling atau pupil putih?', 'radio', true, { options: ['Normal', 'Curiga kelainan mata'] }),
        q('PPM00000078', 'Masukkan hasil pemeriksaan pupil putih', 'radio', true, { options: ['Normal', 'Curiga kelainan pupil putih pada anak'] })
      ]
    },
    telinga_mata_balita: {
      id: 'telinga_mata_balita',
      title: 'Skrining Telinga dan Mata - Balita dan Anak Prasekolah',
      source: 'Nakes',
      questions: [
        q('PPM00000051', 'Hasil Tes Daya Dengar', 'dropdown', true, { placeholder: 'Pilih atau ketik hasil Tes Daya Dengar' }),
        q('PPM00000095', 'Hasil pemeriksaan Tes Daya Lihat', 'dropdown', true, { placeholder: 'Pilih atau ketik hasil Tes Daya Lihat' }),
        q('PPM00000591', 'Apakah ditemukan serumen impaksi?', 'radio', true, { options: ['Tidak ada serumen impaksi', 'Ada serumen impaksi'] }),
        q('PPM00000589', 'Apakah ditemukan infeksi telinga?', 'radio', true, { options: ['Tidak ada infeksi telinga', 'Ada infeksi telinga'] }),
        q('PPM00000592', 'Apakah ditemukan selaput mata merah atau kornea keruh atau kelopak mata ada benjolan atau susah berkedip atau posisi bola mata juling atau pupil putih?', 'radio', true, { options: ['Normal', 'Curiga kelainan mata'] })
      ]
    },
    pertumbuhan_balita: {
      id: 'pertumbuhan_balita',
      title: 'Skrining Pertumbuhan - Balita dan Anak Prasekolah 1-5 Tahun',
      source: 'Nakes',
      questions: [
        q('PPM00000724', 'Berat Badan Balita', 'number', true, { placeholder: 'Isi sesuai hasil penimbangan dalam kilogram', step: '0.1' }),
        q('PPM00000086', 'Pengukuran Tinggi Badan (cm)', 'number', true, { placeholder: 'Isi sesuai hasil pengukuran tinggi badan dalam cm', step: '0.1' }),
        q('PPM00000696', 'Posisi Pengukuran', 'radio', true, { options: ['Berdiri', 'Telentang'] }),
        q('PPM00000110', 'Pilih Status Lingkar Kepala', 'radio', true, { options: ['Makrosefali', 'Normal', 'Mikrosefali'] })
      ]
    },
    gizi_anak_sekolah: {
      id: 'gizi_anak_sekolah',
      title: 'Gizi Anak Sekolah',
      source: 'Nakes',
      questions: [
        q('PPM00000319', 'Berat Badan', 'number', true, { placeholder: 'dalam kg', step: '0.1' }),
        q('PPM00000333', 'Tinggi Badan', 'number', true, { placeholder: 'dalam cm', step: '0.1' })
      ]
    },
    kpsp: {
      id: 'kpsp',
      title: 'Kuesioner Pra Skrining Perkembangan (KPSP)',
      source: 'Nakes',
      questions: [
        q('PPM00000043', 'Hasil pemeriksaan KPSP', 'dropdown', true, { placeholder: 'Pilih atau ketik hasil KPSP' })
      ]
    },
    mchat_1: {
      id: 'mchat_1',
      title: 'M-CHAT - 1. Penapisan',
      source: 'Nakes',
      questions: [
        q('PPM00000217', 'Apakah anak Anda memiliki satu atau lebih kondisi berikut ini: 1) Masalah interaksi dengan orang lain seperti kontak mata tidak adekuat; 2) Masalah bahasa dan bicara seperti kosakata bermakna kurang dari 50 dan anak belum mampu merangkai kata, belum bisa menunjuk sesuatu, belum paham instruksi sederhana, atau bicara bahasa planet; 3) Memiliki perilaku berulang tanpa tujuan atau perilaku aneh seperti senang melihat benda berputar, menjejerkan mainan, gerakan stereotipik (flapping, clapping, body rocking), preokupasi terhadap suatu benda, masalah sensoris', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    mchat_2: {
      id: 'mchat_2',
      title: 'M-CHAT 2. Lanjutan jika terindikasi terlambat bicara, ada gangguan komunikasi atau interaksi sosial dan perilaku yang berulang-ulang',
      source: 'Nakes',
      questions: [
        q('PPM00000083', 'Masukkan hasil M-CHAT-REVISED', 'number', false, { placeholder: 'Skor M-CHAT-R' })
      ]
    },
    kmpe_gpph_penapisan: {
      id: 'kmpe_gpph_penapisan',
      title: 'Penapisan KMPE dan GPPH',
      source: 'Nakes',
      questions: [
        q('PPM00000219', 'Apakah anak Anda memiliki satu atau lebih kondisi berikut ini: 1) Sering tantrum (mengganggu aktivitas sehari-hari); 2) Mudah menangis atau marah tanpa alasan yang jelas; 3) memukul, menggigit atau mendorong orang lain tanpa alasan yang jelas; 4) Perubahan emosi/perilaku yang menimbulkan gangguan', 'radio', true, { options: ['Pemeriksaan lanjutan', 'Normal'] }),
        q('PPM00000220', 'Apakah anak Anda memiliki satu atau lebih kondisi berikut ini: 1) Anak tidak bisa duduk tenang; 2) Anak selalu bergerak tanpa tujuan dan tanpa mengenal lelah; 3) Suasana hati sangat mudah berubah; 4) Emosi anak meledak-ledak/impulsif', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    kmpe_hasil: {
      id: 'kmpe_hasil',
      title: 'Kuesioner Masalah Perilaku dan Emosional (KMPE) - Jika terindikasi memiliki masalah perilaku dan emosi',
      source: 'Nakes',
      questions: [
        q('PPM00000073', 'Hasil pemeriksaan KMPE', 'radio', false, { options: ["Tidak ada jawaban 'Ya'", "Ada 1 jawaban 'Ya'", "Ada 2 jawaban 'Ya'"] })
      ]
    },
    gpph_hasil: {
      id: 'gpph_hasil',
      title: 'Kuesioner Gangguan Pemusatan Perhatian dan Hiperaktivitas (GPPH) - bila ada indikasi',
      source: 'Nakes',
      questions: [
        q('PPM00000246', 'Hasil Pemeriksaan Kuesioner GPPH', 'radio', true, { options: ['Nilai total < 13', 'Nilai total < 13, namun pemeriksa merasa ragu', 'Nilai total ≥ 13'] })
      ]
    },
    gigi_anak: {
      id: 'gigi_anak',
      title: 'Pemeriksaan Gigi - Anak',
      source: 'Nakes',
      questions: [
        q('PPM00000393', 'Berapa jumlah gigi karies?', 'radio', true, { options: ['Tidak ada', '1', '2', '3', '>3'] })
      ]
    },
    tb_xray_anak: {
      id: 'tb_xray_anak',
      title: 'Faktor Risiko dan Skrining X-Ray TB (Anak 1-9 tahun)',
      source: 'Nakes',
      questions: [
        q('PPM00000693', 'Apakah anak Anda pernah atau sedang mengalami batuk yang tidak sembuh-sembuh?', 'radio', true, { options: ['Ya, lebih dari 2 minggu', 'Ya, kurang dari 2 minggu', 'Tidak batuk'] }),
        q('PPM00000467', 'Apakah berat badan anak Anda turun tanpa penyebab jelas/ BB tidak naik dalam 2 bulan sebelumnya/ nafsu makan turun?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000468', 'Apakah anak anda mengalami demam hilang timbul tanpa sebab yang jelas lebih dari 2 minggu?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000469', 'Apakah anak Anda mengalami lesu atau malaise, anak kurang aktif bermain?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000470', 'Apakah pasien memiliki pembesaran kelenjar getah bening?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000495', 'Apakah dilakukan pemeriksaan radiografi toraks?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    tb_anak: {
      id: 'tb_anak',
      title: 'Pemeriksaan Tuberkulosis (Anak)',
      source: 'Nakes',
      questions: [
        q('PPM00000387', 'Apakah anda ada kontak dengan pasien Tuberkulosis (TBC)?', 'dropdown', true, { placeholder: 'Pilih atau ketik status kontak TBC' }),
        q('PPM00000493', 'Metode Pemeriksaan (untuk terduga TB)', 'dropdown', true, { placeholder: 'Pilih atau ketik metode pemeriksaan TB' })
      ]
    },
    hb_balita: {
      id: 'hb_balita',
      title: 'Rapid Test Hemoglobin - Balita',
      source: 'Nakes',
      questions: [
        q('PPM00000030', 'Hasil Pemeriksaan Rapid Test Hb Balita', 'number', true, { placeholder: '(dalam gr/dL)', step: '0.1' })
      ]
    },
    talasemia_balita: {
      id: 'talasemia_balita',
      title: 'Skrining Lanjutan Talasemia - Balita dan Anak Prasekolah',
      source: 'Nakes',
      questions: [
        q('PPM00000162', 'Hasil Pemeriksaan Hemoglobin (Hb) dalam g/dL', 'number', true, { placeholder: 'g/dL', step: '0.1' }),
        q('PPM00000018', 'Hasil Pemeriksaan MCV', 'number', true, { placeholder: 'Isi Hasil Pemeriksaan MCV', step: '0.1' }),
        q('PPM00000045', 'Hasil Pemeriksaan MCH', 'number', true, { placeholder: 'Isi Hasil Pemeriksaan MCH', step: '0.1' }),
        q('PPM00000052', 'Hasil Pemeriksaan Eritrosit / RBC Count', 'number', true, { placeholder: 'Isi Hasil Pemeriksaan Eritrosit / RBC Count', step: '0.01' })
      ]
    },

    // --- ANAK SEKOLAH & REMAJA (7-17 TAHUN) ---
    aktivitas_fisik_anak: {
      id: 'aktivitas_fisik_anak',
      title: 'Kuesioner Tingkat Aktivitas Fisik - Tingkat Aktivitas Fisik',
      menu: 'Tingkat Aktivitas Fisik',
      source: 'Mandiri',
      questions: [
        q('PPM00000382', 'Dalam 7 hari terakhir, berapa hari Anda aktif secara fisik dalam waktu total selama minimal 60 menit sehari?', 'number', true, { placeholder: 'Diisi jumlah hari aktif secara fisik' }),
        q('PPM00000385', 'Biasanya dalam satu minggu, berapa hari Anda aktif secara fisik dalam waktu total selama minimal 60 menit sehari?', 'number', true, { placeholder: 'Diisi jumlah hari aktif aktivitas fisik' })
      ]
    },
    fr_tb_mandiri: {
      id: 'fr_tb_mandiri',
      title: 'Faktor Risiko TB - Dewasa & Lansia',
      menu: 'Faktor Risiko TB - Mandiri',
      source: 'Mandiri',
      questions: [
        q('PPM00000477', 'Apakah Anda pernah atau sedang mengalami batuk yang tidak sembuh-sembuh?', 'radio', true, { options: ['Ya, lebih dari 2 minggu', 'Ya, kurang dari 2 minggu', 'Tidak batuk'] })
      ]
    },
    rokok_anak: {
      id: 'rokok_anak',
      title: 'Perilaku Merokok - Anak Sekolah',
      menu: 'Perilaku Merokok',
      source: 'Mandiri',
      questions: [
        q('PPM00000183', 'Apakah Anda merokok dalam setahun terakhir ini?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000218', 'Apakah Anda terpapar asap rokok atau menghirup asap rokok dari orang lain dalam sebulan terakhir?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    cemas_remaja: {
      id: 'cemas_remaja',
      title: 'Gejala Cemas Remaja',
      menu: 'Kesehatan Jiwa',
      source: 'Mandiri',
      questions: [
        q('PPM00000321', 'Dalam 2 minggu terakhir, saya sering merasa khawatir atau tidak tenang, tegang, deg-degan dan gelisah terutama terhadap hal-hal negatif atau yang belum tentu terjadi.', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000325', 'Dalam 2 minggu terakhir, Saya berpikir berlebihan dan tidak bisa mengendalikan diri, terutama terhadap hal-hal negatif atau yang belum tentu terjadi', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000329', 'Dalam 2 minggu terakhir, Saya sulit tidur dan berkonsentrasi terutama saat memikirkan hal-hal negatif yang belum tentu terjadi', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    depresi_remaja: {
      id: 'depresi_remaja',
      title: 'Gejala Depresi Remaja',
      menu: 'Kesehatan Jiwa',
      source: 'Mandiri',
      questions: [
        q('PPM00000343', 'Dalam 2 minggu terakhir, saya sering merasa sedih atau tertekan padahal tidak ada penyebab yang jelas.', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000345', 'Dalam 2 minggu terakhir, saya tidak tertarik lagi dengan kegiatan atau hal-hal yang biasanya saya suka.', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000347', 'Dalam 2 minggu terakhir, saya merasa sering capek, sulit tidur, dan sulit fokus saat belajar atau melakukan kegiatan.', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    kelayakan_kebugaran: {
      id: 'kelayakan_kebugaran',
      title: 'Kelayakan Tes Kebugaran',
      source: 'Mandiri',
      questions: [
        q('PPM00000328', 'Apakah dokter pernah menyatakan bahwa Anda memiliki masalah pada tulang dan sendi seperti arthritis?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000352', 'Apakah dokter pernah menyatakan bahwa Anda memiliki masalah pada jantung dan bahwa anda hanya bisa melakukan aktivitas fisik sesuai anjuran dokter?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000354', 'Apakah Anda menderita asma atau pernah terserang asma saat melakukan latihan fisik?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000357', 'Apakah Anda pernah kehilangan kesadaran, sakit kepala parah, atau pingsan?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    kespro_putri: {
      id: 'kespro_putri',
      title: 'Kesehatan Reproduksi Putri - Anak Sekolah',
      menu: 'Kesehatan Reproduksi',
      source: 'Mandiri',
      genderOnly: 'P',
      questions: [
        q('PPM00000304', 'Apakah sudah mengalami menstruasi?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000306', 'Apakah pernah mengalami keputihan?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000307', 'Apakah pernah mengalami gatal-gatal di kemaluan?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    talasemia_mandiri: {
      id: 'talasemia_mandiri',
      title: 'Talasemia',
      menu: 'Faktor Risiko Talasemia',
      source: 'Mandiri',
      questions: [
        q('PPM00000208', 'Apakah ayah, ibu, atau saudara kandung Anda ada yang didiagnosa talasemia (mayor) oleh dokter atau harus menjalani tranfusi darah rutin?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000209', 'Apakah ayah, ibu, atau saudara kandung Anda pernah dinyatakan oleh dokter memiliki pembawa sifat atau karier Talasemia?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    fr_hepatitis_remaja: {
      id: 'fr_hepatitis_remaja',
      title: 'Faktor Risiko Hepatitis SMP dan SMA',
      menu: 'Faktor Risiko Hepatitis Remaja',
      source: 'Mandiri',
      questions: [
        q('PPM00000176', 'Apakah Anda pernah menjalani tes untuk Hepatitis B dan mendapatkan hasil positif?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000177', 'Apakah Anda memiliki ibu kandung/saudara sekandung yang menderita Hepatitis B?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000178', 'Apakah anda pernah berhubungan seksual berisiko/tanpa pengaman dengan bukan pasangan suami/istri?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000179', 'Apakah Anda pernah menerima transfusi darah sebelumnya?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000180', 'Apakah Anda pernah menjalani cuci darah atau hemodialisis?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000181', 'Apakah Anda pernah menggunakan narkoba, obat terlarang, atau bahan adiktif lainnya dengan cara disuntik?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000182', 'Apakah Anda adalah orang dengan HIV (ODHIV)?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000221', 'Apakah Anda pernah mendapatkan pengobatan Hepatitis C dan tidak sembuh?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    fr_malaria: {
      id: 'fr_malaria',
      title: 'Faktor Risiko Malaria',
      source: 'Mandiri',
      questions: [
        q('PPM00000314', 'Apakah terdapat salah satu atau lebih gejala seperti; demam, sakit kepala, dan menggigil?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000320', 'Apakah pernah sakit malaria dan obat tidak habis diminum?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000330', 'Apakah ada orang sakit malaria di wilayah tempat tinggal (di rumah atau tetangga sekitar rumah)?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000690', 'Apakah anda tinggal atau ada riwayat kedatangan dari daerah berisiko tinggi malaria selama 1 bulan terakhir?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    kebugaran_anak: {
      id: 'kebugaran_anak',
      title: 'Hasil Pemeriksaan Kebugaran Jasmani Anak',
      source: 'Nakes',
      questions: [
        q('PPM00000392', 'Hasil pemeriksaan kebugaran jasmani anak', 'radio', true, { options: ['Baik sekali', 'Baik', 'Cukup', 'Kurang', 'Kurang sekali'] })
      ]
    },
    kadar_co: {
      id: 'kadar_co',
      title: 'Pemeriksaan Kadar CO (Hanya Diisi Apabila Merokok atau Terpapar Asap Rokok)',
      source: 'Nakes',
      questions: [
        q('PPM00000545', 'Kadar CO Pernapasan', 'number', false, { placeholder: 'isi dengan hasil pengukuran kadar CO pernapasan (dalam ppm)', step: '0.1' })
      ]
    },
    telinga_mata_sekolah: {
      id: 'telinga_mata_sekolah',
      title: 'Skrining Telinga dan Mata - Anak Sekolah',
      menu: 'Skrining Telinga dan Mata - Anak Sekolah Belum Pemeriksaan',
      source: 'Nakes',
      questions: [
        q('PPM00000308', 'Apakah ada gangguan pendengaran di telinga kanan?', 'radio', true, { options: ['Normal', 'Ada indikasi gangguan pendengaran'] }),
        q('PPM00000412', 'Apakah ada gangguan pendengaran di telinga kiri?', 'radio', true, { options: ['Normal', 'Ada indikasi gangguan pendengaran'] }),
        q('PPM00000324', 'Apakah ada serumen impaksi di telinga kanan?', 'radio', true, { options: ['Tidak ada serumen impaksi', 'Ada serumen impaksi'] }),
        q('PPM00000413', 'Apakah ada serumen impaksi di telinga kiri?', 'radio', true, { options: ['Tidak ada serumen impaksi', 'Ada serumen impaksi'] }),
        q('PPM00000349', 'Apakah ada infeksi di telinga kanan?', 'radio', true, { options: ['Tidak ada infeksi telinga', 'Ada infeksi telinga'] }),
        q('PPM00000414', 'Apakah ada infeksi di telinga kiri?', 'radio', true, { options: ['Tidak ada infeksi telinga', 'Ada infeksi telinga'] }),
        q('PPM00000379', 'Apakah ditemukan selaput mata merah atau kornea keruh atau kelopak mata ada benjolan atau susah berkedip atau posisi bola mata juling atau pupil putih pada mata kanan?', 'radio', true, { options: ['Normal', 'Curiga kelainan mata'] }),
        q('PPM00000416', 'Apakah ditemukan selaput mata merah atau kornea keruh atau kelopak mata ada benjolan atau susah berkedip atau posisi bola mata juling atau pupil putih pada mata kiri?', 'radio', true, { options: ['Normal', 'Curiga kelainan mata'] }),
        q('PPM00000371', 'Hasil skrining tajam penglihatan mata kanan', 'radio', true, { options: ['Normal (visus 6/6 - 6/9)', 'Ada indikasi gangguan penglihatan (visus < 6/9)'] }),
        q('PPM00000415', 'Hasil skrining tajam penglihatan mata kiri', 'radio', true, { options: ['Normal (visus 6/6 - 6/9)', 'Ada indikasi gangguan penglihatan (visus < 6/9)'] }),
        q('PPM00000384', 'Apakah menggunakan kacamata atau tidak?', 'radio', true, { options: ['Tidak', 'Ya'] })
      ]
    },
    td_anak: {
      id: 'td_anak',
      title: 'Tekanan Darah Anak dan Remaja',
      source: 'Nakes',
      questions: [
        q('PPM00000310', 'Tekanan Darah Sistol', 'number', true, { placeholder: 'mmHg' }),
        q('PPM00000338', 'Tekanan Darah Diastol', 'number', true, { placeholder: 'mmHg' })
      ]
    },
    anemia_sekolah: {
      id: 'anemia_sekolah',
      title: 'Anemia Anak Sekolah',
      source: 'Nakes',
      questions: [
        q('PPM00000378', 'Hasil Pemeriksaan Hemoglobin', 'number', true, { placeholder: 'g/dL', step: '0.1' })
      ]
    },
    tb_xray_dewasa: {
      id: 'tb_xray_dewasa',
      title: 'Faktor Risiko dan Skrining X-Ray TB (Dewasa & Lansia)',
      source: 'Nakes',
      questions: [
        q('PPM00000694', 'Apakah Anda pernah atau sedang mengalami batuk yang tidak sembuh-sembuh?', 'radio', true, { options: ['Ya, lebih dari 2 minggu', 'Ya, kurang dari 2 minggu', 'Tidak batuk'] }),
        q('PPM00000480', 'Apakah berat badan Anda turun tanpa penyebab jelas/ BB tidak naik/ nafsu makan turun?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000481', 'Apakah Anda mengalami demam hilang timbul tanpa sebab yang jelas?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000482', 'Apakah Anda mengalami berkeringat di malam hari tanpa kegiatan?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000483', 'Apakah pasien memiliki pembesaran kelenjar getah bening?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000495', 'Apakah dilakukan pemeriksaan radiografi toraks?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    rdt_malaria: {
      id: 'rdt_malaria',
      title: 'Pemeriksaan RDT Malaria (untuk daerah endemis atau berisiko malaria)',
      source: 'Nakes',
      questions: [
        q('PPM00000362', 'Hasil Pemeriksaan RDT Malaria', 'radio', true, { options: ['Reaktif', 'Non-Reaktif'] })
      ]
    },
    hep_anak_sekolah: {
      id: 'hep_anak_sekolah',
      title: 'Pemeriksaan Hepatitis (Anak Sekolah)',
      source: 'Nakes',
      questions: [
        q('PPM00000022', 'Hasil Rapid Test Hepatitis B', 'radio', false, { options: ['HBsAg Non Reaktif', 'HBsAg Reaktif'] }),
        q('PPM00000039', 'Hasil Rapid Test Hepatitis C', 'radio', false, { options: ['Anti HCV Non Reaktif', 'Anti HCV Reaktif'] })
      ]
    },
    talasemia_sekolah: {
      id: 'talasemia_sekolah',
      title: 'Tindak Lanjut Pemeriksaan Talasemia - Anak Sekolah',
      source: 'Nakes',
      questions: [
        q('PPM00000378', 'Hasil Pemeriksaan Hemoglobin', 'number', true, { placeholder: 'g/dL', step: '0.1' }),
        q('PPM00000018', 'Hasil Pemeriksaan MCV', 'number', true, { placeholder: 'Isi Hasil Pemeriksaan MCV', step: '0.1' }),
        q('PPM00000045', 'Hasil Pemeriksaan MCH', 'number', true, { placeholder: 'Isi Hasil Pemeriksaan MCH', step: '0.1' }),
        q('PPM00000052', 'Hasil Pemeriksaan Eritrosit / RBC Count', 'number', true, { placeholder: 'Isi Hasil Pemeriksaan Eritrosit / RBC Count', step: '0.01' })
      ]
    },

    // --- DEWASA & LANSIA SHARED ---
    aktivitas_fisik_dewasa: {
      id: 'aktivitas_fisik_dewasa',
      title: 'Tingkat Aktivitas Fisik (sedang dan berat)',
      menu: 'Tingkat Aktivitas Fisik',
      source: 'Mandiri',
      questions: [
        q('PPM00000706', 'Apakah Anda melakukan aktivitas fisik sedang pada kegiatan rumah tangga/domestik seperti membersihkan rumah/lingkungan (menyapu, menata perabotan), mencuci baju manual, memasak, mengasuh anak, atau mengangkat beban dengan berat < 20 kg?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000709', 'Apakah Anda melakukan aktivitas fisik sedang pada tempat kerja seperti pekerjaan dengan mengangkat beban, memberi makan ternak, berkebun dan membersihkan kendaraan (motor/mobil/perahu)?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000712', 'Apakah Anda melakukan aktivitas fisik sedang dalam perjalanan seperti berjalan kaki atau bersepeda ke ladang, sawah, pasar dan tempat kerja?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000715', 'Apakah Anda melakukan olahraga intensitas sedang seperti latihan beban < 20 kg, senam aerobic, yoga, bermain bola, bersepeda dan berenang (santai)?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000718', 'Apakah Anda melakukan aktivitas fisik intensitas berat di tempat kerja seperti mengangkat/memikul beban berat ≥ 20 kg, mencangkul, menggali, memanen, memanjat pohon, menebang pohon, mengayuh becak, menarik jaring, mendorong atau menarik (mesin pemotong rumput/gerobak/perahu/kendaraan)?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000721', 'Apakah Anda melakukan olahraga intensitas berat seperti bersepeda cepat (>16 km/jam), jalan cepat (>7 km/jam), lari, sepak bola, futsal, bulutangkis, tenis, basket dan lompat tali?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    rokok_dewasa: {
      id: 'rokok_dewasa',
      title: 'Perilaku Merokok',
      menu: 'Hasil Perilaku Merokok',
      source: 'Mandiri',
      questions: [
        q('PPM00000183', 'Apakah Anda merokok dalam setahun terakhir ini?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000185', 'Apakah Anda pernah merokok sebelumnya?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000218', 'Apakah Anda terpapar asap rokok atau menghirup asap rokok dari orang lain dalam sebulan terakhir?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    demografi_dewasa_l: {
      id: 'demografi_dewasa_l',
      title: 'Demografi Dewasa Laki-Laki',
      source: 'Mandiri',
      questions: [
        q('PPM00000172', 'Status Perkawinan', 'radio', true, { options: ['Belum Menikah', 'Menikah', 'Cerai Mati', 'Cerai Hidup'] }),
        q('PPM00000174', 'Apabila belum menikah/ status cerai, apakah ada rencana menikah dalam kurun waktu 1 tahun ke depan?', 'radio', false, { options: ['Ya', 'Tidak'] }),
        q('PPM00000299', 'Apakah Anda penyandang disabilitas?', 'radio', true, { options: ['Non disabilitas', 'Penyandang disabilitas'] })
      ]
    },
    demografi_dewasa_p: {
      id: 'demografi_dewasa_p',
      title: 'Demografi Dewasa Perempuan',
      source: 'Mandiri',
      questions: [
        q('PPM00000172', 'Status Perkawinan', 'radio', true, { options: ['Belum Menikah', 'Menikah', 'Cerai Mati', 'Cerai Hidup'] }),
        q('PPM00000173', 'Apakah Anda sedang hamil?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000805', 'Apakah Anda masih menginginkan kehamilan atau berencana hamil?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000806', 'Jika sedang tidak hamil, jenis kontrasepsi apa yang digunakan saat ini?', 'radio', true, {
          options: [
            'Pil', 'Kondom', 'Suntik 1 bulan', 'Suntik 3 bulan', 'Implant',
            'IUD/Alat kontrasepsi dalam rahim', 'KB steril/tubektomi wanita',
            'Metode operasi pria/ sterilisasi pria',
            'Metode amenore laktasi / kontrasepsi alami saat menyusui', 'Tidak ada'
          ]
        }),
        q('PPM00000299', 'Apakah Anda penyandang disabilitas?', 'radio', true, { options: ['Non disabilitas', 'Penyandang disabilitas'] })
      ]
    },
    hati_mandiri: {
      id: 'hati_mandiri',
      title: 'Hati',
      menu: 'Faktor Risiko Hati',
      source: 'Mandiri',
      questions: [
        q('PPM00000176', 'Apakah Anda pernah menjalani tes untuk Hepatitis B dan mendapatkan hasil positif?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000177', 'Apakah Anda memiliki ibu kandung/saudara sekandung yang menderita Hepatitis B?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000178', 'Apakah anda pernah berhubungan seksual berisiko/tanpa pengaman dengan bukan pasangan suami/istri?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000179', 'Apakah Anda pernah menerima transfusi darah sebelumnya?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000180', 'Apakah Anda pernah menjalani cuci darah atau hemodialisis?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000181', 'Apakah Anda pernah menggunakan narkoba, obat terlarang, atau bahan adiktif lainnya dengan cara disuntik?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000182', 'Apakah Anda adalah orang dengan HIV (ODHIV)?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000221', 'Apakah Anda pernah mendapatkan pengobatan Hepatitis C dan tidak sembuh?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000230', 'Apakah Anda pernah didiagnosa atau mendapatkan hasil pemeriksaan kolesterol (lemak darah) tinggi?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    kesehatan_jiwa_dewasa: {
      id: 'kesehatan_jiwa_dewasa',
      title: 'Kesehatan Jiwa',
      menu: 'Kesehatan Jiwa Dewasa',
      source: 'Mandiri',
      questions: [
        q('PPM00000192', 'Dalam 2 minggu terakhir, seberapa sering anda kurang/ tidak bersemangat dalam melakukan kegiatan sehari-hari?', 'radio', true, { options: ['Tidak sama sekali', 'Kurang dari 1 minggu', 'Lebih dari 1 minggu', 'Hampir setiap hari'] }),
        q('PPM00000193', 'Dalam 2 minggu terakhir, seberapa sering anda merasa murung, tertekan, atau putus asa?', 'radio', true, { options: ['Tidak sama sekali', 'Kurang dari 1 minggu', 'Lebih dari 1 minggu', 'Hampir setiap hari'] }),
        q('PPM00000194', 'Dalam 2 minggu terakhir, seberapa sering anda merasa gugup, cemas, atau gelisah?', 'radio', true, { options: ['Tidak sama sekali', 'Kurang dari 1 minggu', 'Lebih dari 1 minggu', 'Hampir setiap hari'] }),
        q('PPM00000195', 'Dalam 2 minggu terakhir, seberapa sering anda tidak mampu mengendalikan rasa khawatir?', 'radio', true, { options: ['Tidak sama sekali', 'Kurang dari 1 minggu', 'Lebih dari 1 minggu', 'Hampir setiap hari'] })
      ]
    },
    kanker_leher_rahim_mandiri: {
      id: 'kanker_leher_rahim_mandiri',
      title: 'Kanker Leher Rahim',
      source: 'Mandiri',
      questions: [
        q('PPM00000171', 'Apakah pernah melakukan hubungan intim/seksual?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    imunisasi_tt_catin: {
      id: 'imunisasi_tt_catin',
      title: 'Riwayat Imunisasi Tetanus (Status T) - Hanya untuk Catin',
      menu: 'Riwayat Imunisasi Tetanus(Status T)',
      source: 'Mandiri',
      questions: [
        q('PPM00000505', 'Apakah anda pernah mendapatkan imunisasi tetanus minimal 2 kali? (imunisasi tetanus biasanya didapatkan pada vaksin DPT saat bayi, vaksin TT/Td saat usia sekolah dasar)', 'radio', false, {
          options: [
            'Pernah imunisasi tetanus minimal dua kali',
            'Pernah imunisasi tetanus satu kali',
            'Pernah imunisasi tetanus tetapi tidak ingat berapa kali',
            'Tidak tahu atau tidak ingat'
          ]
        })
      ]
    },
    telinga_mata_18_39: {
      id: 'telinga_mata_18_39',
      title: 'Skrining Telinga dan Mata (18-39 tahun)',
      menu: 'Skrining Telinga dan Mata (18-39 tahun) Belum Pemeriksaan',
      source: 'Nakes',
      questions: [
        q('PPM00000559', 'Apa Hasil Pemeriksaan Telinga Luar (serumen impaksi)?', 'radio', true, { options: ['Tidak ada serumen impaksi', 'Ada serumen impaksi'] }),
        q('PPM00000560', 'Apa Hasil Pemeriksaan Telinga Luar (infeksi telinga)?', 'radio', true, { options: ['Tidak ada infeksi telinga', 'Ada infeksi telinga'] }),
        q('PPM00000020', 'Hasil pemeriksaan tajam pendengaran', 'radio', true, { options: ['Normal', 'Curiga gangguan pendengaran'] }),
        q('PPM00000040', 'Apa hasil skrining tajam penglihatan?', 'radio', true, { options: ['Normal (visus 6/6 - 6/12)', 'Curiga gangguan penglihatan (visus < 6/12)'] })
      ]
    },
    telinga_mata_40_plus: {
      id: 'telinga_mata_40_plus',
      title: 'Skrining Telinga dan Mata (≥ 40 tahun)',
      menu: 'Skrining Telinga dan Mata (≥ 40 tahun) Belum Pemeriksaan',
      source: 'Nakes',
      questions: [
        q('PPM00000559', 'Apa Hasil Pemeriksaan Telinga Luar (serumen impaksi)?', 'radio', true, { options: ['Tidak ada serumen impaksi', 'Ada serumen impaksi'] }),
        q('PPM00000560', 'Apa Hasil Pemeriksaan Telinga Luar (infeksi telinga)?', 'radio', true, { options: ['Tidak ada infeksi telinga', 'Ada infeksi telinga'] }),
        q('PPM00000020', 'Hasil pemeriksaan tajam pendengaran', 'radio', true, { options: ['Normal', 'Curiga gangguan pendengaran'] }),
        q('PPM00000040', 'Apa hasil skrining tajam penglihatan?', 'radio', true, { options: ['Normal (visus 6/6 - 6/12)', 'Curiga gangguan penglihatan (visus < 6/12)'] }),
        q('PPM00000072', 'Hasil pemeriksaan pupil', 'radio', false, { options: ['Curiga Katarak', 'Normal'] })
      ]
    },
    tb_dewasa: {
      id: 'tb_dewasa',
      title: 'Pemeriksaan Tuberkulosis (Dewasa & Lansia)',
      source: 'Nakes',
      questions: [
        q('PPM00000387', 'Apakah anda ada kontak dengan pasien Tuberkulosis (TBC)?', 'dropdown', true, { placeholder: 'Pilih atau ketik status kontak TBC' }),
        q('PPM00000504', 'Metode Pemeriksaan (untuk terduga TB)', 'dropdown', true, { placeholder: 'Pilih atau ketik metode pemeriksaan TB' })
      ]
    },
    gizi_dewasa_l: {
      id: 'gizi_dewasa_l',
      title: 'Gizi (BB - TB - Lingkar Perut) Laki-laki',
      source: 'Nakes',
      questions: [
        q('PPM00000248', 'Berat Badan (Kg)', 'number', true, { placeholder: 'isikan dalam satuan kg, dengan koma diisi dengan (.)', step: '0.1' }),
        q('PPM00000086', 'Pengukuran Tinggi Badan (cm)', 'number', true, { placeholder: 'Isi sesuai hasil pengukuran tinggi badan dalam cm', step: '0.1' }),
        q('PPM00000202', 'Pengukuran Lingkar Perut', 'number', true, { placeholder: 'Isi sesuai hasil pengukuran (cm)', step: '0.1' })
      ]
    },
    gizi_dewasa_p: {
      id: 'gizi_dewasa_p',
      title: 'Gizi (BB - TB - Lingkar Perut) Perempuan',
      source: 'Nakes',
      questions: [
        q('PPM00000248', 'Berat Badan (Kg)', 'number', true, { placeholder: 'isikan dalam satuan kg, dengan koma diisi dengan (.)', step: '0.1' }),
        q('PPM00000086', 'Pengukuran Tinggi Badan (cm)', 'number', true, { placeholder: 'Isi sesuai hasil pengukuran tinggi badan dalam cm', step: '0.1' }),
        q('PPM00000090', 'Pengukuran Lingkar Perut', 'number', true, { placeholder: 'Isi sesuai hasil pengukuran (cm)', step: '0.1' })
      ]
    },
    td_dewasa: {
      id: 'td_dewasa',
      title: 'Tekanan Darah Dewasa Lansia',
      source: 'Nakes',
      questions: [
        q('PPM00000203', 'Apakah Anda pernah dinyatakan tekanan darah tinggi?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000012', 'Tekanan Darah Sistolik', 'number', true, { placeholder: 'Masukan nilai tekanan darah Sistolik (mmHg)' }),
        q('PPM00000019', 'Tekanan darah diastolik', 'number', true, { placeholder: 'Masukan nilai tekanan darah Diastolik (satuan mmHg)' }),
        q('PPM00000540', 'Tekanan Darah Sistolik Ke-2', 'number', false, { placeholder: 'Masukan nilai tekanan darah Sistolik Ke-2' }),
        q('PPM00000541', 'Tekanan darah diastolik ke-2', 'number', false, { placeholder: 'Masukan nilai tekanan darah Diastolik' })
      ]
    },
    gula_dewasa: {
      id: 'gula_dewasa',
      title: 'Pemeriksaan Gula Darah Dewasa Lansia',
      source: 'Nakes',
      questions: [
        q('PPM00000160', 'Apakah Anda pernah dinyatakan diabetes atau kencing manis oleh Dokter?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000731', 'Gula Darah Sewaktu (GDS) (mg/dl)', 'number', false, { placeholder: 'mg/dL' }),
        q('PPM00000732', 'Gula Darah Sewaktu Kedua (GDS 2). Lakukan jika hasil GDS 1 Prediabetes (≥ 140 - 199 mg/dl) atau Hiperglikemia (≥ 200 mg/dl) dan BELUM PERNAH didiagnosis Diabetes', 'number', false, { placeholder: 'mg/dL' }),
        q('PPM00000733', 'Gula Darah Puasa (GDP) (mg/dl)', 'number', false, { placeholder: 'mg/dL' }),
        q('PPM00000734', 'Gula Darah 2 Jam PP (mg/dl)', 'number', false, { placeholder: 'mg/dL' })
      ]
    },
    kanker_payudara: {
      id: 'kanker_payudara',
      title: 'Skrining Kanker Payudara',
      source: 'Nakes',
      questions: [
        q('PPM00000067', 'Pemeriksaan yang dilakukan', 'dropdown', true, { placeholder: 'Pilih atau ketik pemeriksaan yang dilakukan' }),
        q('PPM00000082', 'Hasil pemeriksaan SADANIS', 'dropdown', false, { placeholder: 'Pilih atau ketik hasil SADANIS' })
      ]
    },
    inspekulo_iva: {
      id: 'inspekulo_iva',
      title: 'Pemeriksaan Inspekulo dan IVA',
      source: 'Nakes',
      questions: [
        q('PPM00000092', 'Pemeriksaan Inspekulo', 'radio', false, { options: ['Normal', 'Curiga kanker'] }),
        q('PPM00000093', 'Pemeriksaan Inspeksi Visual Asam Asetat (IVA)', 'radio', false, { options: ['Negatif', 'Positif'] })
      ]
    },
    hpv_dna: {
      id: 'hpv_dna',
      title: 'Hasil Pemeriksaan HPV-DNA',
      source: 'Nakes',
      questions: [
        q('PPM00000643', 'Hasil pemeriksaan DNA HPV', 'radio', true, { options: ['HPV Negatif', 'HPV Positif'] })
      ]
    },
    gigi_karies_dewasa: {
      id: 'gigi_karies_dewasa',
      title: 'Skrining Karies dan Gigi Hilang',
      source: 'Nakes',
      questions: [
        q('PPM00000025', 'Gigi karies', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000035', 'Gigi hilang/dicabut', 'radio', false, { options: ['Ya', 'Tidak'] })
      ]
    },
    periodontal: {
      id: 'periodontal',
      title: 'Skrining Penyakit Periodontal',
      source: 'Nakes',
      questions: [
        q('PPM00000044', 'Penyakit Periodontal', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000070', 'Gigi Goyang', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    hepatitis_dewasa: {
      id: 'hepatitis_dewasa',
      title: 'Pemeriksaan Hepatitis',
      source: 'Nakes',
      questions: [
        q('PPM00000022', 'Hasil Rapid Test Hepatitis B', 'radio', false, { options: ['HBsAg Non Reaktif', 'HBsAg Reaktif'] }),
        q('PPM00000039', 'Hasil Rapid Test Hepatitis C', 'radio', false, { options: ['Anti HCV Non Reaktif', 'Anti HCV Reaktif'] })
      ]
    },
    fibrosis_hati: {
      id: 'fibrosis_hati',
      title: 'Pemeriksaan Fibrosis/Sirosis Hati',
      source: 'Nakes',
      questions: [
        q('PPM00000102', 'Nilai SGOT', 'number', true, { placeholder: 'Isi nilai hasil pemeriksaan SGOT', step: '0.1' }),
        q('PPM00000103', 'Pemeriksaan Trombosit', 'number', true, { placeholder: 'Isi hasil pemeriksaan trombosit' })
      ]
    },
    catin_perempuan: {
      id: 'catin_perempuan',
      title: 'Pemeriksaan Calon Pengantin Perempuan',
      source: 'Nakes',
      questions: [
        q('PPM00000583', 'Kadar Hemoglobin', 'number', true, { placeholder: 'g/dL', step: '0.1' })
      ]
    },
    hiv: {
      id: 'hiv',
      title: 'Pemeriksaan HIV',
      source: 'Nakes',
      questions: [
        q('PPM00000069', 'Hasil Pemeriksaan Rapid Test HIV', 'radio', false, { options: ['Reaktif', 'Non Reaktif'] })
      ]
    },
    sifilis: {
      id: 'sifilis',
      title: 'Pemeriksaan Sifilis',
      source: 'Nakes',
      questions: [
        q('PPM00000056', 'Hasil Pemeriksaan Rapid Test Sifilis', 'radio', false, { options: ['Reaktif', 'Non Reaktif'] })
      ]
    },

    // --- LANSIA (≥ 60 TAHUN) ---
    demografi_lansia: {
      id: 'demografi_lansia',
      title: 'Demografi Lansia',
      source: 'Mandiri',
      questions: [
        q('PPM00000172', 'Status Perkawinan', 'radio', true, { options: ['Belum Menikah', 'Menikah', 'Cerai Mati', 'Cerai Hidup'] }),
        q('PPM00000299', 'Apakah Anda penyandang disabilitas?', 'radio', true, { options: ['Non disabilitas', 'Penyandang disabilitas'] })
      ]
    },
    risiko_kanker_paru_mandiri: {
      id: 'risiko_kanker_paru_mandiri',
      title: 'Penapisan Risiko Kanker Paru',
      source: 'Mandiri',
      questions: [
        q('PPM00000561', 'Apakah Anda merokok dalam setahun terakhir ini?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000562', 'Apakah Anda pernah memiliki riwayat merokok dalam 15 tahun terakhir?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000563', 'Apakah Anda terpapar atau menghirup asap rokok dari orang lain di rumah, lingkungan atau tempat kerja dalam 1 bulan terakhir?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000402', 'Apakah memiliki riwayat kanker paru pada keluarga (ayah/ibu/saudara kandung)?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000564', 'Apakah Anda sedang mengalami salah satu atau lebih gejala berikut dan telah diobati tetapi tidak sembuh-sembuh: batuk dalam jangka waktu yang lama / batuk berdarah / sesak napas / nyeri dada / leher bengkak / terdapat benjolan pada leher?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000565', 'Apakah Anda pernah memiliki riwayat penyakit TBC atau PPOK?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    fr_kanker_usus_mandiri: {
      id: 'fr_kanker_usus_mandiri',
      title: 'Faktor Risiko Kanker Usus',
      source: 'Mandiri',
      questions: [
        q('PPM00000175', 'Apakah ada anggota keluarga Anda, yang pernah dinyatakan menderita kanker kolorektal atau kanker usus?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000288', 'Apakah Anda merokok?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000254', 'Usia - skor APCS', 'radio', true, { options: ['< 50 tahun', '50 - 69 tahun', '≥ 70 tahun'] }),
        q('PPM00000255', 'Jenis Kelamin - skor APCS', 'radio', false, { options: ['Laki-Laki', 'Perempuan'] })
      ]
    },
    kanker_paru_nakes: {
      id: 'kanker_paru_nakes',
      title: 'Skrining Kanker Paru (Usia ≥ 45 thn)',
      source: 'Nakes',
      questions: [
        q('PPM00000289', 'Jenis Kelamin - skor APCS', 'radio', true, { options: ['Laki-Laki', 'Perempuan'] }),
        q('PPM00000290', 'Usia - skor APCS', 'radio', true, { options: ['> 65 tahun', '45 - 65 thn', '< 45 thn'] }),
        q('PPM00000017', 'Apakah pernah didiagnosis/menderita kanker?', 'radio', true, { options: ['Memiliki diagnosis kanker > 5 tahun yang lalu', 'Memiliki diagnosis kanker < 5 tahun yang lalu', 'Tidak pernah didiagnosis menderita kanker'] }),
        q('PPM00000028', 'Apakah ada keluarga (ayah/ibu/saudara kandung) didiagnosis/menderita kanker sebelumnya?', 'radio', false, { options: ['Memiliki keluarga yang terdiagnosis kanker paru', 'Memiliki keluarga yang terdiagnosis kanker lain', 'Tidak ada keluarga yang terdiagnosis kanker'] }),
        q('PPM00000291', 'Riwayat merokok/paparan asap rokok', 'radio', true, { options: ['Perokok aktif (dalam 1 tahun ini masih merokok)', 'Perokok/bekas perokok berhenti < 10 tahun lalu', 'Perokok pasif dari lingkungan rumah/tempat kerja', 'Tidak pernah merokok'] }),
        q('PPM00000041', 'Riwayat tempat kerja mengandung zat karsinogenik (Pertambangan/ pabrik/ bengkel/ garmen/bangunan/ laboratorium/ sopir/galangan kapal, dll)?', 'radio', true, { options: ['Ya, memiliki tempat kerja mengandung zat karsinogenik', 'Tidak yakin tempat kerja mengandung zat karsinogenik', 'Tidak tempat kerja mengandung zat karsinogenik'] }),
        q('PPM00000050', 'Lingkungan tempat tinggal berpotensi tinggi (lingkungan dekat pabrik/pertambangan/buangan sampah, dll)?', 'radio', true, { options: ['Memiliki tempat tinggal berpotensi tinggi', 'Tidak yakin memiliki tempat tinggal berpotensi tinggi', 'Tidak memiliki tempat tinggal berpotensi tinggi'] }),
        q('PPM00000055', 'Lingkungan dalam rumah yang tidak sehat (ventilasi buruk/atap dari asbes/lantai tanah, dapur tungku, dll)?', 'radio', true, { options: ['Memiliki lingkungan dalam rumah yang tidak sehat', 'Tidak yakin memiliki lingkungan dalam rumah yang tidak sehat', 'Memiliki lingkungan dalam rumah yang sehat'] }),
        q('PPM00000057', 'Pernah didiagnosis penyakit paru kronik?', 'radio', false, { options: ['Pernah didiagnosis tuberkulosis (TBC)', 'Pernah didiagnosis penyakit kronis lain (PPOK, ILD, dll)', 'Tidak pernah didiagnosis penyakit paru kronik'] }),
        q('PPM00000084', 'Foto Torax', 'radio', false, { options: ['Normal', 'Tidak Normal'] })
      ]
    },
    kanker_usus_lanjutan: {
      id: 'kanker_usus_lanjutan',
      title: 'Pemeriksaan Lanjutan Kanker Usus',
      source: 'Nakes',
      questions: [
        q('PPM00000076', 'Kesediaan untuk diperiksa Colok Dubur', 'radio', true, { options: ['Bersedia', 'Menolak', 'Tidak tahu'] }),
        q('PPM00000105', 'Colok Dubur (hanya apabila bersedia)', 'radio', false, { options: ['Ditemukan benjolan', 'Tidak ditemukan benjolan'] }),
        q('PPM00000114', 'Hasil pemeriksaan Darah Samar (hanya apabila bersedia)', 'radio', false, { options: ['Negatif', 'Positif'] })
      ]
    },
    ppok_puma: {
      id: 'ppok_puma',
      title: 'Pemeriksaan PPOK (Skrining PUMA)',
      source: 'Nakes',
      questions: [
        q('PPM00000265', 'Usia - skor PUMA', 'radio', true, { options: ['40 - 49', '50 - 59', '≥ 60'] }),
        q('PPM00000250', 'Apakah anda sedang/mempunyai riwayat merokok?', 'radio', true, { options: ['Iya', 'Tidak'] }),
        q('PPM00000088', 'Apakah Anda pernah merasa napas pendek ketika berjalan lebih cepat pada jalan yang datar atau pada jalan yang sedikit menanjak?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000100', 'Apakah Anda biasanya mempunyai dahak yang berasal dari paru atau kesulitan mengeluarkan dahak saat Anda sedang tidak menderita selesma/flu?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000104', 'Apakah Anda biasanya batuk saat sedang tidak menderita selesma/flu?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000107', 'Apakah Dokter atau tenaga medis lainnya pernah meminta Anda untuk melakukan pemeriksaan spirometri atau peak flow meter (meniup ke dalam suatu alat) untuk mengetahui fungsi paru?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    skilas_kognitif: {
      id: 'skilas_kognitif',
      title: '1. SKILAS Penurunan Kognitif - Lansia',
      source: 'Nakes',
      questions: [
        q('PPM00000037', 'Apakah dapat mengingat tiga kata: bunga, pintu, nasi (contoh)?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000066', 'Tanggal berapakah hari ini secara lengkap (tanggal/bulan/tahun)? atau - Dimanakah Anda saat ini (Puskesmas, rumah, klinik, dll)?', 'radio', true, { options: ['Benar semua', 'Salah satu/Dua', 'Tidak Tahu'] }),
        q('PPM00000085', 'Apakah peserta dapat mengingat tiga kata sebelumnya?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    skilas_mobilisasi: {
      id: 'skilas_mobilisasi',
      title: '2. SKILAS Mobilisasi - Lansia',
      source: 'Nakes',
      questions: [
        q('PPM00000122', 'Tes Berdiri di kursi: Berdiri dari kursi lima kali tanpa bantuan tangan. Apakah orang tersebut dapat berdiri dari kursi utuh sebanyak lima kali dalam 14 detik?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    skilas_malnutrisi: {
      id: 'skilas_malnutrisi',
      title: '3. SKILAS Malnutrisi',
      source: 'Nakes',
      questions: [
        q('PPM00000126', 'Apakah berat badan Anda berkurang > 3 kg dalam 3 bulan terakhir atau pakaian menjadi lebih longgar?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000128', 'Apakah Anda hilang nafsu makan Atau mengalami kesulitan makan (misal batuk atau tersedak saat makan, menggunakan selang makan/sonde)?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000129', 'Apakah ukuran lingkar lengan atas (LiLA) < 21 cm?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    skilas_depresi: {
      id: 'skilas_depresi',
      title: '4. SKILAS Pemeriksaan Gejala Depresi - Lansia',
      source: 'Nakes',
      questions: [
        q('PPM00000139', 'Apakah dalam 2 minggu terakhir Anda merasa sedih, tertekan, atau putus asa?', 'radio', true, { options: ['Tidak', 'Ya'] }),
        q('PPM00000141', 'Apakah dalam 2 minggu terakhir Anda sedikit minat atau kesenangan dalam melakukan sesuatu?', 'radio', true, { options: ['Ya', 'Tidak'] })
      ]
    },
    barthel_index: {
      id: 'barthel_index',
      title: '5. Pemeriksaan Gangguan Fungsional/Barthel Index - Lansia',
      source: 'Nakes',
      questions: [
        q('PPM00000146', 'Dapat mengendalikan rangsang buang air besar (BAB)?', 'dropdown', true, { placeholder: 'Pilih atau ketik skor BAB' }),
        q('PPM00000148', 'Dapat mengendalikan rangsang berkemih/buang air kecil (BAK)?', 'dropdown', true, { placeholder: 'Pilih atau ketik skor BAK' }),
        q('PPM00000150', 'Membersihkan diri (seka wajah, sisir rambut, sikat gigi)?', 'dropdown', true, { placeholder: 'Pilih atau ketik skor membersihkan diri' }),
        q('PPM00000152', 'Penggunaan jamban (keluar masuk jamban, melepas/memakai celana, membersihkan, menyiram)?', 'radio', true, {
          options: [
            'Tergantung pertolongan orang lain',
            'Perlu pertolongan pada beberapa kegiatan tetapi dapat mengerjakan sendiri beberapa kegiatan yang lain',
            'Mandiri'
          ]
        }),
        q('PPM00000154', 'Makan dan Minum (jika makan harus berupa potongan, dianggap dibantu)', 'dropdown', true, { placeholder: 'Pilih atau ketik skor makan/minum' }),
        q('PPM00000155', 'Berubah sikap dari berbaring ke duduk', 'dropdown', true, { placeholder: 'Pilih atau ketik skor berubah sikap' }),
        q('PPM00000156', 'Berpindah/berjalan', 'dropdown', true, { placeholder: 'Pilih atau ketik skor berpindah/berjalan' }),
        q('PPM00000157', 'Memakai baju', 'dropdown', true, { placeholder: 'Pilih atau ketik skor memakai baju' }),
        q('PPM00000158', 'Naik turun tangga', 'dropdown', true, { placeholder: 'Pilih atau ketik skor naik turun tangga' }),
        q('PPM00000159', 'Mandi', 'dropdown', true, { placeholder: 'Pilih atau ketik skor mandi' })
      ]
    },
    mini_cog: {
      id: 'mini_cog',
      title: '6a. Penurunan Kognitif - Tindak Lanjut (Mini Cog-Clock Draw)',
      source: 'Nakes',
      questions: [
        q('PPM00000269', 'Mintalah pasien untuk mendengarkan dengan cermat dan mengingat tiga kata dgn pilihan: versi 1: Pisang, bulan, kursi; versi 2: pemimpin, musim, meja; versi 3: desa, dapur, bayi', 'radio', false, { options: ['SUDAH DITANYAKAN'] }),
        q('PPM00000115', 'Katakan seluruh frase berikut sesuai urutannya: "Tolong gambar sebuah jam pada lembar ini. Mulailah dengan menggambar sebuah lingkaran besar. Kemudian, tuliskan angka-angka pada lingkaran dan atur jarum jam mengarah pukul 11:10 (11 lewat 10 menit)." Bila subjek tidak dapat menyelesaikan gambar jam dalam waktu 3 menit, hentikan pemeriksaan langkah ini dan lanjut ke langkah ke-3.', 'radio', false, { options: ['Benar', 'Salah'] }),
        q('PPM00000108', 'Mintalah pasien untuk MENGULANG 3 kata yang disebutkan pada pertanyaan no 1', 'radio', false, { options: ['Benar 1 kata', 'Benar 2 Kata', 'Benar semua kata', 'Tidak dapat mengingat/mengulang kata'] })
      ]
    },
    ad8_ina: {
      id: 'ad8_ina',
      title: '6b. Penurunan Kognitif - Tindak Lanjut (AD-8 INA)',
      source: 'Nakes',
      questions: [
        q('PPM00000116', 'Apakah klien/pasien lansia mengalami kesulitan dalam membuat keputusan? Misalnya tidak mampu memberi saran dengan benar, tidak mampu mengurus keuangan, membeli hadiah yang tidak layak untuk orang lain, bermasalah dengan pemikiran?', 'dropdown', false, { placeholder: 'Select...' }),
        q('PPM00000117', 'Apakah klien/pasien lansia anda sudah tidak menekuni hobi/ kegiatan yang sebelumnya disenangi? Misalnya merajut, menjahit, berkebun, memasak kue, membaca buku, bermain catur, memainkan alat musik atau bernyanyi?', 'dropdown', false, { placeholder: 'Pilih atau ketik jawaban' }),
        q('PPM00000118', 'Apakah keluarga anda mengulang-ngulang pertanyaan, cerita atau pernyataan yang sama?', 'dropdown', false, { placeholder: 'Pilih atau ketik jawaban' }),
        q('PPM00000119', 'Apakah klien/pasien lansia mengalami kesulitan belajar menggunakan perkakas dan peralatan? Seperti TV, radio, komputer, microwave, remote control, setrika, blender?', 'dropdown', false, { placeholder: 'Pilih atau ketik jawaban' }),
        q('PPM00000120', 'Apakah klien/pasien lansia lupa nama bulan atau tahun?', 'dropdown', false, { placeholder: 'Pilih atau ketik jawaban' }),
        q('PPM00000121', 'Apakah klien/pasien lansia mengalami kesulitan mengatur keuangan? Misalnya membayar rekening air/listrik, periksa buku cek, pajak pendapatan, mengambil uang pensiun di bank?', 'dropdown', false, { placeholder: 'Pilih atau ketik jawaban' }),
        q('PPM00000123', 'Apakah klien/pasien lansia mengalami kesulitan mengingat janji terhadap orang lain?', 'dropdown', false, { placeholder: 'Pilih atau ketik jawaban' }),
        q('PPM00000124', 'Apakah klien/pasien lansia sehari-harinya mengalami gangguan memori dan pemikiran yang konsisten? Misalnya lupa meletakkan kaca mata, kunci kendaraan, meletakkan barang tidak sesuai pada tempatnya?', 'dropdown', false, { placeholder: 'Pilih atau ketik jawaban' })
      ]
    },
    sppb: {
      id: 'sppb',
      title: '7. Mobilisasi - Pemeriksaan Lanjutan (SPPB)',
      source: 'Nakes',
      questions: [
        q('PPM00000125', 'Tes keseimbangan: berdiri selama 10 detik dengan kaki di masing-masing: Berdiri berdampingan', 'dropdown', false, { placeholder: 'Pilih atau ketik hasil tes' }),
        q('PPM00000127', 'Tes keseimbangan: berdiri selama 10 detik dengan kaki di masing-masing: Berdiri semi tandem', 'radio', false, { options: ['Bertahan 10 detik', 'Tidak bertahan 10 detik', 'Tidak dilakukan'] }),
        q('PPM00000130', 'Tes keseimbangan: berdiri selama 10 detik dengan kaki di masing-masing: Berdiri Tandem', 'radio', false, { options: ['Bertahan 10 detik', 'Bertahan 3 - 9.99 detik', 'Bertahan 3 detik'] }),
        q('PPM00000132', 'Tes kecepatan berjalan: Waktu untuk berjalan sejauh empat meter', 'radio', false, { options: ['4,82 detik', '4.83 - 6.20 detik', '6.21 - 8.70 detik', '> 8,70 detik', 'Tidak dapat menyelesaikan'] }),
        q('PPM00000133', 'Tes berdiri dari kursi: Waktu untuk bangkit dari kursi lima kali', 'radio', false, { options: ['< 11.19 detik', '11.2 - 13,69 detik', '13.7 - 16.69 detik', '16.7 - 59.9 detik', '> 60 detik atau tidak menyelesaikan'] })
      ]
    },
    mna_sf: {
      id: 'mna_sf',
      title: '8. Skrining Malnutrisi - Pemeriksaan Lanjutan (MNA-SF)',
      source: 'Nakes',
      questions: [
        q('PPM00000131', 'Apakah anda mengalami penurunan asupan makanan dalam 3 bulan terakhir disebabkan kehilangan nafsu makan, gangguan saluran cerna, kesulitan mengunyah atau menelan?', 'dropdown', false, { placeholder: 'Select...' }),
        q('PPM00000134', 'Penurunan berat badan dalam tiga bulan terakhir?', 'dropdown', false, { placeholder: 'Select...' }),
        q('PPM00000136', 'Kemampuan melakukan mobilitas?', 'dropdown', false, { placeholder: 'Select...' }),
        q('PPM00000137', 'Menderita stress psikologis atau penyakit akut dalam tiga bulan terakhir?', 'radio', false, { options: ['Ya', 'Tidak'] }),
        q('PPM00000138', 'Mengalami masalah neuropsikologis?', 'dropdown', false, { placeholder: 'Pilih atau ketik jawaban' }),
        q('PPM00000140', 'Berapa Nilai IMT (Indeks Massa Tubuh)?', 'dropdown', false, { placeholder: 'Select...' }),
        q('PPM00000143', 'Berapa Lingkar Betis? Pertanyaan ini hanya berlaku jika dilapangan tidak ada pengukuran BB dan TB (IMT), jika sdh ada IMT, maka pertanyaan ini tidak perlu ada', 'dropdown', false, { placeholder: 'Select...' })
      ]
    },
    depresi_lanjutan_lansia: {
      id: 'depresi_lanjutan_lansia',
      title: '9. Pemeriksaan Gejala Depresi - Pemeriksaan Lanjutan',
      source: 'Nakes',
      questions: [
        q('PPM00000142', 'Perasaan dalam 2 Minggu terakhir: Apakah anda pada dasarnya puas dengan kehidupan anda?', 'radio', true, { options: ['Ya', 'Tidak'] }),
        q('PPM00000149', 'Menggambarkan perasaan pasien selama dua minggu terakhir: Apakah anda sering merasa bosan?', 'radio', false, { options: ['Ya', 'Tidak'] }),
        q('PPM00000151', 'Apakah anda sering merasa tidak berdaya?', 'radio', false, { options: ['Ya', 'Tidak'] }),
        q('PPM00000153', 'Apakah anda merasa tidak berharga seperti perasaan anda saat kini?', 'radio', false, { options: ['Ya', 'Tidak'] })
      ]
    },
    fungsi_ginjal_l: {
      id: 'fungsi_ginjal_l',
      title: 'Skrining Fungsi Ginjal Laki-Laki (hanya untuk ≥ 40 tahun dengan risiko HT DM)',
      source: 'Nakes',
      questions: [
        q('PPM00000112', 'Hasil Pemeriksaan Kreatinin', 'number', true, { placeholder: 'Masukkan nilai hasil pemeriksaan kreatinin', step: '0.01' }),
        q('PPM00000099', 'Hasil Pemeriksaan Ureum', 'number', true, { placeholder: 'Masukkan nilai hasil pemeriksaan Ureum', step: '0.1' }),
        q('PPM00000691', 'Usia', 'number', true, { placeholder: 'Usia (tahun)' }),
        q('PPM00000761', 'Nilai Hasil pemeriksaan (e-LFG (CKD-EPI))', 'number', true, { placeholder: 'Nilai e-LFG (CKD-EPI)', step: '0.1' })
      ]
    },
    fungsi_ginjal_p: {
      id: 'fungsi_ginjal_p',
      title: 'Skrining Fungsi Ginjal Perempuan (hanya untuk ≥ 40 tahun dengan risiko HT DM)',
      source: 'Nakes',
      questions: [
        q('PPM00000112', 'Hasil Pemeriksaan Kreatinin', 'number', true, { placeholder: 'Masukkan nilai hasil pemeriksaan kreatinin', step: '0.01' }),
        q('PPM00000099', 'Hasil Pemeriksaan Ureum', 'number', true, { placeholder: 'Masukkan nilai hasil pemeriksaan Ureum', step: '0.1' }),
        q('PPM00000691', 'Usia', 'number', true, { placeholder: 'Usia (tahun)' }),
        q('PPM00000761', 'Nilai Hasil pemeriksaan (e-LFG (CKD-EPI))', 'number', true, { placeholder: 'Nilai e-LFG (CKD-EPI)', step: '0.1' })
      ]
    },
    kerusakan_ginjal: {
      id: 'kerusakan_ginjal',
      title: 'Skrining Kerusakan Ginjal (hanya untuk ≥ 40 tahun dengan risiko HT DM)',
      source: 'Nakes',
      questions: [
        q('PPM00000595', 'Konsentrasi Albumin Urin', 'number', true, { placeholder: 'Isi Konsentrasi Albumin Urin', step: '0.1' }),
        q('PPM00000596', 'Konsentrasi Kreatinin Urin', 'number', true, { placeholder: 'Isi Konsentrasi Kreatinin Urin', step: '0.1' })
      ]
    },
    lipid_panel: {
      id: 'lipid_panel',
      title: 'POCT Lipid Panel (Khusus usia ≥ 40 thn dan penyandang HT dan/atau DM)',
      source: 'Nakes',
      questions: [
        q('PPM00000010', 'Kolesterol Total', 'number', false, { placeholder: 'mg/dL' }),
        q('PPM00000021', 'HDL', 'number', false, { placeholder: 'Masukkan nilai HDL (mg/dL)' }),
        q('PPM00000026', 'LDL', 'number', false, { placeholder: 'Masukkan nilai LDL (mg/dL)' }),
        q('PPM00000029', 'Trigliserida', 'number', false, { placeholder: 'Masukkan nilai Trigliserida (mg/dL)' })
      ]
    },
    skrining_jantung_ekg: {
      id: 'skrining_jantung_ekg',
      title: 'Hasil Pemeriksaan - Skrining Jantung',
      source: 'Nakes',
      questions: [
        q('PPM00000200', 'Hasil Pemeriksaan EKG', 'radio', false, { options: ['Normal', 'Abnormal'] }),
        q('PPM00000034', 'Pemeriksaan EKG', 'radio', false, {
          options: [
            'Normal',
            'Abnormal ST Depresi',
            'Abnormal T Inversi',
            'Abnormal Hipertrofi Ventrikel Kiri',
            'Abnormal Atrial Fibrilasi',
            'Abnormal Q-Patologis',
            'Abnormal ST Elevasi',
            'Abnormal Gambaran Abnormal Lainnya'
          ]
        })
      ]
    }
  };

  // =========================================================================
  // 9 PROFIL KATEGORI USIA & JENIS KELAMIN (TOTAL SCAN: 181 FORM, 499 PERTANYAAN)
  // =========================================================================
  const CKG_FORM_PROFILES = {
    bayi_0_5: {
      key: 'bayi_0_5',
      label: 'Bayi (0-5 Bulan)',
      shortLabel: 'Bayi 0-5 Bln',
      badgeBg: '#fce7f3',
      badgeColor: '#be185d',
      badgeBorder: '#fbcfe8',
      forms: [
        F.bayi_hep_b,
        F.bayi_berat_lahir,
        F.bayi_pjb,
        F.bayi_darah_tumit,
        F.bayi_hasil_shk,
        F.bayi_konfirmasi_shk,
        F.bayi_edukasi_kuning,
        F.bayi_kramer,
        F.bayi_warna_tinja
      ]
    },
    bayi_6_11: {
      key: 'bayi_6_11',
      label: 'Bayi (6-11 Bulan)',
      shortLabel: 'Bayi 6-11 Bln',
      badgeBg: '#fce7f3',
      badgeColor: '#9d174d',
      badgeBorder: '#f9a8d4',
      forms: [
        F.bayi_hep_b,
        F.bayi_berat_lahir,
        F.bayi_pjb,
        F.bayi_darah_tumit,
        F.bayi_hasil_shk,
        F.bayi_konfirmasi_shk,
        F.bayi_edukasi_kuning,
        F.bayi_kramer,
        F.bayi_warna_tinja
      ]
    },
    balita_1_2: {
      key: 'balita_1_2',
      label: 'Balita (1 - 2 Tahun)',
      shortLabel: 'Balita 1-2 Thn',
      badgeBg: '#fef3c7',
      badgeColor: '#b45309',
      badgeBorder: '#fde68a',
      forms: [
        F.demografi_anak,
        F.imunisasi_balita,
        F.gula_darah_anak,
        F.kusta,
        F.frambusia,
        F.skabies,
        F.telinga_mata_1_2,
        F.pertumbuhan_balita,
        F.kpsp,
        F.mchat_1,
        F.mchat_2,
        F.gigi_anak,
        F.tb_xray_anak,
        F.tb_anak,
        F.hb_balita,
        F.talasemia_balita
      ]
    },
    balita_3_4: {
      key: 'balita_3_4',
      label: 'Balita (3 - 4 Tahun)',
      shortLabel: 'Balita 3-4 Thn',
      badgeBg: '#ffedd5',
      badgeColor: '#c2410c',
      badgeBorder: '#fed7aa',
      forms: [
        F.imunisasi_balita,
        F.fr_gula_anak,
        F.demografi_anak,
        F.gula_darah_anak,
        F.telinga_mata_balita,
        F.kusta,
        F.frambusia,
        F.skabies,
        F.pertumbuhan_balita,
        F.kpsp,
        F.kmpe_gpph_penapisan,
        F.kmpe_hasil,
        F.gpph_hasil,
        F.gigi_anak,
        F.tb_xray_anak,
        F.tb_anak
      ]
    },
    prasekolah_5_6: {
      key: 'prasekolah_5_6',
      label: 'Balita & Anak Prasekolah (5 - 6 Tahun)',
      shortLabel: 'Prasekolah 5-6 Thn',
      badgeBg: '#fef9c3',
      badgeColor: '#a16207',
      badgeBorder: '#fde047',
      forms: [
        F.demografi_anak,
        F.fr_gula_anak,
        F.imunisasi_balita,
        F.kusta,
        F.frambusia,
        F.skabies,
        F.gula_darah_anak,
        F.telinga_mata_balita,
        F.gizi_anak_sekolah,
        F.kpsp,
        F.kmpe_gpph_penapisan,
        F.kmpe_hasil,
        F.gpph_hasil,
        F.gigi_anak,
        F.tb_xray_anak,
        F.tb_anak
      ]
    },
    anak_remaja_7_17_p: {
      key: 'anak_remaja_7_17_p',
      label: 'Anak Sekolah & Remaja Perempuan (7 - 17 Tahun)',
      shortLabel: 'Remaja (P) 7-17 Thn',
      badgeBg: '#e0e7ff',
      badgeColor: '#4338ca',
      badgeBorder: '#c7d2fe',
      forms: [
        F.aktivitas_fisik_anak,
        F.fr_tb_mandiri,
        F.rokok_anak,
        F.cemas_remaja,
        F.depresi_remaja,
        F.fr_gula_anak,
        F.kelayakan_kebugaran,
        F.kespro_putri,
        F.talasemia_mandiri,
        F.fr_hepatitis_remaja,
        F.fr_malaria,
        F.kusta,
        F.frambusia,
        F.skabies,
        F.kebugaran_anak,
        F.kadar_co,
        F.telinga_mata_sekolah,
        F.gula_darah_anak,
        F.gizi_anak_sekolah,
        F.td_anak,
        F.anemia_sekolah,
        F.tb_xray_dewasa,
        F.tb_anak,
        F.gigi_anak,
        F.rdt_malaria,
        F.hep_anak_sekolah,
        F.talasemia_sekolah
      ]
    },
    anak_remaja_7_17_l: {
      key: 'anak_remaja_7_17_l',
      label: 'Anak Sekolah & Remaja Laki-laki (7 - 17 Tahun)',
      shortLabel: 'Remaja (L) 7-17 Thn',
      badgeBg: '#dbeafe',
      badgeColor: '#1d4ed8',
      badgeBorder: '#bfdbfe',
      forms: [
        F.aktivitas_fisik_anak,
        F.fr_tb_mandiri,
        F.rokok_anak,
        F.cemas_remaja,
        F.depresi_remaja,
        F.fr_gula_anak,
        F.kelayakan_kebugaran,
        // Kesehatan Reproduksi Putri otomatis tidak ditampilkan untuk Laki-laki
        F.talasemia_mandiri,
        F.fr_hepatitis_remaja,
        F.fr_malaria,
        F.kusta,
        F.frambusia,
        F.skabies,
        F.kebugaran_anak,
        F.kadar_co,
        F.telinga_mata_sekolah,
        F.gula_darah_anak,
        F.gizi_anak_sekolah,
        F.td_anak,
        F.anemia_sekolah,
        F.tb_xray_dewasa,
        F.tb_anak,
        F.gigi_anak,
        F.rdt_malaria,
        F.hep_anak_sekolah,
        F.talasemia_sekolah
      ]
    },
    dewasa_l_18_59: {
      key: 'dewasa_l_18_59',
      label: 'Dewasa Laki-laki (18 - 59 Tahun)',
      shortLabel: 'Dewasa (L) 18-59 Thn',
      badgeBg: '#e0f2fe',
      badgeColor: '#0369a1',
      badgeBorder: '#bae6fd',
      forms: [
        F.aktivitas_fisik_dewasa,
        F.rokok_dewasa,
        F.fr_tb_mandiri,
        F.demografi_dewasa_l,
        F.hati_mandiri,
        F.kesehatan_jiwa_dewasa,
        F.telinga_mata_18_39,
        F.tb_xray_dewasa,
        F.tb_dewasa,
        F.gizi_dewasa_l,
        F.td_dewasa,
        F.gula_dewasa,
        F.kusta,
        F.frambusia,
        F.skabies,
        F.kadar_co,
        F.gigi_karies_dewasa,
        F.hepatitis_dewasa,
        F.fibrosis_hati,
        F.hiv,
        F.sifilis
      ]
    },
    dewasa_p_18_59: {
      key: 'dewasa_p_18_59',
      label: 'Dewasa Perempuan (18 - 59 Tahun)',
      shortLabel: 'Dewasa (P) 18-59 Thn',
      badgeBg: '#fce7f3',
      badgeColor: '#be185d',
      badgeBorder: '#fbcfe8',
      forms: [
        F.fr_tb_mandiri,
        F.kesehatan_jiwa_dewasa,
        F.aktivitas_fisik_dewasa,
        F.hati_mandiri,
        F.rokok_dewasa,
        F.demografi_dewasa_p,
        F.kanker_leher_rahim_mandiri,
        F.imunisasi_tt_catin,
        F.gizi_dewasa_p,
        F.td_dewasa,
        F.gula_dewasa,
        F.kanker_payudara,
        F.kusta,
        F.frambusia,
        F.skabies,
        F.kadar_co,
        F.inspekulo_iva,
        F.hpv_dna,
        F.tb_xray_dewasa,
        F.tb_dewasa,
        F.telinga_mata_18_39,
        F.gigi_karies_dewasa,
        F.periodontal,
        F.hepatitis_dewasa,
        F.fibrosis_hati,
        F.catin_perempuan,
        F.hiv,
        F.sifilis
      ]
    },
    lansia_l_60_plus: {
      key: 'lansia_l_60_plus',
      label: 'Lansia Laki-laki (≥ 60 Tahun)',
      shortLabel: 'Lansia (L) ≥ 60 Thn',
      badgeBg: '#ede9fe',
      badgeColor: '#6d28d9',
      badgeBorder: '#ddd6fe',
      forms: [
        F.rokok_dewasa,
        F.demografi_lansia,
        F.risiko_kanker_paru_mandiri,
        F.fr_kanker_usus_mandiri,
        F.fr_tb_mandiri,
        F.kesehatan_jiwa_dewasa,
        F.aktivitas_fisik_dewasa,
        F.hati_mandiri,
        F.kanker_paru_nakes,
        F.gigi_karies_dewasa,
        F.periodontal,
        F.kanker_usus_lanjutan,
        F.ppok_puma,
        F.kusta,
        F.frambusia,
        F.skabies,
        F.kadar_co,
        F.gizi_dewasa_l,
        F.td_dewasa,
        F.gula_dewasa,
        F.skilas_kognitif,
        F.skilas_mobilisasi,
        F.skilas_malnutrisi,
        F.skilas_depresi,
        F.barthel_index,
        F.mini_cog,
        F.ad8_ina,
        F.sppb,
        F.mna_sf,
        F.depresi_lanjutan_lansia,
        F.hepatitis_dewasa,
        F.fibrosis_hati,
        F.fungsi_ginjal_l,
        F.kerusakan_ginjal,
        F.lipid_panel,
        F.tb_xray_dewasa,
        F.tb_dewasa,
        F.skrining_jantung_ekg,
        F.telinga_mata_40_plus
      ]
    },
    lansia_p_60_plus: {
      key: 'lansia_p_60_plus',
      label: 'Lansia Perempuan (≥ 60 Tahun)',
      shortLabel: 'Lansia (P) ≥ 60 Thn',
      badgeBg: '#fae8ff',
      badgeColor: '#a21caf',
      badgeBorder: '#f5d0fe',
      forms: [
        F.rokok_dewasa,
        F.demografi_lansia,
        F.risiko_kanker_paru_mandiri,
        F.fr_kanker_usus_mandiri,
        F.fr_tb_mandiri,
        F.kesehatan_jiwa_dewasa,
        F.aktivitas_fisik_dewasa,
        F.hati_mandiri,
        F.kanker_paru_nakes,
        F.gigi_karies_dewasa,
        F.periodontal,
        F.kanker_usus_lanjutan,
        F.ppok_puma,
        F.kusta,
        F.frambusia,
        F.skabies,
        F.kadar_co,
        F.gizi_dewasa_p,
        F.td_dewasa,
        F.gula_dewasa,
        F.skilas_kognitif,
        F.skilas_mobilisasi,
        F.skilas_malnutrisi,
        F.skilas_depresi,
        F.barthel_index,
        F.mini_cog,
        F.ad8_ina,
        F.sppb,
        F.mna_sf,
        F.depresi_lanjutan_lansia,
        F.hepatitis_dewasa,
        F.fibrosis_hati,
        F.fungsi_ginjal_p,
        F.kerusakan_ginjal,
        F.lipid_panel,
        F.tb_xray_dewasa,
        F.tb_dewasa,
        F.skrining_jantung_ekg,
        F.telinga_mata_40_plus
      ]
    }
  };

  function normalizeGenderCode(rawGender) {
    const s = String(rawGender || '').trim().toUpperCase();
    if (s.startsWith('P') || s.includes('PEREMPUAN') || s.includes('WANITA') || s === 'F') return 'P';
    return 'L';
  }

  function computeExactAge(dob, fallbackUsia) {
    if (dob) {
      const iso = (typeof global.formatDateToYYYYMMDD === 'function')
        ? global.formatDateToYYYYMMDD(dob)
        : String(dob).trim().substring(0, 10);
      const parts = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (parts) {
        const yB = parseInt(parts[1], 10);
        const mB = parseInt(parts[2], 10) - 1;
        const dB = parseInt(parts[3], 10);
        const birth = new Date(yB, mB, dB);
        if (!isNaN(birth.getTime())) {
          const now = new Date();
          let years = now.getFullYear() - birth.getFullYear();
          let months = now.getMonth() - birth.getMonth();
          let days = now.getDate() - birth.getDate();

          if (days < 0) {
            const prevMonthDays = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
            days += prevMonthDays;
            months--;
          }
          if (months < 0) {
            months += 12;
            years--;
          }
          if (years < 0) {
            years = 0; months = 0; days = 0;
          }
          const totalMonths = years * 12 + months;
          const text = years === 0
            ? `${months} Bulan, ${days} Hari`
            : `${years} Tahun, ${months} Bulan, ${days} Hari`;
          return { years, months, days, totalMonths, text, shortText: years === 0 ? `${months} Bln ${days} Hr` : `${years} Thn ${months} Bln` };
        }
      }
    }

    const u = Math.max(0, parseInt(fallbackUsia, 10) || 0);
    return {
      years: u,
      months: 0,
      days: 0,
      totalMonths: u * 12,
      text: `${u} Tahun`,
      shortText: `${u} Thn`
    };
  }

  function enrichProfile(baseProfile, meta = {}) {
    const forms = baseProfile.forms || [];
    const totalMandiri = forms.filter(f => f.source === 'Mandiri').length;
    const totalNakes = forms.filter(f => f.source === 'Nakes').length;
    const totalQuestions = forms.reduce((acc, f) => acc + f.questions.length, 0);
    const totalRequired = forms.reduce((acc, f) => acc + f.questions.filter(item => item.required).length, 0);
    return {
      ...baseProfile,
      totalForms: forms.length,
      totalMandiri,
      totalNakes,
      totalQuestions,
      totalRequired,
      ...meta
    };
  }

  function getCkgProfileByKey(key, record) {
    const base = CKG_FORM_PROFILES[key] || CKG_FORM_PROFILES.dewasa_l_18_59;
    const age = computeExactAge(record?.tanggal_lahir, record?.usia);
    const gender = normalizeGenderCode(record?.jenis_kelamin);
    return enrichProfile(base, {
      gender,
      genderLabel: gender === 'P' ? 'Perempuan' : 'Laki-laki',
      age
    });
  }

  function resolveCkgFormProfile(record, overrideKey = '') {
    if (overrideKey && CKG_FORM_PROFILES[overrideKey]) {
      return getCkgProfileByKey(overrideKey, record);
    }

    const gender = normalizeGenderCode(record?.jenis_kelamin);
    const age = computeExactAge(record?.tanggal_lahir, record?.usia);

    let key = 'dewasa_l_18_59';
    if (age.totalMonths <= 5) {
      key = 'bayi_0_5';
    } else if (age.totalMonths <= 11) {
      key = 'bayi_6_11';
    } else if (age.years <= 2) {
      key = 'balita_1_2';
    } else if (age.years <= 4) {
      key = 'balita_3_4';
    } else if (age.years <= 6) {
      key = 'prasekolah_5_6';
    } else if (age.years <= 17) {
      key = gender === 'P' ? 'anak_remaja_7_17_p' : 'anak_remaja_7_17_l';
    } else if (age.years <= 59) {
      key = gender === 'P' ? 'dewasa_p_18_59' : 'dewasa_l_18_59';
    } else {
      key = gender === 'P' ? 'lansia_p_60_plus' : 'lansia_l_60_plus';
    }

    return enrichProfile(CKG_FORM_PROFILES[key], {
      gender,
      genderLabel: gender === 'P' ? 'Perempuan' : 'Laki-laki',
      age
    });
  }

  function isAnswered(val) {
    return val !== undefined && val !== null && String(val).trim() !== '';
  }

  function getCkgFormStats(profile, answers) {
    const safeAnswers = answers || {};
    let filledQuestions = 0;
    let filledRequired = 0;
    let completedForms = 0;
    const perForm = [];

    (profile.forms || []).forEach(form => {
      const total = form.questions.length;
      const reqTotal = form.questions.filter(item => item.required).length;
      let filled = 0;
      let reqFilled = 0;
      form.questions.forEach(item => {
        if (isAnswered(safeAnswers[item.code])) {
          filled++;
          if (item.required) reqFilled++;
        }
      });
      filledQuestions += filled;
      filledRequired += reqFilled;
      if (filled === total && total > 0) completedForms++;
      perForm.push({ id: form.id, total, filled, reqTotal, reqFilled });
    });

    const pct = profile.totalQuestions > 0 ? Math.round((filledQuestions / profile.totalQuestions) * 100) : 0;
    return {
      totalForms: profile.totalForms,
      completedForms,
      totalQuestions: profile.totalQuestions,
      filledQuestions,
      requiredQuestions: profile.totalRequired,
      filledRequired,
      pct,
      perForm
    };
  }

  // Ambil nilai awal dari pemeriksaan_detail, fallback ke field lama Bot ENCO jika belum pernah diisi via form dinamis
  function hydrateCkgAnswersFromRecord(record, profile) {
    const answers = {};
    if (record && record.pemeriksaan_detail && typeof record.pemeriksaan_detail === 'object') {
      Object.keys(record.pemeriksaan_detail).forEach(k => {
        if (isAnswered(record.pemeriksaan_detail[k])) {
          answers[k] = String(record.pemeriksaan_detail[k]);
        }
      });
    }

    if (!record) return answers;
    const setIfEmpty = (code, val) => {
      if (!isAnswered(answers[code]) && isAnswered(val) && Number(val) !== 0) {
        answers[code] = String(val);
      }
    };
    const setTextIfEmpty = (code, val) => {
      if (!isAnswered(answers[code]) && isAnswered(val)) {
        answers[code] = String(val);
      }
    };

    const pKey = profile?.key || '';
    const isAdultOrElderly = pKey.startsWith('dewasa_') || pKey.startsWith('lansia_');
    const isSchoolOrPre = pKey === 'prasekolah_5_6' || pKey.startsWith('anak_remaja_');
    const isToddler = pKey === 'balita_1_2' || pKey === 'balita_3_4';

    // BB & TB
    if (isAdultOrElderly) {
      setIfEmpty('PPM00000248', record.bb);
      setIfEmpty('PPM00000086', record.tb);
      setIfEmpty(pKey.includes('_p') ? 'PPM00000090' : 'PPM00000202', record.lp);
      setIfEmpty('PPM00000012', record.td_sistolik);
      setIfEmpty('PPM00000019', record.td_diastolik);
      setIfEmpty('PPM00000731', record.gula_darah);
      setIfEmpty('PPM00000010', record.kolesterol);
      setIfEmpty('PPM00000583', record.hb);

      // Merokok
      if (!isAnswered(answers['PPM00000183']) && isAnswered(record.merokok)) {
        answers['PPM00000183'] = String(record.merokok).toLowerCase().includes('ya') ? 'Ya' : 'Tidak';
      }
      // Status Perkawinan
      if (!isAnswered(answers['PPM00000172']) && isAnswered(record.status_pernikahan)) {
        const sp = String(record.status_pernikahan).toLowerCase();
        if (sp.includes('belum')) answers['PPM00000172'] = 'Belum Menikah';
        else if (sp.includes('mati')) answers['PPM00000172'] = 'Cerai Mati';
        else if (sp.includes('hidup') || sp.includes('cerai')) answers['PPM00000172'] = 'Cerai Hidup';
        else if (sp.includes('nikah') || sp.includes('kawin')) answers['PPM00000172'] = 'Menikah';
      }
      // Katarak (Lansia)
      if (!isAnswered(answers['PPM00000072']) && isAnswered(record.katarak)) {
        answers['PPM00000072'] = String(record.katarak).toLowerCase().includes('ya') ? 'Curiga Katarak' : 'Normal';
      }
      // Gigi
      if (!isAnswered(answers['PPM00000025']) && isAnswered(record.gigi)) {
        const g = String(record.gigi).toLowerCase();
        if (g.includes('karies') || g.includes('perlu')) answers['PPM00000025'] = 'Ya';
        else if (g.includes('baik') || g.includes('normal')) answers['PPM00000025'] = 'Tidak';
      }
      // Usia (fungsi ginjal Lansia)
      if (pKey.startsWith('lansia_') && !isAnswered(answers['PPM00000691']) && record.usia !== undefined) {
        answers['PPM00000691'] = String(record.usia);
      }
      // Jenis kelamin & usia default APCS / PUMA untuk Lansia
      if (pKey.startsWith('lansia_')) {
        const jkLabel = normalizeGenderCode(record.jenis_kelamin) === 'P' ? 'Perempuan' : 'Laki-Laki';
        setTextIfEmpty('PPM00000255', jkLabel);
        setTextIfEmpty('PPM00000289', jkLabel);
        const u = parseInt(record.usia, 10) || 60;
        if (!isAnswered(answers['PPM00000254'])) {
          answers['PPM00000254'] = u >= 70 ? '≥ 70 tahun' : (u >= 50 ? '50 - 69 tahun' : '< 50 tahun');
        }
        if (!isAnswered(answers['PPM00000290'])) {
          answers['PPM00000290'] = u > 65 ? '> 65 tahun' : (u >= 45 ? '45 - 65 thn' : '< 45 thn');
        }
        if (!isAnswered(answers['PPM00000265'])) {
          answers['PPM00000265'] = u >= 60 ? '≥ 60' : (u >= 50 ? '50 - 59' : '40 - 49');
        }
      }
    } else if (isSchoolOrPre) {
      setIfEmpty('PPM00000319', record.bb);
      setIfEmpty('PPM00000333', record.tb);
      setIfEmpty('PPM00000607', record.gula_darah);
      if (pKey.startsWith('anak_remaja_')) {
        setIfEmpty('PPM00000310', record.td_sistolik);
        setIfEmpty('PPM00000338', record.td_diastolik);
        setIfEmpty('PPM00000378', record.hb);
        if (!isAnswered(answers['PPM00000183']) && isAnswered(record.merokok)) {
          answers['PPM00000183'] = String(record.merokok).toLowerCase().includes('ya') ? 'Ya' : 'Tidak';
        }
      }
    } else if (isToddler) {
      setIfEmpty('PPM00000724', record.bb);
      setIfEmpty('PPM00000086', record.tb);
      setIfEmpty('PPM00000607', record.gula_darah);
      if (pKey === 'balita_1_2') {
        setIfEmpty('PPM00000030', record.hb);
      }
    }

    return answers;
  }

  function toNum(v) {
    if (v === null || v === undefined || String(v).trim() === '') return null;
    const n = parseFloat(String(v).replace(',', '.'));
    return isNaN(n) ? null : n;
  }

  // Sinkronisasi balik jawaban form CKG (berbasis kode PPM) ke field top-level Bot ENCO
  function syncCkgAnswersToRecord(record, answers, profile) {
    if (!record || !answers) return;

    const pKey = profile?.key || '';
    const bb = toNum(answers['PPM00000248']) ?? toNum(answers['PPM00000319']) ?? toNum(answers['PPM00000724']);
    const tb = toNum(answers['PPM00000086']) ?? toNum(answers['PPM00000333']);
    const lp = toNum(answers['PPM00000202']) ?? toNum(answers['PPM00000090']);
    const tdSis = toNum(answers['PPM00000012']) ?? toNum(answers['PPM00000310']);
    const tdDia = toNum(answers['PPM00000019']) ?? toNum(answers['PPM00000338']);
    const gds = toNum(answers['PPM00000731']) ?? toNum(answers['PPM00000607']) ?? toNum(answers['PPM00000733']);
    const kol = toNum(answers['PPM00000010']);
    const hb = toNum(answers['PPM00000378']) ?? toNum(answers['PPM00000583']) ?? toNum(answers['PPM00000030']) ?? toNum(answers['PPM00000162']);

    if (bb !== null) record.bb = bb;
    if (tb !== null) record.tb = tb;
    if (lp !== null) record.lp = lp;
    if (bb !== null && bb > 0 && tb !== null && tb > 0) {
      const tbM = tb / 100;
      record.imt = parseFloat((bb / (tbM * tbM)).toFixed(1));
    }
    if (tdSis !== null) record.td_sistolik = Math.round(tdSis);
    if (tdDia !== null) record.td_diastolik = Math.round(tdDia);
    if (gds !== null) record.gula_darah = Math.round(gds);
    if (kol !== null) record.kolesterol = Math.round(kol);
    if (hb !== null) record.hb = hb;

    // Merokok
    if (isAnswered(answers['PPM00000183'])) {
      record.merokok = answers['PPM00000183'] === 'Ya' ? 'Ya' : 'Tidak';
    } else if (isAnswered(answers['PPM00000288'])) {
      record.merokok = answers['PPM00000288'] === 'Ya' ? 'Ya' : 'Tidak';
    } else if (isAnswered(answers['PPM00000561'])) {
      record.merokok = answers['PPM00000561'] === 'Ya' ? 'Ya' : 'Tidak';
    }

    // Status Perkawinan
    if (isAnswered(answers['PPM00000172'])) {
      record.status_pernikahan = String(answers['PPM00000172']).toUpperCase();
    }

    // Mata & Penglihatan
    const mataVals = [answers['PPM00000040'], answers['PPM00000371'], answers['PPM00000415'], answers['PPM00000592'], answers['PPM00000078']].filter(isAnswered);
    if (mataVals.length > 0) {
      const hasIssue = mataVals.some(v => /curiga|indikasi|gangguan|kelainan/i.test(v));
      record.mata = hasIssue ? 'Gangguan Penglihatan' : 'Normal';
    }

    // Katarak
    if (isAnswered(answers['PPM00000072'])) {
      record.katarak = /katarak/i.test(answers['PPM00000072']) ? 'Ya' : 'Tidak';
    }

    // Telinga & Pendengaran
    const telingaVals = [
      answers['PPM00000020'], answers['PPM00000559'], answers['PPM00000560'],
      answers['PPM00000308'], answers['PPM00000412'], answers['PPM00000324'],
      answers['PPM00000413'], answers['PPM00000349'], answers['PPM00000414'],
      answers['PPM00000591'], answers['PPM00000589']
    ].filter(isAnswered);
    if (telingaVals.length > 0) {
      const hasEarIssue = telingaVals.some(v => /curiga|indikasi|ada serumen|ada infeksi|gangguan/i.test(v));
      record.telinga = hasEarIssue ? 'Gangguan Pendengaran' : 'Normal';
    }

    // Gigi
    if (isAnswered(answers['PPM00000025'])) {
      record.gigi = answers['PPM00000025'] === 'Ya' ? 'Karies' : 'Baik';
    } else if (isAnswered(answers['PPM00000393'])) {
      record.gigi = answers['PPM00000393'] === 'Tidak ada' ? 'Baik' : 'Karies';
    }

    // Simpan seluruh detail jawaban PPM + metadata
    const cleanedAnswers = {};
    Object.keys(answers).forEach(k => {
      if (isAnswered(answers[k])) cleanedAnswers[k] = String(answers[k]).trim();
    });

    const stats = getCkgFormStats(profile, cleanedAnswers);
    record.pemeriksaan_detail = cleanedAnswers;
    record.pemeriksaan_kategori = profile.key;
    record.pemeriksaan_kategori_label = profile.label;
    record.pemeriksaan_gender = profile.gender;
    record.pemeriksaan_filled_count = stats.filledQuestions;
    record.pemeriksaan_total_count = stats.totalQuestions;
    record.pemeriksaan_filled_forms = stats.completedForms;
    record.pemeriksaan_total_forms = stats.totalForms;
    record.pemeriksaan_updated_at = new Date().toISOString();
    record.pemeriksaan_updated_by = (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('ckg_user_name')) || record.petugas_entry || 'Admin';

    // Khusus bayi: pastikan field lama tidak tetap 0 kosong membingungkan
    if (pKey === 'bayi_0_5' || pKey === 'bayi_6_11') {
      const bbGram = toNum(answers['PPM00000033']) ?? toNum(answers['PPM00000016']);
      if (bbGram !== null && bbGram > 0) {
        record.bb = parseFloat((bbGram / 1000).toFixed(2));
      }
    }
  }

  function getImtStatusInfo(bbVal, tbVal) {
    const bb = toNum(bbVal);
    const tb = toNum(tbVal);
    if (!bb || !tb || bb <= 0 || tb <= 0) return null;
    const tbM = tb / 100;
    const imt = (bb / (tbM * tbM));
    const imtStr = imt.toFixed(1);
    if (imt < 18.5) return { imt: imtStr, label: 'Kurus / Kurang BB', badge: 'badge-amber' };
    if (imt <= 25.0) return { imt: imtStr, label: 'Normal', badge: 'badge-emerald' };
    if (imt <= 27.0) return { imt: imtStr, label: 'Kelebihan BB', badge: 'badge-amber' };
    return { imt: imtStr, label: 'Obesitas', badge: 'badge-rose' };
  }

  function ckgDateValueToIso(val) {
    const s = String(val || '').trim();
    if (!s) return '';
    // Format ISO YYYY-MM-DD
    const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
    // Format DDMMYYYY (8 digit tanpa pemisah, standar Portal Sehat Indonesiaku)
    const ddmmyyyy = s.match(/^(\d{2})(\d{2})(\d{4})$/);
    if (ddmmyyyy) return `${ddmmyyyy[3]}-${ddmmyyyy[2]}-${ddmmyyyy[1]}`;
    // Format DD/MM/YYYY atau DD-MM-YYYY
    const sepMatch = s.match(/^(\d{2})[\/\-](\d{2})[\/\-](\d{4})$/);
    if (sepMatch) return `${sepMatch[3]}-${sepMatch[2]}-${sepMatch[1]}`;
    return '';
  }

  function ckgIsoToDateFormat(isoVal, dateFormat = 'iso') {
    const s = String(isoVal || '').trim();
    if (!s) return '';
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return s;
    if (dateFormat === 'ddmmyyyy') return `${m[3]}${m[2]}${m[1]}`;
    return s;
  }

  function formatCkgDateDisplay(val) {
    const iso = ckgDateValueToIso(val);
    if (!iso) return String(val || '');
    const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return String(val || '');
    const pretty = `${m[3]}-${m[2]}-${m[1]}`;
    return val && val !== pretty && val !== iso ? `${pretty} (${val})` : pretty;
  }

  // Export global
  global.CKG_FORM_PROFILES = CKG_FORM_PROFILES;
  global.CKG_DROPDOWN_SUGGESTIONS = CKG_DROPDOWN_SUGGESTIONS;
  global.resolveCkgFormProfile = resolveCkgFormProfile;
  global.getCkgProfileByKey = getCkgProfileByKey;
  global.getCkgFormStats = getCkgFormStats;
  global.hydrateCkgAnswersFromRecord = hydrateCkgAnswersFromRecord;
  global.syncCkgAnswersToRecord = syncCkgAnswersToRecord;
  global.getImtStatusInfo = getImtStatusInfo;
  global.computeExactAgeCkg = computeExactAge;
  global.normalizeGenderCodeCkg = normalizeGenderCode;
  global.ckgDateValueToIso = ckgDateValueToIso;
  global.ckgIsoToDateFormat = ckgIsoToDateFormat;
  global.formatCkgDateDisplay = formatCkgDateDisplay;

})(typeof window !== 'undefined' ? window : globalThis);
