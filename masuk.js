/* English Reading — masuk siswa (NISN + kode akses) dan sinkron kemajuan ke server (10 Okt 2026).
   Tampilan dan fasilitas meniru halaman siswa Matematika Dasar: layar sambutan + 3 langkah + kartu masuk, tautan
   "Masuk guru", jam sisa sesi kelas di bilah atas, tombol Keluar, dan pengawasan keluar halaman saat sesi kelas
   (alarm bunyi + getar, layar peringatan, klik kanan dan salin dicegah, kunci dengan kode buka).
   Alur: token tersimpan → er_lanjut; bila tidak ada → layar masuk → er_masuk. Kemajuan dari server ditulis ke
   localStorage (kunci er_skor, er_paham, er_sub, er_dengar, er_dek, er_sub_cek) lalu app.js dimuat; app.js tetap
   membaca/menulis localStorage, dan setiap tulisan ke kunci itu dijadwalkan terkirim (er_simpan).
   Kemajuan lama di perangkat (sebelum ada login) dipindahkan ke akun yang pertama kali masuk di perangkat itu.
   Uji coba guru (Tahapan Level → Coba): index.html#coba=<id level> — tanpa akun, data di sessionStorage, tidak dikirim. */
(function () {
  'use strict';
  const SB = window.TKA_SUPABASE;
  const layar = document.getElementById('layar');
  const skrip = document.currentScript;
  const $ = id => document.getElementById(id);
  const KUNCI = { er_skor: 'skor', er_paham: 'paham', er_sub: 'sub', er_dengar: 'dengar', er_dek: 'dek', er_sub_cek: 'sub_cek' };
  const baca = (k, a) => { try { const v = localStorage.getItem(k); return v === null ? a : JSON.parse(v); } catch (e) { return a; } };
  const tulis = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* abaikan */ } };
  const hapus = k => { try { localStorage.removeItem(k); } catch (e) { /* abaikan */ } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function toast(m) { const t = $('er-toast'); if (!t) return; t.textContent = m; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600); }

  async function rpc(fn, args, opsi) {
    if (!SB) throw new Error('Server belum diatur (config.js belum ada).');
    let r, t;
    try {
      r = await fetch(`${SB.url}/rest/v1/rpc/${fn}`, {
        method: 'POST', keepalive: !!(opsi && opsi.keepalive),
        headers: { 'Content-Type': 'application/json', apikey: SB.key, ...(/^eyJ[\w-]*\.[\w-]+\.[\w-]*$/.test(SB.key) ? { Authorization: 'Bearer ' + SB.key } : {}) },   // Bearer hanya untuk JWT (siap pindah server)
        body: JSON.stringify(args || {})
      });
      t = await r.text();
    } catch (e) { const g = new Error('Tidak tersambung ke server. Periksa internet lalu coba lagi.'); g.jaringan = true; throw g; }
    let j = null;
    try { j = t ? JSON.parse(t) : null; } catch (e) { /* bukan JSON */ }
    if (!r.ok) {
      const g = new Error((j && (j.message || j.hint)) || t || ('Galat ' + r.status));
      if (r.status >= 502 || (r.status >= 500 && !j)) g.jaringan = true;
      throw g;
    }
    return j;
  }

  // ---------- Kemajuan: gabungan sama dengan er_gabung di server ----------
  function gabung(a, b) {
    a = a || {}; b = b || {};
    const o = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
    const maks = (x, y) => { const h = { ...o(x) }; Object.entries(o(y)).forEach(([k, v]) => { if (typeof v === 'number' && !(h[k] >= v)) h[k] = v; }); return h; };
    const sub = {};
    new Set([...Object.keys(o(a.sub)), ...Object.keys(o(b.sub))]).forEach(id => {
      const sa = (o(a.sub)[id] || {}).s || [], sb = (o(b.sub)[id] || {}).s || [];
      const s = Array.from({ length: Math.max(sa.length, sb.length) }, (_, i) => {
        const x = sa[i], y = sb[i];
        return typeof x === 'number' && typeof y === 'number' ? Math.max(x, y) : typeof x === 'number' ? x : typeof y === 'number' ? y : null;
      });
      sub[id] = (o(a.sub)[id] || {}).lama || (o(b.sub)[id] || {}).lama ? { s, lama: true } : { s };
    });
    return { skor: maks(a.skor, b.skor), paham: maks(a.paham, b.paham), sub, dengar: { ...o(a.dengar), ...o(b.dengar) },
      dek: { ...o(a.dek), ...o(b.dek) }, sub_cek: [...new Set([...(a.sub_cek || []), ...(b.sub_cek || [])])] };
  }
  const dataLokal = () => { const d = {}; Object.entries(KUNCI).forEach(([k, n]) => { d[n] = baca(k, n === 'sub_cek' ? [] : {}); }); return d; };
  const adaIsi = d => Object.entries(d).some(([, v]) => (Array.isArray(v) ? v.length : Object.keys(v || {}).length));
  const tulisLokal = d => Object.entries(KUNCI).forEach(([k, n]) => tulis(k, d[n] || (n === 'sub_cek' ? [] : {})));

  // ---------- Sinkron ----------
  // Kiriman sebagian (10 Okt 2026): hanya isian kemajuan yang belum diketahui server yang dikirim.
  // `dasar` = sidik salinan server (dari er_masuk/er_lanjut) atau kiriman terakhir yang berhasil. Server
  // menggabungkan (nilai terbaik/gabungan), jadi isian yang tidak dikirim tetap utuh di server. Bila kiriman
  // gagal, dasar tidak berubah dan isian itu ikut lagi berikutnya; muat ulang halaman = dasar dari server lagi.
  let dasar = {};
  // Urutan kunci dibakukan: jsonb di server menyusun ulang kunci objek, jadi bandingkan isinya, bukan urutannya.
  const baku = x => Array.isArray(x) ? x.map(baku)
    : x && typeof x === 'object' ? Object.keys(x).sort().reduce((o, k) => { o[k] = baku(x[k]); return o; }, {}) : x;
  const tera = x => JSON.stringify(baku(x));
  const sidik = d => {
    const o = {};
    Object.entries(d || {}).forEach(([n, v]) => {
      o[n] = Array.isArray(v) ? new Set(v.map(String))
        : Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).map(([k, x]) => [k, tera(x)]));
    });
    return o;
  };
  function selisih(d) {
    const h = {};
    Object.entries(d).forEach(([n, v]) => {
      const b = dasar[n];
      if (Array.isArray(v)) { const baru = v.filter(x => !(b instanceof Set && b.has(String(x)))); if (baru.length) h[n] = baru; return; }
      const o = {};
      Object.entries(v && typeof v === 'object' ? v : {}).forEach(([k, x]) => { if (!b || b instanceof Set || b[k] !== tera(x)) o[k] = x; });
      if (Object.keys(o).length) h[n] = o;
    });
    return h;
  }
  let akun = null, jadwal = null, antre = baca('er_antre', []), sedang = false, coba = 0;
  async function kirim(keepalive) {
    if (!akun || akun.coba || sedang) return;
    sedang = true;
    const hasil = antre.slice(0, 50), semua = dataLokal();
    try {
      const r = await rpc('er_simpan', { p_token: akun.token, p_data: selisih(semua), p_hasil: hasil }, { keepalive });
      dasar = sidik(semua);
      antre = antre.slice(hasil.length); tulis('er_antre', antre);
      coba = 0;
      tandaSinkron('ok');
      if (r && r.terkunci) { akun.terkunci = true; tampilKunci(); }
      else if (antre.length) setTimeout(kirim, 300);
    } catch (e) {
      if (e.jaringan) { tandaSinkron('tertunda'); coba++; clearTimeout(jadwal); jadwal = setTimeout(kirim, Math.min(60000, 5000 * coba)); }
      else if (/berakhir|masuk lagi/i.test(e.message)) { sesiHabisCek(); }
      else tandaSinkron('galat');
    } finally { sedang = false; }
  }
  function jadwalKirim() { if (!akun || akun.coba) return; clearTimeout(jadwal); tandaSinkron('menunggu'); jadwal = setTimeout(kirim, 1500); }
  function tandaSinkron(s) {
    const el = $('er-sinkron');
    if (!el) return;
    el.dataset.s = s;
    el.textContent = { ok: '✓ Tersimpan', menunggu: 'Menyimpan…', tertunda: '⚠ Belum tersimpan (menunggu internet)', galat: '⚠ Gagal menyimpan' }[s] || '';
  }
  window.addEventListener('pagehide', () => { if (akun && !akun.coba && (jadwal || antre.length)) { clearTimeout(jadwal); kirim(true); } });
  window.addEventListener('online', () => { if (akun) kirim(); });

  // ---------- Catatan perekaman gagal (6 Nov 2026) ----------
  // Jenis galat, yang terdengar oleh pengenal suara, dan perangkat → er_lapor_rekam. Hanya catatan untuk guru/admin:
  // tidak menahan apa pun; bila server menolak (mis. sesi berakhir) catatan dibuang, bila internet putus dicoba lagi.
  let antreRekam = baca('er_antre_rekam', []), jadwalRekam = null, kirimRekamJalan = false;
  async function kirimRekam(keepalive) {
    if (!akun || akun.coba || kirimRekamJalan || !antreRekam.length) return;
    kirimRekamJalan = true;
    const isi = antreRekam.slice(0, 20);
    let lanjut = false;
    try {
      await rpc('er_lapor_rekam', { p_token: akun.token, p_data: isi }, { keepalive });
      lanjut = true;
    } catch (e) {
      if (e.jaringan) { clearTimeout(jadwalRekam); jadwalRekam = setTimeout(kirimRekam, 30000); return; }
    } finally {
      kirimRekamJalan = false;
    }
    antreRekam = antreRekam.slice(isi.length); tulis('er_antre_rekam', antreRekam);
    if (lanjut && antreRekam.length) setTimeout(kirimRekam, 500);
  }
  window.addEventListener('pagehide', () => { if (akun && !akun.coba && antreRekam.length) { clearTimeout(jadwalRekam); kirimRekam(true); } });
  window.addEventListener('online', () => { if (akun) kirimRekam(); });

  // ---------- Sub level yang sedang dikerjakan (24 Nov 2026) ----------
  // Tiap soal dinilai → er_lapor_berjalan (paling sering sekali per 4 detik; yang dikirim selalu keadaan terbaru).
  // Hanya laporan untuk halaman guru: gagal kirim diabaikan, soal berikutnya mengirim lagi. null = sub selesai/ditinggal.
  let brjIsi = null, brjJadwal = null, brjPada = 0, brjJalan = false;
  function laporBerjalan(d) {
    if (!akun || akun.coba || !akun.token) return;
    brjIsi = d || null;
    clearTimeout(brjJadwal);
    brjJadwal = setTimeout(kirimBerjalan, brjIsi ? Math.max(300, 4000 - (Date.now() - brjPada)) : 300);
  }
  async function kirimBerjalan() {
    if (brjJalan) { brjJadwal = setTimeout(kirimBerjalan, 1000); return; }
    brjJalan = true; brjPada = Date.now();
    try { await rpc('er_lapor_berjalan', { p_token: akun.token, p_data: brjIsi }); }
    catch (e) { /* abaikan */ }
    finally { brjJalan = false; }
  }

  // Antarmuka untuk app.js
  async function keluar() {
    clearTimeout(jadwal);
    if (akun && akun.coba) { try { sessionStorage.clear(); } catch (e) { /* abaikan */ } window.close(); location.replace(location.pathname); return; }
    try { await kirim(); } catch (e) { /* abaikan */ }
    try { await rpc('er_keluar', { p_token: akun.token }); } catch (e) { /* abaikan */ }
    hapus('er_token');
    location.replace(location.pathname);
  }
  window.ER_SINKRON = {
    kunci: KUNCI,
    jadwal: jadwalKirim,
    catat(h) { if (!akun || akun.coba || !h || !h.level) return; antre.push(h); tulis('er_antre', antre.slice(-200)); jadwalKirim(); },
    rekam(d) {
      if (!akun || akun.coba || !d) return;
      antreRekam.push(d); antreRekam = antreRekam.slice(-40); tulis('er_antre_rekam', antreRekam);
      clearTimeout(jadwalRekam); jadwalRekam = setTimeout(kirimRekam, 2000);
    },
    berjalan: laporBerjalan,
    keluar
  };

  // ---------- Bilah atas: nama, jam sisa sesi kelas, Keluar ----------
  let jamT = null;
  function pasangKepala() {
    const s = akun.siswa || {};
    $('hd-sub').textContent = akun.coba ? 'Uji coba guru · tidak masuk rekap' : [s.nama, s.kelas, akun.mode === 'kelas' ? 'Sesi kelas' : 'Latihan mandiri'].filter(Boolean).join(' · ');
    if (!akun.coba && akun.mode === 'mandiri') { const pl = (akun.atur || {}).pilihan || '', tp = (akun.atur || {}).profil, ket = pl === 'sesi' ? 'melanjutkan latihan sesi kegiatan dari gurumu. Kemajuan' : pl.startsWith('t:') && tp ? `mengikuti tahapan "${esc(tp.nama)}" dari gurumu. Kemajuan` : 'kemajuan';
      $('uji-pita-wadah').innerHTML = `<div class="uji-pita" role="note"><b>Latihan mandiri</b> · ${ket} di sini terpisah dari kemajuan resmi. Kemajuan resmi hanya bertambah saat sesi kelas bersama guru.</div>`; }
    $('btn-keluar').hidden = false;
    clearInterval(jamT);
    const jam = $('jam');
    jam.hidden = akun.mode !== 'kelas' || !akun.berakhir;
    // Latihan mandiri: periksa tiap menit apakah guru membuka sesi kelas (13 Okt 2026)
    if (akun.mode === 'mandiri' && !akun.coba && akun.token) { jamT = setInterval(cekMandiri, 60000); return; }
    if (jam.hidden) return;
    const detak = () => {
      const sisa = Math.max(0, Math.round((new Date(akun.berakhir) - Date.now()) / 1000));
      jam.textContent = `${Math.floor(sisa / 60)}:${String(sisa % 60).padStart(2, '0')}`;
      jam.classList.toggle('hampir', sisa <= 60);
      if (sisa <= 0) {
        // Sebelum menutup, tanya server dulu: guru mungkin baru menambah waktu sesi
        if (cekJalan) return;
        if (Date.now() - cekPada > 5000) { cekWaktu(); return; }
        clearInterval(jamT); kirim().finally(() => sesiHabis('Waktu sesi kelas sudah habis. Kemajuanmu tersimpan. Masuk lagi untuk berlatih mandiri.'));
      } else if (Date.now() - cekPada > 60000) cekWaktu();
    };
    cekPada = Date.now();
    detak(); jamT = setInterval(detak, 1000);
  }
  /* Sisa waktu dari server (13 Okt 2026): guru bisa menambah/mengurangi waktu sesi kelas. Dibaca tiap menit selama
     sesi kelas (er_sisa_waktu, ringan) dan sekali lagi sebelum sesi ditutup. */
  /* Tombol mata di kotak PIN guru (13 Okt 2026), sama dengan halaman guru: lihat / sembunyikan PIN yang diketik. */
  const MATA = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const MATA_TUTUP = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  function pasangMata(i) {
    if (!i || i.closest('.pin-bungkus')) return;
    if (!document.getElementById('gaya-pin-lihat')) {
      const g = document.createElement('style'); g.id = 'gaya-pin-lihat';
      g.textContent = '.pin-bungkus{position:relative;display:block}.pin-bungkus>input{width:100%;box-sizing:border-box}.pin-bungkus>input::placeholder{letter-spacing:normal}'
        + '.pin-bungkus .pin-lihat{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:38px;height:38px;min-height:0;min-width:0;margin:0;padding:0;display:grid;place-items:center;border:0;border-radius:8px;background:transparent;color:#6b6b6b;box-shadow:none;cursor:pointer}'
        + '.pin-bungkus .pin-lihat:hover,.pin-bungkus .pin-lihat[aria-pressed=true]{background:rgba(0,0,0,.06);color:#222}.pin-bungkus .pin-lihat:focus-visible{outline:2px solid #c29433;outline-offset:1px}';
      document.head.appendChild(g);
    }
    const w = document.createElement('span'); w.className = 'pin-bungkus'; i.parentNode.insertBefore(w, i); w.appendChild(i);
    i.style.paddingRight = '46px'; if (getComputedStyle(i).textAlign === 'center') { i.style.paddingLeft = '46px'; i.style.textAlign = 'center'; }   // tetap di tengah saat PIN ditampilkan
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pin-lihat'; b.innerHTML = MATA;
    b.title = 'Lihat PIN'; b.setAttribute('aria-label', 'Lihat PIN'); b.setAttribute('aria-pressed', 'false');
    b.onmousedown = e => e.preventDefault();
    b.onclick = e => { e.preventDefault(); const lihat = i.type === 'password'; i.type = lihat ? 'text' : 'password'; b.innerHTML = lihat ? MATA_TUTUP : MATA;
      b.title = lihat ? 'Sembunyikan PIN' : 'Lihat PIN'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', String(lihat)); i.focus(); };
    w.appendChild(b);
  }
  let cekPada = 0, cekJalan = false;
  /* Guru membuka sesi kelas saat siswa latihan mandiri (13 Okt 2026): server mengakhiri latihan mandiri.
     Siswa diarahkan masuk lagi dengan kode akses BARU, supaya tahapan rombel dan kemajuan resmi berlaku. */
  const PESAN_SESI_KELAS = 'Gurumu membuka sesi kelas. Latihan mandirimu sudah tersimpan. Masuk lagi dengan NISN dan kode akses yang BARU dari guru.';
  async function sesiHabisCek() {
    if (akun && akun.mode === 'mandiri' && akun.token) {
      try { const r = await rpc('er_sisa_waktu', { p_token: akun.token }); if (r.alasan === 'sesi_kelas') return sesiHabis(PESAN_SESI_KELAS); }
      catch (e) { /* tetap ke pesan biasa */ }
    }
    sesiHabis();
  }
  async function cekMandiri() {
    try { const r = await rpc('er_sisa_waktu', { p_token: akun.token }); if (!r.ok) { clearInterval(jamT); sesiHabis(r.alasan === 'sesi_kelas' ? PESAN_SESI_KELAS : undefined); } }   // antrean kemajuan tetap di HP, terkirim setelah masuk lagi
    catch (e) { /* jaringan: coba lagi menit berikutnya */ }
  }
  async function cekWaktu() {
    if (!akun || !akun.token || cekJalan) return;
    cekJalan = true; cekPada = Date.now();
    try {
      const r = await rpc('er_sisa_waktu', { p_token: akun.token });
      const baru = r.ok ? Date.now() + r.sisa_detik * 1000 : Date.now() - 1000, lama = new Date(akun.berakhir).getTime();
      if (r.ok && Math.abs(baru - lama) > 30000) toast(baru > lama ? 'Waktu sesi ditambah oleh guru.' : 'Waktu sesi dikurangi oleh guru.');
      akun.berakhir = new Date(baru).toISOString();
    } catch (e) { /* jaringan: tetap pakai hitungan di HP */ }
    finally { cekJalan = false; }
  }
  $('btn-keluar').onclick = () => {
    diamPantau = true;
    const ya = confirm(akun && akun.coba ? 'Akhiri uji coba?' : 'Keluar sekarang? Kemajuanmu tersimpan; masuk lagi dengan NISN untuk melanjutkan.');
    diamPantau = false; pergiPada = 0;
    if (ya) keluar();
  };

  // ---------- Pengawasan keluar halaman (sesi kelas) — sama dengan Matdas & Tryout ----------
  const ALARM_DETIK = 2, PESAN_KELUAR = 'Dilarang keras, keluar halaman ini selama latihan !!!';
  let ALARM_CTX = null, ALARM_NODE = null, pergiPada = 0, diamPantau = false;
  function siapAlarm() {
    try {
      if (!ALARM_CTX) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ALARM_CTX = new AC(); }
      if (ALARM_CTX.state === 'suspended') ALARM_CTX.resume().catch(() => {});
    } catch (e) { /* tanpa suara */ }
  }
  // 15 Des 2026: di APK 0.11+ alarm dibunyikan APK lewat aliran ALARM bervolume maksimum (volume HP kecil tidak lagi
  // membuat alarm pelan). APK lama / browser / SEB tetap memakai WebAudio.
  const alarmApk = () => { const A = window.MerdekaApp; return A && typeof A.alarm === 'function' ? A : null; };
  function bunyiAlarm() {
    const A = alarmApk();
    if (A) { try { A.alarm(ALARM_DETIK * 1000); } catch (e) { /* jembatan APK gagal: tanpa suara */ } }
    else if (ALARM_CTX) {
      hentiAlarm();
      try {
        const c = ALARM_CTX, o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
        o.type = 'square'; g.gain.value = 0.35; o.connect(g); g.connect(c.destination);
        const n = Math.ceil(ALARM_DETIK / 0.5);
        for (let i = 0; i < n; i++) o.frequency.setValueAtTime(i % 2 ? 660 : 990, t + i * 0.5);
        o.start(t); o.stop(t + n * 0.5); ALARM_NODE = o;
        o.onended = () => { if (ALARM_NODE === o) ALARM_NODE = null; };
      } catch (e) { /* tanpa suara */ }
    }
    try { if (navigator.vibrate) navigator.vibrate([500, 250, 500, 250, 500]); } catch (e) { /* tanpa getar */ }
  }
  function hentiAlarm() { const A = alarmApk(); if (A) { try { A.hentiAlarm(); } catch (e) { /* abaikan */ } }
    if (ALARM_NODE) { try { ALARM_NODE.stop(); } catch (e) { /* sudah berhenti */ } ALARM_NODE = null; } }
  const diawasi = () => !!(akun && !akun.coba && akun.mode === 'kelas' && akun.token);
  /* 10 Des 2026 (keputusan user, dibawa dari Asesmen Bersama): selama sesi kelas yang diawasi teks bacaan & soal tidak bisa
     dipilih, agar panel Google "Touch to Search"/terjemah tidak memberi jawaban tanpa keluar halaman. Latihan mandiri bebas. */
  (() => {
    const gaya = document.createElement('style');
    gaya.textContent = 'body.tanpa-pilih{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
      'body.tanpa-pilih input,body.tanpa-pilih textarea{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}';
    document.head.appendChild(gaya);
    const bolehPilih = n => { const e = n && (n.nodeType === 1 ? n : n.parentElement); return !!(e && e.closest && e.closest('input,textarea')); };
    const aturPilih = () => document.body && document.body.classList.toggle('tanpa-pilih', diawasi());
    setInterval(aturPilih, 1000);
    document.addEventListener('selectstart', e => { aturPilih(); if (document.body.classList.contains('tanpa-pilih') && !bolehPilih(e.target)) e.preventDefault(); });
    document.addEventListener('selectionchange', () => {
      if (!document.body.classList.contains('tanpa-pilih')) return;
      const sel = getSelection(); if (sel && sel.rangeCount && !sel.isCollapsed && !bolehPilih(sel.anchorNode)) sel.removeAllRanges();
    });
  })();
  /* APLIKASI SISWA (APK Android) — 11 Des 2026, permintaan user (sama dengan Matdas). Hanya bila halaman dibuka di APK
     (window.MerdekaApp); di peramban biasa tidak ada yang berubah. Selama sesi kelas yang diawasi: APK menyematkan layar,
     memblokir tangkapan layar & menjaga layar menyala; dilepas saat sesi selesai/keluar. Latihan mandiri & uji coba guru
     tidak dikunci. Melepas sematan tidak dikunci khusus: bila siswa lalu pergi, aturan keluar yang ada mencatatnya. */
  const APK = window.MerdekaApp || null;
  let APK_AKTIF = null, APK_TENANG = 0;   // sinkron awal: null → pemanggilan pertama selalu dikirim, sehingga sematan sisa halaman sebelumnya (mis. dimuat ulang saat sesi berakhir) ikut dilepas;
  // sampai APK_TENANG: blur karena dialog "Sematkan aplikasi?" tidak dihitung keluar
  function aturAPK() {
    if (!APK) return;
    const p = diawasi();
    if (p === APK_AKTIF) return;
    APK_AKTIF = p;
    try { if (p) { APK_TENANG = Date.now() + 6000; APK.mulaiUjian(); } else APK.selesaiUjian(); } catch (e) { /* abaikan */ }
  }
  if (APK) {
    setInterval(aturAPK, 1000); setTimeout(aturAPK, 0);
    window.addEventListener('merdeka-app', e => { const j = e.detail && e.detail.jenis; if (APK_AKTIF && (j === 'sematan_lepas' || j === 'minta_sematan')) APK_TENANG = Date.now() + 6000; });
  }
  function pergi() { if (diamPantau || pergiPada || !diawasi()) return; if (!document.hidden && (Date.now() < APK_TENANG || SEBterkunci())) return;   /* 14 Des 2026: di SEB layar sudah terkunci; bilah tugas/kotak sandinya bukan keluar */ pergiPada = Date.now(); bunyiAlarm(); }
  async function kembali() {
    if (!pergiPada) return;
    const d = Math.round((Date.now() - pergiPada) / 1000);
    pergiPada = 0;
    if (!diawasi()) return;
    try {
      const r = await rpc('er_lapor_keluar', { p_token: akun.token, p_detik: d });
      akun.keluar = r.keluar; akun.terkunci = r.terkunci;
      // 10 Des 2026: keluar lama langsung dikunci walau belum mencapai batas (kunci didahulukan)
      if (r.terkunci) { bunyiAlarm(); return tampilKunci(r, d); }
      if (!r.dihitung) return tampilSekejap(d, r);
      bunyiAlarm();
      tampilPeringatan(r, d);
    } catch (e) { if (/berakhir/i.test(e.message)) sesiHabisCek(); }
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, siapAlarm, { passive: true }));
  document.addEventListener('visibilitychange', () => (document.hidden ? pergi() : kembali()));
  // Blur saat mikrofon disiapkan/merekam = kotak izin mikrofon, bukan pergi (6 Nov 2026); pindah aplikasi tetap terhitung.
  window.addEventListener('blur', () => { try { if (window.ER_SEDANG_REKAM && window.ER_SEDANG_REKAM()) return; } catch (e) { /* abaikan */ } pergi(); });
  window.addEventListener('focus', kembali);
  window.addEventListener('pagehide', pergi);
  document.addEventListener('contextmenu', e => { if (diawasi()) e.preventDefault(); });
  document.addEventListener('copy', e => { if (diawasi()) e.preventDefault(); });

  /* 10 Des 2026 (keputusan user, dibawa dari Asesmen Bersama): LAYAR TETAP MENYALA selama sesi kelas/kelompok yang diawasi,
     supaya layar yang mati sendiri (siswa ngotret/membaca lama tanpa menyentuh HP) tidak tercatat sebagai keluar halaman.
     Screen Wake Lock; cadangan video senyap berulang (assets/layar-nyala.js, NoSleep.js MIT) untuk iPhone lama.
     Latihan mandiri & uji coba guru tidak. Dilepas begitu sesi selesai / halaman latihan ditutup. */
  let WL = null, WL_VID = null, WL_SEDANG = false;
  const perluLayar = () => !document.hidden && diawasi();

  /* 10 Des 2026 (dibawa dari halaman ujian): tombol/gerakan KEMBALI Android selama sesi kelas tidak meninggalkan halaman
     (dulu halaman ditinggalkan → terhitung keluar & bisa terkunci). Latihan mandiri & uji coba guru tidak diubah. */
  let JAGA_KEMBALI = false;
  function pesanKembali() {
    let t = document.getElementById("pesan-kembali");
    if (!t) { t = document.createElement("div"); t.id = "pesan-kembali"; t.setAttribute("role", "status");
      t.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;background:#122033;color:#fff;padding:10px 16px;border-radius:10px;font-size:14px;max-width:90vw;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.25)";
      document.body.appendChild(t); }
    t.textContent = "Tombol Kembali tidak dipakai selama sesi kelas"; t.hidden = false;
    clearTimeout(pesanKembali.t); pesanKembali.t = setTimeout(() => { t.hidden = true; }, 2600);
  }
  function jagaKembali() { if (JAGA_KEMBALI || !diawasi()) return; try { history.pushState({ jaga: 1 }, ""); JAGA_KEMBALI = true; } catch (e) { /* abaikan */ } }
  window.addEventListener("popstate", () => { JAGA_KEMBALI = false; if (diawasi()) { jagaKembali(); pesanKembali(); } });
  setInterval(jagaKembali, 1000);
  function muatVideoLayar() {
    if (window.LAYAR_NYALA_MEDIA) return Promise.resolve();
    return new Promise((ok, no) => { const s = document.createElement("script"); s.src = "assets/layar-nyala.js?v=1"; s.onload = ok; s.onerror = () => { s.remove(); no(new Error("muat")); }; document.head.appendChild(s); });
  }
  async function aturLayar() {
    if (!perluLayar()) { lepasLayar(); return; }
    if (WL_SEDANG) return; WL_SEDANG = true;
    try {
      if (navigator.wakeLock && navigator.wakeLock.request) {
        if (WL && !WL.released) return;
        try { WL = await navigator.wakeLock.request("screen"); WL.addEventListener("release", () => { WL = null; }); if (!perluLayar()) lepasLayar(); return; }
        catch (e) { /* mis. mode hemat baterai → cadangan video */ }
      }
      if (WL_VID && !WL_VID.paused) return;
      try {
        await muatVideoLayar();
        if (!WL_VID) {
          const v = document.createElement("video"); v.setAttribute("playsinline", ""); v.setAttribute("muted", ""); v.muted = true; v.loop = true; v.setAttribute("title", "Layar tetap menyala");
          v.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none";
          [["webm", LAYAR_NYALA_MEDIA.webm], ["mp4", LAYAR_NYALA_MEDIA.mp4]].forEach(([t, u]) => { const so = document.createElement("source"); so.src = u; so.type = "video/" + t; v.appendChild(so); });
          document.body.appendChild(v); WL_VID = v;
        }
        await WL_VID.play(); if (!perluLayar()) lepasLayar();
      } catch (e) { /* ditolak sampai siswa menyentuh layar → dicoba lagi saat disentuh */ }
    } finally { WL_SEDANG = false; }
  }
  function lepasLayar() { if (WL) { try { WL.release(); } catch (e) { /* abaikan */ } WL = null; } if (WL_VID && !WL_VID.paused) { try { WL_VID.pause(); } catch (e) { /* abaikan */ } } }
  document.addEventListener("visibilitychange", () => { aturLayar(); });
  ["pointerdown", "touchstart"].forEach((ev) => document.addEventListener(ev, () => { if (perluLayar() && !(WL && !WL.released) && !(WL_VID && !WL_VID.paused)) aturLayar(); }, { passive: true }));
  setInterval(() => { const pegang = (WL && !WL.released) || (WL_VID && !WL_VID.paused); if (perluLayar() !== !!pegang) aturLayar(); }, 2000);

  function tirai(kunci, ikon, judul, isi, aksi) {
    let el = $('er-tirai');
    if (!el) {
      el = document.createElement('div'); el.id = 'er-tirai'; el.className = 'er-tirai'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-modal', 'true');
      el.innerHTML = '<div class="kotak-tirai"><div class="ikon-tirai" id="t-ikon" aria-hidden="true"></div><h2 id="t-judul"></h2><p id="t-isi"></p><div id="t-aksi"></div></div>';
      document.body.appendChild(el);
    }
    el.classList.toggle('kunci', kunci); el.hidden = false;
    $('t-ikon').textContent = ikon; $('t-judul').textContent = judul; $('t-isi').innerHTML = isi; $('t-aksi').innerHTML = aksi;
  }
  const tutupTirai = () => { const el = $('er-tirai'); if (el) el.hidden = true; };
  function tombolMengerti() { $('t-ok').onclick = () => { hentiAlarm(); tutupTirai(); }; $('t-ok').focus(); }
  function tampilSekejap(d, r) {
    tirai(false, '⚠', PESAN_KELUAR, `Kamu keluar ${d} detik — kali ini <b>tidak dihitung</b>. Keluar ${r && r.toleransi ? `${r.toleransi} detik atau lebih` : 'lebih lama'} akan dicatat dan dihitung.` +
      (r && r.jenis === 'singkat' ? '<br>Keluar singkat juga dicatat: <b>setiap 3 kali keluar singkat dihitung 1 kali keluar</b>.' : '') +
      (r && r.lama_keluar > 0 ? `<br>Keluar lebih dari <b>${r.lama_keluar} detik</b> langsung mengunci latihan.` : ''),
      '<button id="t-ok">Saya mengerti, lanjutkan</button>');
    tombolMengerti();
  }
  function tampilPeringatan(r, d) {
    const sisa = r.batas > 0 ? Math.max(0, r.batas - r.sejak_buka) : 0;
    tirai(false, '⚠', PESAN_KELUAR,
      (r.jenis === 'singkat3' ? '<b>3 kali keluar singkat dihitung 1 kali keluar.</b> ' : '') +
      `Tercatat <b>${r.keluar} kali</b>${d ? ` (terakhir ${d} detik)` : ''}` +
      (r.batas > 0 ? ` — batas <b>${r.batas}</b>${r.keluar !== r.sejak_buka ? ' sejak dibuka guru' : ''}. ` +
        (sisa <= 1 ? '<b>Sekali lagi keluar, latihan dikunci</b> dan kamu harus memanggil guru.' : 'Pada batas itu latihan akan dikunci.') : '.') +
      (r.lama_keluar > 0 ? ` Keluar lebih dari <b>${r.lama_keluar} detik</b> langsung mengunci latihan.` : '') +
      ' Tetap di halaman ini sampai selesai.',
      '<button id="t-ok">Saya mengerti, lanjutkan</button>');
    tombolMengerti();
  }
  function tampilKunci(r, d) {
    tirai(true, '🔒', 'Latihan dikunci',
      `<b>${PESAN_KELUAR}</b><br>` + (r && r.kunci_lama ? `Kamu keluar <b>${d} detik</b> — lebih dari ${r.lama_keluar} detik, jadi latihan langsung dikunci. `
        : `Kamu meninggalkan halaman latihan${akun && akun.keluar ? ` <b>${akun.keluar} kali</b>` : ''}. `) +
      'Panggil guru untuk memasukkan <b>kode buka</b>. Waktu sesi tetap berjalan.',
      '<input type="password" id="t-kode" autocomplete="new-password" autocapitalize="characters" spellcheck="false" placeholder="Kode buka dari guru" aria-label="Kode buka">' +  // 10 Des 2026: disamarkan (***)
      '<button id="t-buka">Buka kunci</button>' +
      '<button class="tautan-tirai" id="t-periksa">Sudah dibuka guru dari halamannya? Periksa lagi</button>');
    const buka = async (fn, args) => {
      try {
        const p = await rpc(fn, args);
        akun.terkunci = !!p.terkunci;
        if (akun.terkunci) return toast('Latihan masih dikunci.');
        hentiAlarm(); tutupTirai(); toast('Kunci dibuka — lanjutkan latihan'); kirim();
      } catch (e) { if (/berakhir/i.test(e.message)) return sesiHabisCek(); toast(e.message); }
    };
    $('t-buka').onclick = () => buka('er_buka_kunci', { p_token: akun.token, p_kode_buka: $('t-kode').value.trim() });
    $('t-periksa').onclick = () => buka('er_lanjut', { p_token: akun.token });
    $('t-kode').addEventListener('keydown', e => { if (e.key === 'Enter') { e.stopPropagation(); $('t-buka').click(); } });
  }
  /* Bantuan guru (11 Nov 2026): HP siswa bermasalah sehingga Listening (Dengarkan) atau Reading (Baca & Koreksi)
     tidak bisa diselesaikan → guru mengetik PIN guru / kode buka kunci di HP ini untuk melewatkan syaratnya.
     Bawaan untuk level ini saja; guru boleh mencentang "semua level sampai akhir hari ini". Dipanggil dari app.js. */
  window.ER_LEWATI = (lv, perlu, selesai) => {
    if (!akun || !akun.token) return;
    const pil = (k, l) => perlu[k] ? `<label class="lw-pil"><input type="checkbox" id="lw-${k}" checked><span>${l}</span></label>` : '';
    tirai(false, '🔑', 'Bantuan guru: lewati syarat',
      `Hanya untuk HP yang bermasalah. <b>Guru</b> mengetik PIN guru atau kode buka kunci.<br>Level: <b>${esc(lv.nama)}</b>`,
      `<div class="lw-isi">${pil('dengar', '🎧 Lewati Listening (Dengarkan)')}${pil('baca', '🎤 Lewati Reading (Baca &amp; Koreksi)')}
        <label class="lw-pil lw-semua"><input type="checkbox" id="lw-semua"><span>Berlaku untuk <b>semua level</b> sampai akhir hari ini</span></label>
        <input type="password" id="lw-kode" autocomplete="off" placeholder="PIN guru / kode buka kunci" aria-label="PIN guru atau kode buka kunci">
        <button id="lw-ok">Lewati syarat</button><button class="tautan-tirai" id="lw-batal">Batal</button></div>`);
    pasangMata($('lw-kode'));
    $('lw-kode').focus();
    $('lw-batal').onclick = tutupTirai;
    $('lw-ok').onclick = async () => {
      const dengar = !!($('lw-dengar') && $('lw-dengar').checked), bc = !!($('lw-baca') && $('lw-baca').checked);
      if (!dengar && !bc) return toast('Pilih Listening, Reading, atau keduanya.');
      if (!$('lw-kode').value.trim()) return toast('Guru: ketik PIN atau kode buka kunci.');
      $('lw-ok').disabled = true;
      try {
        const r = await rpc('er_lewati_syarat', { p_token: akun.token, p_kode: $('lw-kode').value.trim(), p_level: lv.id,
          p_dengar: dengar, p_baca: bc, p_semua: $('lw-semua').checked });
        window.ER_AKUN.lewat = r.lewat || [];
        tutupTirai(); toast('Syarat dilewati — sub level terbuka');
        if (selesai) selesai();
      } catch (e) {
        if (/berakhir/i.test(e.message)) { tutupTirai(); return sesiHabisCek(); }
        toast(e.message); $('lw-ok').disabled = false; $('lw-kode').select();
      }
    };
    $('lw-kode').addEventListener('keydown', e => { if (e.key === 'Enter') { e.stopPropagation(); $('lw-ok').click(); } });
  };
  function sesiHabis(pesan) {
    // akun null = panggilan kedua untuk akhir yang sama: penanda dari panggilan pertama jangan dihapus
    try { if (!akun) { /* biarkan */ } else if (akun.mode === 'kelas' && !akun.coba && akun.token) sessionStorage.setItem('er_tamat', akun.token); else sessionStorage.removeItem('er_tamat'); } catch (e) { /* abaikan */ }
    hapus('er_token');
    akun = null; clearInterval(jamT); hentiAlarm(); tutupTirai();
    location.replace(location.pathname + '#habis=' + encodeURIComponent(pesan || 'Sesimu sudah berakhir. Masuk lagi untuk melanjutkan; kemajuanmu tetap tersimpan.'));
    location.reload();
  }

  // ---------- Setelah masuk ----------
  // Kemajuan resmi (sesi kelas) dan kemajuan latihan mandiri terpisah: data di perangkat diberi tanda mode-nya
  // (er_mode_lokal), dan hanya digabung ke server bila siswa dan mode-nya sama.
  function siapkan(p, pertama) {
    const nisn = p.siswa.nisn, milik = baca('er_milik', null), modeLokal = baca('er_mode_lokal', null);
    let lokal = dataLokal(), pindah = false;
    // "Lanjut dari sesi" memuat gabungan resmi + mandiri: tandanya berbeda supaya gabungan itu tidak terkirim ke catatan mandiri bila guru mengganti pilihan.
    const tanda = p.mode === 'mandiri' && p.atur && p.atur.pilihan === 'sesi' ? 'mandiri:sesi' : p.mode;
    const sama = milik === nisn && (modeLokal || 'kelas') === tanda;
    const modeSama = milik === nisn && String(modeLokal || 'kelas').split(':')[0] === p.mode;
    if (milik && !sama) { lokal = {}; if (!modeSama) { antre = []; tulis('er_antre', antre); } }          // siswa lain, atau mode lain; nilai antrean tetap bila hanya pilihan mandiri yang berubah
    else if (!milik && adaIsi(lokal)) pindah = true;                                     // kemajuan sebelum ada login
    const gab = gabung(p.kemajuan, sama || pindah ? lokal : {});
    tulisLokal(gab);
    dasar = sidik(p.kemajuan);          // yang sudah ada di server: tidak perlu dikirim lagi
    tulis('er_milik', nisn);
    tulis('er_mode_lokal', tanda);
    tulis('er_token', p.token);
    akun = p;
    window.ER_AKUN = { siswa: p.siswa, mode: p.mode, berakhir: p.berakhir, atur: p.atur || {}, pindah, pertama, lewat: p.lewat || [] };
    if (pindah || antre.length || sama) kirim();
    pasangKepala();
    if (p.terkunci) tampilKunci();
    muatAplikasi();
  }
  function muatAplikasi() {
    if (window.__erDimuat) return;
    window.__erDimuat = true;
    const s = document.createElement('script');
    s.src = skrip.dataset.app;
    document.body.appendChild(s);
  }

  // ---------- Layar masuk (seperti Matdas) ----------
  function tampilMasuk(pesan) {
    const kodeUrl = (location.hash.match(/kode=([A-Za-z0-9]{1,16})/) || [])[1] || '';
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    $('hd-sub').textContent = 'SMA Plus Merdeka Soreang'; $('btn-keluar').hidden = true; $('jam').hidden = true;
    layar.innerHTML = `<section id="v-masuk">
      <div class="er-sambut">
        <div class="simbol" aria-hidden="true"><span style="left:8%;top:14%">A</span><span style="right:10%;top:20%">b</span><span style="left:13%;bottom:16%">?</span><span style="right:16%;bottom:28%">“ ”</span><span style="left:46%;top:6%;font-size:20px">Aa</span></div>
        <div class="sek">SMA Plus Merdeka Soreang</div>
        <h1>English Reading</h1>
        <p>Latihan membaca bahasa Inggris bertahap. Dengarkan, baca, lalu tuntaskan setiap sub level untuk naik level.</p>
      </div>
      <ol class="er-langkah" aria-label="Cara berlatih">
        <li><span class="ik">👂</span><strong>Dengarkan</strong>teks dibacakan</li>
        <li><span class="ik">🎤</span><strong>Baca</strong>dan lihat koreksinya</li>
        <li><span class="ik">▲</span><strong>Tuntaskan</strong>sub level, naik level</li>
      </ol>
      <div class="er-form-kartu">
        <form id="f-siswa" novalidate>
          <h2>Masuk untuk berlatih</h2>
          <p class="redup">Ketik NISN-mu. Saat guru membuka sesi kelas, isi juga kode akses yang ditulis guru.</p>
          <label class="isian" for="er-nisn">NISN</label>
          <input type="text" id="er-nisn" inputmode="numeric" autocomplete="off" maxlength="20">
          <div id="er-kode-baris"${kodeUrl ? '' : ' hidden'}>
            <label class="isian" for="er-kode">Kode akses</label>
            <input type="text" id="er-kode" inputmode="numeric" autocomplete="off" maxlength="16" style="text-transform:uppercase" value="${esc(kodeUrl.toUpperCase())}">
            <div class="er-qr-ok"${kodeUrl ? '' : ' hidden'}>✓ Kode akses dari QR sudah terisi. Tinggal ketik NISN-mu.</div>
          </div>
          ${pesan ? `<div class="er-pesan info" role="status">${esc(pesan)}</div>` : ''}
          <div id="er-galat" class="er-pesan" role="alert" hidden></div>
          <button class="er-tombol-masuk" id="er-tombol">Mulai latihan →</button>
          <div class="er-catatan-simpan"><span aria-hidden="true">💾</span><span>Kemajuanmu tersimpan otomatis di server, jadi bisa dilanjutkan di HP atau komputer mana pun dengan NISN yang sama.</span></div>
        </form>
        <form id="f-guru" hidden novalidate>
          <h2>Masuk ruang guru</h2>
          <p class="redup">Gunakan PIN pribadi Anda (sama dengan Asesmen Merdeka dan Matematika Dasar).</p>
          <label class="isian" for="er-pin">PIN</label>
          <input type="password" id="er-pin" autocomplete="one-time-code" placeholder="Ketik PIN" spellcheck="false">
          <div id="er-galat-guru" class="er-pesan" role="alert" hidden></div>
          <button class="er-tombol-masuk" id="er-tombol-guru">Masuk ruang guru →</button>
          <p class="er-kaki-link"><a href="#" id="lnk-siswa" style="color:var(--tinta-2)">‹ Kembali ke masuk siswa</a></p>
        </form>
      </div>
      <div class="er-kaki" id="kaki-guru"><a href="guru.html" id="lnk-guru" class="staf-link"><svg class="ik" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><span>Masuk guru</span><svg class="pnh" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div>
    </section>`;
    const galat = $('er-galat'), tombol = $('er-tombol');
    pasangMata($('er-pin'));
    const salah = (el, t) => { el.textContent = t; el.hidden = !t; };
    const bukaKode = () => { $('er-kode-baris').hidden = false; $('er-kode').focus(); };
    $('f-siswa').onsubmit = async e => {
      e.preventDefault();
      const nisn = $('er-nisn').value.trim(), kode = $('er-kode').value.trim();
      salah(galat, '');
      if (!nisn) { salah(galat, 'Isi NISN dulu.'); $('er-nisn').focus(); return; }
      tombol.disabled = true;
      try {
        const apk = await tandaAPK(nisn, t => salah(galat, t));   // dikirim hanya bila ada (server lama tidak mengenal p_apk)
        const p = await rpc('er_masuk', { p_nisn: nisn, p_kode_akses: kode || null, ...(apk ? { p_apk: apk } : {}) });
        layar.innerHTML = '';
        siapkan(p, true);
      } catch (er) {
        // NISN ikut ditampilkan supaya salah ketik langsung terlihat.
        salah(galat, /tidak terdaftar/i.test(er.message) ? `${er.message} NISN yang terbaca: ${nisn}.` : er.message);
        if (/kode akses/i.test(er.message)) bukaKode();
        if (/Aplikasi Siswa/.test(er.message)) wajibAPK(galat);
      } finally { tombol.disabled = false; }
    };
    // Masuk guru (seperti Matdas): tautan di bawah formulir menukar formulir NISN dengan formulir PIN
    const tampilGuru = guru => { $('f-siswa').hidden = guru; $('f-guru').hidden = !guru; $('kaki-guru').hidden = guru; (guru ? $('er-pin') : $('er-nisn')).focus(); };
    $('lnk-guru').onclick = e => { e.preventDefault(); tampilGuru(true); };
    $('lnk-siswa').onclick = e => { e.preventDefault(); tampilGuru(false); };
    $('f-guru').onsubmit = async e => {
      e.preventDefault();
      const pin = $('er-pin').value.trim(), g = $('er-galat-guru');
      salah(g, '');
      if (!pin) { salah(g, 'Masukkan PIN.'); return; }
      $('er-tombol-guru').disabled = true;
      try { await rpc('er_guru_masuk', { p_pin: pin }); try { sessionStorage.setItem('er_pin', JSON.stringify(pin)); } catch (x) { /* abaikan */ } location.href = 'guru.html'; }
      catch (er) { salah(g, er.message); $('er-tombol-guru').disabled = false; }
    };
    if (!kodeUrl) $('er-nisn').focus(); else $('er-nisn').focus();
  }

  /* WAJIB APLIKASI SISWA (11 Des 2026, keputusan user). Di dalam Aplikasi Siswa (APK >= 0.7) halaman meminta waktu server lalu
     tanda tangan APK atas "NISN|waktu"; server (er_masuk) memeriksanya bila sesi kelas diatur "Wajib Aplikasi Siswa".
     Di peramban biasa / APK lama: null (sesi yang tidak wajib tetap bisa dimasuki seperti dulu). */
  /* Safe Exam Browser (laptop/iPhone, 11 Des 2026): SEB memberi hash Config Key berkas .seb untuk alamat halaman ini.
     Dikirim sebagai p_apk = 'seb.<hash>.<alamat saat dimuat>[ <alamat sekarang>]'; server (apk_sah) mencocokkan dengan seb_kunci. */
  async function tandaSEB() {
    const S = window.SafeExamBrowser && window.SafeExamBrowser.security;
    if (!S) return null;
    let k = "";
    for (let i = 0; i < 3 && !/^[0-9a-f]{64}$/i.test(k || ""); i++) {   // SEB kadang belum siap pada permintaan pertama
      if (i) await new Promise((r) => setTimeout(r, 500));
      k = await new Promise((r) => { const t = setTimeout(() => r(S.configKey), 2000);
        try { S.updateKeys(() => { clearTimeout(t); r(S.configKey); }); } catch (e) { clearTimeout(t); r(S.configKey); } });
    }
    if (!/^[0-9a-f]{64}$/i.test(k || "")) return null;
    const nav = ((performance.getEntriesByType && performance.getEntriesByType("navigation")[0]) || {}).name || location.href;
    const a = [nav, location.href].map((u) => String(u).split("#")[0]);
    return "seb." + k.toLowerCase() + "." + (a[0] === a[1] ? a[0] : a.join(" "));
  }
  /* Coba ulang (14 Des 2026, permintaan user): waktu server untuk tanda APK diminta sampai 3 kali (tiap kali paling lama 8 detik).
     Internet tersendat dulu membuat tanda kosong lalu siswa ditolak "wajib Aplikasi Siswa" padahal aplikasinya benar; kini
     galatnya jelas soal internet. Server yang menolak (4xx) = null: masuk tetap dicoba tanpa tanda, seperti dulu. */
  async function waktuServer(kabar) {
    for (let i = 1; i <= 3; i++) {
      if (i > 1) { if (kabar) kabar(`Internet tersendat, mencoba lagi (${i}/3)…`); await new Promise((r) => setTimeout(r, i === 2 ? 800 : 2000)); }
      const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000);
      try {
        const r = await fetch(`${SB.url}/rest/v1/rpc/apk_waktu`, { method: "POST", cache: "no-store", signal: ac.signal, body: "{}",
          headers: { "Content-Type": "application/json", apikey: SB.key, ...(/^eyJ[\w-]*\.[\w-]+\.[\w-]*$/.test(SB.key) ? { Authorization: "Bearer " + SB.key } : {}) } });
        if (r.ok) { const t = String(await r.json()); if (/^[0-9]{9,12}$/.test(t)) return t; }
        else if (r.status < 500 && r.status !== 408 && r.status !== 429) return null;
      } catch (e) { /* putus, terlalu lama, atau jawaban bukan dari server → coba lagi */ }
      finally { clearTimeout(tm); }
    }
    const g = new Error("Tidak tersambung ke server. Periksa internet (data seluler atau Wi-Fi), lalu coba masuk lagi.");
    g.jaringan = true; throw g;
  }
  async function tandaAPK(nisn, kabar) {
    const A = window.MerdekaApp;
    if (!A || typeof A.tandaTangan !== "function") return await tandaSEB();
    const t = await waktuServer(kabar);
    try { return t && A.tandaTangan(nisn, t) || null; } catch (e) { return null; }
  }
  // Halaman dibuka di dalam Safe Exam Browser (laptop Windows/Mac). UA dipakai bila JavaScript API SEB tidak tersedia.
  const diSEB = () => !!window.SafeExamBrowser || /\bSEB\//.test(navigator.userAgent);
  // Untuk aturan keluar: hanya bila SEB memberi Config Key (nama browser saja mudah dipalsukan).
  const SEBterkunci = () => { try { return /^[0-9a-f]{64}$/i.test(window.SafeExamBrowser.security.configKey || ""); } catch (e) { return false; } };
  /* Tombol "Selesai, tutup aplikasi" di Safe Exam Browser (14 Des 2026, permintaan user): hanya dipasang di layar selesai
     (jawaban tersimpan di server / sesi kelas berakhir). Membuka quitURL berkas .seb → SEB menutup tanpa sandi pengawas.
     Keluar di tengah ujian tetap perlu sandi. Dua ketukan; di peramban biasa & APK tidak tampil. */
  function tombolTutupSEB(wadah) {
    if (!wadah || !diSEB() || wadah.querySelector(".tutup-seb")) return;
    const w = document.createElement("div"), b = document.createElement("button"), k = document.createElement("div");
    w.className = "tutup-seb"; w.style.cssText = "margin-top:14px;width:100%;text-align:center"; k.style.cssText = "font-size:13px;margin-top:6px;opacity:.8";
    b.type = "button"; b.style.cssText = "width:100%;padding:13px 16px;border:2px solid #1f2d3d;border-radius:12px;background:#fff;color:#1f2d3d;font:inherit;font-weight:700;cursor:pointer"; b.textContent = "Selesai, tutup aplikasi"; k.textContent = "Menutup Safe Exam Browser. Tidak perlu sandi pengawas.";
    let yakin = 0;
    b.onclick = () => {
      if (Date.now() - yakin > 5000) { yakin = Date.now(); b.textContent = "Yakin? Tekan sekali lagi untuk menutup"; setTimeout(() => { if (Date.now() - yakin >= 5000) b.textContent = "Selesai, tutup aplikasi"; }, 5050); return; }
      b.disabled = true; b.textContent = "Menutup…";
      setTimeout(() => { b.disabled = false; yakin = 0; b.textContent = "Selesai, tutup aplikasi"; k.textContent = "Belum tertutup? Panggil pengawas untuk mengetik sandi keluar."; }, 4000);
      location.href = "/aplikasi-siswa/seb/selesai.html";
    };
    w.append(b, k); wadah.append(w);
  }
  // Dibuka dari browser biasa: yang sudah punya aplikasi diarahkan membukanya, yang belum diberi tautan unduh (14 Des 2026)
  function petunjukAPK(m, apa) {
    m.textContent = apa + " ini wajib memakai Aplikasi Siswa, tidak bisa lewat Chrome atau browser lain.";
    const baris = (tebal, teks) => { const p = document.createElement("div"), b = document.createElement("b"), s = document.createElement("span");
      p.style.marginTop = "8px"; b.textContent = tebal; s.textContent = teks; p.append(b, " ", s); m.append(p); return s; };
    const hp = /Android/i.test(navigator.userAgent), ios = /iPhone|iPad/i.test(navigator.userAgent);
    const tautan = (alamat, teks) => { const a = document.createElement("a"); a.href = alamat; a.target = "_blank"; a.rel = "noopener"; a.textContent = teks;
      a.style.cssText = "display:inline-block;padding:4px 0;font-weight:700;color:inherit;text-decoration:underline"; return a; };
    if (ios) { baris("iPhone atau iPad?", "").append(tautan("/aplikasi-siswa/seb/", "Buka halaman Safe Exam Browser"), ", lalu pilih aplikasinya di sana."); return; }
    if (!hp) baris("Laptop Windows atau Mac?", "").append(tautan("/aplikasi-siswa/seb/", "Buka halaman Safe Exam Browser"), ", lalu pilih aplikasinya di sana.");
    if (!hp) baris("HP Android?", "Buka aplikasi Merdeka Siswa dari layar HP dan masuk dari sana.");
    else baris("Sudah punya?", "Tutup Chrome, lalu buka aplikasi Merdeka Siswa dari layar HP dan masuk dari sana.");
    const s = baris(hp ? "Belum punya?" : "Belum punya aplikasinya?", "Minta tautan unduhnya kepada guru.");
    fetch("/aplikasi-siswa/versi.json?t=" + Date.now(), { cache: "no-store" }).then((r) => r.json()).then((v) => { if (!v.unduh) return;
      s.replaceChildren(tautan(v.unduh, "Unduh di sini"), ", pasang, lalu masuk dari aplikasinya."); }).catch(() => { /* tetap "minta kepada guru" */ });
  }
  // Ditolak karena wajib aplikasi: beri jalan keluar — perbarui APK lama, atau unduh APK bila dibuka dari peramban biasa.
  async function wajibAPK(m) {
    const A = window.MerdekaApp, lama = !!A && typeof A.tandaTangan !== "function";
    if (!A && !diSEB()) return petunjukAPK(m, "Sesi");
    m.textContent = lama ? "Sesi ini wajib memakai Aplikasi Siswa versi terbaru. Aplikasi di HP-mu masih versi lama: perbarui dulu, lalu masuk lagi."
      : A ? "Sesi ini wajib memakai Aplikasi Siswa, tetapi aplikasi di HP ini tidak dikenali server. Tutup aplikasi, buka lagi, dan perbarui bila ada versi baru. Bila masih ditolak, beri tahu guru atau pengawas."
      : "Sesi ini wajib memakai Aplikasi Siswa, tetapi berkas Safe Exam Browser di perangkat ini tidak dikenali. Unduh lagi berkas .seb terbaru dari sekolah, lalu buka ulang.";
    if (!lama) return;
    let unduh = "";
    try { unduh = (await (await fetch("/aplikasi-siswa/versi.json?t=" + Date.now(), { cache: "no-store" })).json()).unduh || ""; } catch (e) { /* tanpa tautan */ }
    if (!unduh) return;
    const b = document.createElement("a");
    b.href = unduh; b.target = "_blank"; b.rel = "noopener"; b.style.cssText = "display:inline-block;margin-top:8px;font-weight:700;color:inherit;text-decoration:underline";
    b.textContent = "Perbarui Aplikasi Siswa";
    if (typeof A.bukaUnduhan === "function") b.onclick = (ev) => { ev.preventDefault(); A.bukaUnduhan(unduh); };
    m.append(document.createElement("br"), b);
  }

  // ---------- Uji coba guru ----------
  function mulaiCoba(levelId) {
    akun = { coba: true, token: null, mode: 'coba', siswa: { nama: 'Uji coba guru', kelas: '' } };
    window.ER_AKUN = { siswa: akun.siswa, mode: 'coba', atur: {}, luring: true, coba: true };
    pasangKepala();
    $('uji-pita-wadah').innerHTML = '<div class="uji-pita" role="note"><b>Uji coba guru</b> · kemajuan hanya tersimpan di tab ini dan tidak masuk rekap siswa. Tutup tab ini bila selesai.</div>';
    // #coba=<id level> membuka halaman level; #coba=<id level>/<n> langsung membuka sub level n (15 Okt 2026).
    const m = levelId && levelId.match(/^(.+)\/(\d+)$/);
    if (m) history.replaceState(null, '', location.pathname + '#latih/' + encodeURIComponent(m[1]) + '/' + m[2]);
    else if (levelId) history.replaceState(null, '', location.pathname + '#baca/' + encodeURIComponent(levelId));
    muatAplikasi();
  }

  /* Menutup Safe Exam Browser atas izin guru dan tombol "Tutup aplikasi" di layar masuk (14 Des 2026, permintaan user).
     Rincian di beranda/aplikasi-siswa/seb/tutup.js; hanya dimuat di Safe Exam Browser. */
  if (diSEB()) {
    const sk = document.createElement('script'); sk.src = '/aplikasi-siswa/seb/tutup.js?v=1';
    const kelas = () => !!(akun && !akun.coba && akun.mode === 'kelas' && akun.token);
    const tersisa = () => antre.length > 0 || Object.keys(selisih(dataLokal())).length > 0;
    sk.onload = () => window.SebTutup.pasang({
      app: 'er', rpc, token: () => (akun && !akun.coba && akun.token) || '', kerja: kelas, perluKumpul: kelas,
      masuk: () => (!akun && $('f-siswa') && !$('f-siswa').hidden ? $('f-siswa') : null),
      async kumpul() {
        clearTimeout(jadwal);
        for (let i = 0; i < 20 && akun && (sedang || tersisa()); i++) { if (!sedang) await kirim(); if (tersisa()) await new Promise(r => setTimeout(r, 500)); }
        if (!akun) return;                                   // sesi berakhir saat mengirim
        if (tersisa()) throw new Error('Periksa internet laptop ini.');
        try { await kirimRekam(); } catch (e) { /* laporan rekaman: pelengkap */ }
        await rpc('er_keluar', { p_token: akun.token });
        clearInterval(jamT); hentiAlarm(); tutupTirai(); hapus('er_token'); akun = null;
      },
    });
    document.head.append(sk);
  }

  // ---------- Mulai ----------
  (async function () {
    // NISN tidak diingat (seperti Matdas): satu perangkat bisa dipakai bergantian.
    hapus('er_nisn_terakhir');
    const coba = location.hash.match(/^#coba=([^&]+)/);
    let sesiCoba = false;
    try { sesiCoba = sessionStorage.getItem('er_coba') === '1'; } catch (e) { /* abaikan */ }
    if (coba || sesiCoba) {
      try { sessionStorage.setItem('er_coba', '1'); } catch (e) { /* abaikan */ }
      mulaiCoba(coba ? decodeURIComponent(coba[1]) : null);
      return;
    }
    const habis = location.hash.match(/^#habis=(.*)$/);
    const token = baca('er_token', null);
    if (!token) {
      tampilMasuk(habis ? decodeURIComponent(habis[1]) : '');
      // SEB: sesi kelas benar-benar berakhir (bukan pindah perangkat) → boleh menutup tanpa sandi
      let tamat = null; try { tamat = sessionStorage.getItem('er_tamat'); } catch (e) { /* abaikan */ }
      if (habis && tamat && diSEB()) rpc('er_sisa_waktu', { p_token: tamat }).then(r => { if (r && !r.ok && r.sisa_detik === 0 && r.alasan !== 'perangkat_lain' && $('f-siswa')) tombolTutupSEB($('f-siswa')); }).catch(() => { /* pengawas memakai sandi */ });
      return;
    }
    layar.innerHTML = '<p class="er-memuat">Memuat…</p>';
    try { siapkan(await rpc('er_lanjut', { p_token: token }), false); }
    catch (e) {
      if (e.jaringan && baca('er_milik', null)) {
        // Tanpa internet: tetap bisa berlatih dengan data di perangkat; dikirim setelah tersambung.
        akun = { token, siswa: { nisn: baca('er_milik', ''), nama: '', kelas: '' }, mode: 'mandiri', atur: {} };
        window.ER_AKUN = { siswa: akun.siswa, mode: 'mandiri', atur: {}, luring: true };
        pasangKepala();
        muatAplikasi();
        setTimeout(() => tandaSinkron('tertunda'), 500);
      } else { hapus('er_token'); tampilMasuk(e.jaringan ? e.message : 'Sesimu sudah berakhir. Silakan masuk lagi.'); }
    }
  })();
})();
