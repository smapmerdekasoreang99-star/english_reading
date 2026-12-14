/* English Reading — halaman guru / pengawas (10 Okt 2026). Tampilan, menu, dan fasilitas meniru halaman guru
   Matematika Dasar (Matematika_Dasar/guru.html); yang berbeda hanya editor Tahapan Khusus (checklist tahap → level →
   sub level dengan aturannya, dipertahankan dari English Reading) dan model materinya (bacaan.js/soal.js/pola.js).
   Server: fungsi er_* di project Tryout (database_tryout/kontrak/english_reading.sql). Fungsi bersama dari
   assets/umum.js (rpc, $, esc, toast, ssGet/ssSet, lamaTeks, tglTeks, sejakTeks), assets/excel.js, assets/simpan.js. */
"use strict";
const KUNCI_PIN = "er_pin";
const TUNTAS = 80;
let PIN = "", PERAN = "", G = null, REKAP = [], DETAIL = null, DAFTAR = [], daftarT = null, ATURAN_SISWA = null;

/* ----------------------------------------------------------- model materi (selaras app.js) */
const SUB = [["Kenali", "👀"], ["Dengar", "👂"], ["Situasi", "💬"], ["Lengkapi & susun", "🧩"], ["Ucapkan", "🎤"]];
const SUB_POLA = [["Pilih bentuk", "☝️"], ["Benar atau salah", "⚖️"], ["Lengkapi", "✏️"], ["Susun kalimat", "🧩"], ["Terjemahkan & ucapkan", "🎤"]];
const SUB_BACAAN = [["Kosakata bacaan", "📚"], ["Dengar & pahami", "👂"], ["Urutkan", "🔢"], ["Pemahaman", "📝"]];
const SUB_UJIAN = [["Rincian & rujukan", "🔎"], ["Makna kata", "📖"], ["Inferensi & sikap penulis", "🧠"]];
const soalDari = (b) => (window.SOAL && window.SOAL[b.id]) || null;
const punyaPola = (b) => !!(b && b.pola && window.POLA_GEN && window.POLA_GEN[b.id]);
const punyaBacaan = (b) => !!(b && !b.kosakata && !b.pola && window.KATA_BACAAN && window.KATA_BACAAN[b.id] && soalDari(b));
const punyaSub = (b) => !!(b && ((b.kosakata && b.situasi) || punyaPola(b) || punyaBacaan(b)));
function daftarSub(b) {
  if (b.pola) return SUB_POLA;
  if (b.kosakata) return SUB;
  const dasar = [...SUB_BACAAN, b.tahap <= 2 ? ["Baca kalimat", "🎤"] : ["Rumpang teks", "✏️"]];
  if (b.tahap < 2) return dasar;
  return [...dasar, b.tahap <= 3 ? ["Ide pokok & struktur teks", "💡"] : ["Ide pokok & organisasi", "💡"], ...SUB_UJIAN,
    b.tahap >= 5 ? ["Simulasi UTBK/SNBT", "⏱️"] : b.tahap === 4 ? ["Simulasi TKA", "⏱️"] : ["Uji siap naik tahap", "🚀"]];
}
const jenisLevel = (b) => (b.kosakata ? { kunci: "kosakata", nama: "Kosakata" } : b.pola ? { kunci: "pola", nama: "Pola kalimat" } : { kunci: "bacaan", nama: "Bacaan" });
const levelDari = (id) => window.BACAAN.find((b) => b.id === id);
const nomorLevel = (b) => window.BACAAN.filter((x) => x.tahap === b.tahap).indexOf(b) + 1;
const labelLevel = (b) => (b ? `T${b.tahap} · L${nomorLevel(b)} ${b.judul}` : "");
// Keterangan bentuk soal tiap sub level (sama dengan "ket" di daftarSub app.js), tampil di Tahapan Level.
const KET_SUB = { "Kenali": "Kata ↔ arti", "Dengar": "Pilih yang kamu dengar", "Situasi": "Kata yang tepat untuk situasinya",
  "Lengkapi & susun": "Kalimat rumpang, susun kata", "Ucapkan": "Ingat dan ucapkan sendiri",
  "Pilih bentuk": "Bentuk yang tepat untuk kalimatnya", "Benar atau salah": "Periksa kalimatnya", "Lengkapi": "Ketik bentuk yang tepat",
  "Susun kalimat": "Urutkan kata-katanya", "Terjemahkan & ucapkan": "Dari bahasa Indonesia ke bahasa Inggris",
  "Kosakata bacaan": "Kata penting dari teks", "Dengar & pahami": "Kalimat dibacakan, pilih artinya", "Urutkan": "Susun kalimat sesuai urutan teks",
  "Pemahaman": "Pilihan ganda dan benar/salah", "Baca kalimat": "Baca kalimat dari teks, dinilai per kata", "Rumpang teks": "Lengkapi kalimat dari teks",
  "Ide pokok & struktur teks": "Topik, tujuan, jenis teks, dan bagian-bagiannya", "Ide pokok & organisasi": "Ide pokok paragraf, judul, susunan teks",
  "Rincian & rujukan": "Informasi tersurat dan kata rujukan", "Makna kata": "Arti kata sesuai konteks (sinonim)",
  "Inferensi & sikap penulis": "Kesimpulan, tujuan, sikap, menilai argumen", "Simulasi UTBK/SNBT": "Campuran semua jenis soal ujian",
  "Simulasi TKA": "Campuran semua jenis soal ujian", "Uji siap naik tahap": "Campuran semua jenis soal, bekal ke tahap berikutnya" };
const namaSub = (b, n) => { const s = b && daftarSub(b)[n - 1]; return s ? `${s[1]} ${s[0]}` : `Sub level ${n}`; };
const tahapNama = (no) => (window.TAHAP.find((t) => t.no === no) || {}).nama || "Tahap " + no;

// Tahapan: m = { tahap: [dimatikan], level: [id], sub: { id: [n] } }; null = semua dipakai.
const tahapOn = (m, t) => !m || !(m.tahap || []).includes(t);
const levelOnDasar = (m, b) => tahapOn(m, b.tahap) && !(m && (m.level || []).includes(b.id));
const subOn = (m, b, n) => levelOnDasar(m, b) && !(m && ((m.sub || {})[b.id] || []).includes(n));
const subDipakaiM = (m, b) => daftarSub(b).map((_, i) => i + 1).filter((n) => subOn(m, b, n));
const levelOn = (m, b) => levelOnDasar(m, b) && (!punyaSub(b) || subDipakaiM(m, b).length > 0);
// Tahapan umum = semua materi tanpa yang ditutup admin (Pengaturan Umum.mati).
const matiUmum = () => (G && G.umum && G.umum.mati) || null;
const matiProfil = (id) => { const p = PROFIL.find((x) => x.id === id); return p ? p.mati : matiUmum(); };
const akhirProfil = (id) => (PROFIL.find((x) => x.id === id) || {}).akhir || "berhenti";

/* Ringkasan kemajuan satu siswa dari blob kemajuan (aturan tuntas sama dengan app.js). */
function ringkasKemajuan(k, m, akhir) {
  k = k || {};
  const r = ringkasKemajuanF(k, (b) => levelOn(m, b), () => m);
  // Tahapan berujung "lanjut" yang sudah tuntas: level urutan umum ikut dihitung (sama dengan matiUntuk di app.js).
  if (!m || akhir !== "lanjut" || !r.level || r.posisi) return r;
  const mu = matiUmum();
  return Object.assign(ringkasKemajuanF(k, (b) => levelOn(m, b) || levelOn(mu, b), (b) => (levelOn(m, b) ? m : mu)), { lanjut: true });
}
function ringkasKemajuanF(k, dipakai, matiB) {
  const skor = k.skor || {}, paham = k.paham || {}, sub = k.sub || {};
  const lulus = (b, n) => { const d = sub[b.id]; return !!d && (!!d.lama || (d.s || [])[n - 1] >= TUNTAS); };
  const r = { level: 0, levelTuntas: 0, subTotal: 0, subLulus: 0, tahap: {}, posisi: null, mulai: false };
  window.BACAAN.forEach((b) => {
    if (!dipakai(b)) return;
    const m = matiB(b);
    r.level++;
    const t = r.tahap[b.tahap] || (r.tahap[b.tahap] = { level: 0, tuntas: 0, sub: 0, subLulus: 0 });
    t.level++;
    let ok;
    if (punyaSub(b)) {
      const d = subDipakaiM(m, b), nl = d.filter((n) => lulus(b, n)).length;
      r.subTotal += d.length; r.subLulus += nl; t.sub += d.length; t.subLulus += nl; ok = nl === d.length;
      if (nl || (sub[b.id] && (sub[b.id].s || []).some((x) => x != null))) r.mulai = true;
    } else {
      ok = soalDari(b) ? (skor[b.id] >= TUNTAS || b.tahap > 2) && paham[b.id] >= TUNTAS : skor[b.id] >= TUNTAS;
    }
    if (skor[b.id] != null) r.mulai = true;
    if (ok) { r.levelTuntas++; t.tuntas++; } else if (!r.posisi) r.posisi = b;
  });
  r.selesai = r.mulai && !r.posisi && r.level > 0;
  return r;
}

/* ----------------------------------------------------------- masuk */
async function masuk(pin, diam) {
  try {
    G = await rpc("er_guru_masuk", { p_pin: pin });
    PIN = pin; PERAN = G.peran; ssSet(KUNCI_PIN, pin);
    $("hd-sub").textContent = PERAN === "admin" ? "Masuk sebagai admin" : `${G.nama} · ${G.rombel.map((r) => r.kelas).join(", ") || "belum ada rombel"}`;
    $("tab-admin").classList.toggle("hidden", PERAN !== "admin"); $("tab").classList.toggle("tujuh", PERAN === "admin");
    $("pin-sementara").classList.toggle("hidden", !G.sementara);
    $("pin-sementara").innerHTML = G.sementara ? `Anda masuk dengan <b>ID guru</b> (PIN sementara). Minta PIN pribadi kepada admin agar akun Anda tidak bisa dipakai orang lain; PIN yang sama berlaku di Asesmen Merdeka dan Matematika Dasar.` : "";
    $("v-pin").classList.add("hidden"); $("v-utama").classList.remove("hidden"); $("btn-keluar").classList.remove("hidden"); $("panduan").classList.remove("hidden");
    isiPilihanRombel();
    gambarSinkron(); bukaTab("daftar"); muatKelas(); gambarTingkat(); muatProfil(true); muatSemua();
  } catch (e) {
    if (diam) { ssSet(KUNCI_PIN, null); return; }
    $("pin-pesan").textContent = e.message; $("pin-pesan").classList.remove("hidden");
  }
}
function isiPilihanRombel() {
  const opsi = G.rombel.map((r) => `<option value="${esc(r.kelas)}">${esc(r.kelas)}</option>`).join("");
  const semua = G.rombel.length > 1 ? `<option value="">${PERAN === "admin" ? "Semua rombel" : "Semua rombel saya"}</option>` : "";
  const k1 = $("pil-kelas").options.length ? $("pil-kelas").value : ssGet("er_kelas", null), k2 = $("dl-kelompok").value;
  // 9 Nov 2026 (seperti Matdas): Perkembangan Siswa juga bisa "Semua rombel" dan "Semua tingkat 10/11/12".
  const tk = G.rombel.length > 1 ? [...new Set(G.rombel.map(tingkatSiswa).filter(Boolean))].sort((a, b) => a - b) : [];
  $("pil-kelas").innerHTML = opsi + semua + tk.map((t) => `<option value="t:${t}">Semua tingkat ${t}</option>`).join("");
  if (k1 !== null && [...$("pil-kelas").options].some((o) => o.value === k1)) $("pil-kelas").value = k1;
  $("dl-kelompok").innerHTML = opsi + semua;
  const ada2 = (v) => [...$("dl-kelompok").options].some((o) => o.value === v);
  $("dl-kelompok").value = k2 && ada2(k2) ? k2 : ada2($("pil-kelas").value) ? $("pil-kelas").value : $("dl-kelompok").options[0] ? $("dl-kelompok").options[0].value : "";
  aturTingkat();
}
function gambarSinkron() {
  const el = $("info-sinkron");
  el.innerHTML = G.rombel.length ? "" : '<div class="sinkron-tegas" role="note"><span class="ik" aria-hidden="true">!</span><div><b>Belum ada rombel.</b> ' +
    (PERAN === "admin" ? "Tarik guru Bahasa Inggris dari Data Induk di menu <b>Admin</b>." : "Minta admin English Reading menarik guru dari Data Induk.") + "</div></div>";
}
$("btn-pin").onclick = () => masuk($("pin").value.trim());
$("pin").addEventListener("keydown", (e) => { if (e.key === "Enter") $("btn-pin").click(); });
// Panduan: tutup menu saat mengetuk di luar atau menekan Esc
document.addEventListener("click", (e) => { const p = $("panduan"); if (p.open && !p.contains(e.target)) p.open = false; });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("panduan").open = false; });
$("panduan").addEventListener("toggle", () => document.querySelector("header.atas").classList.toggle("panduan-buka", $("panduan").open));
$("btn-keluar").onclick = () => { ssSet(KUNCI_PIN, null); location.reload(); };

$("tab").querySelectorAll("button").forEach((b) => b.onclick = () => bukaTab(b.dataset.v));
function bukaTab(v) {
  $("tab").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x.dataset.v === v));
  ["kelas", "daftar", "siswa", "tingkat", "jalur", "atur", "admin"].forEach((x) => $("p-" + x).classList.toggle("hidden", x !== v));
  clearInterval(daftarT);
  if (v === "jalur") { muatProfil(); muatSemua(); }
  if (v === "atur") muatAtur();
  if (v === "admin") muatAdmin();
  if (v === "tingkat") gambarTingkat();
  if (v === "kelas" && SUB_TAB === "rekap") muatPerKelompok();
  if (v === "kelas" && SUB_TAB === "rekap") muatRekap(true);
  if (v === "kelas" && SUB_TAB === "peringkat" && !PRK) muatPeringkat();
  if (v === "daftar") { muatDaftar(); muatSesi(); daftarT = setInterval(() => { if (!document.hidden) { muatDaftar(true); muatSesi(); } }, 30000); }
}

/* Kotak angka ringkasan: [[nilai, label, ikon, warna]] → HTML (ikon & warna sesuai makna). */
const IKON_UBIN = {
  siswa: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 20a6.5 6.5 0 0 0-3-5.5"/>',
  mulai: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5 15.5 12 10 15.5z"/>',
  aktif: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  level: '<path d="M3 20h4v-4h4v-4h4V8h4V4"/>',
  macet: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  diam: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  kunci: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  keluar: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
  akurasi: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  waktu: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
  ulang: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  baca: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5zM4 5.5v16"/>',
};
const ubinHtml = (a) => a.map(([n, l, ik, cls]) => `<div class="${cls || ""}"><span class="ik" aria-hidden="true"><svg viewBox="0 0 24 24">${IKON_UBIN[ik] || ""}</svg></span><div class="n">${n}</div><div class="l">${l}</div></div>`).join("");

/* ----------------------------------------------------------- perkembangan (Per Siswa) */
const hariSejak = (iso) => iso ? (Date.now() - new Date(iso)) / 86400000 : Infinity;
const aktif7 = (r) => hariSejak(r.terakhir) <= 7;
// Tahapan yang berlaku bagi siswa: tahapan siswa → tahapan rombel → umum.
const profilRombel = (kelas) => ((G.rombel.find((x) => x.kelas === kelas) || {}).profil) || null;
const profilSiswa = (r) => r.profil || profilRombel(r.kelas);
const lengkapi = (r) => { if (!r._r) { const p = profilSiswa(r); r._r = ringkasKemajuan(r.kemajuan, p ? matiProfil(p.id) : matiUmum(), p && akhirProfil(p.id)); } return r._r; };
const pernahMulai = (r) => lengkapi(r).mulai || r.n_hasil > 0;
/* Latihan mandiri (di luar sesi) dicatat terpisah: tidak menaikkan kemajuan resmi, tetapi dipakai guru untuk menilai
   ketekunan. "Mandiri jauh di atas sesi" = rata-rata nilai mandiri ≥ 25 poin di atas nilai sesi (kemungkinan dibantu). */
const MDR = (r) => r.mandiri || {};
const mandiriJauh = (r) => { const m = MDR(r); return m.rata != null && r.rata != null && (m.n_hasil || 0) >= 3 && (r.n_sub || 0) >= 3 && m.rata - r.rata >= 25; };
const lengkapiM = (r) => { if (!r._m) { const p = profilSiswa(r); r._m = ringkasKemajuan(r.kemajuan_mandiri, p ? matiProfil(p.id) : matiUmum(), p && akhirProfil(p.id)); } return r._m; };
const mandiriHtml = (r) => { const m = MDR(r);
  return m.hari7 ? `<span class="pos-nm">${m.hari7} hari · ${m.hasil7} kegiatan</span><span class="pos-lv">${lengkapiM(r).levelTuntas} level tuntas (mandiri)${m.rata != null ? ` · rata ${m.rata}%` : ""}</span>`
    : `<span class="redup">tidak berlatih</span>${m.terakhir ? `<span class="pos-lv">terakhir ${esc(sejakTeks(m.terakhir))}</span>` : ""}`; };
function status(r) {
  const s = [], k = lengkapi(r), ss = r.sesi || {}, m = MDR(r);
  if (!pernahMulai(r)) return [{ t: "Belum mulai sesi", c: "", bobot: 2 }].concat(m.hari7 ? [{ t: "Rajin mandiri", c: "baik", bobot: 0 }] : [{ t: "Tanpa latihan mandiri", c: "", bobot: 1 }]);
  if (ss.terkunci) s.push({ t: "Terkunci", c: "buruk", bobot: 5 });
  if (r.profil) s.push({ t: "Tahapan: " + r.profil.nama, c: "biru", bobot: 0 });
  if (r.aturan) s.push({ t: "Aturan: " + r.aturan.nama, c: "emas", bobot: 0 });
  if (r.pasang_mandiri && r.pasang_mandiri.saran) s.push({ t: "Saran mandiri: " + r.pasang_mandiri.saran.nama, c: "", bobot: 0 });
  if (k.selesai) s.push({ t: "Tamat", c: "baik", bobot: 0 });
  if (r.macet) s.push({ t: "Macet", c: "buruk", bobot: 4 });
  if (!aktif7(r)) s.push({ t: "Tidak aktif", c: "emas", bobot: 3 });
  if (r.n_sub >= 10 && r.rata < 70) s.push({ t: "Nilai rendah", c: "emas", bobot: 1 });
  if (mandiriJauh(r)) s.push({ t: "Mandiri jauh di atas sesi", c: "buruk", bobot: 2 });
  if (!m.hari7) s.push({ t: "Tanpa latihan mandiri", c: "", bobot: 1 });
  else if (m.hari7 >= 3) s.push({ t: "Rajin mandiri", c: "baik", bobot: 0 });
  return s;
}
const bobot = (r) => status(r).reduce((a, x) => a + x.bobot, 0);
const posisiHtml = (r) => { const k = lengkapi(r);
  return k.selesai ? `<span class="pos-nm">${profilSiswa(r) && !k.lanjut ? "Tahapan selesai" : "Semua level tuntas"}</span>` : pernahMulai(r) && k.posisi
    ? `<span class="pos-nm">Tahap ${k.posisi.tahap} · ${esc(tahapNama(k.posisi.tahap))}</span><span class="pos-lv">Level ${nomorLevel(k.posisi)}: ${esc(k.posisi.judul)}</span>`
    : '<span class="redup">–</span>'; };
// Yang sedang latihan mandiri: kolom Posisi menampilkan posisi mandirinya, lalu posisi resmi (4 Nov 2026).
// Sub level yang sedang dikerjakan, sebelum nilainya tercatat (24 Nov 2026, er_sesi.berjalan lewat er_rekap).
const berjalanHtml = (r) => { const ss = r.sesi || {}, j = ss.online && ss.berjalan, b = j && levelDari(j.level);
  if (!b) return "";
  const sb = daftarSub(b)[(j.sub || 0) - 1], judul = `Level ${nomorLevel(b)} (${b.judul})${sb ? ` · sub ${j.sub} ${sb[0]}` : ""}`;
  return `<span class="pos-lv berjalan" title="Sedang dikerjakan: ${esc(judul)}. Nilai tercatat setelah sub level selesai.">✏️ Sedang sub ${esc(j.sub || "?")}${sb ? ` ${esc(sb[0])}` : ""}: ${j.no ? `<b>${esc(j.benar || 0)} benar</b>, ${esc(j.salah || 0)} salah dari ${esc(j.soal || "?")} soal` : `mulai, ${esc(j.soal || "?")} soal`}</span>`; };
const posisiKolom = (r) => posisiKolomDasar(r) + berjalanHtml(r);
const posisiKolomDasar = (r) => { const ss = r.sesi || {};
  if (!(ss.online && ss.mode === "mandiri")) return posisiHtml(r);
  const k = mandiriHitung(r.pilihan_mandiri, r.kemajuan, r.kemajuan_mandiri, pmMati(r));
  return `<span class="pos-nm">${k.selesai ? "Semua tuntas" : k.posisi ? `Tahap ${k.posisi.tahap}` : "Belum mulai"}</span><span class="pos-lv">${k.posisi ? `Level ${nomorLevel(k.posisi)} · ` : ""}latihan mandiri</span><span class="pos-lv">Resmi: ${esc(posisiTeks(r))}</span>`; };
const gabungKemajuan = (a, b) => { a = a || {}; b = b || {};
  const maks = (x, y) => { const o = Object.assign({}, x || {}); Object.entries(y || {}).forEach(([k, v]) => { if (o[k] == null || v > o[k]) o[k] = v; }); return o; };
  const sub = Object.assign({}, a.sub || {});
  Object.entries(b.sub || {}).forEach(([id, d]) => { const u = sub[id] || {}, n = Math.max((u.s || []).length, (d.s || []).length), s = [];
    for (let i = 0; i < n; i++) { const p = (u.s || [])[i], q = (d.s || [])[i]; s.push(p == null ? q ?? null : q == null ? p : Math.max(p, q)); }
    sub[id] = Object.assign({ s }, u.lama || d.lama ? { lama: true } : {}); });
  return { skor: maks(a.skor, b.skor), paham: maks(a.paham, b.paham), sub }; };
// mati & akhir tahapan yang berlaku saat latihan mandiri, dari pilihan siswa
const pmMati = (r) => { const v = r.pilihan_mandiri || "", id = v.startsWith("t:") ? v.slice(2) : null;
  if (id) return { mati: matiProfil(id), akhir: akhirProfil(id) };
  if (v === "sesi") { const p = profilSiswa(r); return p ? { mati: matiProfil(p.id), akhir: akhirProfil(p.id) } : { mati: matiUmum() }; }
  return { mati: null }; };
function mandiriHitung(pilihan, resmi, mandiri, m) { return ringkasKemajuan(pilihan === "sesi" ? gabungKemajuan(resmi, mandiri) : mandiri, m.mati, m.akhir); }
const posisiTeks = (r) => { const k = lengkapi(r); return k.selesai ? (profilSiswa(r) && !k.lanjut ? "Tahapan selesai" : "Semua level tuntas") : pernahMulai(r) && k.posisi ? `Tahap ${k.posisi.tahap} · Level ${nomorLevel(k.posisi)}: ${k.posisi.judul}` : "Belum mulai"; };

async function rekapBanyak(kelas) {
  const L = kelas ? [kelas] : G.rombel.map((r) => r.kelas);
  return (await Promise.all(L.map((k) => rpc("er_rekap", { p_pin: PIN, p_kelas: k })))).flat();
}
async function muatKelas() {
  const k = $("pil-kelas").value;
  ssSet("er_kelas", k);
  if (!G.rombel.length) { $("t-kelas").innerHTML = '<tr><td class="kosong-data">Belum ada rombel.</td></tr>'; return; }
  $("t-kelas").innerHTML = '<tr><td class="kosong-data">Memuat…</td></tr>';
  try { const tk = pilTingkat(); let R = pilKel() ? await rpc("er_rekap", { p_pin: PIN, p_kelas: k }) : await rekapBanyak(null);
    if (tk) R = R.filter((r) => tingkatSiswa(r) === tk);
    if ($("pil-kelas").value !== k) return;   // pilihan sudah diganti selama memuat
    REKAP = R; }
  catch (e) { $("t-kelas").innerHTML = `<tr><td class="kosong-data">${esc(e.message)}</td></tr>`; return; }
  $("pil-siswa").innerHTML = '<option value="">— pilih siswa —</option>' + REKAP.map((r) => `<option value="${esc(r.nisn)}">${esc(r.nama)} (${esc(r.kelas)})</option>`).join("");
  gambarKelas();
}
// Pilihan "Semua tingkat 12" (t:12): server diminta semua rombel, halaman menyaring rombel tingkat itu (9 Nov 2026).
const pilTingkat = () => { const v = $("pil-kelas").value; return v.startsWith("t:") ? v.slice(2) : ""; };
const pilKel = () => pilTingkat() ? "" : $("pil-kelas").value;
// Baris rombel terpilih di "Perbandingan rombel" disorot; bila satu tingkat dipilih, hanya rombel tingkat itu.
const tandaiKelompok = () => $("t-perkelompok").querySelectorAll("tr[data-kel]").forEach((tr) => {
  tr.classList.toggle("dipilih", tr.dataset.kel === $("pil-kelas").value);
  tr.hidden = !!pilTingkat() && tingkatSiswa({ kelas: tr.dataset.kel }) !== pilTingkat();
});
$("pil-kelas").onchange = () => { tandaiKelompok(); muatKelas(); if (SUB_TAB === "rekap") muatRekap(); if (SUB_TAB === "mandiri") muatPantau(); };
$("pil-urut").onchange = () => gambarKelas();
$("btn-muat").onclick = () => { muatKelas(); if (SUB_TAB === "rekap") muatRekap(); if (SUB_TAB === "mandiri") muatPantau(); };

function gambarKelas() {
  const R = REKAP.slice(), mulai = R.filter(pernahMulai);
  const rata = mulai.length ? mulai.reduce((a, r) => a + lengkapi(r).levelTuntas, 0) / mulai.length : 0;
  const macet = R.filter((r) => r.macet).length, diam = mulai.filter((r) => !aktif7(r)).length, a7 = R.filter(aktif7).length;
  $("k-ubin").innerHTML = ubinHtml([
    [R.length, "siswa", "siswa"], [mulai.length, "sudah mulai", "mulai", "baik"], [a7, "berlatih 7 hari terakhir", "aktif", "baik"],
    [rata.toLocaleString("id-ID", { maximumFractionDigits: 1 }), "rata-rata level tuntas", "level", "emas"],
    [macet, "macet", "macet", macet ? "buruk" : "redup-ubin"], [diam, "tidak berlatih 7 hari terakhir", "diam", diam ? "emas" : "redup-ubin"],
  ]);
  const baris = window.TAHAP.map((t) => ({ label: `Tahap ${t.no} · ${t.nama}`, kode: t.no, n: R.filter((r) => { const k = lengkapi(r); return pernahMulai(r) && !k.selesai && k.posisi && k.posisi.tahap === t.no; }).length }));
  // 22 Okt 2026: hanya rentang tahap yang berisi siswa (± satu tahap di kiri/kanan), sisanya disebut di catatan
  const isi = baris.map((b, i) => (b.n ? i : -1)).filter((i) => i >= 0);
  const tampil = isi.length ? baris.slice(Math.max(0, isi[0] - 1), Math.min(baris.length, isi[isi.length - 1] + 2)) : baris, sembunyi = baris.length - tampil.length;
  const tamat = R.filter((r) => lengkapi(r).selesai).length, belum = R.length - mulai.length;
  if (tamat) tampil.push({ label: "Tamat semua tahap", n: tamat, kode: "~tamat" });
  batangMendatar($("g-sebaran"), tampil, "siswa", [belum ? `${belum} siswa belum mulai.` : "", sembunyi ? `${sembunyi} tahap lain tanpa siswa tidak ditampilkan.` : "", "Ketuk batang untuk melihat daftar siswanya."].filter(Boolean).join(" "),
    { pilih: SEBARAN_PILIH, onPilih: (d) => { SEBARAN_PILIH = SEBARAN_PILIH === d.kode ? null : d.kode; gambarKelas(); } });
  gambarDaftarSebaran(R, tampil);

  const u = $("pil-urut").value;
  R.sort((a, b) => u === "nama" ? a.nama.localeCompare(b.nama)
    : u === "maju" ? lengkapi(b).levelTuntas - lengkapi(a).levelTuntas || a.nama.localeCompare(b.nama)
    : u === "aktif" ? hariSejak(a.terakhir) - hariSejak(b.terakhir)
    : bobot(b) - bobot(a) || lengkapi(a).levelTuntas - lengkapi(b).levelTuntas || a.nama.localeCompare(b.nama));
  const semua = !pilKel();
  $("t-kelas").innerHTML = `<thead><tr><th>No</th><th>Nama</th>${semua ? "<th>Rombel</th>" : ""}<th>Posisi sekarang</th><th>Kemajuan</th>
    <th class="angka" title="Sub level yang lulus (≥ 80%) dalam 7 hari terakhir">Lulus 7 hari</th><th class="angka">Rata-rata nilai</th><th class="angka">Waktu latihan</th><th>Terakhir</th><th title="Latihan di luar sesi, 7 hari terakhir; tidak menaikkan kemajuan resmi">Latihan mandiri (7 hari)</th><th>Catatan</th></tr></thead><tbody>` +
    (R.length ? R.map((r, i) => {
      const k = lengkapi(r);
      return `<tr class="klik" data-n="${esc(r.nisn)}"><td>${i + 1}</td><td><b>${esc(r.nama)}</b></td>${semua ? `<td>${esc(r.kelas)}</td>` : ""}
        <td class="posisi">${posisiHtml(r)}</td>
        <td><div class="maju"><div class="batang"><i style="width:${100 * k.levelTuntas / Math.max(1, k.level)}%"></i></div><span>${k.levelTuntas}/${k.level}</span></div></td>
        <td class="angka">${r.lulus7 || '<span class="redup">0</span>'}</td><td class="angka">${r.rata != null ? r.rata + "%" : "–"}</td><td class="angka">${r.detik ? lamaTeks(r.detik) : "–"}</td>
        <td>${sejakTeks(r.terakhir)}</td><td class="posisi">${mandiriHtml(r)}</td><td><span class="lencana-daftar">${status(r).map((s) => `<span class="lencana ringkas ${s.c}" title="${esc(s.t)}">${esc(s.t)}</span>`).join("")}</span></td></tr>`;
    }).join("") : `<tr><td colspan="${semua ? 11 : 10}" class="kosong-data">Tidak ada siswa.</td></tr>`) + "</tbody>";
  $("t-kelas").querySelectorAll("tr[data-n]").forEach((tr) => tr.onclick = () => bukaSiswa(tr.dataset.n));
}

/* Daftar siswa pada batang sebaran yang dipilih (12 Nov 2026, sama dengan Matdas): Rombel, Nama,
   NISN, Posisi terakhir, Rata-rata nilai; urut rombel lalu nama. Kepala panel meringkas tahap itu;
   tiap rombel dipisah garis supaya mudah dipindai. Ketuk batang yang sama atau Tutup untuk menyembunyikan. */
let SEBARAN_PILIH = null;
const kelasNilai = (p) => p == null ? "" : p >= 80 ? "baik" : p >= 60 ? "emas" : "buruk";
function gambarDaftarSebaran(R, tampil) {
  const w = $("g-sebaran-daftar"), d = tampil.find((b) => b.kode === SEBARAN_PILIH);
  if (!d || !d.n) { SEBARAN_PILIH = null; w.innerHTML = ""; return; }
  const tamat = d.kode === "~tamat";
  const sis = R.filter((r) => { const k = lengkapi(r); return tamat ? k.selesai : pernahMulai(r) && !k.selesai && k.posisi && k.posisi.tahap === d.kode; }).sort(urutRombel);
  const nilai = sis.map((r) => r.rata).filter((v) => v != null), rata = nilai.length ? Math.round(nilai.reduce((a, v) => a + v, 0) / nilai.length) : null;
  const lv = tamat ? [] : sis.map((r) => nomorLevel(lengkapi(r).posisi)).filter((x) => x != null);
  const nRombel = new Set(sis.map((r) => r.kelas || "–")).size;
  const chip = (isi, judul, c = "") => `<span class="sb-chip ${c}" title="${esc(judul)}">${isi}</span>`;
  const lvMin = lv.length ? Math.min(...lv) : null, lvMaks = lv.length ? Math.max(...lv) : null;
  let lalu = null;
  const baris = sis.map((r, i) => {
    const k = lengkapi(r), p = r.rata != null ? Math.round(r.rata) : null, awalGrup = i > 0 && (r.kelas || "–") !== lalu; lalu = r.kelas || "–";
    const posisi = tamat
      ? `<span class="sb-lv tamat">${profilSiswa(r) && !k.lanjut ? "Tahapan selesai" : "Tamat"}</span>`
      : `<span class="sb-lv">Level ${esc(nomorLevel(k.posisi))}</span><small>${esc(k.posisi.judul || "")}</small>`;
    const nl = p == null ? `<span class="redup kecil">belum ada nilai</span>`
      : `<div class="sb-ak ${kelasNilai(p)}"><div class="batang"><i style="width:${Math.min(100, p)}%"></i></div><b>${p}%</b></div>`;
    return `<tr class="klik${awalGrup ? " sb-grup" : ""}" data-n="${esc(r.nisn)}" title="Buka analisis ${esc(r.nama)}">
      <td class="sb-no">${i + 1}</td><td><span class="sb-tag">${esc(r.kelas || "–")}</span></td>
      <td class="sb-nama">${esc(r.nama)}</td><td class="sb-nisn">${esc(r.nisn || "–")}</td>
      <td class="sb-level">${posisi}</td><td class="sb-akurasi">${nl}</td></tr>`;
  }).join("");
  w.innerHTML = `<section class="sb-panel" aria-label="Daftar siswa ${esc(d.label)}">
    <header class="sb-kepala">
      <div class="sb-judul"><span class="sb-eyebrow">Daftar siswa</span><h3>${esc(d.label)}</h3></div>
      <button type="button" class="garis kecil" id="g-sebaran-tutup" aria-label="Tutup daftar siswa">Tutup ✕</button>
      <div class="sb-chips">${chip(`<b>${sis.length}</b> siswa`, "Jumlah siswa")}${chip(`<b>${nRombel}</b> rombel`, "Banyak rombel")}${
        lvMin != null ? chip(`Level <b>${lvMin === lvMaks ? lvMin : `${lvMin}–${lvMaks}`}</b>`, "Rentang level siswa di tahap ini") : ""}${
        rata != null ? chip(`Rata-rata nilai <b>${rata}%</b>`, "Rata-rata nilai siswa di tahap ini", kelasNilai(rata)) : ""}</div>
    </header>
    <div class="gulir"><table class="tabel sb-tabel" data-beku="3"><thead><tr><th class="sb-no">No</th><th>Rombel</th><th>Nama siswa</th><th>NISN</th><th>Posisi terakhir</th><th>Rata-rata nilai</th></tr></thead>
    <tbody>${baris}</tbody></table></div>
    <p class="sb-catatan">Urut rombel lalu nama · ketuk baris untuk membuka analisis siswa · Rata-rata nilai sejak awal latihan
      (<span class="sb-titik baik"></span>≥ 80% · <span class="sb-titik emas"></span>60–79% · <span class="sb-titik buruk"></span>&lt; 60%).</p>
  </section>`;
  w.querySelectorAll("tr[data-n]").forEach((tr) => tr.onclick = () => bukaSiswa(tr.dataset.n));
  $("g-sebaran-tutup").onclick = () => { SEBARAN_PILIH = null; gambarKelas(); $("g-sebaran").scrollIntoView({ block: "nearest" }); };
}

const labelPilihan = (id) => { const s = $(id); return s.options[s.selectedIndex] ? s.options[s.selectedIndex].text : ""; };
const urutRombel = (a, b) => String(a.kelas).localeCompare(String(b.kelas), "id", { numeric: true }) || a.nama.localeCompare(b.nama);

// Unduh rekap (.xlsx): Rekap Kemajuan + Sebaran per Tahap.
$("btn-unduh-rekap").onclick = (ev) => jalankanUnduh(ev.currentTarget, async () => {
  if (!REKAP.length) throw new Error("Belum ada data. Muat ulang dulu.");
  const pilih = labelPilihan("pil-kelas"), R = REKAP.slice().sort(urutRombel), mulai = R.filter(pernahMulai);
  const rata = mulai.length ? mulai.reduce((a, r) => a + lengkapi(r).levelTuntas, 0) / mulai.length : 0;
  const nama = `Rekap_English_Reading_${potongNama(pilih) || "semua"}_${tglBerkas()}.xlsx`;
  await unduhBukuXLSX({ namaBerkas: nama, judulBuku: "Rekap Kemajuan", lembar: [
    { nama: "Rekap Kemajuan", judul: "Rekap Kemajuan Latihan", sub: `Rombel: ${pilih}`,
      info: [["Rombel", pilih], ["Jumlah siswa", `${R.length} siswa`]],
      ubin: [["Siswa", R.length], ["Sudah mulai", mulai.length], ["Rata-rata level tuntas", Math.round(rata * 10) / 10],
        ["Macet", R.filter((r) => r.macet).length], ["Tidak aktif 7 hari", mulai.filter((r) => !aktif7(r)).length]],
      kolom: [{ t: "No", w: 5, rata: "center" }, { t: "Nama", w: 30, tebal: true }, { t: "NISN", w: 13, rata: "center" }, { t: "Rombel", w: 9, rata: "center" },
        { t: "Posisi sekarang", w: 34 }, { t: "Level tuntas", w: 10, rata: "center" }, { t: "Jumlah level", w: 10, rata: "center" }, { t: "Kemajuan", w: 10, rata: "center", fmt: '0"%"' },
        { t: "Sub level lulus", w: 10, rata: "center" }, { t: "Rata-rata nilai", w: 10, rata: "center", fmt: '0"%"', cf: CF_PERSEN },
        { t: "Menit latihan", w: 9, rata: "center" }, { t: "Hari berlatih", w: 9, rata: "center" }, { t: "Lulus 7 hari", w: 9, rata: "center" },
        { t: "Mandiri: hari (7 hari)", w: 10, rata: "center" }, { t: "Mandiri: kegiatan (7 hari)", w: 11, rata: "center" }, { t: "Mandiri: level tuntas", w: 10, rata: "center" },
        { t: "Mandiri: rata-rata nilai", w: 10, rata: "center", fmt: '0"%"' },
        { t: "Tahapan", w: 18 }, { t: "Terakhir aktif", w: 16, rata: "center", fmt: "dd/mm/yyyy hh:mm", size: 9 }, { t: "Catatan", w: 24, bungkus: true, size: 9 }],
      baris: R.map((r, i) => { const k = lengkapi(r), p = profilSiswa(r), m = MDR(r);
        return [i + 1, r.nama, r.nisn, r.kelas, posisiTeks(r), k.levelTuntas, k.level, Math.round(100 * k.levelTuntas / Math.max(1, k.level)), k.subLulus,
          r.rata != null ? r.rata : "", Math.round((r.detik || 0) / 60), r.hari || 0, r.lulus7 || 0, m.hari7 || 0, m.hasil7 || 0, lengkapiM(r).levelTuntas, m.rata != null ? m.rata : "",
          p ? p.nama : "Umum", waktuXL(r.terakhir), status(r).map((s) => s.t).join(", ")]; }),
      warnaSel: (b, j) => j === 19 && /Macet|Terkunci|jauh di atas/.test(b[19]) ? { warna: XL.merah, tebal: true } : j === 19 && /Tidak aktif|rendah|Tanpa latihan/.test(b[19]) ? { warna: XL.emasTeks } : null,
      catatan: ["Level tuntas dihitung dari tahapan yang berlaku bagi siswa (tahapan khusus siswa, tahapan rombel, atau tahapan umum). Macet: satu sub level dicoba 3 kali atau lebih dalam 30 hari tanpa mencapai 80%. Tidak aktif: tidak berlatih dalam sesi 7 hari terakhir. Rata-rata nilai: hijau ≥ 80%, kuning 60–79%, merah < 60%. Kemajuan dan nilai utama hanya dari sesi kelas yang diawasi; kolom Mandiri = latihan di luar sesi (ketekunan), tidak menaikkan kemajuan resmi. Mandiri jauh di atas sesi: rata-rata nilai mandiri 25 poin atau lebih di atas nilai sesi."] },
    { nama: "Sebaran Tahap", judul: "Sebaran Posisi Siswa per Tahap", sub: `Rombel: ${pilih}`, beku: 0, melintang: false,
      kolom: [{ t: "Tahap", w: 8, rata: "center" }, { t: "Nama tahap", w: 34, tebal: true }, { t: "Jumlah level", w: 12, rata: "center" }, { t: "Siswa di tahap ini", w: 16, rata: "center" }],
      baris: window.TAHAP.map((t) => [t.no, t.nama, window.BACAAN.filter((b) => b.tahap === t.no && levelOn(matiUmum(), b)).length,
        R.filter((r) => { const k = lengkapi(r); return pernahMulai(r) && !k.selesai && k.posisi && k.posisi.tahap === t.no; }).length])
        .concat([["", "Tamat semua tahap", "", R.filter((r) => lengkapi(r).selesai).length], ["", "Belum mulai", "", R.length - mulai.length]]) },
  ] });
  return nama;
});

/* ----------------------------------------------------------- Sesi Kegiatan: daftar siswa */
async function muatDaftar(diam) {
  if (!diam) $("t-daftar").innerHTML = '<tr><td class="kosong-data">Memuat…</td></tr>';
  if (!G.rombel.length) { $("t-daftar").innerHTML = '<tr><td class="kosong-data">Belum ada rombel.</td></tr>'; return; }
  try { DAFTAR = await rekapBanyak($("dl-kelompok").value || null); }
  catch (e) { if (!diam) $("t-daftar").innerHTML = `<tr><td class="kosong-data">${esc(e.message)}</td></tr>`; return; }
  gambarDaftar();
}
// Saringan tingkat hanya berarti saat semua kelompok/rombel dipilih; satu kelompok/rombel → dikunci di "Semua tingkat".
function aturTingkat() {
  const satu = !!$("dl-kelompok").value, el = $("dl-tingkat");
  el.disabled = satu; if (satu) el.value = "";
  el.title = satu ? "Saringan tingkat hanya bisa dipakai saat memilih semua" : "";
}
$("dl-kelompok").onchange = () => { aturTingkat(); muatDaftar(); gambarSesi(); };
$("dl-muat").onclick = () => { muatDaftar(); muatSesi(); };
$("dl-status").onchange = () => gambarDaftar();
$("dl-tingkat").onchange = () => { gambarDaftar(); gambarSesi(); };
$("dl-cari").oninput = () => gambarDaftar();
const PILIH = new Set();

const statusDaftar = (r) => { const ss = r.sesi || {}, k = lengkapi(r);
  return ss.terkunci ? '<span class="lencana buruk">Terkunci</span>'
    : ss.online ? `<span class="lencana baik"><span class="titik-on"></span>Sedang berlatih${ss.mode === "kelas" ? " (sesi)" : " (mandiri)"}</span>`
    : r.profil ? `<span class="lencana ringkas biru" title="Tahapan khusus dipilih untuk siswa ini">Tahapan: ${esc(r.profil.nama)}</span>`
    : r.aturan ? `<span class="lencana ringkas emas" title="Profil aturan dipilih untuk siswa ini">Aturan: ${esc(r.aturan.nama)}</span>`
    : !r.masuk_terakhir && !pernahMulai(r) ? '<span class="lencana">Belum pernah masuk</span>'
    : k.selesai ? '<span class="lencana baik">Tamat</span>'
    : `<span class="redup kecil">Aktif ${esc(sejakTeks(r.terakhir || r.masuk_terakhir))}</span>`; };
const ROMAWI = { X: "10", XI: "11", XII: "12" };
function tingkatSiswa(r) { const m = String(r.kelas || "").toUpperCase().match(/^(XII|XI|X|10|11|12)\b/); return m ? ROMAWI[m[1]] || m[1] : ""; }
const pernahMasuk = (r) => !!r.masuk_terakhir || pernahMulai(r);
function saringDaftar() {
  const q = $("dl-cari").value.trim().toLowerCase(), st = $("dl-status").value, tk = $("dl-tingkat").value;
  return DAFTAR.filter((r) => { const ss = r.sesi || {}, k = lengkapi(r);
    return (!tk || tingkatSiswa(r) === tk) && (!q || [r.nama, r.nisn, r.nis].some((v) => String(v || "").toLowerCase().includes(q)))
      && (!st || (st === "online" ? ss.online : st === "mandiri" ? ss.online && ss.mode === "mandiri" : st === "kunci" ? ss.terkunci : st === "belum" ? !pernahMasuk(r) : st === "selesai" ? k.selesai : pernahMasuk(r))); });
}
function gambarDaftar() {
  // Kotak ringkasan mengikuti saringan tingkat, pencarian, dan status (9 Nov 2026, seperti Matdas).
  const R = saringDaftar(), D = R, semua = !$("dl-kelompok").value;
  const disaring = !!($("dl-tingkat").value || $("dl-status").value || $("dl-cari").value.trim());
  const dtkR = (s) => { s = +s || 0; return s < 60 ? s + " dtk" : Math.floor(s / 60) + " mnt" + (s % 60 ? " " + (s % 60) + " dtk" : ""); };
const n = (f) => D.filter(f).length, kunci = n((r) => (r.sesi || {}).terkunci), keluar7 = D.reduce((a, r) => a + (r.keluar7 || 0), 0), tamat = n((r) => lengkapi(r).selesai);
  $("dl-ubin").innerHTML = ubinHtml([
    [D.length, disaring ? `siswa sesuai saringan <span class="dari">dari ${DAFTAR.length}</span>` : "siswa di daftar", "siswa"], [n((r) => (r.sesi || {}).online), "sedang berlatih sekarang", "aktif", "baik"],
    [n((r) => !pernahMasuk(r)), "belum pernah masuk", "diam", "emas"], [tamat, "tamat semua level", "level", tamat ? "baik" : "redup-ubin"],
    [kunci, "terkunci (keluar halaman)", "kunci", kunci ? "buruk" : "redup-ubin"], [keluar7, "keluar halaman, 7 hari terakhir", "keluar", keluar7 ? "emas" : "redup-ubin"],
  ]);
  const ada = new Set(DAFTAR.map((r) => r.nisn));
  [...PILIH].forEach((x) => { if (!ada.has(x)) PILIH.delete(x); });
  const semuaDipilih = R.length > 0 && R.every((r) => PILIH.has(r.nisn));
  $("t-daftar").innerHTML = `<thead><tr><th class="pilih ubah"><input type="checkbox" id="dl-semua" ${semuaDipilih ? "checked" : ""} title="Pilih semua yang tampil" aria-label="Pilih semua siswa yang tampil"></th><th>No</th><th>Nama</th><th>NISN</th>${semua ? "<th>Rombel</th>" : ""}
    <th>Status</th><th>Posisi</th><th class="angka" title="Keluar halaman yang dihitung saat sesi kelas, 7 hari terakhir">Keluar hlm.</th><th></th></tr></thead><tbody>` +
    (R.length ? R.map((r, i) => `<tr class="klik ${PILIH.has(r.nisn) ? "dipilih" : ""}" data-n="${esc(r.nisn)}"><td class="pilih ubah"><input type="checkbox" data-pilih="${esc(r.nisn)}" ${PILIH.has(r.nisn) ? "checked" : ""} aria-label="Pilih ${esc(r.nama)}"></td><td>${i + 1}</td><td><b>${esc(r.nama)}</b></td>
      <td class="nisn">${esc(r.nisn)}</td>${semua ? `<td>${esc(r.kelas)}</td>` : ""}
      <td>${statusDaftar(r)}</td><td class="posisi">${posisiKolom(r)}</td>
      <td class="angka">${r.keluar7 || '<span class="redup">0</span>'}${r.keluar7_dtk ? `<div class="redup kecil" title="Total lama keluar halaman · keluar terlama (7 hari, 10 Des 2026)">total ${dtkR(r.keluar7_dtk)} · maks ${dtkR(r.keluar7_maks)}</div>` : ""}</td>
      <td>${(r.sesi || {}).terkunci ? `<button class="kecil" data-buka="${esc(r.nisn)}">Buka kunci</button>` : ""}<span data-seb="${esc(r.nisn)}" data-seb-nama="${esc(r.nama)}"></span></td></tr>`).join("")
      : `<tr><td colspan="10" class="kosong-data">${D.length ? "Tidak ada siswa yang cocok dengan pencarian." : "Tidak ada siswa."}</td></tr>`) + "</tbody>";
  $("t-daftar").querySelectorAll("tr[data-n]").forEach((tr) => tr.onclick = (e) => {
    if (e.target.closest("td.pilih")) { if (!e.target.matches("input")) { const c = tr.querySelector("[data-pilih]"); c.checked = !c.checked; c.onchange(); } return; }
    if (!e.target.closest("button")) bukaSiswa(tr.dataset.n);
  });
  $("t-daftar").querySelectorAll("[data-pilih]").forEach((c) => c.onchange = () => {
    if (c.checked) PILIH.add(c.dataset.pilih); else PILIH.delete(c.dataset.pilih);
    c.closest("tr").classList.toggle("dipilih", c.checked); perbaruiMassal();
  });
  if ($("dl-semua")) $("dl-semua").onchange = (e) => { R.forEach((r) => e.target.checked ? PILIH.add(r.nisn) : PILIH.delete(r.nisn)); gambarDaftar(); };
  perbaruiMassal();
  gambarInfoKelompok();
  $("t-daftar").querySelectorAll("[data-buka]").forEach((b) => b.onclick = async () => {
    const r = DAFTAR.find((x) => x.nisn === b.dataset.buka);
    if (!confirm(`Buka kunci latihan ${r ? r.nama : b.dataset.buka}? Siswa lalu mengetuk "Periksa lagi" di layarnya.`)) return;
    b.disabled = true;
    try { await rpc("er_buka_kunci_guru", { p_pin: PIN, p_nisn: b.dataset.buka }); toast("Kunci dibuka"); muatDaftar(true); }
    catch (e) { toast(e.message); b.disabled = false; }
  });
}

/* ---- Aksi massal: tahapan / hapus data latihan siswa terpilih */
let PANEL_MASSAL = false, AWAL_T = "";
function perbaruiMassal() {
  const n = PILIH.size;
  $("dl-massal").classList.toggle("on", n > 0);
  $("dl-n-pilih").textContent = n;
  const semua = $("dl-semua"), tampil = saringDaftar();
  if (semua) semua.indeterminate = n > 0 && !tampil.every((r) => PILIH.has(r.nisn)) && tampil.some((r) => PILIH.has(r.nisn));
  if (!n) bukaPanelMassal(false);
}
function bukaPanelMassal(buka) {
  PANEL_MASSAL = buka;
  $("dl-panel").classList.toggle("hidden", !buka);
  $("dl-atur-buka").textContent = buka ? "Tutup pengaturan" : "Atur aturan & tahapan";
  $("dl-atur-buka").setAttribute("aria-expanded", String(buka));
  $("dl-terapkan").classList.toggle("hidden", !buka);
  if (buka) isiDefaultMassal();
}
$("dl-atur-buka").onclick = () => bukaPanelMassal(!PANEL_MASSAL);
// Pilihan Aturan & Tahapan di bilah bawah menunjukkan keadaan siswa terpilih sekarang (seperti Matdas).
let AWAL_A = "", AWAL_JM = "";
function isiDefaultMassal() {
  const L = terpilih();
  if (!L.length) return;
  const kel = [...new Set(L.map((r) => r.kelas))], k1 = kel.length === 1 ? kel[0] : null;
  const p1 = k1 ? profilRombel(k1) : null, a1 = k1 ? aturanRombel(k1) : null;
  const isi = (s, label, daftar, nilai, lain) => {
    s.innerHTML = `<option value="">${label}</option>${lain || ""}` + (daftar.length ? `<optgroup label="Khusus">${daftar.map((p) => `<option value="${esc(p.id)}">${esc(p.nama)}</option>`).join("")}</optgroup>` : "");
    if (nilai.length > 1) { s.insertAdjacentHTML("afterbegin", '<option value="~">Beragam, pilih untuk mengubah</option>'); s.value = "~"; }
    else s.value = [...s.options].some((o) => o.value === nilai[0]) ? nilai[0] : "";
    return s.value;
  };
  AWAL_A = isi($("dl-aturan"), `Ikut rombel (${k1 ? (a1 ? `profil "${esc(a1.nama)}"` : "Pengaturan Umum") : "masing-masing rombel"})`, ATPROFIL,
    [...new Set(L.map((r) => (r.aturan ? r.aturan.id : "")))]);
  const sJM = $("dl-latih-m"), nilaiJM = (r) => { const m = r.pasang_mandiri || {}; return m.lanjut ? "lanjut" : m.bebas ? "bebas" : m.tahapan ? m.tahapan.id : m.aturan || m.saran ? "lama" : ""; };
  const adaLama = L.some((r) => nilaiJM(r) === "lama");
  sJM.innerHTML = `<option value="">Ikut rombel</option><option value="lanjut">Lanjut dari sesi kegiatan</option><option value="bebas">Bebas memilih materi</option>${adaLama ? '<option value="lama">Aturan atau saran lama</option>' : ""}` +
    (PROFIL.length ? `<optgroup label="Tahapan khusus buatan guru">${PROFIL.map((x) => `<option value="${esc(x.id)}">${esc(x.nama)}</option>`).join("")}</optgroup>` : "");
  { const nilai = [...new Set(L.map(nilaiJM))];
    if (nilai.length > 1) { sJM.insertAdjacentHTML("afterbegin", '<option value="~">Beragam, pilih untuk mengubah</option>'); sJM.value = "~"; }
    else sJM.value = [...sJM.options].some((o) => o.value === nilai[0]) ? nilai[0] : ""; }
  AWAL_JM = sJM.value;
  AWAL_T = isi($("dl-profil"), `Ikut rombel (${k1 ? (p1 ? `tahapan "${esc(p1.nama)}"` : "Tahapan Level") : "masing-masing rombel"})`, PROFIL,
    [...new Set(L.map((r) => (r.profil ? r.profil.id : "")))]);
}
const terpilih = () => DAFTAR.filter((r) => PILIH.has(r.nisn));
const namaTerpilih = () => { const nm = terpilih().map((r) => r.nama); return nm.slice(0, 5).join(", ") + (nm.length > 5 ? `, dan ${nm.length - 5} lainnya` : ""); };
$("dl-batal").onclick = () => { PILIH.clear(); gambarDaftar(); };
// Satu tombol Terapkan; yang diterapkan hanya pilihan yang diubah guru dari keadaan awal siswa.
$("dl-terapkan").onclick = async () => {
  const L = terpilih(), vA = $("dl-aturan").value, vT = $("dl-profil").value;
  const vJM = $("dl-latih-m").value;
  const ubahA = vA !== "~" && vA !== AWAL_A, ubahT = vT !== "~" && vT !== AWAL_T, ubahJM = vJM !== "~" && vJM !== "lama" && vJM !== AWAL_JM;
  if (!ubahA && !ubahT && !ubahJM) return toast("Belum ada aturan atau tahapan yang diubah.");
  const a = ATPROFIL.find((x) => x.id === vA), p = PROFIL.find((x) => x.id === vT), bagian = [], kerja = [];
  if (ubahA) {
    bagian.push(a ? `ATURAN: pasang "${a.nama}" (${ringkasAturan(a)}). Isian lain tetap dari aturan rombel atau Pengaturan Umum.` : "ATURAN: kembali ke aturan rombelnya.");
    kerja.push(async () => { const r = await rpc("er_atur_profil_siswa", { p_pin: PIN, p_nisn: L.map((x) => x.nisn), p_profil: a ? a.id : null });
      return a ? `aturan "${a.nama}" untuk ${r.jumlah} siswa` : `aturan ${r.jumlah} siswa ikut rombel`; });
  }
  if (ubahT) {
    bagian.push(p ? `TAHAPAN: pasang "${p.nama}" (${teksRingkas(ringkasTahapan(p.mati))}). Pilihan ini tetap berlaku walau tahapan rombelnya diganti.` : "TAHAPAN: kembali ke tahapan rombelnya.");
    kerja.push(async () => { const r = await rpc("er_pasang_siswa", { p_pin: PIN, p_nisn: L.map((x) => x.nisn), p_profil: p ? p.id : null });
      return p ? `tahapan "${p.nama}" untuk ${r.jumlah} siswa` : `tahapan ${r.jumlah} siswa ikut rombel`; });
  }
  if (ubahJM) { const t = PROFIL.find((x) => x.id === vJM);
    bagian.push(t ? `LATIHAN MANDIRI: pasang tahapan "${t.nama}" (${teksRingkas(ringkasTahapan(t.mati))}). Latihan mandiri yang berjalan ditutup.`
      : vJM === "bebas" ? "LATIHAN MANDIRI: siswa bebas memilih materi, apa pun pilihan rombelnya." : vJM === "lanjut" ? "LATIHAN MANDIRI: lanjut dari sesi kegiatan, apa pun pilihan rombelnya." : "LATIHAN MANDIRI: ikut rombel.");
    kerja.push(async () => { const r = await rpc("er_pasang_mandiri_siswa", { p_pin: PIN, p_nisn: L.map((y) => y.nisn), p_jenis: "pilihan", p_profil: vJM || null }); return `latihan mandiri ${r.jumlah} siswa`; }); }
  if (!confirm(`Terapkan untuk ${L.length} siswa?\n\n${namaTerpilih()}\n\n${bagian.join("\n\n")}\n\nKemajuan siswa tidak berubah.`)) return;
  const hasil = [];
  try { for (const f of kerja) hasil.push(await f()); toast("Diterapkan: " + hasil.join("; ")); }
  catch (e) { toast(e.message); }
  PILIH.clear(); muatDaftar(true); muatKelas(); muatProfil(true); muatSemua();
};
$("dl-hapus").onclick = async () => {
  const L = terpilih();
  if (!confirm(`Hapus SEMUA data latihan ${L.length} siswa?\n\n${namaTerpilih()}\n\nKemajuan, riwayat nilai, dan sesi dihapus; siswa mulai lagi dari awal. Data siswa tidak terhapus. Tindakan ini tidak bisa dibatalkan.`)) return;
  let n = 0;
  try { for (const r of L) { await rpc("er_hapus_latihan", { p_pin: PIN, p_nisn: r.nisn }); n++; } toast(`Data latihan ${n} siswa dihapus`); }
  catch (e) { toast(`${n} siswa terhapus; berhenti: ${e.message}`); }
  PILIH.clear(); muatDaftar(true); muatKelas();
};

$("dl-unduh").onclick = (ev) => jalankanUnduh(ev.currentTarget, async () => {
  const R = saringDaftar().sort(urutRombel);
  if (!R.length) throw new Error("Tidak ada siswa di daftar.");
  const pilih = labelPilihan("dl-kelompok");
  const saring = [$("dl-status").value && labelPilihan("dl-status"), $("dl-cari").value.trim() && `cari "${$("dl-cari").value.trim()}"`].filter(Boolean).join(", ");
  const st = (r) => { const ss = r.sesi || {}, k = lengkapi(r); return ss.terkunci ? "Terkunci" : ss.online ? "Sedang berlatih" : !pernahMasuk(r) ? "Belum pernah masuk" : k.selesai ? "Tamat" : "Pernah masuk"; };
  const kolom = [{ t: "No", w: 5, rata: "center" }, { t: "Nama", w: 32, tebal: true }, { t: "NISN", w: 13, rata: "center" }, { t: "NIS", w: 9, rata: "center" },
    { t: "Rombel", w: 9, rata: "center" }, { t: "Status", w: 18 }, { t: "Posisi sekarang", w: 34 }, { t: "Tahapan", w: 18 },
    { t: "Terakhir aktif", w: 16, rata: "center", fmt: "dd/mm/yyyy hh:mm", size: 9 }, { t: "Keluar halaman (7 hari)", w: 13, rata: "center" }];
  const baris = (L) => L.map((r, i) => { const p = profilSiswa(r); return [i + 1, r.nama, r.nisn, r.nis, r.kelas, st(r), posisiTeks(r), p ? p.nama : "Umum", waktuXL(r.terakhir || r.masuk_terakhir), r.keluar7 || 0]; });
  const warnaSel = (b, j) => j === 5 && b[5] === "Terkunci" ? { warna: XL.merah, tebal: true } : j === 5 && b[5] === "Sedang berlatih" ? { warna: XL.hijau, tebal: true }
    : j === 9 && b[9] >= 3 ? { warna: XL.merah, tebal: true } : null;
  const lembar = (nama, L, judul) => ({ nama, judul: "Daftar Siswa", sub: `Rombel: ${judul}`, kolom, baris: baris(L), warnaSel,
    info: [["Rombel", judul], ["Jumlah siswa", `${L.length} siswa`]].concat(saring ? [["Saringan", saring]] : []),
    ubin: [["Siswa", L.length], ["Sedang berlatih", L.filter((r) => (r.sesi || {}).online).length], ["Belum pernah masuk", L.filter((r) => !pernahMasuk(r)).length],
      ["Terkunci", L.filter((r) => (r.sesi || {}).terkunci).length]] });
  const semua = [lembar("Semua", R, pilih)];
  if (!$("dl-kelompok").value) {
    const kel = [...new Set(R.map((r) => r.kelas))];
    if (kel.length > 1) kel.forEach((k) => semua.push(lembar(k, R.filter((r) => r.kelas === k), k)));
  }
  const nama = `Daftar_Siswa_English_Reading_${potongNama(pilih) || "semua"}_${tglBerkas()}.xlsx`;
  await unduhBukuXLSX({ namaBerkas: nama, judulBuku: "Daftar Siswa", lembar: semua });
  return nama;
});

/* ----------------------------------------------------------- sesi latihan per rombel */
let SELISIH = 0;
const LAMA_SESI = [30, 45, 60, 90, 120];
const MENIT_PILIH = {}, MENIT_TAMBAH = {};
async function muatSesi() {
  try { const L = await rpc("er_buka_daftar", { p_pin: PIN }); G.rombel = L;
    const s = L.find((x) => x.sesi); if (s) SELISIH = Date.now() - new Date(s.sesi.sekarang).getTime(); }
  catch (e) { $("sesi-kartu").classList.remove("hidden"); $("sesi-isi").innerHTML = `<p class="butir redup">${esc(e.message)}</p>`; return; }
  gambarSesi();
}
const sisaSesi = (k) => k.sesi ? Math.max(0, Math.ceil((new Date(k.sesi.sampai).getTime() - (Date.now() - SELISIH)) / 60000)) : 0;
const jamTeks = (iso) => new Date(iso).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
// Lama bawaan membuka sesi kelas: "Lama satu sesi" profil aturan rombel, bila kosong Pengaturan Umum (5–300 = batas er_buka_kelas).
function menitBawaan(kel) {
  const tr = profilRombel(kel), t = tr && PROFIL.find((x) => x.id === tr.id), ar = t ? (t.profil_dasar ? { id: t.profil_dasar } : null) : aturanRombel(kel);
  const p = ar && ATPROFIL.find((x) => x.id === ar.id), dariProfil = !!(p && p.aturan && p.aturan.durasi_menit);
  const m = +(dariProfil ? p.aturan.durasi_menit : umumNilai("durasi_menit"));
  return { m: m > 0 ? Math.max(5, Math.min(300, m)) : 90, asal: dariProfil ? "profil" : "umum" };
}
function pilihMenit(kel) {
  const b = menitBawaan(kel), pilih = MENIT_PILIH[kel] || b.m;
  const L = [...new Set([...LAMA_SESI, b.m, pilih])].sort((x, y) => x - y);
  return `<select data-menit="${esc(kel)}" aria-label="Lama sesi ${esc(kel)}">${L.map((m) => `<option value="${m}" ${m === pilih ? "selected" : ""}>${m} menit${m === b.m ? ` (${b.asal})` : ""}</option>`).join("")}</select>`;
}
const IKON_QR = '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z"/></svg>';
const IKON_TERATAS = '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21V9h6v12M3 21v-7h6M15 21v-9h6v9M2 21h20"/></svg>';
function gambarSesi() {
  if (!G) return;
  if (document.activeElement && document.activeElement.matches("#sesi-isi [data-uw-menit]")) return;
  const pilih = $("dl-kelompok").value, tk = $("dl-tingkat").value, terbuka = (k) => !!k.sesi && sisaSesi(k) > 0;
  // Saringan tingkat ikut berlaku untuk daftar sesi rombel (10-1 / X-1 → 10)
  const L = G.rombel.filter((k) => (!pilih || k.kelas === pilih) && (!tk || tingkatSiswa(k) === tk)).sort((a, b) => terbuka(b) - terbuka(a) || a.kelas.localeCompare(b.kelas, "id", { numeric: true }));
  $("sesi-kartu").classList.toggle("hidden", !L.length);
  if (L.some((k) => k.sesi && sisaSesi(k) === 0)) setTimeout(muatSesi, 1500);
  const LB = L.filter(terbuka);
  $("sesi-isi").innerHTML = (L.length > 1 ? `<p class="sesi-ringkas">${LB.length
      ? `<b>${LB.length} sesi sedang berlangsung:</b> ${LB.map((k) => `${esc(k.kelas)} (${esc(k.sesi.oleh || "guru")}, sampai ${jamTeks(k.sesi.sampai)}, ${k.aktif} berlatih)`).join(" · ")}`
      : "Tidak ada sesi yang sedang berlangsung."}</p>` : "") +
    L.map((k) => {
      const buka = terbuka(k);
      return `<div class="sesi-baris ${buka ? "buka" : ""}">
        <div class="sesi-nama"><b>${esc(k.kelas)}</b><small>${k.siswa} siswa${k.terkunci ? ` · <span style="color:var(--absen-tua)">${k.terkunci} terkunci</span>` : ""}</small></div>
        <div class="sesi-status">${buka ? `<span class="lencana baik"><span class="titik-on"></span>Dibuka · sisa ${sisaSesi(k)} menit</span><small>dibuka ${esc(k.sesi.oleh || "guru")} · sampai pukul ${jamTeks(k.sesi.sampai)} · ${k.aktif} sedang berlatih${k.mandiri ? ` · <b style="color:var(--emas-teks)" title="Masih di latihan mandiri: tidak ikut sesi ini">${k.mandiri} di antaranya latihan mandiri</b>` : ""}</small>`
          : `<span class="lencana">Ditutup</span><small>${(G.umum || {}).mandiri === false ? "siswa tidak bisa masuk" : "siswa hanya bisa latihan mandiri"}${k.aktif ? ` · ${k.aktif} berlatih mandiri` : ""}</small>`}</div>
        <div class="sesi-kode">${buka ? `<small>Kode akses</small><b>${esc(k.sesi.kode)}</b>` : ""}</div>
        <div class="sesi-aksi${buka ? " buka" : ""}">${buka
          ? `<button class="garis kecil sesi-layar" data-layar="${esc(k.kelas)}">${IKON_QR}QR &amp; kode masuk</button><button class="garis kecil sesi-layar" data-teratas="${esc(k.kelas)}">${IKON_TERATAS}Peringkat teratas</button><button class="kecil bahaya" data-tutup="${esc(k.kelas)}">Tutup sekarang</button><div class="ubah-waktu" role="group" aria-label="Ubah waktu sesi ${esc(k.kelas)}"><button type="button" class="uw-kurang" data-uw="-1" data-kel="${esc(k.kelas)}" ${sisaSesi(k) <= 1 ? 'disabled title="Sisa waktu kurang dari 2 menit. Untuk mengakhiri, pakai Tutup sekarang."' : 'title="Mempersingkat sesi ini; siswa yang sedang berlatih ikut selesai lebih cepat"'}><b aria-hidden="true">−</b>Kurangi</button><label class="uw-isi"><input type="number" data-uw-menit="${esc(k.kelas)}" min="1" max="300" step="1" inputmode="numeric" value="${esc(MENIT_TAMBAH[k.kelas] || 15)}" aria-label="Jumlah menit"><span>menit</span></label><button type="button" class="uw-tambah" data-uw="1" data-kel="${esc(k.kelas)}" title="Memperpanjang sesi ini; kode akses tetap"><b aria-hidden="true">+</b>Tambah</button></div>`
          : `${pilihMenit(k.kelas)}<button class="kecil" data-buka="${esc(k.kelas)}">Buka sesi</button>`}</div></div>`;
    }).join("");
  const cari = (kel) => G.rombel.find((x) => x.kelas === kel);
  $("sesi-isi").querySelectorAll("[data-menit]").forEach((s) => s.onchange = () => { if (+s.value === menitBawaan(s.dataset.menit).m) delete MENIT_PILIH[s.dataset.menit]; else MENIT_PILIH[s.dataset.menit] = +s.value; });
  $("sesi-isi").querySelectorAll("[data-buka]").forEach((b) => b.onclick = async () => {
    const k = b.dataset.buka, m = +$("sesi-isi").querySelector(`[data-menit="${CSS.escape(k)}"]`).value, sampai = new Date(Date.now() + m * 60000);
    if (!confirm(`Buka sesi latihan untuk ${k} selama ${m} menit?\n\nSiswa ${k} memasukkan NISN dan kode akses yang muncul setelah ini; keluar halaman diawasi. Sesi tertutup sendiri pukul ${jamTeks(sampai)}.`)) return;
    try { G.rombel = await rpc("er_buka_kelas", { p_pin: PIN, p_kelas: [k], p_menit: m }); await muatSesi(); tampilKode(k); toast(`Sesi ${k} dibuka, kode ${cari(k).sesi.kode}`); }
    catch (e) { toast(e.message); }
  });
  $("sesi-isi").querySelectorAll("[data-uw-menit]").forEach((i) => { i.oninput = () => { MENIT_TAMBAH[i.dataset.uwMenit] = i.value; }; });
  $("sesi-isi").querySelectorAll("[data-uw]").forEach((b) => b.onclick = () => ubahWaktu(b.dataset.kel, +b.dataset.uw, b));
  $("sesi-isi").querySelectorAll("[data-tutup]").forEach((b) => b.onclick = async () => {
    const k = cari(b.dataset.tutup);
    if (!confirm(`Tutup sesi ${k.kelas} sekarang?\n\n${k.aktif ? `${k.aktif} siswa yang sedang berlatih dalam sesi akan dikeluarkan. ` : ""}Kemajuan siswa tetap tersimpan. Kode ${k.sesi.kode} tidak berlaku lagi.`)) return;
    try { G.rombel = await rpc("er_tutup_kelas", { p_pin: PIN, p_kelas: [k.kelas] }); toast(`Sesi ${k.kelas} ditutup`); muatSesi(); muatDaftar(true); }
    catch (e) { toast(e.message); }
  });
  $("sesi-isi").querySelectorAll("[data-layar]").forEach((b) => b.onclick = () => tampilKode(b.dataset.layar));
  $("sesi-isi").querySelectorAll("[data-teratas]").forEach((b) => b.onclick = () => tampilTeratas(b.dataset.teratas));
}
/* Tambah / kurangi waktu sesi yang sedang berjalan (13 Okt 2026). Sesi siswa ikut bergeser sebanyak menit yang sama;
   HP siswa membaca sisa waktu baru dalam ±1 menit. Pengurangan harus menyisakan paling sedikit 1 menit. */
async function ubahWaktu(kel, arah, tombol) {
  const k = G.rombel.find((x) => x.kelas === kel), i = $("sesi-isi").querySelector(`[data-uw-menit="${CSS.escape(kel)}"]`), m = +i.value;
  if (!k || !k.sesi && k.sesi.sampai) return toast("Sesi ini sudah ditutup.");
  if (!Number.isInteger(m) || m < 1 || m > 300) { toast("Isi jumlah menit 1–300"); i.focus(); return; }
  const akhir = new Date(k.sesi && k.sesi.sampai).getTime(), sisa = (akhir - (Date.now() - SELISIH)) / 1000;
  if (arah < 0) {
    const maks = Math.floor((sisa - 60) / 60);
    if (m > maks) { toast(maks > 0 ? `Sisa waktu ${kel} tinggal ${Math.ceil(sisa / 60)} menit, jadi paling banyak dikurangi ${maks} menit.` : `Sisa waktu ${kel} kurang dari 2 menit. Untuk mengakhiri, pakai Tutup sekarang.`); i.focus(); return; }
    if (!confirm(`Kurangi waktu sesi ${kel} ${m} menit?\n\nSesi berakhir pukul ${jamTeks(new Date(akhir - m * 60000))} (sebelumnya ${jamTeks(akhir)}). Siswa yang sedang berlatih ikut selesai lebih cepat; kemajuannya tetap tersimpan.`)) return;
  } else if (sisa / 60 + m > 300) { toast("Sisa waktu sesi paling lama 300 menit (5 jam)."); i.focus(); return; }
  tombol.disabled = true;
  try {
    G.rombel = await rpc("er_ubah_waktu", { p_pin: PIN, p_kelas: kel, p_menit: arah * m });
    MENIT_TAMBAH[kel] = m;
    toast(`Waktu sesi ${kel} ${arah > 0 ? "ditambah" : "dikurangi"} ${m} menit · berakhir pukul ${jamTeks((G.rombel.find((x) => x.kelas === kel) || {}).sesi ? G.rombel.find((x) => x.kelas === kel).sesi.sampai : akhir + arah * m * 60000)}; kode tetap`);
    await muatSesi(); muatDaftar(true);
  } catch (e) { toast(e.message); tombol.disabled = false; }
}
setInterval(() => { if (G && !document.hidden && !$("p-daftar").classList.contains("hidden")) gambarSesi(); }, 20000);

/* Kode besar + QR untuk diproyeksikan: QR membuka halaman siswa dengan kode akses terisi (index.html#kode=…). */
let _qrPustaka;
const muatQR = () => _qrPustaka || (_qrPustaka = new Promise((ok, gagal) => {
  if (window.QRCode) return ok();
  const sc = document.createElement("script");
  sc.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
  sc.onload = () => ok(); sc.onerror = () => { _qrPustaka = null; gagal(); };
  document.head.appendChild(sc);
}));
async function tampilKode(kel) {
  const k = G.rombel.find((x) => x.kelas === kel);
  if (!k || !k.sesi) return;
  const dasar = new URL("./", location.href).href;
  $("kl-kel").textContent = "English Reading · " + k.kelas; $("kl-kode").textContent = k.sesi.kode; $("kl-sampai").textContent = `Berlaku sampai pukul ${jamTeks(k.sesi.sampai)}`;
  // 11 Des 2026 (permintaan user, sama dengan Matdas): alamat & QR tidak ditampilkan lagi — siswa masuk lewat Aplikasi Siswa (APK),
  // QR/alamat membuka Chrome biasa sehingga lolos dari penguncian APK. Cukup kode akses besar.
  $("kl-url").textContent = "";
  const qr = $("kl-qr"); qr.innerHTML = ""; qr.classList.add("hidden"); $("kode-layar").classList.remove("qr-saja"); $("kl-petunjuk").textContent = "";
  $("kode-layar").classList.remove("hidden"); $("kl-tutup").focus();
  if (document.documentElement.requestFullscreen && !document.fullscreenElement) $("kode-layar").requestFullscreen().catch(() => {});
  if (false) try {   // QR dimatikan 11 Des 2026 (lihat di atas); kode dibiarkan agar mudah dinyalakan lagi
    await muatQR();
    new QRCode(qr, { text: `${dasar}#kode=${encodeURIComponent(k.sesi.kode)}`, width: 1024, height: 1024, correctLevel: QRCode.CorrectLevel.L });
    $("kl-petunjuk").textContent = "Ketuk QR untuk memperbesar";
    qr.removeAttribute("title");
    qr.classList.remove("hidden");
  } catch (e) { /* tanpa QR: kode saja */ }
}
const tutupKode = () => { $("kode-layar").classList.add("hidden"); if (document.fullscreenElement === $("kode-layar")) document.exitFullscreen().catch(() => {}); };
$("kl-tutup").onclick = tutupKode;
$("kl-qr").onclick = () => $("kode-layar").classList.toggle("qr-saja");
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { tutupKode(); tutupTeratas(); } });
document.addEventListener("fullscreenchange", () => {
  if (document.fullscreenElement) return;
  if (!$("kode-layar").classList.contains("hidden")) $("kode-layar").classList.add("hidden");
  if (TR) tutupTeratas();
});

/* ---- Papan Peringkat Teratas: sejak sesi dibuka, urut sub level lulus → jawaban benar → ketepatan → banyak kegiatan.
   25 Nov 2026: bergerak per soal — jawaban benar di sub level yang sedang dikerjakan (er_sesi.berjalan) ikut dihitung,
   siswa masuk peringkat sejak jawaban benar pertama (sebelumnya menunggu satu sub level tuntas, ±8 menit).
   18 Nov 2026 (disamakan dengan Matdas 11 Nov): semua siswa rombel tampil; podium 1–5, peringkat 6..n bergulir,
   siswa yang belum lulus satu sub level pun di bawah tanpa nomor. */
const TR_JEDA_PILIH = [8, 15, 30, 60];
const trJedaSimpan = () => { try { const v = +localStorage.getItem("er_teratas_jeda"); return TR_JEDA_PILIH.includes(v) ? v : 30; } catch (e) { return 30; } };
let TR_JEDA = trJedaSimpan(), TR = null;
const namaPapan = (n) => { const k = String(n || "").toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase()).trim().split(/\s+/); return k.length <= 2 ? k.join(" ") : `${k[0]} ${k[1]} ${k[2][0]}.`; };
const inisialPapan = (n) => String(n || "").trim().split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("").toUpperCase();
async function tampilTeratas(kel, sim = false) {
  tutupTeratas();
  const jeda = sim ? SIM_JEDA : TR_JEDA;
  TR = { kel, sisa: jeda, jeda, lalu: new Map(), sim };
  if (sim) mulaiSimulasi();
  $("tr-jeda").closest("label").hidden = sim;
  $("tr-jeda").value = String(TR_JEDA);
  $("tr-kel").textContent = kel; $("tr-galat").textContent = "";
  $("tr-info").innerHTML = ""; $("tr-angka").innerHTML = "";
  $("tr-isi").innerHTML = '<p class="tr-muat">Memuat peringkat…</p>';
  $("teratas-layar").classList.remove("hidden"); $("tr-tutup").focus();
  if (document.documentElement.requestFullscreen && !document.fullscreenElement) $("teratas-layar").requestFullscreen().catch(() => {});
  gambarDetak();
  await muatTeratas();
  if (!TR) return;
  gulirTeratas();
  TR.waktu = setInterval(() => { if (!TR) return; TR.sisa -= 1; if (TR.sisa <= 0) { TR.sisa = TR.jeda; muatTeratas(); } gambarDetak(); }, 1000);
}
async function muatTeratas() {
  if (!TR) return;
  if (TR.sim) { gambarTeratas(langkahSimulasi()); return; }
  const kel = TR.kel;
  try {
    const d = await rpc("er_teratas", { p_pin: PIN, p_kelas: kel });
    if (!TR || TR.kel !== kel) return;
    d.selisih = Date.now() - new Date(d.sekarang).getTime();
    $("tr-galat").textContent = "";
    gambarTeratas(d);
  } catch (e) { if (TR) $("tr-galat").textContent = "Gagal memuat: " + e.message; }
}
function gambarDetak() {
  if (!TR) return;
  $("tr-detak-teks").textContent = `Diperbarui dalam ${TR.sisa} detik`;
  $("tr-detak").style.width = `${((TR.jeda - TR.sisa) / TR.jeda) * 100}%`;
}
function gambarTeratas(d) {
  const sisa = d.sampai ? Math.max(0, Math.ceil((new Date(d.sampai).getTime() - (Date.now() - d.selisih)) / 60000)) : 0;
  $("tr-info").innerHTML = (d.buka ? `<span class="tr-pil langsung"><span class="tr-titik"></span>Langsung · sisa ${sisa} menit</span>` : '<span class="tr-pil tutup">Sesi ditutup · hasil sesi terakhir</span>') +
    (d.simulasi ? '<span class="tr-pil tutup">Simulasi · data contoh, tidak tersimpan</span>' : "") +
    (d.kode ? `<span class="tr-pil">Kode masuk <b>${esc(d.kode)}</b></span>` : "") + `<span class="tr-pil">Sejak pukul ${jamTeks(d.dari)}</span>`;
  $("tr-angka").innerHTML = [
    [`${d.n_berlatih}<small> / ${d.n_siswa}</small>`, "siswa sudah berlatih"], [d.total_lulus, "sub level lulus"],
    [d.total_benar || 0, "jawaban benar"], [`${d.total_jawab ? Math.round((100 * d.total_benar) / d.total_jawab) : 0}<small>%</small>`, "ketepatan rombel"],
  ].map(([b, s]) => `<div class="tr-kartu"><b>${b}</b><span>${s}</span></div>`).join("");
  const T = d.teratas || [], LN = d.lain || [];
  // Naik peringkat dibanding pembaruan sebelumnya (atau baru mendapat peringkat)
  const naik = (r) => TR.lalu.size && (!TR.lalu.has(r.nisn) || TR.lalu.get(r.nisn) > r.peringkat);
  const selisihNaik = (r) => TR.lalu.has(r.nisn) ? TR.lalu.get(r.nisn) - r.peringkat : 0;
  // Posisi gulir daftar dijaga saat isi diganti tiap pembaruan
  const gulirLama = $("tr-isi").querySelector(".tr-daftar")?.scrollTop || 0;
  const posisi = (r) => { const b = levelDari(r.level); return b ? `${labelLevel(b)}${r.sub ? " · sub " + r.sub : ""}${r.no > 0 && r.no <= r.soal ? ` · soal ${r.no}/${r.soal}` : r.no > r.soal ? " · soal ulangan" : ""}` : ""; };
  if (!T.length && !LN.some((r) => r.kegiatan || r.jawab)) {
    $("tr-isi").innerHTML = `<div class="tr-kosong-daftar" style="grid-column:1/-1"><div><b>Siapa yang pertama?</b>
      Belum ada jawaban dalam sesi ini. Peringkat muncul begitu siswa menjawab benar soal pertamanya.</div></div>`;
  } else {
    const tiang = (r, j) => r
      ? `<div class="tr-tiang j${j}${naik(r) ? " naik" : ""}"><span class="tr-mahkota">${j === 1 ? "★" : ""}</span>
          <span class="tr-ava">${esc(inisialPapan(r.nama))}</span><span class="tr-nama-p" title="${esc(r.nama)}">${esc(namaPapan(r.nama))}</span>
          <span class="tr-meta-p"><span><b>${r.lulus}</b> sub lulus</span><span><b>${r.benar}</b> benar · ${r.akurasi ?? 0}%</span></span><div class="tr-alas">${j}</div></div>`
      : `<div class="tr-tiang j${j} kosong"><span class="tr-mahkota"></span><span class="tr-ava">–</span><span class="tr-nama-p">&nbsp;</span>
          <span class="tr-meta-p"><span>&nbsp;</span><span>&nbsp;</span></span><div class="tr-alas">${j}</div></div>`;
    const maks = Math.max(1, ...T.map((r) => r.benar));
    const ketLain = (r) => r.jawab ? `sudah menjawab ${r.jawab}, belum ada yang benar` : r.kegiatan ? `sudah ${r.kegiatan} kegiatan, belum menjawab soal` : "belum mulai";
    const daftarLain = LN.length ? `<div class="tr-pisah">Belum ada jawaban benar (${LN.length} siswa)</div>` + LN.map((r) => `
        <div class="tr-baris lain"><span class="tr-no">–</span>
          <span class="tr-siswa"><b title="${esc(r.nama)}">${esc(namaPapan(r.nama))}</b><small>${esc(posisi(r))}</small></span>
          <span class="tr-ket-lain">${ketLain(r)}</span><span></span></div>`).join("") : "";
    $("tr-isi").innerHTML = `<div class="tr-podium">${tiang(T[3], 4)}${tiang(T[1], 2)}${tiang(T[0], 1)}${tiang(T[2], 3)}${tiang(T[4], 5)}</div>
      <div class="tr-daftar" aria-label="Peringkat 6 dan seterusnya">${T.slice(5).map((r) => `
        <div class="tr-baris${naik(r) ? " naik" : ""}"><span class="tr-no">${r.peringkat}</span>
          <span class="tr-siswa"><b title="${esc(r.nama)}">${esc(namaPapan(r.nama))}${selisihNaik(r) > 0 ? `<span class="tr-naik">▲${selisihNaik(r)}</span>` : ""}</b><small>${esc(posisi(r))}</small></span>
          <span class="tr-batang"><span class="tr-jalur"><i style="width:${(100 * r.benar) / maks}%"></i></span><b>${r.benar}<small> benar</small></b></span>
          <span class="tr-lvl">${r.lulus} sub lulus</span></div>`).join("") || (LN.length ? "" : '<div class="tr-kosong-daftar"><div>Peringkat 6 dan seterusnya menunggu penantang berikutnya.</div></div>')}${daftarLain}</div>`;
    const dft = $("tr-isi").querySelector(".tr-daftar"); if (dft) dft.scrollTop = gulirLama;
  }
  TR.lalu = new Map(T.map((r) => [r.nisn, r.peringkat]));
}
/* Daftar peringkat 6..n bergulir sendiri pelan-pelan bila tidak muat (papan diproyeksikan, tidak ada
   yang menggeser): diam 4 detik di atas, turun ±25 px/detik, diam 4 detik di bawah, kembali ke atas.
   Guru menggeser sendiri (roda/sentuh/klik) → guliran otomatis berhenti 10 detik. (Sama dengan Matdas.) */
function gulirTeratas() {
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const G = { henti: Date.now() + 4000, akhir: performance.now(), pos: 0 };
  TR.gulir = G;
  const isi = $("tr-isi"), tahan = () => { G.henti = Date.now() + 10000; };
  isi.onwheel = tahan; isi.onpointerdown = tahan; isi.ontouchstart = tahan;
  const langkah = (t) => {
    if (!TR || TR.gulir !== G) return;
    const el = isi.querySelector(".tr-daftar"), dt = Math.min(100, t - G.akhir); G.akhir = t;
    if (el && el.scrollHeight > el.clientHeight + 4) {
      const maks = el.scrollHeight - el.clientHeight;
      if (Date.now() < G.henti) G.pos = el.scrollTop;
      else if (G.pos >= maks - 1) { el.scrollTo({ top: 0, behavior: "smooth" }); G.pos = 0; G.henti = Date.now() + 4000; }
      else { G.pos = Math.min(maks, G.pos + dt * 0.025); el.scrollTop = G.pos; if (G.pos >= maks - 1) G.henti = Date.now() + 4000; }
    }
    G.raf = requestAnimationFrame(langkah);
  };
  G.raf = requestAnimationFrame(langkah);
}
function tutupTeratas() {
  if (!TR) return;
  clearInterval(TR.waktu); if (TR.gulir) cancelAnimationFrame(TR.gulir.raf); TR = null;
  $("teratas-layar").classList.add("hidden");
  if (document.fullscreenElement === $("teratas-layar")) document.exitFullscreen().catch(() => {});
}
$("tr-tutup").onclick = tutupTeratas;
$("tr-jeda").value = String(TR_JEDA);
$("tr-jeda").onchange = () => {
  TR_JEDA = +$("tr-jeda").value;
  try { localStorage.setItem("er_teratas_jeda", String(TR_JEDA)); } catch (e) { /* tanpa penyimpanan */ }
  if (TR && !TR.sim) { TR.jeda = TR_JEDA; TR.sisa = Math.min(TR.sisa, TR_JEDA); gambarDetak(); }
};
/* guru.html?simulasi=teratas: papan dengan siswa contoh yang berlomba, tanpa PIN dan tanpa server. */
const SIM_JEDA = 3;
let SIM = null;
function mulaiSimulasi() {
  const nama = ["Aditya Pratama", "Bunga Lestari", "Citra Maharani", "Dimas Saputra", "Eka Rahmawati", "Fajar Nugraha", "Gita Permata", "Hana Salsabila",
    "Ilham Ramadhan", "Jihan Aulia", "Kevin Pradana", "Laila Nurhasanah", "Muhammad Rizky", "Nadia Putri", "Oki Firmansyah", "Putri Ayu", "Rangga Wijaya",
    "Salsa Nabila", "Taufik Hidayat", "Ulfa Maulida", "Vina Oktaviani", "Wahyu Setiawan", "Yogi Prasetyo", "Zahra Amelia", "Annisa Fitri", "Bagas Kurniawan",
    "Dewi Sartika", "Farhan Maulana", "Intan Permatasari", "Rizal Fauzi", "Siti Nurjanah", "Raka Aditya", "Nayla Zahira", "Galih Saputra"];
  const L = window.BACAAN.filter((b) => b.tahap === 2);
  SIM = { mulai: Date.now(), langkah: 0, siswa: nama.map((n, i) => ({ nisn: "SIM" + i, nama: n, mampu: 0.55 + Math.random() * 0.4, masuk: Math.floor(Math.random() * 5),
    lulus: 0, kegiatan: 0, total: 0, benar: 0, salah: 0, no: 0, level: L[Math.floor(Math.random() * 3)].id, sub: 1 })) };
}
function langkahSimulasi() {
  SIM.langkah += 1;
  for (const s of SIM.siswa) {
    if (SIM.langkah < s.masuk || Math.random() < 0.4) continue;
    // Satu langkah = 1–2 soal dijawab; tiap 10 soal satu sub level selesai.
    for (let k = 0; k < 1 + (Math.random() < 0.5); k++) {
      if (Math.random() < s.mampu) s.benar += 1, s.sb = (s.sb || 0) + 1; else s.salah += 1;
      s.no += 1;
      if (s.no >= 10) {
        const nilai = (s.sb || 0) * 10; s.kegiatan += 1; s.total += nilai; s.no = 0; s.sb = 0;
        if (nilai >= 80) { s.lulus += 1; s.sub = s.sub >= 10 ? 1 : s.sub + 1; }
      }
    }
  }
  const aktif = SIM.siswa.filter((s) => s.benar + s.salah > 0)
    .map((s) => ({ ...s, rata: s.kegiatan ? Math.round(s.total / s.kegiatan) : null, akurasi: Math.round((100 * s.benar) / (s.benar + s.salah)) }));
  aktif.sort((a, b) => b.lulus - a.lulus || b.benar - a.benar || b.akurasi - a.akurasi || b.kegiatan - a.kegiatan || a.nama.localeCompare(b.nama, "id"));
  return { simulasi: true, buka: true, kode: null, sekarang: new Date().toISOString(), selisih: 0,
    dari: new Date(SIM.mulai).toISOString(), sampai: new Date(SIM.mulai + 30 * 60000).toISOString(),
    n_siswa: SIM.siswa.length, n_berlatih: aktif.length, total_lulus: aktif.reduce((t, s) => t + s.lulus, 0), total_kegiatan: aktif.reduce((t, s) => t + s.kegiatan, 0),
    total_benar: aktif.reduce((t, s) => t + s.benar, 0), total_jawab: aktif.reduce((t, s) => t + s.benar + s.salah, 0),
    rata: aktif.length ? Math.round(aktif.reduce((t, s) => t + s.rata, 0) / aktif.length) : 0,
    teratas: aktif.filter((s) => s.benar > 0).map((s, i) => ({ peringkat: i + 1, nisn: s.nisn, nama: s.nama, lulus: s.lulus, kegiatan: s.kegiatan, rata: s.rata,
      benar: s.benar, jawab: s.benar + s.salah, akurasi: s.akurasi, level: s.level, sub: s.sub, no: s.no + 1, soal: 10 })),
    lain: SIM.siswa.filter((s) => s.benar === 0).sort((a, b) => (a.salah === 0) - (b.salah === 0) || a.nama.localeCompare(b.nama, "id"))
      .map((s) => ({ nisn: s.nisn, nama: s.nama, kegiatan: s.kegiatan, jawab: s.salah, level: s.salah ? s.level : null, sub: s.salah ? s.sub : null })) };
}
if (new URLSearchParams(location.search).get("simulasi") === "teratas") tampilTeratas("Simulasi", true);

/* ----------------------------------------------------------- aturan (isian tahapan khusus & Pengaturan Umum) */
// Aturan yang boleh dibuat khusus di tahapan khusus, dikelompokkan seperti Pengaturan Umum.
// g/d = judul & keterangan kelompok; kol = kolom di editor profil (1 kiri, 2 kanan; seimbang 5–5 isian);
// s = keterangan isian; sekolah = hanya berlaku di sesi di sekolah (tidak di latihan mandiri).
const ATUR_KHUSUS = [
  { g: "Halaman latihan", d: "Yang dilihat siswa saat menjawab.", kol: 1, f: [
    { k: "tampilJawaban", l: "Jawaban benar saat salah", t: "ya", on: "Ditampilkan", off: "Disembunyikan", s: "Beserta penjelasannya, saat siswa menjawab salah." },
    { k: "bilaSalah", l: "Bila jawaban salah", t: "pilih", opsi: [["akhir", "Diulang di akhir sesi"], ["ulang", "Diulang di nomor itu sampai benar"], ["lanjut", "Maju terus"]], s: "Berlaku untuk setiap nomor di sub level." } ] },
  { g: "Naik sub level", d: "Kapan sub level tuntas dan syarat sebelum mulai.", kol: 2, f: [
    { k: "jumlahSoal", l: "Jumlah soal per sub level", t: "angka", sat: "soal", min: 5, maks: 50, s: "5–50 soal. Lulus bila nilainya paling sedikit 80%." },
    { k: "batasSalah", l: "Batas salah per sub level", t: "angka", sat: "kali", min: 0, maks: 50, s: "Lebih dari ini, sub level diulang dari nomor 1. 0 = tanpa batas." },
    { k: "harusDengar", l: "Dengar teks dulu", t: "ya", on: "Harus Dengar", off: "Tanpa Dengar", s: "Teks dibacakan sampai selesai sebelum sub level pertama yang dipakai (sub level 1, atau mis. sub level 6 bila tahapan hanya memakai 6–10)." },
    { k: "harusBaca", l: "Baca teks dulu", t: "ya", on: "Harus Baca", off: "Tanpa Baca", s: "Siswa membaca keras teks sebelum sub level pertama yang dipakai. Berlaku per level: bisa dimatikan untuk tahap/level tertentu lewat aturan per bagian tahapan." },
    { k: "syaratBaca", l: "Akurasi membaca minimal", t: "angka", sat: "%", min: 50, maks: 100, s: "50–100%. Dipakai bila Harus Baca." },
    { k: "urut", l: "Urutan level", t: "ya", on: "Berurutan", off: "Bebas", s: "Berurutan: siswa hanya melihat level yang sedang dikerjakan, level lain di peta (seperti Literasi Indonesia). Bebas: siswa memilih dari daftar level." },
    { k: "terjemahan", l: "Terjemahan di halaman materi", t: "ya", on: "Ada terjemahan", off: "Tanpa terjemahan", s: "Tanpa terjemahan: arti kata dan kalimat tidak tampil di halaman level, sehingga soal sub level menilai kosakata siswa." } ] },
  { g: "Pengawasan keluar halaman", d: "Hanya saat sesi di sekolah; latihan mandiri tidak diawasi.", kol: 1, f: [
    { k: "maks_keluar", l: "Batas keluar halaman", t: "angka", sat: "kali", min: 0, maks: 20, s: "Saat tercapai, latihan dikunci sampai dibuka guru. 0 = tanpa batas." },
    { k: "toleransi_keluar", l: "Abaikan keluar di bawah", t: "angka", sat: "detik", min: 0, maks: 120, s: "Keluar sesingkat ini hanya dicatat, tidak dihitung." },
    { k: "lama_keluar", l: "Keluar lebih lama dari ini langsung dikunci", t: "angka", sat: "detik", min: 0, maks: 600, s: "10 Des 2026, seperti Asesmen Bersama. 0 = mati." },
    { k: "kode_buka", l: "Kode buka kunci", t: "kode", s: "Kode dari guru untuk membuka latihan yang terkunci (1–20 huruf/angka). PIN guru dan kode akses sesi juga selalu bisa." },
    { k: "wajib_apk", l: "Wajib Aplikasi Siswa", t: "ya", on: "Wajib", off: "Boleh peramban biasa", s: "Saat sesi di sekolah, siswa hanya bisa masuk dari Aplikasi Siswa (HP Android, versi 0.7 ke atas) atau Safe Exam Browser (laptop Windows/Mac dan iPhone)." } ] },
  { g: "Sesi", d: "Lama sesi yang dibuka guru di sekolah.", kol: 1, f: [
    { k: "durasi_menit", l: "Lama satu sesi", t: "angka", sat: "menit", min: 5, maks: 300, sekolah: true,
      s: "Lama bawaan saat guru membuka sesi di sekolah (5–300 menit). Latihan mandiri tidak terpengaruh: lamanya mengikuti Pengaturan Umum." } ] },
];
const SEMUA_KHUSUS = ATUR_KHUSUS.flatMap((g) => g.f);
const BAWAAN = { jumlahSoal: 10, harusDengar: true, harusBaca: true, syaratBaca: 75, tampilJawaban: true, bilaSalah: "akhir", batasSalah: 0, urut: true, terjemahan: true,
  mandiri: true, durasi_menit: 180, maks_keluar: 0, toleransi_keluar: 10, lama_keluar: 30, kode_buka: "", wajib_apk: false };
const umumNilai = (k) => (G.umum && G.umum[k] != null ? G.umum[k] : BAWAAN[k]);
const nilaiAturTeks = (x, v) => x.t === "kode" ? (v ? String(v) : "PIN guru") : x.t === "ya" ? (v ? x.on : x.off) : x.t === "pilih" ? ((x.opsi.find((o) => o[0] === v) || [])[1] || v)
  : x.k === "lama_keluar" ? (v ? `${v} ${x.sat}` : "mati") : (x.k === "batasSalah" || x.k === "maks_keluar") ? (v ? `${v} ${x.sat}` : "tanpa batas") : x.sat === "%" ? `${v}%` : `${v} ${x.sat}`;
const aturanProfil = (p) => SEMUA_KHUSUS.filter((x) => p && p.aturan && p.aturan[x.k] != null);
const ringkasAturan = (p) => aturanProfil(p).map((x) => `${x.l} ${nilaiAturTeks(x, p.aturan[x.k])}`).join(", ");

// Ringkasan materi sebuah tahapan (null = tahapan umum tanpa yang ditutup admin).
function ringkasTahapan(m) {
  let tahap = 0, level = 0, sub = 0;
  window.TAHAP.forEach((t) => {
    let ada = false;
    window.BACAAN.filter((b) => b.tahap === t.no).forEach((b) => { if (!levelOn(m, b)) return; level++; ada = true; if (punyaSub(b)) sub += subDipakaiM(m, b).length; });
    if (ada) tahap++;
  });
  return { tahap, level, sub };
}
const teksRingkas = (r) => `${r.tahap} tahap · ${r.level} level · ${r.sub} sub level`;
const aturanRombel = (kelas) => ((G.rombel.find((x) => x.kelas === kelas) || {}).aturan) || null;

/* ---- Kotak "Aturan dan tahapan yang berlaku" di Sesi Kegiatan */
let IK_BUKA = false;
function gambarInfoKelompok() {
  if (!G) return;
  // Saringan tingkat ikut berlaku seperti di Matdas (XII-1 → 12), 9 Nov 2026
  const pilih = $("dl-kelompok").value, tk = $("dl-tingkat").value;
  const kel = pilih ? [pilih] : G.rombel.map((r) => r.kelas).filter((k) => !tk || tingkatSiswa({ kelas: k }) === tk);
  $("info-kel").classList.toggle("hidden", !kel.length);
  if (!kel.length) return;
  const chip = (x, v, kls) => `<span class="ik-chip ${kls || ""}"><small>${x.l}</small><b>${esc(nilaiAturTeks(x, v))}</b></span>`;
  const isianUmum = ["jumlahSoal", "bilaSalah", "maks_keluar", "durasi_menit"].map((k) => SEMUA_KHUSUS.find((x) => x.k === k));
  const hitung = (L) => { const m = new Map(); L.forEach((v) => m.set(v, (m.get(v) || 0) + 1)); return [...m].map(([v, c]) => `${esc(v)} (${c})`).join(", "); };
  const baris = kel.map((k) => {
    const pr = profilRombel(k), p = pr && PROFIL.find((x) => x.id === pr.id), ar = p ? (p.profil_dasar ? { id: p.profil_dasar } : null) : aturanRombel(k), a = ar && ATPROFIL.find((x) => x.id === ar.id);
    const A = DAFTAR.filter((r) => r.kelas === k), n = A.length, sA = A.filter((r) => r.aturan), sT = A.filter((r) => r.profil);
    const jml = (c) => c === n && n > 0 ? `Semua siswa (${c})` : `${c} siswa`;
    const lainA = sA.length ? `<span class="ik-ket"><b>${jml(sA.length)}</b> memakai aturan sendiri: ${hitung(sA.map((r) => r.aturan.nama))}</span>` : "";
    const lainT = sT.length ? `<span class="ik-ket"><b>${jml(sT.length)}</b> memakai tahapan sendiri: ${hitung(sT.map((r) => r.profil.nama))}</span>` : "";
    return `<div class="ik-baris">
      <div class="ik-kel"><b>${esc(k)}</b><small>${n || (G.rombel.find((x) => x.kelas === k) || {}).siswa || 0} siswa</small></div>
      <div class="ik-sel"><span class="ik-judul">${p ? "Aturan dasar tahapan" : "Aturan rombel"}</span>${a
        ? `<b>Profil "${esc(a.nama)}"</b><span class="ik-chips">${aturanProfil(a).map((x) => chip(x, a.aturan[x.k], "khusus")).join("")}</span><small>Isian lain mengikuti Pengaturan Umum.</small>`
        : `<b>Pengaturan Umum</b><span class="ik-chips">${isianUmum.map((x) => chip(x, umumNilai(x.k))).join("")}</span>`}
        ${lainA ? `<div class="ik-lain"><span class="ik-judul">Diatur per siswa</span>${lainA}</div>` : ""}</div>
      <div class="ik-sel"><span class="ik-judul">Tahapan rombel</span>${pr
        ? `<b>Tahapan "${esc(pr.nama)}"</b><small>${p ? esc(teksRingkas(ringkasTahapan(p.mati))) + (bagianTeks(p).length ? " · aturan per bagian: " + esc(bagianTeks(p).join("; ")) : "") + " · sesudahnya " + esc(akhirTeks(p)) : ""}</small>`
        : `<b>Tahapan Level</b><small>Urutan bawaan, ${esc(teksRingkas(ringkasTahapan(matiUmum())))}.</small>`}
        ${lainT ? `<div class="ik-lain"><span class="ik-judul">Diatur per siswa</span>${lainT}</div>` : ""}</div>
    </div>`;
  });
  $("info-kel-isi").innerHTML = kel.length > 3 ? `<details class="ik-lipat"${IK_BUKA ? " open" : ""}><summary>Tampilkan aturan dan tahapan ${kel.length} rombel</summary>${baris.join("")}</details>` : baris.join("");
  // Ingat kotak lipat terbuka/tertutup: isi digambar ulang tiap muat ulang data (30 detik), 27 Okt 2026
  const ikD = $("info-kel-isi").querySelector(".ik-lipat");
  if (ikD) ikD.ontoggle = () => { IK_BUKA = ikD.open; };
}

/* ----------------------------------------------------------- profil aturan & tahapan khusus (seperti Matdas) */
let PROFIL = [], ATPROFIL = [], SEMUA = [];
const dipakaiTeks = (p) => [...dipakaiSesi(p), ...dipakaiMandiri(p), ...((p.tahapan || []).length ? [`tahapan ${p.tahapan.map((n) => `"${n}"`).join(", ")}`] : [])].join(" · ");
const dipakaiMandiri = (p) => { const k = p.kelas_mandiri || p.kelas_saran || [], n = p.siswa_mandiri || p.siswa_saran || 0;
  return [k.length ? `latihan mandiri rombel ${k.join(", ")}` : "", n ? `latihan mandiri ${n} siswa` : ""].filter(Boolean); };
const dipakaiSesi = (p) => [p.kelas.length ? `rombel ${p.kelas.join(", ")} (${p.kelas.reduce((a, k) => a + ((G.rombel.find((r) => r.kelas === k) || {}).siswa || 0), 0)} siswa)` : "",
  p.siswa ? `${p.siswa} siswa dipilih langsung` : ""].filter(Boolean);
async function muatProfil(diam) {
  try { [PROFIL, ATPROFIL] = await Promise.all([rpc("er_profil_daftar", { p_pin: PIN }), rpc("er_atur_profil_daftar", { p_pin: PIN })]); }
  catch (e) { if (!diam) toast(e.message); return; }
  gambarAturProfil(); gambarProfil(); gambarKelompokAturan(); gambarInfoKelompok(); gambarSesi();   // lama bawaan sesi ikut profil
}
async function muatSemua() {
  try { SEMUA = await rpc("er_siswa_daftar", { p_pin: PIN }); } catch (e) { return; }
  $("ck-daftar").innerHTML = SEMUA.map((r) => `<option value="${esc(r.nama)} · ${esc(r.nisn)}">${esc(r.kelas)}</option>`).join("");
  gambarKelompokAturan();
}

/* ---- 1. Profil aturan: kumpulan aturan bernama yang bisa dipakai ulang */
function gambarAturProfil() {
  $("pr-daftar").innerHTML = ATPROFIL.length ? ATPROFIL.map((p) => {
    const pakai = dipakaiTeks(p);
    return `<div class="butir"><div class="jl-kepala"><div><h2>${esc(p.nama)}</h2>${p.catatan ? `<span class="redup kecil">${esc(p.catatan)}</span>` : ""}</div>
      ${p.milik ? `<span class="jl-aksi"><button class="garis kecil" data-ubah-profil="${esc(p.id)}">Ubah</button><button class="kecil bahaya" data-hapus-profil="${esc(p.id)}">Hapus</button></span>` : `<span class="redup kecil">dibuat ${esc(p.pemilik_nama || "admin")}</span>`}</div>
      <div class="pr-chip">${aturanProfil(p).map((x) => `<span><small>${x.l}</small><b>${esc(nilaiAturTeks(x, p.aturan[x.k]))}</b></span>`).join("")}</div>
      <div class="pr-pakai ${pakai ? "" : "redup"}">${pakai ? "<b>Dipakai oleh:</b> " + esc(pakai) : "Belum dipakai rombel atau siswa"}</div></div>`;
  }).join("") : '<p class="butir kosong-data">Belum ada profil aturan. Semua siswa memakai Pengaturan Umum.</p>';
  $("pr-daftar").querySelectorAll("[data-ubah-profil]").forEach((b) => b.onclick = () => bukaEditorAturan(ATPROFIL.find((p) => p.id === b.dataset.ubahProfil)));
  $("pr-daftar").querySelectorAll("[data-hapus-profil]").forEach((b) => b.onclick = async () => {
    const p = ATPROFIL.find((x) => x.id === b.dataset.hapusProfil), pakai = dipakaiTeks(p);
    if (!confirm(`Hapus profil "${p.nama}"?\n\n` + (pakai ? `Dipakai oleh: ${pakai}.\nMereka kembali ke aturan di bawahnya (aturan rombel atau Pengaturan Umum).` : "Profil ini belum dipakai."))) return;
    try { await rpc("er_atur_profil_hapus", { p_pin: PIN, p_id: p.id }); toast("Profil dihapus"); await muatSesi(); muatProfil(); muatKelas(); } catch (e) { toast(e.message); }
  });
}
function bukaEditorAturan(p) {
  const ed = $("pr-editor"), a = p ? p.aturan : {};
  const kendali = (x) => {
    const v = a[x.k], u = umumNilai(x.k);
    if (x.t === "ya") return `<select data-pk="${x.k}"><option value="">— ikut umum (${u ? x.on : x.off}) —</option><option value="true" ${v === true ? "selected" : ""}>${x.on}</option><option value="false" ${v === false ? "selected" : ""}>${x.off}</option></select>`;
    if (x.t === "kode") return `<input type="text" data-pk="${x.k}" maxlength="20" autocomplete="off" spellcheck="false" style="text-transform:uppercase" placeholder="${esc(u ? "ikut umum: " + u : "ikut umum (PIN guru)")}" value="${esc(v || "")}">`;
    if (x.t === "pilih") return `<select data-pk="${x.k}"><option value="">— ikut umum (${esc(nilaiAturTeks(x, u))}) —</option>${x.opsi.map((o) => `<option value="${o[0]}" ${v === o[0] ? "selected" : ""}>${o[1]}</option>`).join("")}</select>`;
    return `<span class="grup"><input type="number" data-pk="${x.k}" min="${x.min}" max="${x.maks}" inputmode="numeric" placeholder="${u}" value="${v == null ? "" : v}"><span class="satuan">${x.sat}</span></span>`;
  };
  // Satu baris per isian (nama + keterangan | kendali), kelompok dalam dua kolom seimbang; baris yang dibedakan disorot.
  const baris = (x) => `<label class="pe-baris${a[x.k] != null ? " khusus" : ""}">
      <span class="pe-label"><b>${x.l}${x.sekolah ? '<span class="pe-tanda" title="Tidak berlaku untuk latihan mandiri">Sesi di sekolah saja</span>' : ""}</b><small>${x.s || ""}</small></span>
      <span class="pe-kendali">${kendali(x)}</span></label>`;
  const grup = (g) => `<section class="pe-grup"><div class="pe-grup-kepala"><h3>${g.g}</h3><p>${g.d || ""}</p></div>${g.f.map(baris).join("")}</section>`;
  const kolom = (n) => `<div class="pe-tumpuk">${ATUR_KHUSUS.filter((g) => (g.kol || 1) === n).map(grup).join("")}</div>`;
  ed.innerHTML = `<div class="pe-kepala"><div><h2>${p ? "Ubah profil aturan" : "Profil aturan baru"}</h2>
        <p>Isi hanya yang ingin dibedakan. Kotak kosong mengikuti Pengaturan Umum; angka samar dan pilihan "ikut umum" menunjukkan nilainya.</p></div>
      <span class="pe-hitung" id="pe-hitung"></span></div>
    <div class="pr-identitas"><label><span>Nama profil</span><input type="text" id="pr-nama" maxlength="80" placeholder="mis. Santai 20 soal" value="${esc(p ? p.nama : "")}"></label>
      <label><span>Catatan <span class="redup">(opsional)</span></span><input type="text" id="pr-catatan" maxlength="300" placeholder="mis. Bu Rina — rombel yang perlu waktu lebih" value="${esc(p && p.catatan || "")}"></label></div>
    <div class="pe-kolom">${kolom(1)}${kolom(2)}</div>
    <div class="pe-kaki"><p>Latihan mandiri diatur di <b>Pengaturan Umum</b>; materi yang dipakai diatur di <b>Tahapan khusus</b>.</p>
      <span class="pe-tombol"><button class="garis" id="pr-batal">Batal</button><button id="pr-simpan">Simpan profil</button></span></div>`;
  // Sorot baris yang dibedakan dan hitung jumlahnya selagi guru mengisi
  const tandai = () => { let n = 0;
    ed.querySelectorAll("[data-pk]").forEach((i) => { const ada = i.value.trim() !== ""; n += ada; i.closest(".pe-baris").classList.toggle("khusus", ada); });
    $("pe-hitung").textContent = n ? `${n} aturan dibedakan` : "Belum ada yang dibedakan"; $("pe-hitung").classList.toggle("kosong", !n); };
  ed.querySelectorAll("[data-pk]").forEach((i) => { i.oninput = tandai; i.onchange = tandai; });
  tandai();
  $("pr-batal").onclick = () => ed.classList.add("hidden");
  $("pr-simpan").onclick = async () => {
    const nama = $("pr-nama").value.trim(), aturan = {};
    if (!nama) return toast("Isi nama profil dulu.");
    for (const x of SEMUA_KHUSUS) {
      const v = ed.querySelector(`[data-pk="${x.k}"]`).value.trim();
      if (v === "") continue;
      if (x.t === "ya") aturan[x.k] = v === "true";
      else if (x.t === "pilih") aturan[x.k] = v;
      else if (x.t === "kode") { const kd = v.toUpperCase().replace(/s/g, ""); if (!/^[A-Z0-9]{1,20}$/.test(kd)) return toast("Kode buka kunci: 1–20 huruf atau angka, atau kosongkan."); aturan[x.k] = kd; }
      else { const n = Number(v); if (!Number.isInteger(n) || n < x.min || n > x.maks) return toast(`${x.l}: isi ${x.min}–${x.maks} atau kosongkan.`); aturan[x.k] = n; }
    }
    if (!Object.keys(aturan).length) return toast("Isi paling sedikit satu aturan yang ingin dibedakan.");
    const pakai = p ? dipakaiTeks(p) : "";
    if (pakai && !confirm(`Simpan perubahan profil "${nama}"?\n\nPerubahan langsung berlaku untuk: ${pakai}.`)) return;
    try { await rpc("er_atur_profil_simpan", { p_pin: PIN, p_p: { id: p ? p.id : null, nama, catatan: $("pr-catatan").value.trim(), aturan } });
      toast("Profil disimpan"); ed.classList.add("hidden"); muatProfil(); } catch (e) { toast(e.message); }
  };
  ed.classList.remove("hidden"); ed.scrollIntoView({ behavior: "smooth", block: "start" }); $("pr-nama").focus();
}
$("pr-baru").onclick = () => bukaEditorAturan(null);

/* ---- 2. Tahapan khusus: materi yang dipakai (checklist tahap → level → sub level) */
function matiKecuali(tahapDipakai, subMati) {
  const m = { tahap: window.TAHAP.map((t) => t.no).filter((n) => !tahapDipakai.includes(n)), level: [], sub: {} };
  if (subMati) window.BACAAN.filter((b) => tahapDipakai.includes(b.tahap) && punyaSub(b) && daftarSub(b).length >= 10).forEach((b) => { m.sub[b.id] = subMati.slice(); });
  return m;
}
const CONTOH = [
  { kode: "tka", ikon: "🎓", nama: "Persiapan TKA", ket: "Level TKA saja, sub level 6–10 sesuai kisi-kisi ujian.", buat: () => ({ mati: matiKecuali([4], [1, 2, 3, 4, 5]) }) },
  { kode: "utbk", ikon: "🏛️", nama: "Persiapan UTBK/SNBT", ket: "Level UTBK/SNBT saja, sub level 6–10.", buat: () => ({ mati: matiKecuali([5], [1, 2, 3, 4, 5]) }) },
  { kode: "fondasi", ikon: "🌱", nama: "Fondasi", ket: "Kosakata dasar dan kalimat sederhana (Tahap 0–1).", buat: () => ({ mati: matiKecuali([0, 1]) }) },
  { kode: "genre", ikon: "📚", nama: "Teks Fungsional & Genre", ket: "Tahap 2–3: teks pendek dan genre teks.", buat: () => ({ mati: matiKecuali([2, 3]) }) },
];
function gambarProfil() {
  $("jl-contoh").innerHTML = `<button class="jl-contoh-kartu baru" data-buat="baru"><span aria-hidden="true">＋</span><b>Buat dari awal</b><small>Semua materi dicentang, lalu pilih sendiri.</small></button>` +
    CONTOH.map((c) => `<button class="jl-contoh-kartu" data-buat="${c.kode}"><span aria-hidden="true">${c.ikon}</span><b>${c.nama}</b><small>${c.ket}</small></button>`).join("");
  $("jl-contoh").querySelectorAll("[data-buat]").forEach((b) => b.onclick = () => bukaEditorJalur(null, b.dataset.buat));
  $("jl-daftar").innerHTML = PROFIL.length ? PROFIL.map((p) => {
    const pakai = dipakaiTeks(p), r = ringkasTahapan(p.mati);
    return `<div class="butir"><div class="jl-kepala"><div><h2>${esc(p.nama)}</h2>${p.catatan ? `<span class="redup kecil">${esc(p.catatan)}</span><br>` : ""}<span class="redup kecil">dibuat ${esc(p.pemilik_nama || "admin")} · diubah ${esc(tglTeks(p.diubah, true))}</span></div>
      <span class="jl-aksi">${p.milik !== false ? `<button class="garis kecil" data-ubah="${esc(p.id)}">Ubah</button>` : ""}<button class="garis kecil" data-salin="${esc(p.id)}">Salin</button>${p.milik !== false ? `<button class="kecil bahaya" data-hapus="${esc(p.id)}">Hapus</button>` : ""}</span></div>
      <div class="pr-chip"><span class="pakai"><small>Materi</small><b>${esc(teksRingkas(r))}</b></span>${window.TAHAP.filter((t) => tahapOn(p.mati, t.no) && window.BACAAN.some((b) => b.tahap === t.no && levelOn(p.mati, b))).map((t) => `<span><small>Tahap ${t.no}</small><b>${esc(t.nama)}</b></span>`).join("")}</div>
      <div class="pr-chip"><span><small>Aturan dasar</small><b>${esc(aturanDasarTeks(p))}</b></span>${bagianTeks(p).map((x) => `<span class="khusus"><small>Aturan bagian</small><b>${esc(x)}</b></span>`).join("")}<span><small>Sesudah tuntas</small><b>${esc(akhirTeks(p))}</b></span></div>
      <div class="pr-pakai ${pakai ? "" : "redup"}">${pakai ? "<b>Dipakai oleh:</b> " + esc(pakai) : "Belum dipakai rombel atau siswa"}</div></div>`;
  }).join("") : '<p class="butir kosong-data">Belum ada tahapan khusus. Semua siswa memakai urutan Tahapan Level.</p>';
  const cari = (id) => PROFIL.find((p) => p.id === id);
  $("jl-daftar").querySelectorAll("[data-ubah]").forEach((b) => b.onclick = () => bukaEditorJalur(cari(b.dataset.ubah)));
  $("jl-daftar").querySelectorAll("[data-salin]").forEach((b) => b.onclick = () => { const p = cari(b.dataset.salin); bukaEditorJalur({ ...p, id: null, nama: p.nama + " (salinan)" }); });
  $("jl-daftar").querySelectorAll("[data-hapus]").forEach((b) => b.onclick = async () => {
    const p = cari(b.dataset.hapus), pakai = dipakaiTeks(p);
    if (!confirm(`Hapus tahapan "${p.nama}"?\n\n` + (pakai ? `Dipakai oleh: ${pakai}.\nMereka kembali ke tahapan di bawahnya (tahapan rombel atau Tahapan Level). Kemajuan siswa tidak berubah.` : "Tahapan ini belum dipakai."))) return;
    try { await rpc("er_profil_hapus", { p_pin: PIN, p_id: p.id }); toast("Tahapan dihapus"); await muatSesi(); muatProfil(); muatKelas(); } catch (e) { toast(e.message); }
  });
}

/* ---- 3. Untuk seluruh rombel: satu pilihan untuk sesi (tahapan khusus beserta aturannya, ATAU urutan umum + profil
   aturan; 15 Okt 2026 seperti Matdas) dan pilihan latihan mandiri, masing-masing dengan konfirmasi */
const namaProfilAtur = (id) => (ATPROFIL.find((x) => x.id === id) || {}).nama || "";
const namaDiTahapan = (t, id) => (t.nama_profil || {})[id] || namaProfilAtur(id) || "profil";
const aturanDasarTeks = (t) => (t && t.profil_dasar ? `profil "${namaDiTahapan(t, t.profil_dasar)}"` : "Pengaturan Umum");
function bagianTeks(t) {
  const g = (t && t.bagian) || {};
  return [...Object.entries(g.tahap || {}).map(([no, id]) => `Tahap ${no}: ${namaDiTahapan(t, id)}`),
    ...Object.entries(g.level || {}).map(([id, a]) => { const b = levelDari(id); return b ? `${labelLevel(b)}: ${namaDiTahapan(t, a)}` : ""; }).filter(Boolean)];
}
const akhirTeks = (t) => (t && t.akhir === "lanjut"
  ? `lanjut ke Tahapan Level${t.profil_lanjut ? ` dengan profil "${namaDiTahapan(t, t.profil_lanjut)}"` : ""}` : "berhenti, menunggu arahan guru");
function berlakuRombel(r) {
  const t = r.profil && PROFIL.find((x) => x.id === r.profil.id), m = r.pasang_mandiri || {}, nb = t ? bagianTeks(t).length : 0;
  const sesi = t ? `Tahapan "${esc(t.nama)}" · aturan dasar ${esc(aturanDasarTeks(t))}${nb ? ` · ${nb} bagian beraturan sendiri` : ""} · sesudahnya ${esc(akhirTeks(t))}`
    : `Tahapan Level · ${r.aturan ? `profil "${esc(r.aturan.nama)}"` : "Pengaturan Umum"}`;
  const lama = m.aturan && m.aturan.id === "sesi" ? "aturan lama sama dengan sesi" : m.aturan ? `aturan lama "${esc(m.aturan.nama)}"` : "";
  const mandiri = m.tahapan ? `tahapan "${esc(m.tahapan.nama)}"` : m.bebas ? "siswa bebas memilih materi, aturan Pengaturan Umum"
    : lama || m.saran ? `${lama || "aturan Pengaturan Umum"}${m.saran ? `, saran lama "${esc(m.saran.nama)}"` : ""}, siswa bebas memilih materi` : "lanjut dari sesi kegiatan, dengan tahapan dan aturan sesi; kemajuannya terpisah";
  return `<b>Sesi:</b> ${sesi}<div class="kel-mandiri-berlaku"><b>Mandiri:</b> ${mandiri}</div>`;
}
function gambarKelompokAturan() {
  if (!$("pr-kelompok") || !G) return;
  if (!G.rombel.length) { $("pr-kelompok").innerHTML = '<p class="butir redup">Belum ada rombel. Admin perlu menarik guru Bahasa Inggris dari Data Induk.</p>'; return; }
  const anggota = (k) => SEMUA.filter((r) => r.kelas === k);
  const pilih = (attr, kel, daftar, nilai, kosong, label, lain) => `<select ${attr}="${esc(kel)}" aria-label="${label} ${esc(kel)}"><option value="">${kosong}</option>${lain || ""}${daftar.map((x) => `<option value="${esc(x.id)}" ${nilai && nilai.id === x.id ? "selected" : ""}>${esc(x.nama)}</option>`).join("")}</select>`;
  $("pr-kelompok").innerHTML = `<div class="gulir seksi-tabel"><table class="tabel kel-tabel"><thead>
    <tr><th>Rombel</th><th class="angka">Anggota</th><th>Latihan di sesi kelas</th><th>Latihan mandiri</th><th>Yang berlaku</th></tr></thead><tbody>${G.rombel.map((r) => {
    const m = r.pasang_mandiri || {}, tid = r.profil && r.profil.id, pid = !tid && r.aturan && r.aturan.id;
    return `<tr><td><b>${esc(r.kelas)}</b></td><td class="angka">${SEMUA.length ? anggota(r.kelas).length : r.siswa}</td>
      <td><select data-kel-pilih="${esc(r.kelas)}" aria-label="Latihan di sesi kelas ${esc(r.kelas)}">
        <optgroup label="Tahapan khusus (aturan di dalam tahapan)">${PROFIL.map((t) => `<option value="t:${esc(t.id)}" ${t.id === tid ? "selected" : ""}>${esc(t.nama)}</option>`).join("") || '<option disabled>Belum ada tahapan khusus</option>'}</optgroup>
        <optgroup label="Urutan umum (Tahapan Level)"><option value="" ${!tid && !pid ? "selected" : ""}>Pengaturan Umum</option>${ATPROFIL.map((x) => `<option value="p:${esc(x.id)}" ${x.id === pid ? "selected" : ""}>Profil: ${esc(x.nama)}</option>`).join("")}</optgroup></select></td>
      <td><select data-kel-man="${esc(r.kelas)}" aria-label="Latihan mandiri ${esc(r.kelas)}">
        <option value="" ${!m.tahapan && !m.bebas && !m.aturan && !m.saran ? "selected" : ""}>Lanjut dari sesi kegiatan (bawaan)</option>
        <option value="bebas" ${!m.tahapan && m.bebas ? "selected" : ""}>Siswa bebas memilih materi</option>
        ${!m.tahapan && !m.bebas && (m.aturan || m.saran) ? `<option value="lama" selected>Aturan lama: ${esc(m.aturan ? m.aturan.nama : `saran ${m.saran.nama}`)}</option>` : ""}
        <optgroup label="Tahapan khusus buatan guru">${PROFIL.map((t) => `<option value="${esc(t.id)}" ${m.tahapan && t.id === m.tahapan.id ? "selected" : ""}>${esc(t.nama)}</option>`).join("") || '<option disabled>Belum ada tahapan khusus</option>'}</optgroup></select></td>
      <td class="kecil redup kel-berlaku">${berlakuRombel(r)}</td></tr>`;
  }).join("")}</tbody></table></div>
  <p class="catatan-seksi"><span>Satu pilihan untuk sesi: <b>tahapan khusus</b> (aturannya diatur di dalam tahapan: aturan dasar, aturan per tahap/level, dan sesudah tahapan) atau <b>urutan umum</b> dengan profil aturan. Latihan mandiri: bawaannya <b>lanjut dari sesi kegiatan</b>; guru bisa memilih <b>siswa bebas memilih materi</b> atau <b>tahapan khusus</b>. Dulu mandiri boleh diatur sendiri: mis. di kelas <b>Tanpa Dengar/Baca</b> dan Tahap 4, tetapi di rumah <b>Harus Dengar/Baca</b> dan disarankan mengulang Tahap 0. <b>Sama dengan sesi kelas</b> memakai aturan sesi, termasuk aturan per bagian tahapan. <b>Saran tahapan</b> hanya saran: siswa boleh beralih ke semua materi. Jumlah soal dan tampil jawaban saat latihan mandiri dipilih siswa sendiri.</span></p>`;
  $("pr-kelompok").querySelectorAll("[data-kel-pilih]").forEach((sel) => sel.onchange = async () => {
    const k = sel.dataset.kelPilih, v = sel.value, R = G.rombel.find((x) => x.kelas === k) || {}, A = anggota(k);
    const t = v.startsWith("t:") ? PROFIL.find((x) => x.id === v.slice(2)) : null, a = v.startsWith("p:") ? ATPROFIL.find((x) => x.id === v.slice(2)) : null;
    const tLama = R.profil, aLama = R.aturan;
    let pesan;
    if (t) {
      const sendiri = A.filter((r) => r.profil).length;
      pesan = `Pasang tahapan "${t.nama}" untuk rombel ${k}?\n\n` + [`• Materi: ${teksRingkas(ringkasTahapan(t.mati))}.`,
        `• Aturan diatur di dalam tahapan. Aturan dasar: ${aturanDasarTeks(t)}.`, ...bagianTeks(t).map((x) => `   – ${x}`),
        `• Sesudah semua level tuntas: ${akhirTeks(t)}.`,
        sendiri ? `• ${sendiri} siswa punya tahapan sendiri dan tidak ikut.` : "",
        aLama ? `• Profil rombel "${aLama.nama}" dilepas.` : "", "• Kemajuan siswa tidak berubah."].filter(Boolean).join("\n");
    } else {
      const sendiri = A.filter((r) => r.aturan).length;
      pesan = (a ? `Pasang profil "${a.nama}" untuk rombel ${k} (urutan Tahapan Level)?\n\nYang diatur: ${ringkasAturan(a)}.\nIsian lain dari Pengaturan Umum.`
                 : `Rombel ${k} kembali ke Pengaturan Umum dan urutan Tahapan Level?`) +
        (tLama ? `\n\nTahapan "${tLama.nama}" dilepas. Kemajuan siswa tidak berubah.` : "") +
        (a && sendiri ? `\n\n${sendiri} siswa punya aturan siswa sendiri. Isian yang diatur aturan siswa itu tetap mengikuti aturan siswa.` : "");
    }
    if (!confirm(pesan)) return gambarKelompokAturan();
    try {
      if (t) G.rombel = await rpc("er_pasang_kelas", { p_pin: PIN, p_kelas: k, p_profil: t.id });
      else if (a) G.rombel = await rpc("er_atur_profil_kelas", { p_pin: PIN, p_kelas: k, p_profil: a.id });
      else {
        if (tLama) G.rombel = await rpc("er_pasang_kelas", { p_pin: PIN, p_kelas: k, p_profil: null });
        if (aLama) G.rombel = await rpc("er_atur_profil_kelas", { p_pin: PIN, p_kelas: k, p_profil: null });
      }
      toast(t ? `Tahapan ${k}: "${t.nama}"` : a ? `Profil ${k}: "${a.nama}"` : `${k} kembali ke Pengaturan Umum`); muatProfil(true); muatKelas();
    } catch (e) { toast(e.message); muatSesi().then(() => gambarKelompokAturan()); }
  });
  // Latihan mandiri (4 Nov 2026, seperti Matdas): "" lanjut dari sesi (bawaan), "bebas", atau id tahapan khusus; "lama" hanya pilihan lama yang masih terpasang.
  $("pr-kelompok").querySelectorAll("[data-kel-man]").forEach((sel) => sel.onchange = async () => {
    const k = sel.dataset.kelMan, v = sel.value, t = PROFIL.find((x) => x.id === v);
    if (v === "lama") return gambarKelompokAturan();
    const pesan = t ? `Pasang tahapan "${t.nama}" untuk latihan mandiri rombel ${k}?\n\n` + [`• Materi: ${teksRingkas(ringkasTahapan(t.mati))}.`,
        "• Di luar sesi, siswa hanya berlatih materi tahapan ini. Kemajuan resmi tidak berubah.",
        "• Selama tahapan berjalan, siswa tidak memilih jumlah soal sendiri. Sesudah selesai, siswa boleh berlatih materi lain.",
        `• Aturan diatur di dalam tahapan. Aturan dasar: ${aturanDasarTeks(t)}.`, ...bagianTeks(t).map((x) => `   – ${x}`), "• Latihan mandiri yang sedang berjalan ditutup."].join("\n")
      : v === "bebas" ? `Siswa rombel ${k} bebas memilih materi saat latihan mandiri?\n\nAturannya Pengaturan Umum. Latihan mandiri yang sedang berjalan ditutup.`
      : `Latihan mandiri rombel ${k} lanjut dari sesi kegiatan?\n\n• Siswa melihat kemajuan resminya dan mengikuti tahapan serta aturan sesi.\n• Siswa tidak memilih jumlah soal sendiri.\n• Kemajuan baru tetap terpisah, kemajuan resmi tidak berubah.\n• Latihan mandiri yang sedang berjalan ditutup.`;
    if (!confirm(pesan)) return gambarKelompokAturan();
    try { G.rombel = await rpc("er_pasang_mandiri_kelas", { p_pin: PIN, p_kelas: k, p_jenis: "pilihan", p_profil: v || null });
      toast(`Latihan mandiri ${k} disimpan`); muatProfil(true); muatKelas(); }
    catch (e) { toast(e.message); gambarKelompokAturan(); }
  });
}

/* Editor tahapan khusus: identitas dan checklist materi tahap → level → sub level.
   Disimpan sebagai daftar yang dimatikan (mati), jadi bacaan baru otomatis ikut dipakai. */
let draf = null;
function bukaEditorJalur(p, kode) {
  const contoh = CONTOH.find((c) => c.kode === kode), ed = $("jl-editor");
  const dasar = p ? JSON.parse(JSON.stringify(p)) : { nama: contoh ? contoh.nama : "", catatan: contoh ? contoh.ket : "", ...(contoh ? contoh.buat() : { mati: {} }) };
  const bg = dasar.bagian || {};
  draf = { id: p ? p.id : null, mati: Object.assign({ tahap: [], level: [], sub: {} }, dasar.mati),
    buka: new Set(contoh ? window.TAHAP.map((t) => t.no).filter((n) => tahapOn(dasar.mati, n)) : []), bukaLevel: new Set(),
    bagian: { tahap: Object.assign({}, bg.tahap || {}), level: Object.assign({}, bg.level || {}) } };
  const opsiProfil = (nilai, kosong) => `<option value="">${kosong}</option>${ATPROFIL.map((x) => `<option value="${esc(x.id)}" ${x.id === nilai ? "selected" : ""}>${esc(x.nama)}</option>`).join("")}`;
  ed.innerHTML = `<h2>${draf.id ? "Ubah tahapan khusus" : "Tahapan khusus baru"}</h2>
    <div class="pr-identitas"><label>Nama tahapan<input type="text" id="jl-nama" maxlength="60" placeholder="mis. Remedial X-2" value="${esc(dasar.nama)}"></label>
      <label>Catatan (opsional)<input type="text" id="jl-catatan" maxlength="200" placeholder="mis. Bu Rina — persiapan TKA kelas 12" value="${esc(dasar.catatan || "")}"></label></div>
    <p class="redup kecil">Nama ini dilihat siswa di halaman depannya. Aturan di dalam tahapan memakai <b>Profil aturan</b> (bagian 1); yang tidak diisi profil mengikuti Pengaturan Umum.</p>
    <div class="pr-grup"><div class="ds-sub-judul">Aturan dasar</div>
      <label class="jl-pilih-baris"><span>Berlaku di semua bagian tahapan</span><select id="jl-dasar">${opsiProfil(dasar.profil_dasar, "— Pengaturan Umum —")}</select></label>
      <p class="redup kecil" style="margin:4px 0 0">Saat tahapan dipasang untuk rombel, aturan dasar ini menggantikan profil aturan rombel. Aturan per tahap atau per level dipilih di daftar materi di bawah (buka tahapnya); profil siswa tetap paling kuat. Pengawasan keluar halaman, kode buka, dan lama sesi mengikuti aturan dasar.</p></div>
    <div class="pr-grup"><div class="ds-sub-judul">Materi yang dipakai</div>
      <p class="redup kecil" style="margin-top:0">Centang materi yang dipakai. Mematikan <b>tahap</b> ikut mematikan levelnya; mematikan <b>level</b> ikut mematikan sub levelnya. Tombol angka mengatur satu sub level di semua level tahap itu sekaligus.</p>
      <div class="at-alat"><button class="garis kecil" data-alat="semua-on">✓ Pakai semua</button><button class="garis kecil" data-alat="semua-off">Matikan semua</button>
        <button class="garis kecil" data-alat="buka-semua">Buka semua tahap</button><button class="garis kecil" data-alat="tutup-semua">Tutup semua</button></div>
      <div class="at-legenda"><span><i class="lg-on"></i>dipakai</span><span><i class="lg-sebagian"></i>sebagian</span><span><i class="lg-off"></i>tidak dipakai</span></div>
      <div class="at-pohon" id="ed-pohon"></div></div>
    <div class="pr-grup"><div class="ds-sub-judul">Sesudah semua level tahapan tuntas</div>
      <div class="jl-akhir"><label><input type="radio" name="jl-akhir" value="berhenti" ${dasar.akhir !== "lanjut" ? "checked" : ""}> <b>Berhenti</b><small>Siswa melihat "Tahapan latihan selesai" dan menunggu arahan guru.</small></label>
        <label><input type="radio" name="jl-akhir" value="lanjut" ${dasar.akhir === "lanjut" ? "checked" : ""}> <b>Lanjut ke Tahapan Level</b><small>Materi lain (urutan umum, tanpa yang ditutup admin) ikut terbuka.</small></label></div>
      <label class="jl-pilih-baris" id="jl-lanjut-baris"><span>Aturan sesudah tahapan</span><select id="jl-lanjut">${opsiProfil(dasar.profil_lanjut, "— Ikut aturan dasar —")}</select></label></div>
    <p class="pesan buruk hidden jl-galat" id="jl-galat" role="alert"></p>
    <div class="jl-simpan"><span class="kecil redup" id="ed-ringkas"></span><span class="baris"><button class="garis" id="jl-batal">Batal</button><button id="jl-simpan">Simpan tahapan</button></span></div>`;
  gambarPohon();
  ed.querySelector(".at-alat").onclick = (e) => {
    const a = e.target.closest("[data-alat]"); if (!a) return;
    if (a.dataset.alat === "semua-on") draf.mati = { tahap: [], level: [], sub: {} };
    if (a.dataset.alat === "semua-off") draf.mati = { tahap: window.TAHAP.map((t) => t.no), level: [], sub: {} };
    if (a.dataset.alat === "buka-semua") window.TAHAP.forEach((t) => draf.buka.add(t.no));
    if (a.dataset.alat === "tutup-semua") { draf.buka.clear(); draf.bukaLevel.clear(); }
    gambarPohon();
  };
  const tog = (arr, v, nyala) => { const i = arr.indexOf(v); if (nyala && i >= 0) arr.splice(i, 1); else if (!nyala && i < 0) arr.push(v); };
  const akhirKini = () => (ed.querySelector('input[name="jl-akhir"]:checked') || {}).value || "berhenti";
  const aturAkhir = () => $("jl-lanjut-baris").classList.toggle("hidden", akhirKini() !== "lanjut");
  ed.querySelectorAll('input[name="jl-akhir"]').forEach((x) => { x.onchange = aturAkhir; });
  aturAkhir();
  const pohon = $("ed-pohon");
  pohon.onchange = (e) => {
    const x = e.target, mt = draf.mati;
    if (x.dataset.bagianTahap != null || x.dataset.bagianLevel != null) {   // aturan per tahap / per level
      const [jenis, k] = x.dataset.bagianTahap != null ? ["tahap", x.dataset.bagianTahap] : ["level", x.dataset.bagianLevel];
      if (x.value) draf.bagian[jenis][k] = x.value; else delete draf.bagian[jenis][k];
      gambarPohon(); return;
    }
    if (x.dataset.tahap != null) { const t = +x.dataset.tahap; tog(mt.tahap, t, x.checked); if (x.checked) draf.buka.add(t); }
    else if (x.dataset.level) tog(mt.level, x.dataset.level, x.checked);
    else if (x.dataset.sub) { const arr = mt.sub[x.dataset.sub] || (mt.sub[x.dataset.sub] = []); tog(arr, +x.dataset.n, x.checked); if (!arr.length) delete mt.sub[x.dataset.sub]; }
    gambarPohon();
  };
  pohon.onclick = (e) => {
    const a = e.target.closest("[data-aksi]"); if (!a) return;
    const mt = draf.mati;
    if (a.dataset.aksi === "buka-tahap") { const t = +a.dataset.t; draf.buka.has(t) ? draf.buka.delete(t) : draf.buka.add(t); }
    else if (a.dataset.aksi === "buka-level") { const l = a.dataset.l; draf.bukaLevel.has(l) ? draf.bukaLevel.delete(l) : draf.bukaLevel.add(l); }
    else if (a.dataset.aksi === "massal") {
      const t = +a.dataset.t, n = +a.dataset.n;
      const L = window.BACAAN.filter((b) => b.tahap === t && punyaSub(b) && daftarSub(b).length >= n && levelOnDasar(mt, b));
      const nyalakan = statusMassal(mt, L, n) !== "on";
      L.forEach((b) => { const arr = mt.sub[b.id] || (mt.sub[b.id] = []); tog(arr, n, nyalakan); if (!arr.length) delete mt.sub[b.id]; });
    } else return;
    gambarPohon();
  };
  $("jl-batal").onclick = () => { ed.classList.add("hidden"); draf = null; };
  $("jl-simpan").onclick = async () => {
    const nama = $("jl-nama").value.trim(), galat = $("jl-galat");
    const g = (t) => { galat.textContent = t; galat.classList.remove("hidden"); galat.scrollIntoView({ block: "center", behavior: "smooth" }); };
    galat.classList.add("hidden");
    if (!nama) { g("Isi nama tahapan dulu."); $("jl-nama").focus(); return; }
    if (!ringkasTahapan(draf.mati).level) { g("Pilih minimal satu level di bagian Materi yang dipakai."); return; }
    const lama = draf.id && PROFIL.find((x) => x.id === draf.id), pakai = lama ? dipakaiTeks(lama) : "";
    if (pakai && !confirm(`Simpan perubahan tahapan "${nama}"?\n\nPerubahan langsung berlaku untuk: ${pakai}. Kemajuan siswa tidak berubah.`)) return;
    // Aturan bagian untuk tahap/level yang tidak dipakai dibuang.
    const bagian = { tahap: {}, level: {} };
    Object.entries(draf.bagian.tahap).forEach(([t, v]) => { if (tahapOn(draf.mati, +t)) bagian.tahap[t] = v; });
    Object.entries(draf.bagian.level).forEach(([id, v]) => { const b = levelDari(id); if (b && levelOn(draf.mati, b)) bagian.level[id] = v; });
    const akhir = akhirKini();
    try { await rpc("er_profil_simpan", { p_pin: PIN, p_p: { id: draf.id, nama, catatan: $("jl-catatan").value.trim(), mati: draf.mati,
        profil_dasar: $("jl-dasar").value || null, akhir, profil_lanjut: akhir === "lanjut" ? $("jl-lanjut").value || null : null, bagian } });
      toast("Tahapan disimpan"); ed.classList.add("hidden"); draf = null; muatProfil(); }
    catch (e) { g(e.message); }
  };
  ed.classList.remove("hidden"); ed.scrollIntoView({ behavior: "smooth", block: "start" }); $("jl-nama").focus();
}
$("jl-baru").onclick = () => bukaEditorJalur(null, "baru");
function statusMassal(m, L, n) {
  const ada = L.filter((b) => punyaSub(b) && daftarSub(b).length >= n && levelOnDasar(m, b));
  if (!ada.length) return "kosong";
  const on = ada.filter((b) => subOn(m, b, n)).length;
  return on === ada.length ? "on" : on ? "sebagian" : "off";
}
// Pilihan aturan satu tahap / level di dalam tahapan (kosong = aturan dasar; untuk level: aturan tahapnya).
function pilihBagian(jenis, k) {
  const v = draf.bagian[jenis][k] || "", kosong = jenis === "tahap" ? "Ikut aturan dasar" : "Ikut aturan tahap";
  return `<select class="jl-bagian${v ? " diisi" : ""}" data-bagian-${jenis}="${esc(k)}" aria-label="Aturan selama siswa di ${jenis} ini">
    <option value="">${kosong}</option>${ATPROFIL.map((x) => `<option value="${esc(x.id)}" ${x.id === v ? "selected" : ""}>Aturan: ${esc(x.nama)}</option>`).join("")}</select>`;
}
function barisLevel(m, b, nomor, tahapNyala) {
  const centang = !(m.level || []).includes(b.id), on = tahapNyala && centang;
  const subs = punyaSub(b) ? daftarSub(b) : [], nSub = subs.length && on ? subDipakaiM(m, b).length : 0;
  const buka = on && draf.bukaLevel.has(b.id), jenis = jenisLevel(b), sebagian = on && subs.length && nSub < subs.length;
  return `<div class="at-level${on ? (sebagian ? " sebagian" : "") : " mati"}">
    <div class="at-level-kepala"><label class="at-cek kecil"><input type="checkbox" data-level="${esc(b.id)}" aria-label="${esc(b.judul)}"${centang ? " checked" : ""}${tahapNyala ? "" : " disabled"}${sebagian ? ' data-sebagian="1"' : ""}><span></span></label>
      <span class="at-level-judul"><b>${nomor}. ${esc(b.judul)}</b><small><span class="jenis jenis-${jenis.kunci}">${jenis.nama}</span>${subs.length ? ` ${nSub}/${subs.length} sub level` : ""}</small></span>
      ${on ? pilihBagian("level", b.id) : ""}
      ${subs.length ? `<button class="at-level-buka" data-aksi="buka-level" data-l="${esc(b.id)}" aria-expanded="${buka}"${on ? "" : " disabled"}>Sub level <span class="at-panah" aria-hidden="true">▾</span></button>` : ""}</div>
    ${buka ? `<div class="at-subs">${subs.map(([nama, ikon], k) => { const n = k + 1, nyala = !(((m.sub || {})[b.id]) || []).includes(n);
      return `<label class="at-sub${nyala ? " on" : ""}"><input type="checkbox" data-sub="${esc(b.id)}" data-n="${n}"${nyala ? " checked" : ""}><span class="at-sub-no">${n}</span><span class="at-sub-nama">${ikon} ${esc(nama)}</span></label>`; }).join("")}</div>` : ""}
  </div>`;
}
function gambarPohon() {
  const m = draf.mati;
  $("ed-pohon").innerHTML = window.TAHAP.map((t) => {
    const L = window.BACAAN.filter((b) => b.tahap === t.no), on = tahapOn(m, t.no), buka = draf.buka.has(t.no);
    const nOn = on ? L.filter((b) => levelOn(m, b)).length : 0;
    const sebagian = on && (nOn < L.length || L.some((b) => levelOn(m, b) && punyaSub(b) && subDipakaiM(m, b).length < daftarSub(b).length));
    const maxSub = Math.max(0, ...L.filter(punyaSub).map((b) => daftarSub(b).length));
    return `<div class="at-tahap${on ? (sebagian ? " sebagian" : "") : " mati"}">
      <div class="at-tahap-kepala"><label class="at-cek"><input type="checkbox" data-tahap="${t.no}" aria-label="Tahap ${t.no}"${on ? " checked" : ""}${sebagian ? ' data-sebagian="1"' : ""}><span></span></label>
        <button class="at-tahap-judul" data-aksi="buka-tahap" data-t="${t.no}" aria-expanded="${buka}"><span class="tahap-no">${t.no}</span>
          <span class="at-tahap-teks"><b>${esc(t.nama)}</b><small>${on ? `${nOn}/${L.length} level dipakai` : "Tidak dipakai"} · ${esc(t.setara)}</small></span><span class="at-panah" aria-hidden="true">▾</span></button>
        ${on ? pilihBagian("tahap", String(t.no)) : ""}</div>
      ${buka ? `<div class="at-tahap-isi">${maxSub && on ? `<div class="at-massal"><span>Sub level di semua level tahap ini</span><div>${Array.from({ length: maxSub }, (_, i) => i + 1).map((n) =>
        `<button class="at-massal-sub ${statusMassal(m, L, n)}" data-aksi="massal" data-t="${t.no}" data-n="${n}" aria-label="Sub level ${n} untuk semua level">${n}</button>`).join("")}</div></div>` : ""}
        ${L.map((b, i) => barisLevel(m, b, i + 1, on)).join("")}</div>` : ""}</div>`;
  }).join("");
  $("ed-pohon").querySelectorAll("input[data-sebagian]").forEach((x) => { x.indeterminate = true; });
  const r = ringkasTahapan(m);
  $("ed-ringkas").innerHTML = `Dipakai <b>${r.tahap}</b> tahap · <b>${r.level}</b> level · <b>${r.sub}</b> sub level`;
}
$("ke-umum").onclick = (e) => { e.preventDefault(); bukaTab("atur"); };

/* ---- Cara sistem memilih (bisa disembunyikan; diingat di perangkat ini) */
const LAPIS_KUNCI = "er_lapis_tutup";
function aturLapis(tutup) {
  $("lapis-kartu").classList.toggle("hidden", tutup); $("lapis-buka-p").classList.toggle("hidden", !tutup);
  try { localStorage.setItem(LAPIS_KUNCI, tutup ? "1" : ""); } catch (e) { /* abaikan */ }
}
$("lapis-tutup").onclick = () => aturLapis(true);
$("lapis-buka").onclick = () => aturLapis(false);
try { if (localStorage.getItem(LAPIS_KUNCI)) aturLapis(true); } catch (e) { /* abaikan */ }

/* ---- Aturan & tahapan yang berlaku bagi satu siswa (Cek aturan siswa dan Analisis siswa) */
function aturanBerlakuHtml(A) {
  const p = A.profil, at = A.aturan || {}, isi = at.isi || {}, asal = at.asal || {};
  const label = { siswa: "siswa", kelompok: "rombel", tahapan: "tahapan", umum: "umum" };
  // asal per isian: 'siswa' | 'kelas' (profil rombel) | 'tahapan' (aturan dasar tahapan); kelas css a-kelompok dipakai juga untuk tahapan
  const jenis = (s) => s === "siswa" ? "siswa" : s === "kelas" ? "kelompok" : s === "tahapan" ? "tahapan" : "umum";
  const css = (j) => (j === "tahapan" ? "kelompok" : j);
  const sel = (judul, isiT, j, ket) => `<div class="ab-ring"><small>${judul}</small><b>${esc(isiT)}</b><span class="ab-asal a-${css(j)}">${esc(ket)}</span></div>`;
  const mandiri = A.mode === "mandiri", siswaP = at.siswa || at.siswa_sesi, dasar = at.dasar;
  const materi = p ? `"${p.nama}" · ${teksRingkas(ringkasTahapan(p.mati))}${p.saran ? " (saran, siswa boleh memilih materi lain)" : ` · sesudahnya ${p.akhir === "lanjut" ? "lanjut ke Tahapan Level" : "berhenti"}`}`
    : mandiri && A.pilihan !== "sesi" ? "Semua materi, bebas dipilih siswa" : `Tahapan Level · ${teksRingkas(ringkasTahapan((A.umum || {}).mati || null))}`;
  const jp = !p ? "umum" : p.asal === "siswa" ? "siswa" : "kelompok";
  const dasarJ = dasar ? (dasar.asal === "tahapan" ? "tahapan" : "kelompok") : at.kelas ? "kelompok" : "umum", dasarN = dasar ? dasar.nama : at.kelas ? at.kelas.nama : "";
  // Aturan yang hanya berlaku di bagian tertentu tahapan (dihitung di HP siswa sesuai level yang dibuka)
  const g = at.bagian || {}, bagian = [...Object.entries(g.tahap || {}).map(([no, x]) => `Tahap ${no}: "${x.nama}" (${ringkasAturan({ aturan: x.isi })})`),
    ...Object.entries(g.level || {}).map(([id, x]) => { const b = levelDari(id); return b ? `${labelLevel(b)}: "${x.nama}" (${ringkasAturan({ aturan: x.isi })})` : ""; }).filter(Boolean)];
  if (at.lanjut) bagian.push(`Sesudah tahapan tuntas: "${at.lanjut.nama}" (${ringkasAturan({ aturan: at.lanjut.isi })})`);
  return `<div class="ab-ringkas">
      ${sel(mandiri && p && p.saran ? "Saran tahapan" : "Tahapan", materi, jp, label[jp])}
      ${sel("Profil siswa", siswaP ? siswaP.nama : "Tidak ada", siswaP ? "siswa" : "umum", siswaP ? "siswa" : "—")}
      ${sel(dasar && dasar.asal === "tahapan" ? "Aturan dasar tahapan" : "Profil rombel", dasarN || "Tidak ada", dasarJ, dasarN ? label[dasarJ] : "—")}
    </div>
    ${mandiri && at.sesi ? `<p class="kecil redup" style="margin:0 0 var(--j2)">Latihan mandiri memakai aturan yang sama dengan sesi kelas (dipilih ${at.sesi_asal === "siswa" ? "untuk siswa ini" : "untuk rombelnya"}).</p>` : ""}
    <div class="ab-grup" style="grid-template-columns:repeat(2,minmax(0,1fr))">${ATUR_KHUSUS.map((gr) => `<div><div class="ab-judul">${gr.g}</div>${gr.f.map((x) => {
      const pakaiUmum = mandiri && x.sekolah;   // mis. Lama satu sesi profil tidak berlaku untuk latihan mandiri
      const j = pakaiUmum ? "umum" : jenis(asal[x.k]), v = !pakaiUmum && isi[x.k] != null ? isi[x.k] : ((A.umum || {})[x.k] != null ? A.umum[x.k] : BAWAAN[x.k]);
      const nm = j === "siswa" ? siswaP && siswaP.nama : j === "kelompok" ? (at.kelas || dasar || {}).nama : j === "tahapan" ? dasar && dasar.nama : "";
      return `<div class="ab-isi ${j !== "umum" ? "khusus" : ""}"><span><small>${x.l}</small><b>${esc(nilaiAturTeks(x, v))}</b></span><span class="ab-asal a-${css(j)}" title="${esc(nm ? `profil "${nm}"` : "Pengaturan Umum")}">${label[j]}</span></div>`; }).join("")}</div>`).join("")}</div>
    ${bagian.length ? `<div class="ab-bagian kecil"><b>Aturan berbeda di bagian tahapan</b> (di atas aturan dasar, di bawah profil siswa):<ul>${bagian.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}`;
}
async function cekSiswa() {
  const q = $("ck-cari").value.trim(), m = q.match(/·\s*(\S+)\s*$/), nisn = m ? m[1] : q;
  const r = SEMUA.find((x) => x.nisn === nisn);
  if (!r) { $("ck-hasil").innerHTML = q && /^\d{6,}$/.test(q) ? '<p class="redup kecil">NISN tidak ditemukan di rombel Anda.</p>' : ""; return; }
  $("ck-hasil").innerHTML = '<p class="redup kecil">Memuat…</p>';
  try {
    const A = await rpc("er_aturan_siswa", { p_pin: PIN, p_nisn: r.nisn }), n = Object.keys((A.aturan && A.aturan.isi) || {}).length;
    $("ck-hasil").innerHTML = `<div class="ck-kepala"><div><b>${esc(r.nama)}</b><span class="redup kecil">${esc(r.kelas)} · NISN ${esc(r.nisn)}</span></div>
      <span><span class="lencana ${n ? "emas" : ""}">${n ? n + " aturan khusus" : "Semua aturan dari Pengaturan Umum"}</span>${A.profil ? ` <span class="lencana biru">Tahapan "${esc(A.profil.nama)}"</span>` : ""}</span></div><h3 style="margin:var(--j4) 0 var(--j2)">Saat sesi di sekolah</h3>${aturanBerlakuHtml(A)}${A.mandiri ? `<h3 style="margin:var(--j4) 0 var(--j2)">Saat latihan mandiri (di luar sesi)</h3>${aturanBerlakuHtml(A.mandiri)}<p class="redup kecil" style="margin:var(--j2) 0 0">Jumlah soal dan tampil jawaban saat latihan mandiri dipilih siswa sendiri; pengawasan keluar halaman tidak berlaku.</p>` : ""}
      <p class="redup kecil" style="margin:var(--j3) 0 0">Label menunjukkan asal aturan: <span class="ab-asal a-siswa">siswa</span> <span class="ab-asal a-kelompok">rombel</span> <span class="ab-asal a-umum">umum</span>. Arahkan penunjuk ke label untuk melihat nama tahapannya.</p>`;
  } catch (e) { $("ck-hasil").innerHTML = `<p class="redup kecil">${esc(e.message)}</p>`; }
}
$("ck-cari").oninput = cekSiswa;

/* ----------------------------------------------------------- grafik (SVG, satu seri) */
const WARNA = "#2F5D7C";
function tipPasang(wadah) {
  let t = wadah.querySelector(".tip");
  if (!t) { t = document.createElement("div"); t.className = "tip"; wadah.appendChild(t); }
  return {
    show(html, x, y) { t.innerHTML = html; t.classList.add("show"); const w = wadah.clientWidth, tw = t.offsetWidth;
      t.style.left = Math.min(Math.max(0, x - tw / 2), w - tw) + "px"; t.style.top = (y - t.offsetHeight - 10) + "px"; },
    hide() { t.classList.remove("show"); },
  };
}
/* Grafik batang digambar selebar wadahnya. Bila digambar saat wadahnya belum tampil (lebar 0 →
   cadangan 720) atau lebarnya berubah, gambar ulang dengan lebar sebenarnya — supaya ukuran huruf
   dan batang selalu sama, sebelum maupun sesudah batang diketuk (12 Nov 2026, sama dengan Matdas). */
const pantauLebarGrafik = "ResizeObserver" in window ? new ResizeObserver((es) => es.forEach((e) => {
  const w = e.target, a = w._grafik;
  if (a && w.clientWidth && Math.abs(Math.max(300, w.clientWidth) - a.W) > 2) batangMendatar(w, ...a.args);
})) : null;
function batangMendatar(wadah, data, satuan, catatan, opsi = {}) {
  const W = Math.max(300, wadah.clientWidth || 720), hp = W < 560, labelW = hp ? Math.round(W * 0.46) : Math.min(320, Math.round(W * 0.34)), fs = hp ? 11.5 : 13;
  const muat = Math.floor((labelW - 14) / (fs * 0.52)), pendek = (t) => t.length > muat ? t.slice(0, muat - 1).trimEnd() + "…" : t;
  const tinggi = 26, jarak = 8, maks = Math.max(1, ...data.map((d) => d.n));
  const H = data.length * (tinggi + jarak) + 4, lebar = W - labelW - 50;
  wadah._grafik = { W, args: [data, satuan, catatan, opsi] };
  if (pantauLebarGrafik && !wadah._dipantau) { wadah._dipantau = true; pantauLebarGrafik.observe(wadah); }
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Sebaran siswa per tahap"><defs><linearGradient id="gb" x1="0" x2="1"><stop offset="0" stop-color="#2F5D7C"/><stop offset="1" stop-color="#3E7FA6"/></linearGradient></defs>`;
  data.forEach((d, i) => {
    const y = i * (tinggi + jarak), w = d.n ? Math.max(4, lebar * d.n / maks) : 0;
    const dipilih = opsi.pilih != null && d.kode === opsi.pilih, bisa = opsi.onPilih && d.n;
    s += `<g class="bt" data-i="${i}"${bisa ? ` role="button" tabindex="0" aria-pressed="${dipilih}" style="cursor:pointer"` : ""}><rect x="0" y="${y - 2}" width="${W}" height="${tinggi + 4}" rx="6" fill="${dipilih ? "#EAF1F6" : "transparent"}"${dipilih ? ` stroke="#3E7FA6" stroke-width="1.5"` : ""}/>
      <text x="${labelW - 10}" y="${y + tinggi / 2 + 5}" text-anchor="end" font-size="${fs}" fill="#5E5548"><title>${esc(d.label)}</title>${esc(pendek(d.label))}</text>
      <rect x="${labelW}" y="${y + 3}" width="${lebar}" height="${tinggi - 6}" rx="4" fill="#F6F2E8"/>
      ${w ? `<path d="M${labelW},${y + 3} h${w - 4} a4,4 0 0 1 4,4 v${tinggi - 14} a4,4 0 0 1 -4,4 h${-(w - 4)} z" fill="url(#gb)"/>` : ""}
      <text x="${labelW + w + 8}" y="${y + tinggi / 2 + 5}" font-size="${fs}" font-weight="700" fill="#221E17">${d.n || ""}</text></g>`;
  });
  s += "</svg>";
  wadah.innerHTML = s + (catatan ? `<p class="redup kecil">${esc(catatan)}</p>` : "");
  const tip = tipPasang(wadah);
  wadah.querySelectorAll(".bt").forEach((g) => {
    g.onmousemove = (e) => { const d = data[g.dataset.i], r = wadah.getBoundingClientRect(); tip.show(`${esc(d.label)}<br><b>${d.n} ${satuan}</b>`, e.clientX - r.left, e.clientY - r.top); };
    g.onmouseleave = () => tip.hide();
    const d = data[g.dataset.i];
    if (opsi.onPilih && d.n) {
      g.onclick = () => { tip.hide(); opsi.onPilih(d); };
      g.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); opsi.onPilih(d); } };
    }
  });
}
/* Garis kumulatif sub level lulus per tanggal berlatih. */
function garisKemajuan(wadah, titik) {
  if (!titik.length) { wadah.innerHTML = '<p class="redup kecil">Belum ada latihan dalam 2 bulan terakhir.</p>'; return; }
  const W = Math.max(300, wadah.clientWidth || 720), H = 220, kiri = 36, kanan = 16, atas = 14, bawah = 30;
  const maks = Math.max(1, ...titik.map((t) => t.kum)), n = titik.length;
  const sx = (i) => kiri + (n === 1 ? (W - kiri - kanan) / 2 : i * (W - kiri - kanan) / (n - 1));
  const sy = (v) => atas + (H - atas - bawah) * (1 - v / maks);
  const langkah = Math.max(1, Math.ceil(maks / 4));
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Kemajuan sub level lulus">`;
  for (let v = 0; v <= maks; v += langkah)
    s += `<line x1="${kiri}" x2="${W - kanan}" y1="${sy(v)}" y2="${sy(v)}" stroke="#E7E0D1" stroke-width="1"/><text x="${kiri - 6}" y="${sy(v) + 4}" text-anchor="end" font-size="11" fill="#8B8173">${v}</text>`;
  const tiap = Math.max(1, Math.ceil(n / 6));
  titik.forEach((t, i) => { if (i % tiap === 0 || i === n - 1)
    s += `<text x="${sx(i)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#8B8173">${new Date(t.tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}</text>`; });
  s += `<polyline fill="none" stroke="${WARNA}" stroke-width="2" stroke-linejoin="round" points="${titik.map((t, i) => sx(i) + "," + sy(t.kum)).join(" ")}"/>`;
  titik.forEach((t, i) => s += `<circle cx="${sx(i)}" cy="${sy(t.kum)}" r="4" fill="${WARNA}" stroke="#fff" stroke-width="2"/>`);
  s += `<line class="silang" x1="0" x2="0" y1="${atas}" y2="${H - bawah}" stroke="#8B8173" stroke-width="1" stroke-dasharray="3 3" visibility="hidden"/>`;
  s += `<rect class="hit" x="${kiri}" y="0" width="${W - kiri - kanan}" height="${H}" fill="transparent"/></svg>`;
  wadah.innerHTML = s;
  const svg = wadah.querySelector("svg"), sil = svg.querySelector(".silang"), tip = tipPasang(wadah);
  svg.querySelector(".hit").onmousemove = (e) => {
    const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width;
    let i = n === 1 ? 0 : Math.round((x - kiri) / ((W - kiri - kanan) / (n - 1)));
    i = Math.max(0, Math.min(n - 1, i));
    const t = titik[i];
    sil.setAttribute("x1", sx(i)); sil.setAttribute("x2", sx(i)); sil.setAttribute("visibility", "visible");
    tip.show(`${tglTeks(t.tanggal)}<br><b>${t.kum} sub level lulus</b> (+${t.baru})<br>${t.n} kegiatan, rata ${t.rata}%`, sx(i) * r.width / W, sy(t.kum) * r.height / H);
  };
  svg.querySelector(".hit").onmouseleave = () => { tip.hide(); sil.setAttribute("visibility", "hidden"); };
}

/* ----------------------------------------------------------- analisis siswa */
$("pil-siswa").onchange = () => { if ($("pil-siswa").value) bukaSiswa($("pil-siswa").value); };
async function bukaSiswa(nisn) {
  bukaTab("siswa");
  if (![...$("pil-siswa").options].some((o) => o.value === nisn)) {
    const r = DAFTAR.find((x) => x.nisn === nisn) || REKAP.find((x) => x.nisn === nisn) || SEMUA.find((x) => x.nisn === nisn);
    $("pil-siswa").insertAdjacentHTML("beforeend", `<option value="${esc(nisn)}">${esc(r ? `${r.nama} (${r.kelas})` : nisn)}</option>`);
  }
  $("pil-siswa").value = nisn;
  $("d-isi").innerHTML = '<div class="kartu kosong-data">Memuat…</div>';
  try { [DETAIL, RIWAYAT] = await Promise.all([rpc("er_detail", { p_pin: PIN, p_nisn: nisn }), rpc("er_rekap_semester_siswa", { p_pin: PIN, p_nisn: nisn }).catch(() => [])]); }
  catch (e) { $("d-isi").innerHTML = `<div class="kartu kosong-data">${esc(e.message)}</div>`; return; }
  gambarSiswa();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
const tglLokal = (iso) => new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" });
/* Rekap semester yang rinciannya sudah diarsipkan (er_rekap_semester, 11 Okt 2026) */
let RIWAYAT = [];
function kartuRiwayat(L) {
  if (!L || !L.length) return "";
  const r2 = (j, n) => n ? Math.round(j / n) : "–";
  return `<div class="kartu"><h2>Riwayat semester (arsip)</h2>
    <p class="redup kecil" style="margin-top:0">Rincian semester ini sudah diarsipkan; di sini rekapnya (sudah ikut dihitung di Perkembangan Siswa). Rincian per kegiatan bisa dibuka dengan <a href="arsip.html" target="_blank" rel="noopener">Buka Arsip</a> dari berkas arsip sekolah.</p>
    <div class="gulir"><table class="tabel" data-beku="1"><thead><tr><th>Semester</th><th>Jenis</th><th class="angka">Kegiatan</th><th class="angka">Sub lulus</th><th class="angka">Rata-rata sub</th>
      <th class="angka">Pengucapan</th><th class="angka">Hari</th><th class="angka">Sesi</th><th class="angka">Waktu</th></tr></thead><tbody>
    ${L.map((r) => `<tr><td><b>${esc(r.nama)}</b></td><td>${r.mode === "mandiri" ? "Latihan mandiri" : "Sesi kelas"}</td><td class="angka">${r.n_hasil}</td>
      <td class="angka">${r.n_lulus}/${r.n_sub}</td><td class="angka">${r2(r.jumlah_sub, r.n_sub)}</td><td class="angka">${r.n_baca ? r2(r.jumlah_baca, r.n_baca) + "%" : "–"}</td>
      <td class="angka">${r.hari}</td><td class="angka">${r.n_sesi}</td><td class="angka">${lamaTeks(r.detik)}</td></tr>`).join("")}
    </tbody></table></div></div>`;
}
function olahHasil(H) {
  const urut = H.slice().sort((a, b) => new Date(a.waktu) - new Date(b.waktu)), sub = urut.filter((h) => h.jenis === "sub");
  // Sub level lulus pertama kali: percobaan sampai lulus
  const lulus = new Map(), coba = new Map();
  sub.forEach((h) => { const k = h.level + "|" + h.sub; coba.set(k, (coba.get(k) || 0) + 1);
    if (h.nilai >= TUNTAS && !lulus.has(k)) lulus.set(k, { ...h, percobaan: coba.get(k) }); });
  const macet = [...coba].filter(([k, n]) => n >= 3 && !lulus.has(k)).map(([k, n]) => { const [lv, s] = k.split("|"); return { b: levelDari(lv), n: +s, coba: n,
    terbaik: Math.max(...sub.filter((h) => h.level === lv && h.sub === +s).map((h) => h.nilai)) }; }).filter((x) => x.b);
  // Per jenis sub level (nama), per tahap
  const perJenis = new Map(), perTahap = new Map();
  sub.forEach((h) => { const b = levelDari(h.level); if (!b) return; const nm = namaSub(b, h.sub);
    const j = perJenis.get(nm) || { n: 0, t: 0 }; j.n++; j.t += h.nilai; perJenis.set(nm, j);
    const t = perTahap.get(b.tahap) || { n: 0, t: 0 }; t.n++; t.t += h.nilai; perTahap.set(b.tahap, t); });
  // Kumulatif per hari (60 hari)
  const batas = Date.now() - 60 * 864e5, hari = new Map();
  urut.forEach((h) => { const d = tglLokal(h.waktu); const x = hari.get(d) || { tanggal: d, n: 0, t: 0, baru: 0 }; x.n++; x.t += h.nilai || 0; hari.set(d, x); });
  lulus.forEach((h) => { const x = hari.get(tglLokal(h.waktu)); if (x) x.baru++; });
  const L = [...hari.values()].sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  const dlm = L.filter((x) => new Date(x.tanggal).getTime() >= batas);
  let kum = lulus.size - dlm.reduce((a, x) => a + x.baru, 0);
  const titik = dlm.map((x) => ({ ...x, rata: Math.round(x.t / x.n), kum: (kum += x.baru) }));
  return { lulus, macet, perJenis, perTahap, titik, hari: L, sub };
}
function catatanOtomatis(D, k, O, H, Om, km) {
  const c = [];
  if (!H.length && !k.mulai) return ["Siswa ini belum pernah berlatih English Reading."];
  if (k.selesai) c.push("Sudah menuntaskan semua level pada tahapan yang berlaku.");
  else if (k.posisi) c.push(`Sedang di <b>Tahap ${k.posisi.tahap} · Level ${nomorLevel(k.posisi)}: ${esc(k.posisi.judul)}</b>. Sudah ${k.levelTuntas} dari ${k.level} level dan ${k.subLulus} dari ${k.subTotal} sub level tuntas.`);
  if (O.macet.length) c.push(`Macet di ${O.macet.length} sub level (3 kali atau lebih dicoba tanpa mencapai 80%): ` + O.macet.slice(0, 3).map((x) => `${esc(labelLevel(x.b))} · ${esc(namaSub(x.b, x.n))} (${x.coba}×, terbaik ${x.terbaik}%)`).join("; ") + ".");
  const lemah = [...O.perJenis].filter(([, v]) => v.n >= 3).map(([nm, v]) => ({ nm, r: v.t / v.n, n: v.n })).sort((a, b) => a.r - b.r)[0];
  if (lemah && lemah.r < TUNTAS) c.push(`Kegiatan paling lemah: <b>${esc(lemah.nm)}</b>, rata-rata ${Math.round(lemah.r)}% dari ${lemah.n} kali.`);
  const baca = H.filter((h) => h.jenis === "baca").slice(0, 10);
  if (baca.length) c.push(`Akurasi membaca (Baca & Koreksi) rata-rata ${Math.round(baca.reduce((a, h) => a + h.nilai, 0) / baca.length)}% dari ${baca.length} bacaan terakhir.`);
  const akhir = O.hari.length ? O.hari[O.hari.length - 1].tanggal : null, aktif14 = O.hari.filter((x) => (Date.now() - new Date(x.tanggal)) / 864e5 <= 14).length;
  c.push(!akhir ? "Belum berlatih dalam 2 bulan terakhir." : `Berlatih ${aktif14} hari dalam 2 minggu terakhir; terakhir ${tglTeks(akhir)}.`);
  if (O.sub.length) c.push(`Seluruhnya ${O.sub.length} kali mengerjakan sub level dalam sesi, ${Math.round(100 * O.sub.filter((h) => h.nilai >= TUNTAS).length / O.sub.length)}% lulus.`);
  const h7 = Om.hari.filter((x) => (Date.now() - new Date(x.tanggal)) / 864e5 <= 7).length, h30 = Om.hari.filter((x) => (Date.now() - new Date(x.tanggal)) / 864e5 <= 30).length;
  c.push(!Om.hari.length ? "<b>Belum pernah latihan mandiri</b> di luar sesi."
    : `Latihan mandiri: <b>${h7} hari</b> dalam seminggu terakhir dan ${h30} hari dalam sebulan; ${km.levelTuntas} level tuntas di jalur mandiri (resmi: ${k.levelTuntas}).`);
  const rm = Om.sub.length ? Om.sub.reduce((a, h) => a + h.nilai, 0) / Om.sub.length : null, rs = O.sub.length ? O.sub.reduce((a, h) => a + h.nilai, 0) / O.sub.length : null;
  if (rm != null && rs != null && Om.sub.length >= 3 && O.sub.length >= 3 && rm - rs >= 25)
    c.push(`<b>Perlu dicek:</b> rata-rata nilai mandiri ${Math.round(rm)}% jauh di atas nilai dalam sesi ${Math.round(rs)}%. Kemungkinan dibantu orang lain atau AI saat berlatih sendiri.`);
  return c;
}
function gambarSiswa() {
  const D = DETAIL, p = D.atur && D.atur.profil, k = ringkasKemajuan(D.kemajuan, p ? p.mati : (D.atur && D.atur.umum && D.atur.umum.mati) || null, p && p.akhir);
  // Kemajuan & nilai resmi hanya dari sesi kelas; latihan mandiri ditampilkan terpisah (ketekunan).
  const SEMUA_H = D.hasil || [], H = SEMUA_H.filter((h) => h.mode !== "mandiri"), HM = SEMUA_H.filter((h) => h.mode === "mandiri");
  const O = olahHasil(H), Om = olahHasil(HM), km = ringkasKemajuan(D.kemajuan_mandiri, p ? p.mati : (D.atur && D.atur.umum && D.atur.umum.mati) || null, p && p.akhir);
  const rataM = Om.sub.length ? Math.round(Om.sub.reduce((a, h) => a + h.nilai, 0) / Om.sub.length) : null;
  const rataSub = O.sub.length ? Math.round(O.sub.reduce((a, h) => a + h.nilai, 0) / O.sub.length) : null;
  const baca = H.filter((h) => h.jenis === "baca").slice(0, 10), rataBaca = baca.length ? Math.round(baca.reduce((a, h) => a + h.nilai, 0) / baca.length) : null;
  const terkunci = (D.sesi || []).some((s) => s.terkunci && new Date(s.berakhir) > new Date());
  const maksJ = Math.max(1, ...[...O.perJenis.values()].map((v) => v.n));
  $("d-isi").innerHTML = `
    <div class="kartu">
      <div class="baris"><span class="avatar" aria-hidden="true">${esc(D.siswa.nama.split(/\s+/).slice(0, 2).map((x) => x[0]).join("").toUpperCase())}</span><div class="tumbuh"><h1 style="margin:0">${esc(D.siswa.nama)}</h1><div class="redup">Rombel ${esc(D.siswa.kelas)} · NISN ${esc(D.siswa.nisn)}</div></div>
      ${terkunci ? '<span class="lencana buruk">Terkunci</span>' : ""}${p ? `<span class="lencana emas" title="Tahapan khusus ${p.asal === "siswa" ? "siswa" : "rombel"}">Tahapan: ${esc(p.nama)}</span>` : ""}
      ${k.selesai ? '<span class="lencana baik">Tamat</span>' : k.mulai && k.posisi ? `<span class="lencana biru">Tahap ${k.posisi.tahap} · Level ${nomorLevel(k.posisi)}</span>` : '<span class="lencana">Belum mulai</span>'}</div>
      <div class="maju" style="margin-top:var(--j3)"><div class="batang"><i style="width:${100 * k.levelTuntas / Math.max(1, k.level)}%"></i></div><span>${k.levelTuntas} dari ${k.level} level</span></div>
    </div>
    <div class="ubin">${ubinHtml([
      [k.levelTuntas, "level tuntas", "level", "baik"], [`${k.subLulus}/${k.subTotal}`, "sub level lulus", "mulai"],
      [rataSub == null ? "–" : rataSub + "%", `rata-rata nilai (${O.sub.length} sub level)`, "akurasi", rataSub == null ? "" : rataSub >= 80 ? "baik" : rataSub >= 60 ? "emas" : "buruk"],
      [rataBaca == null ? "–" : rataBaca + "%", "akurasi membaca (10 terakhir)", "baca"],
      [O.hari.filter((x) => (Date.now() - new Date(x.tanggal)) / 864e5 <= 60).length, "hari berlatih (2 bulan terakhir)", "aktif"],
      [O.macet.length, "sub level macet", "ulang", O.macet.length ? "buruk" : ""],
    ])}</div>
    ${terkunci ? `<div class="kartu"><div class="baris"><span class="tumbuh"><b>Latihan siswa ini sedang dikunci</b> karena terlalu sering keluar halaman saat sesi kelas.</span><button id="an-kunci">Buka kunci</button></div></div>` : ""}
    ${D.atur ? (() => { const nA = Object.keys((D.atur.aturan && D.atur.aturan.isi) || {}).length;
      return `<details class="kartu atur-siswa" ${p || nA ? "open" : ""}><summary><h2 style="display:inline">Aturan dan tahapan yang berlaku</h2>
      <span class="lencana ${nA ? "emas" : ""}">${nA ? nA + " aturan khusus" : "Pengaturan Umum"}</span>${p ? ` <span class="lencana biru">Tahapan "${esc(p.nama)}"</span>` : ""}</summary>${aturanBerlakuHtml(D.atur)}</details>`; })() : ""}
    <div class="kartu"><h2>Catatan otomatis</h2><ul class="catatan">${catatanOtomatis(D, k, O, H, Om, km).map((x) => `<li>${x}</li>`).join("")}</ul></div>
    ${(D.lewat || []).length ? `<div class="kartu"><h2>Syarat dilewati guru</h2>
      <p class="redup kecil" style="margin-top:0">Listening/Reading sebelum sub level yang dilewatkan guru di HP siswa karena ada kendala (PIN guru atau kode buka kunci). Bila sering, periksa HP/browser siswa.</p>
      <div class="gulir"><table class="tabel"><thead><tr><th>Waktu</th><th>Level</th><th>Dilewati</th><th>Oleh</th></tr></thead><tbody>${D.lewat.slice(0, 15).map((l) => { const b = l.level ? levelDari(l.level) : null;
        return `<tr><td class="kecil">${tglTeks(l.waktu, true)}${l.mode === "mandiri" ? ' <span class="lencana">mandiri</span>' : ""}</td>
          <td class="kecil">${l.level ? esc(b ? labelLevel(b) : l.level) : `<b>Semua level</b> hari itu`}</td>
          <td>${[l.dengar ? "🎧 Listening" : "", l.baca ? "🎤 Reading" : ""].filter(Boolean).join(" + ")}</td><td class="kecil">${esc(l.oleh)}</td></tr>`; }).join("")}</tbody></table></div></div>` : ""}
    ${kartuRiwayat(RIWAYAT)}
    <div class="kartu"><h2>Latihan mandiri (di luar sesi)</h2>
      <p class="redup kecil" style="margin-top:0">Latihan tanpa pengawasan guru. Kemajuannya terpisah dan <b>tidak menaikkan kemajuan resmi</b>; dipakai untuk menilai ketekunan siswa.
        ${(() => { const sb = HM.filter((h) => h.jenis === "sub" && h.rincian && h.rincian.soal); if (!sb.length) return "";
          const urut = sb.map((h) => h.rincian.soal).sort((x, y) => x - y), med = urut[Math.floor(urut.length / 2)], tampil = sb.filter((h) => h.rincian.jawab).length;
          return `Pilihan siswa: biasanya <b>${med} soal</b> per sub level, jawaban ditampilkan pada <b>${Math.round(100 * tampil / sb.length)}%</b> latihan.`; })()}</p>
      <div class="ubin">${ubinHtml([
        [Om.hari.filter((x) => (Date.now() - new Date(x.tanggal)) / 864e5 <= 7).length, "hari berlatih, 7 hari terakhir", "aktif", Om.hari.some((x) => (Date.now() - new Date(x.tanggal)) / 864e5 <= 7) ? "baik" : "emas"],
        [Om.hari.filter((x) => (Date.now() - new Date(x.tanggal)) / 864e5 <= 30).length, "hari berlatih, 30 hari terakhir", "waktu"],
        [HM.filter((h) => Date.now() - new Date(h.waktu) < 7 * 864e5).length, "kegiatan, 7 hari terakhir", "mulai"],
        [`${km.levelTuntas}`, `level tuntas jalur mandiri (resmi: ${k.levelTuntas})`, "level"],
        ...(() => { const bc = HM.filter((h) => h.jenis === "baca").slice(0, 10); return [[bc.length ? Math.round(bc.reduce((x, h) => x + h.nilai, 0) / bc.length) + "%" : "–", `akurasi pengucapan di rumah (${HM.filter((h) => h.jenis === "baca").length} bacaan)`, "baca"]]; })(),
        [rataM == null ? "–" : rataM + "%", "rata-rata nilai mandiri", "akurasi", rataM != null && rataSub != null && Om.sub.length >= 3 && O.sub.length >= 3 && rataM - rataSub >= 25 ? "buruk" : ""],
      ])}</div>
      ${HM.length ? `<div class="gulir"><table class="tabel"><thead><tr><th>Waktu</th><th>Level</th><th>Kegiatan</th><th class="angka">Nilai</th></tr></thead><tbody>${HM.slice(0, 12).map((h) => { const b = levelDari(h.level);
        return `<tr><td class="kecil">${tglTeks(h.waktu, true)}</td><td class="kecil">${esc(b ? labelLevel(b) : h.level)}</td><td>${esc(kegiatanTeks(b, h))}</td><td class="angka">${h.nilai == null ? "–" : h.nilai + "%"}</td></tr>`; }).join("")}</tbody></table></div>`
        : '<p class="redup">Belum ada latihan mandiri.</p>'}
    </div>
    <div class="kartu"><h2>Kemajuan sub level lulus</h2><p class="redup kecil" style="margin-top:0">Jumlah sub level yang sudah lulus (kumulatif) pada tiap tanggal berlatih, 2 bulan terakhir.</p><div class="grafik" id="g-maju"></div></div>
    <div class="dua">
      <div class="kartu"><h2>Kegiatan per jenis</h2>
        ${O.perJenis.size ? `<table class="tabel">${[...O.perJenis].map(([nm, v]) => ({ nm, v, r: Math.round(v.t / v.n) })).sort((a, b) => a.r - b.r).map((x) => `<tr><td>${esc(x.nm)}</td>
          <td style="width:40%"><div class="batang"><i style="width:${x.r}%;background:${x.r >= 80 ? "var(--hadir)" : x.r >= 60 ? "var(--emas)" : "var(--absen)"}"></i></div></td><td class="angka"><b>${x.r}%</b> <span class="redup kecil">${x.v.n}×</span></td></tr>`).join("")}</table>
          <p class="redup kecil">Rata-rata nilai tiap jenis sub level, dari yang paling lemah.</p>` : '<p class="redup">Belum ada sub level yang dikerjakan.</p>'}
      </div>
      <div class="kartu"><h2>Per tahap</h2>
        <div class="gulir"><table class="tabel" data-beku="1"><thead><tr><th>Tahap</th><th class="angka">Level</th><th class="angka">Sub level</th><th class="angka">Rata-rata</th></tr></thead><tbody>
          ${window.TAHAP.filter((t) => k.tahap[t.no]).map((t) => { const x = k.tahap[t.no], h = O.perTahap.get(t.no);
            return `<tr><td>Tahap ${t.no} · ${esc(t.nama)}</td><td class="angka">${x.tuntas}/${x.level}</td><td class="angka">${x.subLulus}/${x.sub}</td><td class="angka">${h ? Math.round(h.t / h.n) + "%" : "–"}</td></tr>`; }).join("")}</tbody></table></div>
      </div>
    </div>
    <div class="kartu"><h2>Hasil di bawah ${TUNTAS}% terakhir</h2>
      ${H.filter((h) => h.nilai < TUNTAS).length ? `<div class="gulir"><table class="tabel" data-beku="1"><thead><tr><th>Waktu</th><th>Level</th><th>Kegiatan</th><th class="angka">Nilai</th><th>Rincian</th></tr></thead><tbody>
        ${H.filter((h) => h.nilai < TUNTAS).slice(0, 25).map((h) => { const b = levelDari(h.level), ri = h.rincian || {};
          return `<tr><td class="kecil">${tglTeks(h.waktu, true)}</td><td class="kecil">${esc(b ? labelLevel(b) : h.level)}</td><td>${esc(kegiatanTeks(b, h))}</td>
          <td class="angka"><b style="color:${h.nilai >= 60 ? "var(--emas-teks)" : "var(--absen-tua)"}">${h.nilai}%</b></td>
          <td class="kecil redup">${ri.soal ? `${ri.benar}/${ri.soal} benar${ri.salah ? ` · ${ri.salah} salah` : ""}` : ri.dibaca ? `${ri.tepat}/${ri.dibaca} kata tepat` : ""}</td></tr>`; }).join("")}</tbody></table></div>` : '<p class="redup">Belum ada hasil di bawah batas tuntas.</p>'}
    </div>
    <div class="kartu"><h2>Riwayat sub level lulus</h2>
      ${O.lulus.size ? `<div class="gulir"><table class="tabel" data-beku="1"><thead><tr><th>Tanggal</th><th>Level</th><th>Sub level</th><th class="angka">Percobaan</th><th class="angka">Nilai</th></tr></thead><tbody>
        ${[...O.lulus.values()].reverse().slice(0, 60).map((h) => { const b = levelDari(h.level);
          return `<tr><td class="kecil">${tglTeks(h.waktu, true)}</td><td>${esc(b ? labelLevel(b) : h.level)}</td><td>${esc(namaSub(b, h.sub))}</td><td class="angka">${h.percobaan}</td><td class="angka">${h.nilai}%</td></tr>`; }).join("")}</tbody></table></div>`
        : '<p class="redup">Belum ada sub level yang lulus (dicatat sejak login siswa dipakai).</p>'}
    </div>
    <div class="kartu ubah"><h2>Aturan dan tahapan siswa ini</h2>
      <p class="redup kecil" style="margin-top:0">Untuk siswa yang perlu remedial atau pengayaan sendiri. Pilihan siswa mengalahkan pilihan rombel; pilih <b>Ikut rombel</b> untuk kembali. Kemajuan siswa tidak berubah.</p>
      <div class="baris"><span class="kecil redup" style="min-width:110px">Aturan sesi</span><select id="an-aturan" class="tumbuh"><option value="">Ikut rombel</option>${ATPROFIL.map((x) => { const as = D.atur && D.atur.aturan && D.atur.aturan.siswa; return `<option value="${esc(x.id)}" ${as && as.id === x.id ? "selected" : ""}>${esc(x.nama)}</option>`; }).join("")}</select></div>
      <div class="baris" style="margin-top:var(--j2)"><span class="kecil redup" style="min-width:110px">Latihan mandiri</span><select id="an-latih-m" class="tumbuh"><option value="">Ikut rombel</option><option value="lanjut" ${D.pasang_mandiri && D.pasang_mandiri.lanjut ? "selected" : ""}>Lanjut dari sesi kegiatan</option><option value="bebas" ${D.pasang_mandiri && D.pasang_mandiri.bebas ? "selected" : ""}>Bebas memilih materi</option>${PROFIL.map((x) => `<option value="${esc(x.id)}" ${D.pasang_mandiri && D.pasang_mandiri.tahapan === x.id ? "selected" : ""}>Tahapan: ${esc(x.nama)}</option>`).join("")}</select></div>
      <div class="baris" style="margin-top:var(--j2)"><span class="kecil redup" style="min-width:110px">Tahapan sesi</span><select id="an-profil" class="tumbuh"><option value="">Ikut rombel</option>${PROFIL.map((x) => `<option value="${esc(x.id)}" ${p && p.asal === "siswa" && p.id === x.id ? "selected" : ""}>${esc(x.nama)}</option>`).join("")}</select>
        <button id="an-pasang">Simpan</button></div></div>
    <div class="kartu ubah bahaya-kartu"><h2>Hapus data latihan</h2>
      <p class="redup kecil" style="margin-top:0">Menghapus kemajuan, riwayat nilai, dan sesi siswa ini, misalnya setelah uji coba. Data siswa tidak terhapus. Tidak bisa dibatalkan.</p>
      <button class="bahaya" id="hl-hapus">Hapus data latihan siswa ini</button></div>`;
  garisKemajuan($("g-maju"), O.titik);
  if ($("an-kunci")) $("an-kunci").onclick = async () => {
    try { await rpc("er_buka_kunci_guru", { p_pin: PIN, p_nisn: D.siswa.nisn }); toast("Kunci dibuka"); bukaSiswa(D.siswa.nisn); } catch (e) { toast(e.message); }
  };
  $("an-pasang").onclick = async () => {
    const vA = $("an-aturan").value, vT = $("an-profil").value, a = ATPROFIL.find((y) => y.id === vA), x = PROFIL.find((y) => y.id === vT);
    if (!confirm(`Simpan untuk ${D.siswa.nama}?

Aturan: ${a ? `profil "${a.nama}"` : "ikut rombel"}
Tahapan: ${x ? `"${x.nama}"` : "ikut rombel"}`)) return;
    try {
      await rpc("er_atur_profil_siswa", { p_pin: PIN, p_nisn: [D.siswa.nisn], p_profil: vA || null });
      await rpc("er_pasang_siswa", { p_pin: PIN, p_nisn: [D.siswa.nisn], p_profil: vT || null });
      if (($("an-latih-m").value || "") !== ((D.pasang_mandiri && (D.pasang_mandiri.tahapan || (D.pasang_mandiri.bebas && "bebas") || (D.pasang_mandiri.lanjut && "lanjut"))) || ""))
        await rpc("er_pasang_mandiri_siswa", { p_pin: PIN, p_nisn: [D.siswa.nisn], p_jenis: "pilihan", p_profil: $("an-latih-m").value || null });
      toast("Aturan dan tahapan siswa disimpan"); bukaSiswa(D.siswa.nisn); muatKelas(); muatProfil(true);
    } catch (e) { toast(e.message); }
  };
  $("hl-hapus").onclick = async () => {
    if (!confirm(`Hapus SEMUA data latihan ${D.siswa.nama}?\n\nKemajuan, riwayat nilai, dan sesi dihapus. Tindakan ini tidak bisa dibatalkan.`)) return;
    try { await rpc("er_hapus_latihan", { p_pin: PIN, p_nisn: D.siswa.nisn }); toast(`Data latihan ${D.siswa.nama} dihapus`); bukaSiswa(D.siswa.nisn); muatKelas(); }
    catch (e) { toast(e.message); }
  };
}
const kegiatanTeks = (b, h) => h.jenis === "sub" ? namaSub(b, h.sub) : h.jenis === "baca" ? "🎤 Baca & Koreksi" : h.jenis === "dengar" ? "🎧 Dengar sampai selesai" : "📝 Soal pemahaman";

/* ----------------------------------------------------------- Tahapan Level */
// Tahap/level/sub level yang ditutup admin disimpan di Pengaturan Umum.mati dan hanya berlaku untuk tahapan umum.
const salinMati = () => { const m = matiUmum() || {}; return { tahap: [...(m.tahap || [])], level: [...(m.level || [])], sub: JSON.parse(JSON.stringify(m.sub || {})) }; };
async function simpanMati(m, pesan) {
  try { G.umum = await rpc("er_set_umum", { p_pin: PIN, p_v: { mati: m } }); gambarTingkat(); toast(pesan); DAFTAR.forEach((r) => { r._r = null; }); REKAP.forEach((r) => { r._r = null; }); }
  catch (e) { toast(e.message); }
}
function gambarTingkat() {
  if (!G) return;
  const admin = PERAN === "admin", m = matiUmum();
  const terbuka = new Set([...$("t-tingkat").querySelectorAll("details[open][data-kode]")].map((d) => d.dataset.kode));
  $("t-tingkat").innerHTML = window.TAHAP.map((t) => {
    const L = window.BACAAN.filter((b) => b.tahap === t.no), tOn = tahapOn(m, t.no);
    const nSub = L.reduce((a, b) => a + (punyaSub(b) ? daftarSub(b).length : 0), 0), nTutup = L.filter((b) => !levelOn(m, b)).length;
    return `<div class="kartu modul-kartu modul-${t.no}"><div class="modul-kepala"><span class="md">T${t.no}</span>
        <div><h2>Tahap ${t.no} · ${esc(t.nama)}</h2><p>${esc(t.setara)} · ${L.length} level · ${nSub} sub level${!tOn ? " · <b>ditutup</b>" : nTutup ? ` · ${nTutup} level ditutup` : ""}</p></div></div>
      ${admin ? `<p class="ubah tk-alat" style="padding:var(--j3) var(--j5) 0"><button class="garis kecil" data-tahap-aktif="${t.no}">${tOn ? "Tutup tahap ini" : "Buka tahap ini"}</button> <span class="redup kecil">${esc(t.fokus)}</span></p>` : `<p class="redup kecil" style="padding:var(--j3) var(--j5) 0;margin:0">${esc(t.fokus)}</p>`}
      ${L.map((b, i) => {
        const lOn = levelOnDasar(m, b), subs = punyaSub(b) ? daftarSub(b) : [], tutupSub = subs.filter((_, k) => !subOn(m, b, k + 1)).length, jenis = jenisLevel(b);
        return `<details class="tk-baris" data-kode="${esc(b.id)}"${terbuka.has(b.id) ? " open" : ""}><summary><span class="tk-no">${i + 1}</span><span class="tk-nama"><b>${esc(b.judul)}<span class="jenis jenis-${jenis.kunci}">${jenis.nama}</span></b>
            <span>${subs.length ? `${subs.length} sub level${tutupSub && lOn ? ` · ${tutupSub} ditutup` : ""}` : "Baca & Koreksi dan soal pemahaman"}${b.kosakata ? ` · ${b.kosakata.length} kata` : b.teks ? ` · ${(b.teks.match(/\S+/g) || []).length} kata` : ""}</span></span>
            ${!tOn || !lOn ? '<span class="lencana buruk">ditutup</span>' : ""}<span class="tk-panah" aria-hidden="true"></span></summary><div class="tk-isi">
          <div class="lv-alat"><button class="garis kecil" data-contoh="${esc(b.id)}">Contoh</button><button class="kecil" data-coba="${esc(b.id)}" title="Kerjakan level ini seperti siswa">Coba</button>
            <span class="tumbuh"></span>${admin ? `<button class="garis kecil ubah" data-level-aktif="${esc(b.id)}" ${tOn ? "" : "disabled"}>${lOn ? "Tutup level ini" : "Buka level ini"}</button>` : ""}</div>
          <div class="contoh hidden" id="c-${esc(b.id)}"></div>
          ${subs.map(([nama, ikon], k) => { const n = k + 1, sOn = subOn(m, b, n);
            return `<div class="lv-baris${sOn ? "" : " tutup"}"><span class="no">Sub ${n}</span><span class="ik-sub" aria-hidden="true">${ikon}</span><span class="kt">${esc(nama)}${KET_SUB[nama] ? `<small class="redup"> · ${esc(KET_SUB[nama])}</small>` : ""}</span>
              ${!sOn && lOn && tOn ? '<span class="lencana buruk" title="Dilewati siswa yang memakai tahapan umum; Tahapan Khusus tidak terpengaruh">ditutup</span>' : ""}
              <button class="garis kecil" data-coba="${esc(b.id)}" data-coba-sub="${n}" title="Kerjakan sub level ini seperti siswa">Coba</button>
              ${admin ? `<button class="garis kecil" data-sub-aktif="${esc(b.id)}|${n}" ${lOn && tOn ? "" : "disabled"}>${sOn ? "Tutup" : "Buka"}</button>` : ""}</div>`; }).join("")}
        </div></details>`;
      }).join("")}</div>`;
  }).join("");
  const tog = (arr, v) => { const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); return i < 0; };
  $("t-tingkat").querySelectorAll("[data-tahap-aktif]").forEach((b) => b.onclick = () => {
    const mm = salinMati(), no = +b.dataset.tahapAktif, tutup = tog(mm.tahap, no);
    if (tutup && !confirm(`Tutup Tahap ${no} untuk tahapan umum?\n\nSiswa yang memakai tahapan umum tidak lagi melihat level di tahap ini. Tahapan Khusus tidak terpengaruh. Kemajuan siswa tetap tersimpan.`)) return;
    simpanMati(mm, tutup ? `Tahap ${no} ditutup untuk tahapan umum` : `Tahap ${no} dibuka`);
  });
  $("t-tingkat").querySelectorAll("[data-level-aktif]").forEach((b) => b.onclick = () => {
    const mm = salinMati(), id = b.dataset.levelAktif, tutup = tog(mm.level, id);
    simpanMati(mm, tutup ? `Level "${levelDari(id).judul}" ditutup — dilewati siswa bertahapan umum` : `Level "${levelDari(id).judul}" dibuka`);
  });
  $("t-tingkat").querySelectorAll("[data-sub-aktif]").forEach((b) => b.onclick = () => {
    const mm = salinMati(), [id, n] = b.dataset.subAktif.split("|"), arr = mm.sub[id] || (mm.sub[id] = []), tutup = tog(arr, +n);
    if (!arr.length) delete mm.sub[id];
    const bb = levelDari(id);
    if (tutup && subDipakaiM(mm, bb).length === 0 && !confirm("Semua sub level di level ini akan tertutup, sehingga levelnya ikut tidak dipakai di tahapan umum. Lanjutkan?")) return;
    simpanMati(mm, `${namaSub(bb, +n)} ${tutup ? "ditutup" : "dibuka"} untuk tahapan umum`);
  });
  $("t-tingkat").querySelectorAll("[data-coba]").forEach((b) => b.onclick = () => {
    const w = window.open(`index.html#coba=${encodeURIComponent(b.dataset.coba)}${b.dataset.cobaSub ? "/" + b.dataset.cobaSub : ""}`, "_blank");
    if (!w) toast("Peramban memblokir tab baru. Izinkan pop-up untuk halaman ini.");
  });
  $("t-tingkat").querySelectorAll("[data-contoh]").forEach((b) => {
    b.onclick = () => muatContoh(b);
    const box = $(`c-${b.dataset.contoh}`);
    box.onchange = (e) => {
      if (e.target.matches("[data-ct-jawab]")) box.classList.toggle("tanpa-jawab", !e.target.checked);
      if (e.target.matches("[data-ct-layar]")) e.target.checked ? bukaLayarContoh(box) : tutupLayarContoh();
    };
  });
}

/* Contoh isi level: kosakata (arti disembunyikan sampai "Tampilkan Jawaban"), pola kalimat (kalimat rumpang dari
   pola.js), atau bacaan beserta soalnya (soal.js). "Contoh lain" mengambil soal/kalimat acak yang lain. */
const acak = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const HURUF = "ABCDE";
function contohIsi(b) {
  const jwb = (isi) => `<span class="ct-jwb">${isi}</span>`;
  if (b.kosakata) return `<div class="ct-kata">${acak(b.kosakata).slice(0, 12).map(([kata, arti, cth, cthArti]) =>
    `<div class="ct-item"><b>${esc(kata)}</b>${jwb(`<span class="k">${esc(arti)}</span>`)}${cth ? `<i>${esc(cth)}</i>${jwb(`<span class="redup kecil">${esc(cthArti || "")}</span>`)}` : ""}</div>`).join("")}</div>`;
  if (b.pola) {
    const gen = window.POLA_GEN && window.POLA_GEN[b.id], soal = gen ? Array.from({ length: 10 }, () => gen()) : [];
    return `<div class="ct-teks"><b>${esc(b.pola)}</b>${b.catatan ? `\n${esc(b.catatan)}` : ""}</div>
      <div class="ct-label">Contoh kalimat</div><div class="ct-soal-daftar">${soal.map((s) => `<div class="ct-item"><span>${esc(s.pre)} <b>____</b> ${esc(s.post)}</span>
        <span class="ct-opsi">${acak([s.kunci, ...(s.salah || [])]).map((o) => `<span class="${o === s.kunci ? "k" : ""}">• ${esc(o)}</span>`).join("")}</span>
        <span class="ct-bahas">${esc(s.id || "")}${s.alasan ? " — " + esc(s.alasan) : ""}</span></div>`).join("")}</div>`;
  }
  const pg = [...(soalDari(b) || []), ...((window.SOAL_UJIAN || {})[b.id] || []), ...((window.SOAL_UJIAN_2 || {})[b.id] || [])].filter((s) => s && s.t && s.p);
  const bs = (window.SOAL_BS || {})[b.id] || [];
  return `<div class="ct-teks">${esc(b.teks || "")}</div>
    ${pg.length ? `<div class="ct-label">Soal pilihan ganda (${Math.min(6, pg.length)} dari ${pg.length})</div><div class="ct-soal-daftar">${acak(pg).slice(0, 6).map((s) => `<div class="ct-item"><b>${esc(s.t)}</b>
      <span class="ct-opsi">${s.p.map((o, i) => `<span class="${i === s.j ? "k" : ""}">${HURUF[i]}. ${esc(o)}</span>`).join("")}</span>${s.b ? `<span class="ct-bahas">${esc(s.b)}</span>` : ""}</div>`).join("")}</div>` : ""}
    ${bs.length ? `<div class="ct-label">Benar atau salah</div><div class="ct-soal-daftar">${acak(bs).slice(0, 4).map(([p, benar, alasan]) => `<div class="ct-item"><span>${esc(p)}</span>
      <span class="ct-opsi"><span class="${benar ? "k" : ""}">• Benar</span><span class="${benar ? "" : "k"}">• Salah</span></span>${alasan ? `<span class="ct-bahas">${esc(alasan)}</span>` : ""}</div>`).join("")}</div>` : ""}`;
}
function muatContoh(b) {
  const lv = levelDari(b.dataset.contoh), box = $(`c-${lv.id}`);
  const jawab = !!box.querySelector("[data-ct-jawab]:checked"), layar = !!box.querySelector("[data-ct-layar]:checked");
  box.innerHTML = `<div class="ct-alat"><label class="cek"><input type="checkbox" data-ct-jawab${jawab ? " checked" : ""}> Tampilkan Jawaban</label>
    <label class="cek"><input type="checkbox" data-ct-layar${layar ? " checked" : ""}> Mode Layar Penuh</label>
    <button class="garis kecil" data-ct-tutup title="Lipat contoh">Tutup contoh ▲</button></div><div class="contoh-isi">${contohIsi(lv)}</div>`;
  box.classList.toggle("tanpa-jawab", !jawab);
  box.classList.remove("hidden"); b.textContent = "Contoh lain";
  box.querySelector("[data-ct-tutup]").onclick = () => { if (CT.box === box) tutupLayarContoh(); box.classList.add("hidden"); box.innerHTML = ""; b.textContent = "Contoh"; };
  if (CT.box === box) isiLayarContoh();
}
const CT = { box: null };
function bukaLayarContoh(box) {
  const b = levelDari(box.id.slice(2));
  CT.box = box;
  $("ctl-judul").textContent = b ? b.judul : "Contoh";
  $("ctl-ket").textContent = b ? `Tahap ${b.tahap} · Level ${nomorLevel(b)} · ${jenisLevel(b).nama}` : "";
  $("ct-layar").classList.remove("hidden"); document.body.classList.add("ct-terkunci");
  isiLayarContoh();
  history.pushState({ ctLayar: true }, "");
  if ($("ct-layar").requestFullscreen) $("ct-layar").requestFullscreen().catch(() => {});
  $("ctl-tutup").focus();
}
function isiLayarContoh() {
  const jawab = !!CT.box.querySelector("[data-ct-jawab]:checked");
  $("ctl-jawab").checked = jawab;
  $("ctl-isi").className = "ctl-isi ct-baca" + (jawab ? "" : " tanpa-jawab");
  $("ctl-isi").innerHTML = CT.box.querySelector(".contoh-isi").innerHTML;
}
function tutupLayarContoh() {
  if (!CT.box) return;
  const box = CT.box; CT.box = null;
  $("ct-layar").classList.add("hidden"); document.body.classList.remove("ct-terkunci");
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  if (history.state && history.state.ctLayar) history.back();
  const c = box.querySelector("[data-ct-layar]"); if (c) { c.checked = false; box.scrollIntoView({ block: "center" }); c.focus(); }
}
$("ctl-tutup").onclick = $("ctl-kembali").onclick = tutupLayarContoh;
$("ctl-lain").onclick = () => CT.box && muatContoh(document.querySelector(`[data-contoh="${CSS.escape(CT.box.id.slice(2))}"]`));
$("ctl-jawab").onchange = (e) => {
  const c = CT.box && CT.box.querySelector("[data-ct-jawab]");
  if (c) { c.checked = e.target.checked; CT.box.classList.toggle("tanpa-jawab", !c.checked); }
  $("ctl-isi").classList.toggle("tanpa-jawab", !e.target.checked);
};
addEventListener("popstate", tutupLayarContoh);
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && CT.box) tutupLayarContoh(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && CT.box) tutupLayarContoh(); });

/* ----------------------------------------------------------- Pengaturan Umum (hanya admin yang mengubah) */
const IKON = {
  layar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
  perisai: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.1 7.5 9.5 4.3-1.4 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/></svg>',
  tangga: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4v-4h4v-4h4V8h4"/><path d="M16 4h4v4"/></svg>',
  sampah: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
  jam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg>',
};
const SEKSI = [
  { ikon: "layar", judul: "Halaman Latihan", ket: "Siapa yang boleh masuk dan apa yang dilihat siswa.", baris: [
    { k: "mandiri", jenis: "ya", l: "Latihan mandiri di luar sesi kelas", s: "Bila dimatikan, siswa hanya bisa masuk saat guru membuka sesi rombelnya (dengan kode akses).", on: "Boleh", off: "Hanya saat sesi" },
    { k: "tampilJawaban", jenis: "ya", l: "Tampilkan jawaban benar saat siswa salah", s: "Beserta penjelasannya. Bila dimatikan, siswa hanya diberi tahu jawabannya belum tepat.", on: "Ditampilkan", off: "Disembunyikan" },
    { k: "bilaSalah", jenis: "pilih", l: "Bila jawaban salah", s: "Berlaku untuk setiap nomor di sub level yang sedang dikerjakan.",
      pilih: [["akhir", "Diulang di akhir sesi", "Soal yang salah muncul lagi (dengan soal lain) setelah nomor terakhir"], ["ulang", "Diulang di nomor itu sampai benar", "Soal pengganti di nomor yang sama; nomor maju hanya bila benar"], ["lanjut", "Maju terus", "Setiap nomor dijawab sekali, tidak diulang"]] },
  ] },
  { ikon: "perisai", judul: "Pengawasan keluar halaman", ket: "Seperti Matematika Dasar dan Tryout: saat sesi kelas, setiap kali siswa meninggalkan halaman latihan, alarm berbunyi (dan HP bergetar), muncul peringatan, dan kejadiannya dicatat.", baris: [
    { k: "maks_keluar", jenis: "angka", satuan: "kali", maks: 20, l: "Batas keluar halaman", s: "Saat batas tercapai, latihan dikunci sampai dibuka guru. 0 = tanpa batas (tetap dicatat)." },
    { k: "toleransi_keluar", jenis: "angka", satuan: "detik", maks: 120, l: "Abaikan keluar yang lebih singkat dari", s: "Mis. notifikasi diketuk atau telepon ditolak: hanya dicatat, tidak dihitung." },
    { k: "lama_keluar", jenis: "angka", satuan: "detik", maks: 600, l: "Keluar lebih lama dari ini langsung dikunci", s: "Walau batas keluar belum tercapai (mis. siswa keluar mencari jawaban). Bawaan 30 detik, 0 = mati. Setiap 3 kali keluar singkat juga dihitung 1 kali keluar." },
    { k: "kode_buka", jenis: "kode", l: "Kode buka kunci", s: "Diketik guru di perangkat siswa yang terkunci. Kosong = kode akses sesi atau PIN guru/admin." },
    { k: "wajib_apk", jenis: "ya", l: "Wajib Aplikasi Siswa saat sesi kelas", s: "Bila wajib, siswa hanya bisa masuk sesi kelas dari Aplikasi Siswa (HP Android, versi 0.7 ke atas) atau Safe Exam Browser (laptop Windows/Mac dan iPhone): layar disematkan dan tangkapan layar diblokir. Dari Chrome/peramban biasa ditolak dengan tautan unduh. Latihan mandiri tetap bebas. Nyalakan setelah sebagian besar siswa memasang aplikasinya; bisa juga khusus per rombel lewat Pengaturan &amp; Tahapan Khusus.", on: "Wajib", off: "Boleh peramban biasa" },
  ], catatan: "Hanya berlaku saat sesi kelas; latihan mandiri tidak diawasi. Kunci tetap berlaku walau siswa keluar lalu masuk lagi, sampai dibuka atau sesinya habis. Guru bisa membedakan batas ini per rombel lewat <b>Pengaturan &amp; Tahapan Khusus</b>, dan membuka kunci dari <b>Sesi Kegiatan</b>." },
  { ikon: "tangga", judul: "Aturan naik sub level", ket: "Kapan siswa tuntas satu sub level dan apa syarat sebelum mulai.", baris: [
    { k: "jumlahSoal", jenis: "angka", satuan: "soal", min: 5, maks: 50, l: "Jumlah soal per sub level", s: "Bawaan 10. Sub level lulus bila nilainya paling sedikit 80%." },
    { k: "batasSalah", jenis: "angka", satuan: "kali", maks: 50, l: "Batas salah per sub level", s: "Lebih dari batas ini, sub level diulang dari nomor 1 dengan soal lain. 0 = tanpa batas." },
    { k: "harusDengar", jenis: "ya", l: "Dengarkan teks dulu sebelum sub level pertama", s: "Teks level dibacakan sampai selesai lebih dulu. Tanpa Dengar: tombol ▶ Dengarkan (serta pilihan kecepatan dan suara) tidak tampil di halaman level.", on: "Harus Dengar", off: "Tanpa Dengar" },
    { k: "harusBaca", jenis: "ya", l: "Baca teks dulu sebelum sub level pertama", s: "Siswa membaca keras teks level (Baca & Koreksi) sampai akurasi minimal. Tanpa Baca: tombol 🎤 Baca & Koreksi tidak tampil di halaman level.", on: "Harus Baca", off: "Tanpa Baca" },
    { k: "syaratBaca", jenis: "angka", satuan: "%", min: 50, maks: 100, l: "Akurasi membaca minimal", s: "Dipakai bila Harus Baca." },
    { k: "urut", jenis: "ya", l: "Urutan level", s: "Berurutan (bawaan, seperti Literasi Indonesia): siswa hanya melihat level yang sedang dikerjakan, yaitu level pertama di tahapannya yang belum tuntas; level lain tampil di peta untuk dilihat saja. Bebas: siswa memilih level dari daftar. Latihan mandiri \"Bebas memilih materi\" selalu Bebas.", on: "Berurutan", off: "Bebas" },
    { k: "terjemahan", jenis: "ya", l: "Terjemahan di halaman materi", s: "Arti kata dan arti kalimat bahasa Indonesia di halaman level. Tanpa terjemahan: siswa tidak melihat artinya, sehingga soal sub level yang menanyakan arti benar-benar menilai kosakatanya.", on: "Ada terjemahan", off: "Tanpa terjemahan" },
  ] },
  { ikon: "jam", judul: "Sesi", ket: "Lama bawaan sesi kelas dan lama satu kali latihan mandiri.", baris: [
    { k: "durasi_menit", jenis: "angka", satuan: "menit", min: 15, maks: 720, l: "Lama satu sesi", s: "Lama bawaan saat guru membuka sesi kelas di Sesi Kegiatan (paling lama 300 menit; bisa diganti saat membuka), dan lama satu kali latihan mandiri (15–720 menit). Waktu dihitung ulang setiap siswa menyimpan kemajuan; setelah tidak aktif selama itu, siswa diminta masuk lagi dengan NISN. Kemajuannya tetap tersimpan." },
  ], catatan: "Rombel yang memakai profil aturan berisi <b>Lama satu sesi</b> memakai nilai profilnya sebagai lama bawaan sesi kelas." },
];
const SEMUA_ATUR = SEKSI.flatMap((s) => s.baris);
function ringkasAtur(a) {
  const c = (kls, l, v) => `<span class="chip ${kls}"><i></i>${l}: <b>${esc(v)}</b></span>`;
  $("atur-ringkas").innerHTML = [
    c(a.mandiri ? "on" : "off", "Latihan mandiri", a.mandiri ? "boleh" : "hanya saat sesi"),
    c(a.maks_keluar > 0 ? "on" : "", "Batas keluar", a.maks_keluar > 0 ? `${a.maks_keluar}×` : "tanpa batas"),
    c("info", "Soal per sub level", `${a.jumlahSoal} soal`),
    c("info", "Bila salah", ({ akhir: "diulang di akhir", ulang: "diulang sampai benar", lanjut: "maju terus" })[a.bilaSalah] || a.bilaSalah),
    c("info", "Sesi", `${a.durasi_menit} menit`),
  ].join("");
}
function kendaliAtur(x, a, boleh) {
  const dis = boleh ? "" : "disabled";
  if (x.jenis === "ya") return `<label class="saklar"><span class="teks" data-teks="${x.k}">${a[x.k] ? x.on : x.off}</span>
    <input type="checkbox" role="switch" data-k="${x.k}" ${a[x.k] ? "checked" : ""} ${dis} aria-label="${esc(x.l)}"><span class="jalur"></span></label>`;
  if (x.jenis === "angka") return `<div class="grup"><input type="number" inputmode="numeric" min="${x.min || 0}" max="${x.maks}" step="1" data-k="${x.k}" value="${a[x.k]}" ${dis} aria-label="${esc(x.l)}"><span class="satuan">${x.satuan}</span></div>`;
  if (x.jenis === "kode") return `<div class="grup kode"><input type="text" maxlength="20" autocomplete="off" spellcheck="false" data-kode="${x.k}" value="${esc(a[x.k] || "")}" placeholder="Tidak dipakai" ${dis} aria-label="${esc(x.l)}"><button class="gelap kecil" data-simpan="${x.k}" ${dis}>Simpan</button></div>`;
  return `<div class="pilihan" role="radiogroup" aria-label="${esc(x.l)}">${x.pilih.map(([v, t, k]) =>
    `<label><input type="radio" name="r-${x.k}" value="${v}" data-k="${x.k}" ${a[x.k] === v ? "checked" : ""} ${dis}><span><b>${esc(t)}</b><span>${esc(k)}</span></span></label>`).join("")}</div>`;
}
async function muatAtur() {
  try { G.umum = (await rpc("er_guru_masuk", { p_pin: PIN })).umum; } catch (e) { /* pakai yang ada */ }
  gambarAtur();
}
function gambarAtur() {
  const a = Object.assign({}, BAWAAN, G.umum || {}), boleh = PERAN === "admin";
  $("atur-ket").innerHTML = boleh
    ? `Berlaku untuk <b>semua rombel</b>, kecuali yang diatur guru di <a href="#" id="ke-khusus">Pengaturan &amp; Tahapan Khusus</a> (untuk seluruh rombelnya atau siswa tertentu). Setiap perubahan langsung tersimpan.`
    : `Diatur admin untuk <b>semua rombel</b>; di sini Anda hanya dapat melihatnya. Untuk aturan atau tahapan rombel Anda, termasuk batas keluar halaman, gunakan <a href="#" id="ke-khusus">Pengaturan &amp; Tahapan Khusus</a>.`;
  $("ke-khusus").onclick = (e) => { e.preventDefault(); bukaTab("jalur"); };
  ringkasAtur(a);
  $("f-atur").innerHTML = SEKSI.map((sx) => `<section class="kartu seksi">
      <div class="seksi-kepala"><span class="seksi-ikon" aria-hidden="true">${IKON[sx.ikon]}</span><div><h2>${sx.judul}</h2><p>${sx.ket}</p></div></div>
      ${sx.baris.map((x) => `<div class="atur-baris ${x.jenis === "pilih" ? "susun" : ""}">
        <div class="l"><b>${x.l}</b><span>${x.s}</span></div>
        <div class="kendali"><span class="ok-simpan" data-ok="${x.k}">✓ Tersimpan</span>${kendaliAtur(x, a, boleh)}</div></div>`).join("")}
      ${sx.catatan ? `<p class="catatan-seksi"><span>${sx.catatan}</span></p>` : ""}
    </section>`).join("");
  const tandai = (k) => { const ok = $("f-atur").querySelector(`[data-ok="${k}"]`); if (!ok) return; ok.classList.add("show"); clearTimeout(ok._t); ok._t = setTimeout(() => ok.classList.remove("show"), 2200); };
  const simpan = async (k, v) => {
    const x = SEMUA_ATUR.find((y) => y.k === k);
    try {
      G.umum = await rpc("er_set_umum", { p_pin: PIN, p_v: { [k]: v } });
      const b = Object.assign({}, BAWAAN, G.umum);
      ringkasAtur(b);
      const t = $("f-atur").querySelector(`[data-teks="${k}"]`); if (t) t.textContent = b[k] ? x.on : x.off;
      if (x.jenis === "kode") $("f-atur").querySelector(`[data-kode="${k}"]`).value = b[k] || "";
      tandai(k);
      toast(x.jenis === "kode" ? (b[k] ? `${x.l}: ${b[k]}` : `${x.l} tidak dipakai`) : "Tersimpan: " + x.l);
    } catch (e) { toast(e.message); gambarAtur(); }
  };
  $("f-atur").querySelectorAll("[data-k]").forEach((el) => el.onchange = () => {
    const x = SEMUA_ATUR.find((y) => y.k === el.dataset.k);
    if (x.jenis === "angka") {
      const n = Number(el.value);
      if (el.value === "" || !Number.isInteger(n) || n < (x.min || 0) || n > x.maks) { toast(`${x.l}: isi ${x.min || 0}–${x.maks}`); el.value = a[x.k]; return; }
      return simpan(x.k, n);
    }
    simpan(x.k, x.jenis === "ya" ? el.checked : el.value);
  });
  $("f-atur").querySelectorAll("[data-simpan]").forEach((b) => {
    const inp = $("f-atur").querySelector(`[data-kode="${b.dataset.simpan}"]`);
    b.onclick = () => simpan(b.dataset.simpan, inp.value.trim().toUpperCase());
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") b.click(); });
  });
}

/* ----------------------------------------------------------- Rekapitulasi perkembangan kelas (22 Okt 2026)
   Pola sama dengan Matdas (RENCANA_REKAP_PERKEMBANGAN.md). Angka per periode dari er_rekap_periode (server mengunci
   rentang di dalam semester berjalan); posisi siswa pada jalur bacaan dihitung di sini dengan lengkapi() dari er_rekap,
   supaya sama dengan Per Siswa. Lintasan = tahap (semua bacaan, urutan bacaan.js). */
const isoTgl = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
let RK_PER = { kunci: "7" }, RK_SMT = null, RK_PADA = 0, RK_KUNCI = "";
try { const v = JSON.parse(localStorage.getItem("er_rekap_periode") || "null"); if (v && v.kunci) RK_PER = v; } catch (e) { /* bawaan 7 hari */ }
function rkRentang() {
  const kini = new Date(), mundur = (n) => { const d = new Date(kini); d.setDate(d.getDate() - n); return isoTgl(d); };
  if (RK_PER.kunci === "7") return { dari: mundur(6), sampai: isoTgl(kini), label: "7 hari terakhir" };
  if (RK_PER.kunci === "30") return { dari: mundur(29), sampai: isoTgl(kini), label: "30 hari terakhir" };
  if (RK_PER.kunci === "smt") return { dari: "1900-01-01", sampai: isoTgl(kini), label: "semester ini" };
  return { dari: RK_PER.dari, sampai: RK_PER.sampai, label: "" };
}
function rkTombol() { document.querySelectorAll("[data-rkper]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.rkper === RK_PER.kunci))); }
function rkSimpan() { try { localStorage.setItem("er_rekap_periode", JSON.stringify(RK_PER)); } catch (e) { /* tidak diingat */ } }
// jalur bacaan: tahap sebagai lintasan; posisi = urutan bacaan
function rkJalur() {
  const B = window.BACAAN;
  return window.TAHAP.map((t) => { const L = B.filter((b) => b.tahap === t.no); return L.length ? { kode: "T" + t.no, nama: `Tahap ${t.no} · ${t.nama}`, n_level: L.length, awal: B.indexOf(L[0]) + 1 } : null; }).filter(Boolean);
}
function rkPosisi(D, rows) {
  const B = window.BACAAN, peta = new Map(rows.map((r) => [r.nisn, r]));
  D.total = B.length; D.jalur = rkJalur();
  D.siswa.forEach((s) => {
    const r = peta.get(s.nisn); if (!r || !pernahMulai(r)) return;
    const k = lengkapi(r);
    if (k.selesai) { s.selesai = true; s.tingkat = "selesai"; s.lewat = B.length; return; }
    if (!k.posisi) return;
    s.tingkat = "T" + k.posisi.tahap; s.lewat = B.indexOf(k.posisi); s.level = nomorLevel(k.posisi);
    s.nama_tingkat = `Tahap ${k.posisi.tahap}`; s.posisi_teks = `Tahap ${k.posisi.tahap} · Level ${nomorLevel(k.posisi)}: ${k.posisi.judul}`;
  });
  D.macet = (D.macet || []).map((m) => { const b = B.find((x) => x.id === m.level); return { ...m, label: `${b ? b.judul : m.level} · sub ${m.sub}` }; });
}
async function muatRekap(bilaLama) {
  const k = $("pil-kelas").value, r = rkRentang(), kunci = [k, r.dari, r.sampai].join("|"), isi = $("rk-isi");
  if (bilaLama === true && kunci === RK_KUNCI && Date.now() - RK_PADA < 60000) return;
  if (isi.querySelector(".rk")) isi.style.opacity = ".5"; else isi.innerHTML = '<p class="redup">Memuat…</p>';
  try {
    const [D, rows] = await Promise.all([rpc("er_rekap_periode", { p_pin: PIN, p_kelas: pilKel() || null, p_dari: r.dari, p_sampai: r.sampai }), pilKel() ? rpc("er_rekap", { p_pin: PIN, p_kelas: k }) : null]);
    if ($("pil-kelas").value !== k) return;   // rombel sudah diganti selama memuat
    RK_SMT = D.semester; RK_PADA = Date.now(); RK_KUNCI = kunci; D.label = r.label;
    const tk = pilTingkat();   // satu tingkat: perbandingan rombel tingkat itu saja
    if (tk) D.kelompok = (D.kelompok || []).filter((x) => tingkatSiswa({ kelas: x.kelompok }) === tk);
    const tg = (x, thn) => new Date(x + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", ...(thn ? { year: "numeric" } : {}) });
    $("rk-ket-periode").innerHTML = `Periode: <b>${tg(D.dari)} – ${tg(D.sampai, true)}</b> (${D.hari} hari)` +
      (D.dipotong && RK_PER.kunci !== "smt" ? " · <b>dipotong di awal semester</b>" : "") +
      (RK_PER.kunci === "smt" ? ` · semester ${esc(D.semester.nama)}` : D.lalu ? ` · dibandingkan dengan ${tg(D.lalu.dari)} – ${tg(D.lalu.sampai)}${D.lalu.hari < D.hari ? " (dipotong di awal semester)" : ""}` : " · belum ada pembanding (awal semester)");
    const opsi = { satuan: "kegiatan", kelompokLbl: "rombel", target: TUNTAS, nilaiRata: true,
      macetKet: "Sub-kegiatan yang dicoba 3 kali atau lebih dalam 30 hari tanpa pernah mencapai nilai 80 (sama dengan label Macet di Per Siswa)." };
    if (pilKel()) { rkPosisi(D, rows || []); REKAP_KELAS.rapor(isi, D, { ...opsi, bukaSiswa: (n) => bukaSiswa(n) }); }
    else REKAP_KELAS.banding(isi, D, { ...opsi, bukaKelompok: (g) => { $("pil-kelas").value = g; tandaiKelompok(); muatKelas(); muatRekap(); } });
  } catch (e) { isi.innerHTML = `<p class="buruk-teks">Gagal memuat rekapitulasi: ${esc(e.message)}</p>`; }
  finally { isi.style.opacity = ""; }
}
document.querySelectorAll("[data-rkper]").forEach((b) => b.onclick = () => {
  const k = b.dataset.rkper, form = $("rk-tgl");
  if (k === "pilih") {
    const buka = form.classList.contains("hidden"); form.classList.toggle("hidden", !buka); b.setAttribute("aria-expanded", String(buka));
    if (buka) { const r = rkRentang(), dr = RK_SMT && r.dari < RK_SMT.dari ? RK_SMT.dari : r.dari;
      $("rk-dari").value = dr; $("rk-sampai").value = r.sampai;
      if (RK_SMT) ["rk-dari", "rk-sampai"].forEach((id) => { $(id).min = RK_SMT.dari; $(id).max = RK_SMT.sampai; });
      $("rk-tgl-pesan").textContent = "Tanggal terisi periode yang sedang tampil; ubah salah satunya lalu tekan Terapkan."; $("rk-dari").focus(); }
    return;
  }
  form.classList.add("hidden"); document.querySelector('[data-rkper="pilih"]').setAttribute("aria-expanded", "false");
  RK_PER = { kunci: k }; rkTombol(); rkSimpan(); muatRekap();
});
$("rk-tgl").onsubmit = (e) => {
  e.preventDefault(); const d = $("rk-dari").value, z = $("rk-sampai").value, pesan = $("rk-tgl-pesan");
  if (!d || !z) { pesan.textContent = "Isi tanggal Dari dan Sampai."; return; }
  if (z < d) { pesan.textContent = "Tanggal Sampai harus sesudah tanggal Dari."; $("rk-sampai").focus(); return; }
  if (RK_SMT && (d < RK_SMT.dari || z > RK_SMT.sampai)) {
    const tg = (x) => new Date(x + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
    pesan.textContent = `Pilih tanggal di dalam semester ${RK_SMT.nama} (${tg(RK_SMT.dari)} – ${tg(RK_SMT.sampai)}). Semester lalu ada di halaman Arsip; semester berikutnya belum dimulai.`; return;
  }
  RK_PER = { kunci: "pilih", dari: d, sampai: z }; rkTombol(); rkSimpan();
  $("rk-tgl").classList.add("hidden"); document.querySelector('[data-rkper="pilih"]').setAttribute("aria-expanded", "false"); muatRekap();
};
rkTombol();

/* ----------------------------------------------------------- Perkembangan Siswa: Per Siswa / Per Rombel */
let SUB_TAB = "rekap";
document.querySelectorAll(".subtab [data-sub]").forEach((b) => b.onclick = () => bukaSub(b.dataset.sub));
/* ---------- Pantau Latihan Mandiri per rombel (4 Nov 2026, seperti Matdas) ----------
   Periode dikunci server di dalam semester berjalan. Posisi dihitung di sini dari kemajuan (aturan tuntas sama dengan app.js). */
let PM = null, PM_PER = { kunci: "7" };
function pmRentang() {
  const kini = new Date(), mundur = (n) => { const d = new Date(kini); d.setDate(d.getDate() - n); return isoTgl(d); };
  if (PM_PER.kunci === "7") return { dari: mundur(6), sampai: isoTgl(kini) };
  if (PM_PER.kunci === "30") return { dari: mundur(29), sampai: isoTgl(kini) };
  if (PM_PER.kunci === "smt") return { dari: "1900-01-01", sampai: isoTgl(kini) };
  return { dari: PM_PER.dari, sampai: PM_PER.sampai };
}
/* 10 Nov 2026 (seperti Matdas): "Semua rombel" dan "Semua tingkat …" juga bisa (dulu hanya satu rombel, sehingga saringan tampak
   tidak bekerja). Server tetap dipanggil per rombel (er_pantau_mandiri, hak rombel diperiksa di server), paling banyak 4 sekaligus,
   lalu digabung dengan kolom Rombel. */
const pmRombelDipilih = () => { const k = $("pil-kelas").value, t = pilTingkat();
  if (t) return G.rombel.filter((x) => String(tingkatSiswa(x)) === t).map((x) => x.kelas);
  return k ? [k] : G.rombel.map((x) => x.kelas); };
async function pmAmbilSemua(daftar, r) {
  const hasil = new Array(daftar.length); let i = 0;
  const kerja = async () => { while (i < daftar.length) { const n = i++;
    hasil[n] = await rpc("er_pantau_mandiri", { p_pin: PIN, p_kelas: daftar[n], p_dari: r.dari, p_sampai: r.sampai }); } };
  await Promise.all(Array.from({ length: Math.min(4, daftar.length) }, kerja));
  if (hasil.length === 1) return hasil[0];
  const sama = (f) => hasil.every((d) => f(d) === f(hasil[0]));
  return { ...hasil[0], gabungan: true, kelas: pilTingkat() ? `Semua tingkat ${pilTingkat()}` : "Semua rombel", n_rombel: hasil.length,
    tahapan: sama((d) => d.tahapan && d.tahapan.id) ? hasil[0].tahapan : null, pilihan: sama((d) => d.pilihan) ? hasil[0].pilihan : "campur",
    siswa: hasil.flatMap((d, n) => d.siswa.map((x) => ({ ...x, rombel: daftar[n] }))) };
}
async function muatPantau(diam) {
  const k = $("pil-kelas").value, t = $("pm-tabel"), r = pmRentang(), daftar = pmRombelDipilih();
  if (!daftar.length) { PM = null; $("pm-ubin").innerHTML = ""; $("pm-periode").textContent = "";
    t.innerHTML = '<tbody><tr><td class="kosong-data">Belum ada rombel untuk dipantau.</td></tr></tbody>'; return; }
  if (diam !== true) t.innerHTML = `<tbody><tr><td class="kosong-data">Memuat${daftar.length > 1 ? ` ${daftar.length} rombel` : ""}…</td></tr></tbody>`;
  try { const D = await pmAmbilSemua(daftar, r);
    if ($("pil-kelas").value !== k) return;   // rombel sudah diganti selama memuat
    D.siswa.forEach((s) => { const m = s.tahapan ? { mati: s.tahapan.mati, akhir: s.tahapan.akhir } : { mati: s.pilihan === "sesi" ? matiUmum() : null };
      s.k = mandiriHitung(s.pilihan, s.kemajuan, s.kemajuan_mandiri, m); s.khusus = (s.pilihan || "").startsWith("t:"); s.resmi = s.pilihan === "sesi" ? ringkasKemajuan(s.kemajuan, m.mati, m.akhir) : null; });
    PM = D; gambarPantau(); }
  catch (e) { if (diam !== true) t.innerHTML = `<tbody><tr><td class="kosong-data">Gagal memuat: ${esc(e.message)}</td></tr></tbody>`; }
}
const pmStatus = (r) => r.online ? { t: "Sedang berlatih", c: "baik" }
  : r.khusus && r.k.selesai ? { t: "Tahapan selesai", c: "baik" }
  : r.khusus && r.k.mulai ? { t: "Sedang di tahapan", c: "biru" }
  : r.khusus ? { t: "Belum mulai tahapan", c: "emas" }
  : r.n_hasil ? { t: "Berlatih dalam periode", c: "biru" }
  : r.terakhir ? { t: "Tidak berlatih dalam periode", c: "" } : { t: "Belum pernah berlatih", c: "" };
const pmSaring = (r, v) => !v || (v === "online" ? r.online : v === "belum" ? r.khusus && !r.k.mulai && !r.k.selesai
  : v === "jalan" ? r.khusus && r.k.mulai && !r.k.selesai : v === "selesai" ? r.khusus && r.k.selesai : !r.n_hasil);
const pmPosisi = (r) => r.k.selesai ? "Semua tuntas" : r.k.posisi ? `Tahap ${r.k.posisi.tahap} · Level ${nomorLevel(r.k.posisi)}` : "";
const pmJalur = (r) => r.khusus ? r.tahapan.nama : r.pilihan === "sesi" ? "Lanjut dari sesi" : "Bebas memilih";
function gambarPantau() {
  // Kotak ringkasan mengikuti saringan siswa (9 Nov 2026), sama seperti tabel di bawahnya.
  const D = PM, h = D.tahapan, ada = D.siswa.some((r) => r.khusus), sv = $("pm-saring").value;
  const S = D.siswa.filter((r) => pmSaring(r, sv)), n = (f) => S.filter(f).length;
  const tg = (x, thn) => new Date(x + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", ...(thn ? { year: "numeric" } : {}) });
  $("pm-periode").innerHTML = `Periode: <b>${tg(D.dari)} – ${tg(D.sampai, true)}</b> (${D.hari} hari)` + (D.dipotong && PM_PER.kunci !== "smt" ? " · <b>dipotong di awal semester</b>" : "") +
    (D.gabungan ? ` · <b>${D.n_rombel} rombel</b>` : "") +
    (h ? ` · tahapan mandiri: <b>${esc(h.nama)}</b>` : D.pilihan === "campur" ? " · aturan latihan mandiri berbeda per rombel" : D.pilihan === "bebas" ? " · siswa bebas memilih materi" : D.pilihan === "lama" ? " · aturan lama; ganti di Pengaturan &amp; Tahapan, bagian 3" : " · lanjut dari sesi kegiatan");
  const selesai = n((r) => r.khusus && r.k.selesai), belum = n((r) => r.khusus && !r.k.mulai && !r.k.selesai), diam = n((r) => !r.n_hasil);
  $("pm-ubin").innerHTML = ubinHtml([[S.length, sv ? `siswa sesuai saringan <span class="dari">dari ${D.siswa.length}</span>` : "siswa", "siswa"], [n((r) => r.online), "sedang berlatih", "aktif", "baik"],
    ...(ada ? [[n((r) => r.khusus && r.k.mulai && !r.k.selesai), "sedang di tahapan", "mulai"], [selesai, "tahapan selesai", "level", selesai ? "baik" : "redup-ubin"], [belum, "belum mulai tahapan", "diam", belum ? "emas" : "redup-ubin"]] : []),
    [diam, "tidak berlatih dalam periode", "diam", diam ? "emas" : "redup-ubin"]]);
  const L = S;
  // Tabel bergulir dua arah (10 Nov 2026): judul tetap di atas; No, Nama (dan Rombel bila gabungan) tetap di kiri.
  $("pm-tabel").dataset.beku = D.gabungan ? "3" : "2";
  $("pm-tabel").innerHTML = `<thead><tr><th>No</th><th>Nama</th>${D.gabungan ? "<th>Rombel</th>" : ""}<th>Status</th><th>Posisi mandiri</th><th>Jalur</th><th>Kegiatan</th><th class="angka">Rata-rata</th><th class="angka">Sub lulus</th><th class="angka">Waktu</th><th>Terakhir</th></tr></thead><tbody>` +
    (L.length ? L.map((r, i) => { const st = pmStatus(r);
      return `<tr class="klik" data-n="${esc(r.nisn)}"><td>${i + 1}</td><td><b>${esc(r.nama)}</b></td>${D.gabungan ? `<td>${esc(r.rombel)}</td>` : ""}<td><span class="lencana ringkas ${st.c}">${esc(st.t)}</span></td>
        <td class="posisi">${r.k.selesai ? '<span class="pos-nm">Semua tuntas</span>' : r.k.posisi && (r.k.mulai || r.pilihan === "sesi") ? `<span class="pos-nm">Tahap ${r.k.posisi.tahap}</span><span class="pos-lv">Level ${nomorLevel(r.k.posisi)}</span>` : '<span class="redup">–</span>'}</td>
        <td class="pm-tahap">${r.khusus ? `<div class="maju"><div class="batang"><i style="width:${100 * r.k.levelTuntas / Math.max(1, r.k.level)}%"></i></div><span>${r.k.levelTuntas}/${r.k.level}</span></div>${!h || r.tahapan.id !== h.id ? `<small>${esc(r.tahapan.nama)}</small>` : ""}`
          : r.pilihan === "sesi" ? `Lanjut dari sesi<small>resmi: ${r.resmi.selesai ? "semua tuntas" : r.resmi.posisi && r.resmi.mulai ? `Tahap ${r.resmi.posisi.tahap} · Level ${nomorLevel(r.resmi.posisi)}` : "belum mulai"}</small>` : "Bebas memilih"}</td>
        <td class="pm-sel">${r.hari} hari · ${r.n_hasil} kegiatan</td><td class="angka">${r.rata == null ? "–" : r.rata + "%"}</td><td class="angka">${r.lulus}</td><td class="angka">${r.detik ? lamaTeks(r.detik) : "–"}</td><td>${r.terakhir ? sejakTeks(r.terakhir) : "–"}</td></tr>`; }).join("")
      : `<tr><td colspan="${D.gabungan ? 11 : 10}" class="kosong-data">Tidak ada siswa.</td></tr>`) + "</tbody>";
  $("pm-tabel").querySelectorAll("tr[data-n]").forEach((tr) => tr.onclick = () => bukaSiswa(tr.dataset.n));
}
$("pm-saring").onchange = () => { if (PM) gambarPantau(); };
document.querySelectorAll("[data-pmper]").forEach((b) => b.onclick = () => {
  const k = b.dataset.pmper, form = $("pm-tgl");
  if (k === "pilih") { const buka = form.classList.contains("hidden"); form.classList.toggle("hidden", !buka); b.setAttribute("aria-expanded", String(buka));
    if (buka) { const r = pmRentang(); $("pm-dari").value = PM ? PM.dari : r.dari; $("pm-sampai").value = PM ? PM.sampai : r.sampai; $("pm-dari").focus(); }
    return; }
  form.classList.add("hidden"); document.querySelector('[data-pmper="pilih"]').setAttribute("aria-expanded", "false");
  PM_PER = { kunci: k }; document.querySelectorAll("[data-pmper]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.pmper === k))); muatPantau();
});
$("pm-tgl").onsubmit = (e) => {
  e.preventDefault(); const d = $("pm-dari").value, z = $("pm-sampai").value;
  if (!d || !z) return toast("Isi tanggal Dari dan Sampai.");
  if (z < d) return toast("Tanggal Sampai harus sesudah tanggal Dari.");
  PM_PER = { kunci: "pilih", dari: d, sampai: z }; document.querySelectorAll("[data-pmper]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.pmper === "pilih")));
  $("pm-tgl").classList.add("hidden"); document.querySelector('[data-pmper="pilih"]').setAttribute("aria-expanded", "false"); muatPantau();
};
setInterval(() => { if (SUB_TAB === "mandiri" && PM && !PM.gabungan && !document.hidden && $("pk-mandiri").offsetParent) muatPantau(true); }, 60000);
$("pm-unduh").onclick = (ev) => jalankanUnduh(ev.currentTarget, async () => {
  if (!PM) throw new Error("Pilih rombel dulu.");
  const D = PM, h = D.tahapan, nama = `Pantau_Mandiri_ER_${potongNama(D.kelas)}_${tglBerkas()}.xlsx`;
  await unduhBukuXLSX({ namaBerkas: nama, judulBuku: "Pantau Latihan Mandiri", lembar: [{ nama: "Latihan Mandiri", judul: "Pantau Latihan Mandiri", sub: D.gabungan ? `${D.kelas} (${D.n_rombel} rombel)` : `Rombel ${D.kelas}`,
    info: [["Periode", `${D.dari} s.d. ${D.sampai}`], ["Latihan mandiri", h ? `Tahapan ${h.nama}` : D.pilihan === "campur" ? "Berbeda per rombel" : D.pilihan === "bebas" ? "Bebas memilih materi" : D.pilihan === "lama" ? "Aturan lama" : "Lanjut dari sesi kegiatan"], ["Jumlah siswa", `${D.siswa.length} siswa`]],
    kolom: [{ t: "No", w: 5, rata: "center" }, { t: "Nama", w: 30, tebal: true }, { t: "NISN", w: 13, rata: "center" }, ...(D.gabungan ? [{ t: "Rombel", w: 10, rata: "center" }] : []), { t: "Status", w: 24 }, { t: "Posisi mandiri", w: 22 }, { t: "Jalur", w: 24 }, { t: "Tuntas tahapan", w: 10, rata: "center" },
      { t: "Hari", w: 7, rata: "center" }, { t: "Kegiatan", w: 9, rata: "center" }, { t: "Rata-rata", w: 9, rata: "center", fmt: '0"%"', cf: CF_PERSEN }, { t: "Sub lulus", w: 8, rata: "center" }, { t: "Menit", w: 8, rata: "center" }, { t: "Terakhir aktif", w: 16, rata: "center", fmt: "dd/mm/yyyy hh:mm", size: 9 }],
    baris: D.siswa.map((r, i) => [i + 1, r.nama, r.nisn, ...(D.gabungan ? [r.rombel] : []), pmStatus(r).t, pmPosisi(r), pmJalur(r), r.khusus ? `${r.k.levelTuntas}/${r.k.level}` : "", r.hari, r.n_hasil, r.rata == null ? "" : +r.rata, r.lulus, Math.round(r.detik / 60), waktuXL(r.terakhir)]),
    catatan: ["Latihan tanpa pengawasan guru, terpisah dari kemajuan resmi."] }] });
  return nama;
});
function bukaSub(v) {
  SUB_TAB = v;
  document.querySelectorAll(".subtab [data-sub]").forEach((b) => { b.classList.toggle("on", b.dataset.sub === v); b.setAttribute("aria-selected", String(b.dataset.sub === v)); });
  $("pk-rekap").classList.toggle("hidden", v !== "rekap");
  $("pk-siswa").classList.toggle("hidden", v !== "siswa");
  $("pk-mandiri").classList.toggle("hidden", v !== "mandiri");
  if (v === "mandiri") muatPantau();
  $("pk-peringkat").classList.toggle("hidden", v !== "peringkat"); $("baris-kelas").classList.toggle("hidden", v === "peringkat");
  $("pil-urut").classList.toggle("hidden", v !== "siswa");
  if (v === "rekap") { if (REKAP.length) gambarKelas(); muatPerKelompok(); }   // ringkasan keseluruhan di bawah Rekapitulasi
  if (v === "peringkat") { if (!PRK) muatPeringkat(); else { samakanCakupanRk(); gambarPeringkat(); } }
  if (v === "rekap") muatRekap(true);
}
const selPosisi = (r, L) => !r ? '<td class="posisi"><span class="redup">–</span></td>'
  : `<td class="posisi" title="${esc(L.map((x) => x.nama).join(", "))}"><span class="pos-nm">${esc(lengkapi(r).selesai ? "Tamat" : `Tahap ${lengkapi(r).posisi.tahap}`)}</span>`
    + `<span class="pos-lv">${lengkapi(r).selesai ? "" : `Level ${nomorLevel(lengkapi(r).posisi)} · `}${L.length} siswa</span></td>`;
async function muatPerKelompok() {
  $("t-perkelompok").innerHTML = '<tr><td class="kosong-data">Memuat…</td></tr>';
  let R;
  try { R = await rekapBanyak(null); } catch (e) { $("t-perkelompok").innerHTML = `<tr><td class="kosong-data">${esc(e.message)}</td></tr>`; return; }
  const m = new Map();
  R.forEach((r) => { if (!m.has(r.kelas)) m.set(r.kelas, []); m.get(r.kelas).push(r); });
  const baris = [...m].sort((x, y) => x[0].localeCompare(y[0], "id", { numeric: true })).map(([k, L]) => {
    const mulai = L.filter(pernahMulai), macet = L.filter((r) => r.macet).length, diam = mulai.filter((r) => !aktif7(r)).length, a7 = L.filter(aktif7).length;
    const rata = mulai.length ? mulai.reduce((t, r) => t + lengkapi(r).levelTuntas, 0) / mulai.length : 0;
    const nilai = L.filter((r) => r.rata != null), rn = nilai.length ? Math.round(nilai.reduce((t, r) => t + r.rata, 0) / nilai.length) : null;
    const urut = mulai.filter((r) => lengkapi(r).posisi || lengkapi(r).selesai).sort((a, b) => lengkapi(a).levelTuntas - lengkapi(b).levelTuntas), rendah = urut[0], tinggi = urut[urut.length - 1];
    const sama = (x) => urut.filter((r) => lengkapi(r).levelTuntas === lengkapi(x).levelTuntas);
    const s = G.rombel.find((x) => x.kelas === k), buka = s && s.sesi && sisaSesi(s) > 0;
    return `<tr class="klik" data-kel="${esc(k)}"><td><b>${esc(k)}</b></td><td class="angka">${L.length}</td><td class="angka">${mulai.length}</td><td class="angka">${a7}</td>
      <td class="angka">${rata.toLocaleString("id-ID", { maximumFractionDigits: 1 })}</td>${selPosisi(rendah, rendah ? sama(rendah) : [])}${selPosisi(tinggi, tinggi ? sama(tinggi) : [])}
      <td class="angka">${rn == null ? "–" : rn + "%"}</td>
      <td class="angka">${macet ? `<span class="lencana buruk">${macet}</span>` : '<span class="redup">0</span>'}</td>
      <td class="angka">${diam ? `<span class="lencana emas">${diam}</span>` : '<span class="redup">0</span>'}</td>
      <td>${buka ? `<span class="lencana baik"><span class="titik-on"></span>Dibuka · ${sisaSesi(s)} mnt</span>` : '<span class="redup kecil">Ditutup</span>'}</td></tr>`;
  });
  $("t-perkelompok").innerHTML = `<thead><tr><th>Rombel</th><th class="angka">Siswa</th><th class="angka">Sudah<br>mulai</th><th class="angka">Berlatih<br>7 hari</th>
    <th class="angka">Rata-rata<br>level tuntas</th><th title="Siswa yang paling belakang (sudah mulai)">Posisi<br>terendah</th><th title="Siswa yang paling depan">Posisi<br>tertinggi</th><th class="angka">Rata-rata<br>nilai</th><th class="angka">Macet</th><th class="angka">Tidak<br>aktif</th><th>Sesi<br>latihan</th></tr></thead>
    <tbody>${baris.join("") || '<tr><td colspan="11" class="kosong-data">Tidak ada siswa.</td></tr>'}</tbody>`;
  tandaiKelompok();
  $("t-perkelompok").querySelectorAll("[data-kel]").forEach((tr) => tr.onclick = () => {
    if ([...$("pil-kelas").options].some((o) => o.value === tr.dataset.kel)) $("pil-kelas").value = tr.dataset.kel;
    tandaiKelompok(); muatKelas(); if (SUB_TAB === "rekap") { muatRekap(); $("rk-isi").scrollIntoView({ behavior: "smooth" }); }
  });
}

/* ----------------------------------------------------------- Perkembangan Siswa: Peringkat (12 Okt 2026) */
/* Peringkat satu sekolah, satu angkatan, atau satu rombel (er_peringkat), meniru Matematika Dasar. Server mengirim angka satu
   periode per siswa; level tuntas dihitung di sini dari blob kemajuan + tahapan yang berlaku (lengkapi), sama dengan Per Siswa.
   Guru hanya melihat rombelnya sendiri, admin semua. Kemajuan resmi (sesi kelas), kecuali "Paling rajin latihan mandiri" (m_*). Nilai sama = peringkat sama (1, 2, 2, 4). */
let PRK = null;   // { periode, pilihan, siswa }
const RK_MIN_HARI = 3, RK_MIN_SUB = 10, RK_BELUM = 99999;
const angkaId = (x, d = 1) => Number(x).toLocaleString("id-ID", { maximumFractionDigits: d });
const mulaiRk = (r) => lengkapi(r).mulai || r.hari_total > 0;
const lajuRk = (r) => r.hari ? r.lulus / r.hari : 0;
const sejakLulus = (r) => r.lulus_terakhir ? Math.floor((Date.now() - new Date(r.lulus_terakhir)) / 864e5) : RK_BELUM;
/* Kapan siswa mencapai posisi sekarang = waktu sub level terakhir yang lulus (detik, dibulatkan agar yang benar-benar bersamaan
   tetap sama peringkatnya). Tanpa catatan lulus padahal ada sub level tuntas = lulusnya sebelum rincian diarsipkan → paling dulu. */
const sampaiRk = (r) => r.lulus_terakhir ? Math.floor(Date.parse(r.lulus_terakhir) / 1000) : lengkapi(r).subLulus ? 0 : 9e12;
const posisiRk = (r) => { const k = lengkapi(r); return k.selesai ? "Semua level tuntas" : mulaiRk(r) && k.posisi ? `Tahap ${k.posisi.tahap} · Level ${nomorLevel(k.posisi)}: ${k.posisi.judul}` : "Belum mulai"; };
const periodeRk = () => PRK.periode.kode === "semua" ? "seluruh waktu" : PRK.periode.nama.replace(/^Semester/, "semester");
// ikut = siapa yang diperingkat; banding = urutan tanpa nama (0 = peringkat sama); kolom = kolom tabel yang disorot.
const JENIS_RK = {
  tinggi: { nama: "Level tertinggi", kolom: "level", ikut: mulaiRk,
    banding: (a, b) => lengkapi(b).levelTuntas - lengkapi(a).levelTuntas || lengkapi(b).subLulus - lengkapi(a).subLulus || a.hari_total - b.hari_total || sampaiRk(a) - sampaiRk(b),
    ket: () => "Level tuntas sekarang, lalu sub level lulus. Bila sama, yang sampai dengan lebih sedikit hari berlatih di atas, lalu yang lebih dulu mencapai posisi itu. Tidak bergantung periode." },
  cepat: { nama: "Paling cepat naik", kolom: "lulus", ikut: (r) => r.lulus > 0,
    banding: (a, b) => b.lulus - a.lulus || a.hari - b.hari || a.detik - b.detik,
    ket: (p) => `Banyak sub level berbeda yang lulus (≥ ${TUNTAS}%) selama ${p}. Bila sama, yang memakai lebih sedikit hari lalu lebih sedikit waktu di atas.` },
  laju: { nama: "Laju per hari berlatih", kolom: "laju", ikut: (r) => r.lulus > 0 && r.hari >= RK_MIN_HARI,
    banding: (a, b) => Math.round(100 * lajuRk(b)) - Math.round(100 * lajuRk(a)) || b.lulus - a.lulus,
    ket: (p) => `Sub level lulus dibagi hari berlatih selama ${p}; paling sedikit ${RK_MIN_HARI} hari berlatih agar adil.` },
  rajin: { nama: "Paling rajin", kolom: "hari", ikut: (r) => r.hari > 0,
    banding: (a, b) => b.hari - a.hari || b.n_hasil - a.n_hasil,
    ket: (p) => `Banyak hari berlatih selama ${p}. Bila sama, yang menyelesaikan lebih banyak kegiatan di atas.` },
  // 17 Okt 2026: satu-satunya peringkat dari latihan mandiri (di luar sesi); kemajuan resmi tidak terpengaruh.
  mandiri: { nama: "Paling rajin latihan mandiri", kolom: "mandiri", ikut: (r) => r.m_hari > 0,
    banding: (a, b) => b.m_hari - a.m_hari || b.m_hasil - a.m_hasil || b.m_detik - a.m_detik,
    ket: (p) => `Banyak hari berlatih mandiri (di luar sesi kelas) selama ${p}. Bila sama, yang menyelesaikan lebih banyak kegiatan di atas, lalu yang lebih lama berlatih.` },
  teliti: { nama: "Nilai terbaik", kolom: "rata", ikut: (r) => r.n_sub >= RK_MIN_SUB,
    banding: (a, b) => b.rata - a.rata || b.n_sub - a.n_sub,
    ket: (p) => `Rata-rata nilai sub level selama ${p}; paling sedikit ${RK_MIN_SUB} sub level dikerjakan.` },
  perhatian: { nama: "Perlu perhatian", kolom: "perhatian", ikut: (r) => mulaiRk(r) && !lengkapi(r).selesai,
    banding: (a, b) => b.macet - a.macet || sejakLulus(b) - sejakLulus(a),
    ket: () => `Siswa dengan sub level macet terbanyak (dicoba 3 kali atau lebih dalam 30 hari tanpa mencapai ${TUNTAS}%), lalu yang paling lama tidak lulus sub level baru. Keadaan sekarang, tidak bergantung periode.` },
};
// [kunci, judul, isi sel, kelas sel]
const KOLOM_RK = [
  ["posisi", "Posisi sekarang", (r) => posisiHtml(r), "posisi"],
  ["level", "Level tuntas", (r) => { const k = lengkapi(r); return `${k.levelTuntas}<span class="redup">/${k.level}</span><span class="rk-sub">${k.subLulus} sub level</span>`; }, "angka"],
  ["lulus", "Sub level lulus<br>(periode)", (r) => r.lulus || '<span class="redup">0</span>', "angka"],
  ["laju", "Sub level per<br>hari berlatih", (r) => r.hari ? angkaId(lajuRk(r), 2) : "–", "angka"],
  ["hari", "Hari<br>berlatih", (r) => r.hari || '<span class="redup">0</span>', "angka"],
  ["rata", "Rata-rata<br>nilai", (r) => r.rata != null ? `${r.rata}%<span class="rk-sub">${r.n_sub} sub level</span>` : "–", "angka"],
  ["waktu", "Waktu<br>latihan", (r) => r.detik ? lamaTeks(r.detik) : "–", "angka"],
  ["perhatian", "Macet &amp;<br>lulus terakhir", (r) => `<span class="pos-nm">${r.macet ? `${r.macet} sub level macet` : "Tidak macet"}</span><span class="pos-lv">${r.lulus_terakhir ? "lulus terakhir " + esc(sejakTeks(r.lulus_terakhir)) : "belum pernah lulus sub level"}</span>`, "posisi"],
  ["mandiri", "Latihan mandiri<br>(periode)", (r) => r.m_hari ? `<span class="pos-nm">${r.m_hari} hari · ${r.m_hasil} kegiatan</span><span class="pos-lv">${r.m_rata != null ? `rata ${r.m_rata}% · ` : ""}${lamaTeks(r.m_detik)}${r.m_lulus ? ` · ${r.m_lulus} sub level lulus` : ""}</span>` : '<span class="redup">–</span>', "posisi"],
];
// Kolom khusus satu jenis peringkat (hanya tampil saat jenis itu dipilih)
const KOLOM_KHUSUS_RK = new Set(["perhatian", "mandiri"]);
const dalamCakupanRk = (c) => (r) => !c || (c.startsWith("a:") ? r.angkatan === c.slice(2) : c.startsWith("t:") ? tingkatSiswa(r) === c.slice(2) : r.kelas === c.slice(2));
function urutRk(L, j) {
  const A = L.filter(j.ikut).sort((a, b) => j.banding(a, b) || a.nama.localeCompare(b.nama)), H = [];
  A.forEach((r, i) => H.push({ r, no: i && !j.banding(A[i - 1], r) ? H[i - 1].no : i + 1 }));
  return H;
}
function isiPeriodeRk() {
  const el = $("rk-periode"), lama = el.value || ssGet("er_rk_periode", "30");
  el.innerHTML = '<option value="7">7 hari terakhir</option><option value="30">30 hari terakhir</option>'
    + (PRK ? PRK.pilihan : []).map((s, i) => `<option value="${esc(s.kode)}">Semester ${esc(s.nama)}${i === 0 ? " (berjalan)" : ""}</option>`).join("")
    + '<option value="semua">Sejak awal</option>';
  el.value = [...el.options].some((o) => o.value === lama) ? lama : "30";
}
function isiCakupanRk() {
  const el = $("rk-cakupan"), lama = el.value || ssGet("er_rk_cakupan", "");
  const ang = [...new Set(PRK.siswa.map((r) => r.angkatan).filter(Boolean))].sort((a, b) => a.localeCompare(b, "id", { numeric: true }));
  const kls = [...new Set(PRK.siswa.map((r) => r.kelas))].sort((a, b) => a.localeCompare(b, "id", { numeric: true }));
  const tk = [...new Set(kls.map((k) => tingkatSiswa({ kelas: k })).filter(Boolean))].sort((a, b) => a - b);
  el.innerHTML = `<option value="">${PERAN === "admin" ? "Seluruh sekolah" : "Semua rombel saya"}</option>`
    + (ang.length > 1 ? `<optgroup label="Angkatan">${ang.map((a) => `<option value="a:${esc(a)}">Angkatan ${esc(a)}</option>`).join("")}</optgroup>` : "")
    + (tk.length && kls.length > 1 ? `<optgroup label="Tingkat">${tk.map((t) => `<option value="t:${t}">Semua tingkat ${t}</option>`).join("")}</optgroup>` : "")
    + `<optgroup label="Rombel">${kls.map((k) => `<option value="k:${esc(k)}">${esc(k)}</option>`).join("")}</optgroup>`;
  el.value = [...el.options].some((o) => o.value === lama) ? lama : "";
}
async function muatPeringkat() {
  if (!$("rk-jenis").options.length) {
    $("rk-jenis").innerHTML = Object.entries(JENIS_RK).map(([k, j]) => `<option value="${k}">${j.nama}</option>`).join("");
    const j = ssGet("er_rk_jenis", "tinggi"); $("rk-jenis").value = JENIS_RK[j] ? j : "tinggi";
  }
  if (!$("rk-periode").options.length) isiPeriodeRk();
  $("t-peringkat").innerHTML = '<tr><td class="kosong-data">Memuat…</td></tr>';
  try { PRK = await rpc("er_peringkat", { p_pin: PIN, p_periode: $("rk-periode").value }); }
  catch (e) { $("t-peringkat").innerHTML = `<tr><td class="kosong-data">${esc(e.message)}</td></tr>`; return; }
  isiPeriodeRk(); isiCakupanRk(); samakanCakupanRk(); gambarPeringkat();
}
// Cakupan peringkat mengikuti pilihan rombel di atas (9 Nov 2026, seperti Matdas): rombel/tingkat tertentu → itu;
// "Semua rombel" → semua, kecuali guru sedang memilih satu angkatan (angkatan tetap).
function samakanCakupanRk() {
  const k = $("pil-kelas").value, el = $("rk-cakupan");
  const mau = k.startsWith("t:") ? k : k ? "k:" + k : /^[kt]:/.test(el.value) ? "" : el.value;
  if ([...el.options].some((o) => o.value === mau)) el.value = mau;
}
$("rk-periode").onchange = () => { ssSet("er_rk_periode", $("rk-periode").value); muatPeringkat(); };
$("rk-cakupan").onchange = () => {
  const c = $("rk-cakupan").value; ssSet("er_rk_cakupan", c); gambarPeringkat();
  // Sebaliknya: memilih rombel/tingkat (atau semua) di peringkat ikut mengganti pilihan rombel tab lain.
  const k = c.startsWith("k:") ? c.slice(2) : c.startsWith("t:") || c === "" ? c : null;
  if (k !== null && k !== $("pil-kelas").value && [...$("pil-kelas").options].some((o) => o.value === k)) { $("pil-kelas").value = k; tandaiKelompok(); muatKelas(); }
};
$("rk-jenis").onchange = () => { ssSet("er_rk_jenis", $("rk-jenis").value); gambarPeringkat(); };
$("rk-n").onchange = () => gambarPeringkat();
$("rk-muat").onclick = () => muatPeringkat();

// Pembanding di bawah tabel: seluruh sekolah → per angkatan (bila lebih dari satu), angkatan → per rombel, rombel → tidak ada.
function bandingRk(c, L) {
  const b = !c && new Set(L.map((r) => r.angkatan)).size > 1
    ? { judul: "Perbandingan angkatan", kolom: "Angkatan", kunci: (r) => "a:" + (r.angkatan || ""), label: (k) => k === "a:" ? "Tanpa angkatan" : "Angkatan " + k.slice(2) }
    : !c.startsWith("k:") ? { judul: "Perbandingan rombel", kolom: "Rombel", kunci: (r) => "k:" + r.kelas, label: (k) => k.slice(2) } : null;
  if (!b) return null;
  const m = new Map();
  L.forEach((r) => { const k = b.kunci(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r); });
  const juara = (G, j) => urutRk(G, j).filter((x) => x.no === 1).map((x) => x.r);
  const baris = [...m].map(([k, G]) => {
    const mulai = G.filter(mulaiRk), nS = G.reduce((t, r) => t + r.n_sub, 0), jS = G.reduce((t, r) => t + (r.rata || 0) * r.n_sub, 0);
    return { k, label: b.label(k), n: G.length, berlatih: G.filter((r) => r.hari > 0).length,
      rataLevel: mulai.length ? mulai.reduce((t, r) => t + lengkapi(r).levelTuntas, 0) / mulai.length : 0,
      lulus: G.reduce((t, r) => t + r.lulus, 0) / G.length, rata: nS ? Math.round(jS / nS) : null,
      tinggi: juara(G, JENIS_RK.tinggi), cepat: juara(G, JENIS_RK.cepat) };
  }).sort((x, y) => x.label.localeCompare(y.label, "id", { numeric: true }));
  return { judul: b.judul, kolom: b.kolom, baris };
}
const juaraHtml = (L, isi) => L.length ? `<span class="pos-nm">${esc(L[0].nama)}${L.length > 1 ? ` <span class="redup">+${L.length - 1}</span>` : ""}</span><span class="pos-lv">${isi(L[0])}</span>` : '<span class="redup">–</span>';
const juaraTeks = (L) => L.map((r) => r.nama).join(", ");
const KASAR_RK = "Sebagian periode ini sudah diarsipkan: sub level lulus di bagian itu dihitung dari rekap semester (setiap hasil ≥ 80%, termasuk sub level yang diulang), jadi angkanya perkiraan.";

function gambarPeringkat() {
  if (!PRK) return;
  const c = $("rk-cakupan").value, j = JENIS_RK[$("rk-jenis").value] || JENIS_RK.tinggi, n = +$("rk-n").value;
  const L = PRK.siswa.filter(dalamCakupanRk(c)), mulai = L.filter(mulaiRk);
  const nS = L.reduce((t, r) => t + r.n_sub, 0), jS = L.reduce((t, r) => t + (r.rata || 0) * r.n_sub, 0);
  $("rk-ubin").innerHTML = ubinHtml([
    [L.length, "siswa", "siswa"], [L.filter((r) => r.hari > 0).length, `berlatih · ${PRK.periode.nama.toLowerCase()}`, "aktif", "baik"],
    [angkaId(mulai.length ? mulai.reduce((t, r) => t + lengkapi(r).levelTuntas, 0) / mulai.length : 0), "rata-rata level tuntas", "level", "emas"],
    [L.reduce((t, r) => t + r.lulus, 0), "sub level lulus dalam periode", "ulang"],
    j.kolom === "mandiri" ? [L.filter((r) => r.m_hari > 0).length, "berlatih mandiri dalam periode", "aktif"]
      : [nS ? Math.round(jS / nS) + "%" : "–", "rata-rata nilai dalam periode", "akurasi"],
  ]);
  const H = urutRk(L, j), T = n ? H.filter((x) => x.no <= n) : H;
  const K = KOLOM_RK.filter(([k]) => !KOLOM_KHUSUS_RK.has(k) || j.kolom === k), semua = !c.startsWith("k:");
  $("rk-kaki").textContent = (j.kolom === "mandiri"
    ? "Hanya latihan mandiri (di luar sesi kelas); tidak menaikkan kemajuan resmi. Kolom lain tetap kemajuan resmi."
    : "Hanya kemajuan resmi (sesi kelas yang diawasi); latihan mandiri tidak ikut.") + " Level tuntas mengikuti tahapan yang berlaku bagi siswa. Nilai yang sama mendapat peringkat yang sama. Ketuk nama untuk melihat analisisnya.";
  $("rk-judul").textContent = `${j.nama} · ${labelPilihan("rk-cakupan")}`;
  $("rk-ket").innerHTML = `${esc(j.ket(periodeRk()))} ${H.length} dari ${L.length} siswa masuk peringkat ini.` + (PRK.periode.kasar ? ` <b>${KASAR_RK}</b>` : "");
  $("t-peringkat").innerHTML = `<thead><tr><th>No</th><th>Nama</th>${semua ? "<th>Rombel</th>" : ""}`
    + K.map(([k, t, , cls]) => `<th class="${cls === "angka" ? "angka" : ""}${k === j.kolom ? " rk-utama" : ""}">${t}</th>`).join("") + "</tr></thead><tbody>"
    + (T.length ? T.map(({ r, no }) => `<tr class="klik" data-n="${esc(r.nisn)}"><td><span class="rk-no${no <= 3 ? " p" + no : ""}"${no <= 3 ? ` title="Peringkat ${no}"` : ""}>${no}</span></td><td><b>${esc(r.nama)}</b></td>`
        + (semua ? `<td>${esc(r.kelas)}</td>` : "")
        + K.map(([k, , f, cls]) => `<td class="${cls}${k === j.kolom ? " rk-utama" : ""}">${f(r)}</td>`).join("") + "</tr>").join("")
      : `<tr><td colspan="${K.length + 3}" class="kosong-data">Belum ada siswa yang memenuhi syarat peringkat ini pada cakupan dan periode yang dipilih.</td></tr>`) + "</tbody>";
  $("t-peringkat").querySelectorAll("tr[data-n]").forEach((tr) => tr.onclick = () => bukaSiswa(tr.dataset.n));

  const B = bandingRk(c, L);
  $("rk-banding-kartu").classList.toggle("hidden", !B);
  if (!B) return;
  $("rk-banding-judul").textContent = B.judul;
  $("t-rk-banding").innerHTML = `<thead><tr><th>${B.kolom}</th><th class="angka">Siswa</th><th class="angka">Berlatih<br>(periode)</th>
    <th class="angka">Rata-rata<br>level tuntas</th><th class="angka" title="Sub level lulus dalam periode dibagi banyak siswa">Sub level lulus<br>per siswa (periode)</th><th class="angka">Rata-rata<br>nilai (periode)</th>
    <th>Level tertinggi</th><th>Paling cepat naik</th></tr></thead><tbody>`
    + B.baris.map((g) => `<tr class="klik" data-c="${esc(g.k)}"><td><b>${esc(g.label)}</b></td><td class="angka">${g.n}</td><td class="angka">${g.berlatih}</td>
      <td class="angka">${angkaId(g.rataLevel)}</td><td class="angka">${angkaId(g.lulus)}</td><td class="angka">${g.rata == null ? "–" : g.rata + "%"}</td>
      <td class="posisi">${juaraHtml(g.tinggi, (r) => `${lengkapi(r).levelTuntas} level tuntas`)}</td><td class="posisi">${juaraHtml(g.cepat, (r) => `${r.lulus} sub level lulus`)}</td></tr>`).join("") + "</tbody>";
  $("t-rk-banding").querySelectorAll("tr[data-c]").forEach((tr) => tr.onclick = () => {
    if (![...$("rk-cakupan").options].some((o) => o.value === tr.dataset.c)) return;
    $("rk-cakupan").value = tr.dataset.c; ssSet("er_rk_cakupan", tr.dataset.c); gambarPeringkat();
    $("pk-peringkat").scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

// Unduh peringkat (.xlsx): peringkat lengkap (semua yang memenuhi syarat) + perbandingan.
$("rk-unduh").onclick = (ev) => jalankanUnduh(ev.currentTarget, async () => {
  if (!PRK) throw new Error("Belum ada data. Muat ulang dulu.");
  const c = $("rk-cakupan").value, j = JENIS_RK[$("rk-jenis").value] || JENIS_RK.tinggi, cak = labelPilihan("rk-cakupan");
  const L = PRK.siswa.filter(dalamCakupanRk(c)), H = urutRk(L, j), B = bandingRk(c, L);
  const catatan = j.ket(periodeRk()) + (j.kolom === "mandiri"
      ? " Peringkat dari latihan mandiri (di luar sesi kelas); kolom selain \"mandiri\" tetap kemajuan resmi."
      : " Hanya kemajuan resmi (sesi kelas); kolom \"mandiri\" hanya sebagai keterangan.") + " Level tuntas mengikuti tahapan yang berlaku bagi siswa. Nilai yang sama mendapat peringkat yang sama."
    + (PRK.periode.kasar ? " " + KASAR_RK : "");
  const nama = `Peringkat_English_Reading_${potongNama(j.nama)}_${potongNama(cak)}_${tglBerkas()}.xlsx`;
  const lembar = [{ nama: "Peringkat", judul: `Peringkat: ${j.nama}`, sub: `${cak} · ${PRK.periode.nama}`,
    info: [["Cakupan", cak], ["Periode", PRK.periode.nama], ["Jenis peringkat", j.nama], ["Masuk peringkat", `${H.length} dari ${L.length} siswa`]],
    kolom: [{ t: "Peringkat", w: 9, rata: "center", tebal: true }, { t: "Nama", w: 30, tebal: true }, { t: "NISN", w: 13, rata: "center" },
      { t: "Rombel", w: 9, rata: "center" }, { t: "Posisi sekarang", w: 34 }, { t: "Level tuntas", w: 9, rata: "center" }, { t: "Jumlah level", w: 9, rata: "center" },
      { t: "Sub level lulus (total)", w: 10, rata: "center" }, { t: "Sub level lulus (periode)", w: 10, rata: "center" },
      { t: "Sub level per hari berlatih", w: 11, rata: "center", fmt: "0.00" }, { t: "Hari berlatih", w: 9, rata: "center" },
      { t: "Sub level dikerjakan", w: 10, rata: "center" }, { t: "Rata-rata nilai", w: 9, rata: "center", fmt: '0"%"', cf: CF_PERSEN },
      { t: "Menit latihan", w: 9, rata: "center" }, { t: "Sub level macet", w: 9, rata: "center" },
      { t: "Lulus terakhir", w: 16, rata: "center", fmt: "dd/mm/yyyy hh:mm", size: 9 }, { t: "Terakhir aktif", w: 16, rata: "center", fmt: "dd/mm/yyyy hh:mm", size: 9 },
      { t: "Hari berlatih mandiri", w: 10, rata: "center" }, { t: "Kegiatan mandiri", w: 9, rata: "center" },
      { t: "Rata-rata nilai mandiri", w: 9, rata: "center", fmt: '0"%"', cf: CF_PERSEN }, { t: "Menit mandiri", w: 9, rata: "center" },
      { t: "Sub level lulus mandiri", w: 10, rata: "center" }, { t: "Terakhir mandiri", w: 16, rata: "center", fmt: "dd/mm/yyyy hh:mm", size: 9 }],
    baris: H.map(({ r, no }) => { const k = lengkapi(r);
      return [no, r.nama, r.nisn, r.kelas, posisiRk(r), k.levelTuntas, k.level, k.subLulus, r.lulus, r.hari ? Math.round(100 * lajuRk(r)) / 100 : "",
        r.hari, r.n_sub, r.rata != null ? r.rata : "", Math.round(r.detik / 60), r.macet, waktuXL(r.lulus_terakhir), waktuXL(r.terakhir),
        r.m_hari || 0, r.m_hasil || 0, r.m_rata != null ? r.m_rata : "", Math.round((r.m_detik || 0) / 60), r.m_lulus || 0, waktuXL(r.m_terakhir)]; }),
    catatan: [catatan] }];
  if (B) lembar.push({ nama: "Perbandingan", judul: B.judul, sub: `${cak} · ${PRK.periode.nama}`, beku: 1,
    kolom: [{ t: B.kolom, w: 16, tebal: true }, { t: "Siswa", w: 8, rata: "center" }, { t: "Berlatih dalam periode", w: 11, rata: "center" },
      { t: "Rata-rata level tuntas", w: 11, rata: "center", fmt: "0.0" }, { t: "Sub level lulus per siswa (periode)", w: 12, rata: "center", fmt: "0.0" },
      { t: "Rata-rata nilai (periode)", w: 10, rata: "center", fmt: '0"%"', cf: CF_PERSEN }, { t: "Level tertinggi", w: 30, bungkus: true }, { t: "Paling cepat naik", w: 30, bungkus: true }],
    baris: B.baris.map((g) => [g.label, g.n, g.berlatih, Math.round(10 * g.rataLevel) / 10, Math.round(10 * g.lulus) / 10, g.rata ?? "",
      g.tinggi.length ? `${juaraTeks(g.tinggi)} (${lengkapi(g.tinggi[0]).levelTuntas} level)` : "", g.cepat.length ? `${juaraTeks(g.cepat)} (${g.cepat[0].lulus} sub level)` : ""]),
    catatan: ["Rata-rata level tuntas dihitung dari siswa yang sudah mulai. Sub level lulus per siswa = sub level yang lulus dalam periode dibagi banyak siswa."] });
  await unduhBukuXLSX({ namaBerkas: nama, judulBuku: "Peringkat", lembar });
  return nama;
});

/* ----------------------------------------------------------- Admin: guru & PIN, PIN admin, kosongkan data */
let ADM = null;
const ADM_PILIH = new Set();
/* Kartu PIN (PNG), sama dengan Matematika Dasar dan admin Asesmen Merdeka: kanvas 1080 px berisi kop, nama & ID guru, PIN besar,
   aplikasi tempat PIN berlaku beserta alamatnya, cara masuk, dan peringatan rahasia. Tidak ada yang dikirim ke server. */
const alamatTanpaSkema = (u) => String(u).replace(/^https?:\/\//, "");
function bungkusTeks(x, teks, lebar) { const baris = []; let b = "";
  String(teks).split(/\s+/).forEach((k) => { const c = b ? b + " " + k : k; if (x.measureText(c).width > lebar && b) { baris.push(b); b = k; } else b = c; });
  if (b) baris.push(b); return baris; }
const aplikasiKartu = (g) => [
  ["English Reading", "Rombel " + (g.kelas || []).join(", ") + ".", new URL("guru.html", location.href).href],
  ["Asesmen Merdeka (Tryout)", "Unggah soal, buka sesi ujian untuk kelas Anda, lihat hasil.", new URL("../Tryout_Guru/index.html?guru", location.href).href],
].concat((g.kelompok || []).length ? [["Matematika Dasar", "Kelompok " + g.kelompok.join(", ") + ".", new URL("../matematika_dasar/guru.html", location.href).href]] : []);
function kanvasKartu(g, denganLogo = true) {
  const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = 1900; const x = c.getContext("2d");
  const SANS = 'system-ui,"Segoe UI",Roboto,Arial,sans-serif', SERIF = 'Georgia,"Times New Roman",serif', MONO = 'ui-monospace,Consolas,"Courier New",monospace';
  const kotak = (X, Y, w, t, r, warna) => { x.fillStyle = warna; x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, t, r); else x.rect(X, Y, w, t); x.fill(); };
  x.fillStyle = "#FAF7F0"; x.fillRect(0, 0, W, c.height);
  x.fillStyle = "#1D2A3A"; x.fillRect(0, 0, W, 250); x.fillStyle = "#C29433"; x.fillRect(0, 250, W, 10);
  const logo = document.querySelector("header img");
  if (denganLogo && logo && logo.naturalWidth) { const t = 160, l = t * logo.naturalWidth / logo.naturalHeight; x.drawImage(logo, 64, 45, l, t); }
  x.fillStyle = "#FFFFFF"; x.font = `700 48px ${SANS}`; x.fillText("SMA Plus Merdeka Soreang", 230, 118);
  x.fillStyle = "#C29433"; x.font = `600 36px ${SANS}`; x.fillText("PIN Pribadi Guru", 230, 174);
  let y = 345; x.fillStyle = "#8F6B1A"; x.font = `700 26px ${SANS}`; x.fillText("UNTUK", 80, y);
  x.fillStyle = "#1D2A3A"; x.font = `700 60px ${SERIF}`; y += 72; bungkusTeks(x, g.nama, 920).slice(0, 3).forEach((b) => { x.fillText(b, 80, y); y += 70; });
  x.fillStyle = "#5E5548"; x.font = `400 30px ${SANS}`; x.fillText("ID guru " + g.id, 80, y); y += 50;
  kotak(80, y, 920, 240, 30, "#1D2A3A"); x.fillStyle = "#C29433"; x.font = `700 28px ${SANS}`; x.fillText("PIN", 124, y + 62);
  x.fillStyle = "#FFFFFF"; x.font = `800 128px ${MONO}`; x.textAlign = "center"; x.fillText(g.pin.slice(0, 4) + " " + g.pin.slice(4), W / 2, y + 190); x.textAlign = "left"; y += 300;
  x.fillStyle = "#8F6B1A"; x.font = `700 28px ${SANS}`; x.fillText("BERLAKU UNTUK", 80, y); y += 52;
  aplikasiKartu(g).forEach(([judul, ket, url]) => { x.fillStyle = "#C29433"; x.beginPath(); x.arc(92, y - 11, 8, 0, 7); x.fill();
    x.fillStyle = "#221E17"; x.font = `700 34px ${SANS}`; x.fillText(judul, 116, y);
    x.fillStyle = "#5E5548"; x.font = `400 28px ${SANS}`; y += 42; bungkusTeks(x, ket, 880).forEach((b) => { x.fillText(b, 116, y); y += 38; });
    const al = alamatTanpaSkema(url); let fs = 26; do { x.font = `600 ${fs}px ${MONO}`; } while (x.measureText(al).width > 900 && --fs > 14);
    x.fillStyle = "#1D2A3A"; x.fillText(al, 116, y); y += 62; });
  x.fillStyle = "#221E17"; x.font = `400 28px ${SANS}`;
  bungkusTeks(x, "Cara masuk: buka alamat di atas → ketuk «Masuk guru» → ketik PIN ini.", 920).forEach((b) => { x.fillText(b, 80, y); y += 38; });
  const T = Math.max(H, y + 40 + 150); kotak(0, T - 150, W, 150, 0, "#F7E4DF"); x.fillStyle = "#A8432E"; x.fillRect(0, T - 150, W, 6);
  x.fillStyle = "#A8432E"; x.font = `700 30px ${SANS}`; x.fillText("RAHASIA — jangan dibagikan ke siswa atau grup.", 80, T - 92);
  x.fillStyle = "#5E5548"; x.font = `400 24px ${SANS}`;
  x.fillText("Lupa PIN? Hubungi admin/operator. Dibuat " + new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) + ".", 80, T - 48);
  const o = document.createElement("canvas"); o.width = W; o.height = T; o.getContext("2d").drawImage(c, 0, 0, W, T, 0, 0, W, T);
  return o;
}
const namaBerkasKartu = (g) => `PIN_${g.id}_${String(g.nama).split(",")[0].trim().replace(/[^\w]+/g, "_")}.png`;
const bisaBagiBerkas = () => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File([""], "kartu.png", { type: "image/png" })] })); } catch (e) { return false; } };
const bisaSalinGambar = () => !!(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write);
const batasWaktu = (janji, langkah) => Promise.race([janji, new Promise((_, gagal) => setTimeout(() => gagal(new Error(langkah + " tidak selesai dalam 15 detik")), 15000))]);
const keBlob = (kanvas) => batasWaktu(new Promise((ok, gagal) => { try { kanvas.toBlob((b) => b && b.size > 3000 ? ok(b) : gagal(new Error("peramban mengembalikan PNG kosong (pembuatan gambar mungkin diblokir perlindungan privasi/ekstensi)")), "image/png"); } catch (e) { gagal(e); } }), "pembuatan PNG");
async function gambarKartu(g) { try { return await keBlob(kanvasKartu(g, true)); } catch (e) { if (e && e.name === "SecurityError") return keBlob(kanvasKartu(g, false)); throw e; } }
const fileKartu = (g, blob) => new File([blob], namaBerkasKartu(g), { type: "image/png" });
const pngKartu = (g) => { const u = kanvasKartu(g).toDataURL("image/png"); if (u.length < 5000) throw new Error("peramban mengembalikan PNG kosong"); return u; };
const teksBagi = (g) => `PIN pribadi ${g.nama} untuk English Reading, Asesmen Merdeka${(g.kelompok || []).length ? ", dan Matematika Dasar" : ""}. Rahasia, mohon tidak diteruskan.`;
function kartuHtml(g) {
  const logo = (document.querySelector("header img") || {}).src || "";
  return `<div class="kh"><div class="kh-kop">${logo ? `<img src="${logo}" alt="">` : ""}<div><b>SMA Plus Merdeka Soreang</b><span>PIN Pribadi Guru</span></div></div>
    <div class="kh-isi"><span class="kh-lbl">UNTUK</span><div class="kh-nama">${esc(g.nama)}</div><div class="kh-id">ID guru ${esc(g.id)}</div>
    <div class="kh-pin"><small>PIN</small><b>${esc(g.pin.slice(0, 4) + " " + g.pin.slice(4))}</b></div><span class="kh-lbl">BERLAKU UNTUK</span>
    ${aplikasiKartu(g).map(([j, ket, url]) => `<div class="kh-app"><b>• ${esc(j)}</b>${esc(ket)}<br><code>${esc(alamatTanpaSkema(url))}</code></div>`).join("")}
    <div class="kh-app">Cara masuk: buka alamat di atas → «Masuk guru» → ketik PIN ini.</div></div>
    <div class="kh-rahasia">RAHASIA — jangan dibagikan ke siswa atau grup.</div></div>`;
}
function lihatKartu(g, pesan) {
  const isi = $("kl-isi"); isi.innerHTML = "";
  try { isi.appendChild(kanvasKartu(g)); } catch (e) { isi.innerHTML = kartuHtml(g); pesan = (pesan ? pesan + " " : "") + "(Kanvas gagal digambar: " + e.message + ")"; }
  $("kl-nama").textContent = g.nama; $("kl-pesan").textContent = pesan || ""; $("kl-pesan").classList.toggle("hidden", !pesan);
  $("kl-aksi").innerHTML = (bisaBagiBerkas() ? '<button class="kecil" data-kl="bagi">Bagikan</button>' : "") + (bisaSalinGambar() ? '<button class="garis kecil" data-kl="salin">Salin gambar</button>' : "") + '<button class="garis kecil" data-kl="unduh">Unduh PNG</button>';
  $("kl-aksi").querySelectorAll("[data-kl]").forEach((b) => b.onclick = async () => { const t = b.textContent; b.disabled = true; b.textContent = "Menyiapkan…";
    try { await aksiKartu(b.dataset.kl, g, true); } catch (e) { toast("Gagal: " + e.message); } finally { b.disabled = false; b.textContent = t; } });
  $("adm-lihat").classList.remove("hidden");
}
async function aksiKartu(a, g, dariJendela) {
  if (a === "lihat") { lihatKartu(g); return; }
  if (a === "salin") {
    try { window.focus(); await batasWaktu(navigator.clipboard.write([new ClipboardItem({ "image/png": gambarKartu(g) })]), "menyalin ke clipboard"); toast(`Kartu ${g.nama} disalin — tempel (Ctrl+V) di chat WhatsApp-nya`); }
    catch (e) { if (dariJendela) toast("Gagal menyalin: " + e.message + " — klik kanan gambar → Salin gambar"); else lihatKartu(g, "Gagal menyalin otomatis (" + e.message + "). Klik kanan gambar di bawah → Salin gambar."); }
    return;
  }
  let blob; try { blob = a === "unduh" ? pngKartu(g) : await gambarKartu(g); } catch (e) { lihatKartu(g, "Gagal membuat PNG: " + e.message + ". Klik kanan gambar di bawah → Simpan/Salin gambar, atau foto layar (Win+Shift+S)."); return; }
  if (a === "unduh") { const st = await simpanBerkas(blob, namaBerkasKartu(g)); if (st !== "batal") toast(pesanSimpan(st, namaBerkasKartu(g))); }
  else if (a === "bagi") { const file = fileKartu(g, blob);
    if (!bisaBagiBerkas()) { const st = await simpanBerkas(blob, file.name); if (st !== "batal") toast("Peramban ini belum bisa membagikan gambar langsung — " + pesanSimpan(st, file.name) + ". Lampirkan di WhatsApp."); return; }
    try { await navigator.share({ files: [file], title: "PIN pribadi " + g.nama, text: teksBagi(g) }); }
    catch (e) { if (e.name !== "AbortError") { if (dariJendela) toast("Gagal membagikan: " + e.message); else lihatKartu(g, "Gagal membagikan langsung (" + e.message + "). Coba dari sini, atau unduh."); } } }
}
async function bagiKartuBanyak(daftar) { if (!daftar.length) return;
  try { const files = []; for (const g of daftar) files.push(fileKartu(g, await gambarKartu(g))); await navigator.share({ files, title: "PIN pribadi guru" }); }
  catch (e) { if (e.name !== "AbortError") toast("Gagal membagikan: " + e.message + " — bagikan satu per satu dari barisnya"); } }
async function unduhKartuBanyak(daftar) { if (!daftar.length) return;
  try { const isi = []; for (const g of daftar) isi.push({ isi: pngKartu(g), nama: namaBerkasKartu(g) }); const st = await simpanBanyak(isi);
    if (st !== "batal") toast(st === "disimpan" ? `${daftar.length} kartu tersimpan di folder pilihan` : `${daftar.length} kartu diunduh${daftar.length > 1 ? ' — bila peramban bertanya "unduh beberapa berkas", pilih Izinkan' : ""}`); }
  catch (e) { toast("Gagal membuat PNG: " + e.message); } }
/* ----------------------------------------------------------- Arsip semester & ukuran database (11 Okt 2026)
   RENCANA_MASA_SIMPAN.md: rincian satu semester yang sudah berakhir → rekap per siswa (er_rekap_semester) → berkas
   SQLite diunduh admin (jumlahnya dicocokkan dengan server) → PIN + ketik konfirmasi → rincian dihapus bertahap.
   Kemajuan tetap; total di Perkembangan Siswa ikut menghitung rekap yang sudah diarsip (er_rekap). Berkas dibuka dengan arsip.html (Buka Arsip). */
let ARSIP = null;
const mbTeks = (b) => (Number(b || 0) / 1048576).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + " MB";
const angkaTeks = (n) => Number(n || 0).toLocaleString("id-ID");
const arsipBerjalan = (p) => ARSIP && ARSIP.arsip.find((a) => a.periode === p && ["rekap", "unduh", "hapus"].includes(a.status));
async function muatArsip() {
  const el = $("arsip-isi"); if (!el) return;
  try { ARSIP = await rpc("er_arsip_daftar", { p_pin: PIN }, 30000); }
  catch (e) { el.innerHTML = `<p class="pesan buruk">${esc(e.message)}</p>`; return; }
  gambarArsip();
}
function gambarArsip() {
  const el = $("arsip-isi"); if (!el || !ARSIP) return;
  const A = ARSIP, waspada = A.ukuran >= A.peringatan, selesai = A.arsip.filter((a) => a.status === "selesai");
  el.innerHTML = `
    <div class="atur-baris susun"><div class="l"><b>Ukuran database: ${mbTeks(A.ukuran)} dari ${mbTeks(A.batas)}</b>
      <span>Database ini dipakai bersama English Reading, Matematika Dasar, dan Asesmen Merdeka. ${waspada
        ? '<strong style="color:var(--absen-tua)">Sudah melewati 350 MB: arsipkan semester yang sudah berakhir, atau pertimbangkan Supabase Pro.</strong>'
        : "Batas paket gratis 500 MB; peringatan muncul pada 350 MB."}</span>
      <div class="arsip-ukuran"><div class="batang" role="img" aria-label="Terpakai ${Math.round(100 * A.ukuran / A.batas)} persen"><i style="width:${Math.min(100, 100 * A.ukuran / A.batas)}%;${waspada ? "background:var(--absen)" : ""}"></i></div>
        <span class="kecil redup">Rincian hasil ${mbTeks((A.tabel || {}).er_hasil)} · sesi ${mbTeks((A.tabel || {}).er_sesi)} · kemajuan ${mbTeks((A.tabel || {}).er_kemajuan)}</span></div></div></div>
    <div class="gulir seksi-tabel"><table class="tabel"><thead><tr><th>Semester</th><th class="angka">Rincian hasil</th><th class="angka">Sesi</th><th>Keadaan</th><th></th></tr></thead><tbody>
      ${A.periode.length ? A.periode.map((p) => { const b = arsipBerjalan(p.periode);
        const sudah = !b && !Number(p.n_hasil) && A.arsip.some((a) => a.periode === p.periode && a.status === "selesai");
        return `<tr><td><b>${esc(p.nama)}</b></td><td class="angka">${angkaTeks(p.n_hasil)}</td><td class="angka">${angkaTeks(p.n_sesi)}</td>
          <td>${b ? `<span class="lencana emas">Arsip belum selesai: ${{ rekap: "sedang merangkum", unduh: "menunggu unduhan berkas", hapus: "menunggu penghapusan" }[b.status]}</span>`
            : sudah ? '<span class="lencana baik">Sudah diarsipkan</span>' : p.berakhir ? '<span class="lencana">Sudah berakhir</span>' : '<span class="lencana biru">Sedang berjalan</span>'}</td>
          <td class="kanan">${p.berakhir && !sudah ? `<button class="${b ? "" : "garis "}kecil" data-arsip="${esc(p.periode)}">${b ? "Lanjutkan arsip…" : "Arsipkan…"}</button>` : ""}</td></tr>`; }).join("")
        : '<tr><td colspan="5" class="redup">Belum ada rincian latihan.</td></tr>'}
    </tbody></table></div>
    ${selesai.length ? `<p class="catatan-seksi"><span><b>Sudah diarsipkan:</b> ${selesai.map((a) => `${esc(a.nama)} (${angkaTeks(a.n_hasil)} hasil, berkas <code>${esc(a.berkas || "")}</code>, ${esc(tglTeks(a.selesai, true))}, oleh ${esc(a.oleh || "admin")})`).join("; ")}</span></p>` : ""}
    <p class="catatan-seksi"><span>Semester ganjil 1 Juli–31 Desember, genap 1 Januari–30 Juni. Arsipkan sesudah rapor semester itu dibagikan.
      Berkas arsip (SQLite) disimpan sekolah, mis. di Google Drive sekolah, dua salinan. Buka dengan <a href="arsip.html" target="_blank" rel="noopener"><b>Buka Arsip</b></a> (bisa tanpa internet) untuk mencari rincian per siswa.</span></p>`;
  el.querySelectorAll("[data-arsip]").forEach((b) => b.onclick = () => bukaArsip(b.dataset.arsip));
}
function bukaArsip(periode) {
  const w = $("arsip-kerja"), p = ARSIP.periode.find((x) => x.periode === periode), b = arsipBerjalan(periode);
  const kata = `ARSIPKAN ${p.nama.toUpperCase()}`;
  let A = b || null;
  w.innerHTML = `<div class="arsip-kerja" role="region" aria-label="Arsip ${esc(p.nama)}">
    <div class="aksi" style="justify-content:space-between"><b>Arsip semester ${esc(p.nama)}</b><button class="garis kecil" id="ak-tutup">Tutup</button></div>
    <ol class="arsip-langkah">
      <li id="ak-l1"><b>Rangkum dan unduh berkas arsip</b>
        <span class="kecil redup">Rekap per siswa dibuat lebih dulu, lalu seluruh rincian hasil latihan dan sesi semester ini diunduh ke satu berkas SQLite. Jumlahnya dicocokkan dengan server.</span>
        <div class="aksi"><button class="kecil" id="ak-unduh">${A && A.status === "hapus" ? "Unduh ulang berkas" : "Rangkum &amp; unduh berkas"}</button></div>
        <div class="arsip-maju ${A && A.status === "hapus" ? "" : "hidden"}" id="ak-maju1"><div class="batang"><i id="ak-b1" style="width:${A && A.status === "hapus" ? 100 : 0}%"></i></div>
          <span class="kecil" id="ak-t1">${A && A.status === "hapus" ? `<span class="arsip-selesai">Sudah diunduh: ${esc(A.berkas || "")} (${angkaTeks(A.n_hasil)} hasil, ${angkaTeks(A.n_sesi)} sesi).</span>` : ""}</span></div></li>
      <li id="ak-l2" class="${A && A.status === "hapus" ? "" : "mati"}"><b>Hapus rincian dari database</b>
        <span class="kecil redup">Hanya sesudah berkas tersimpan di tempat aman. Rekap dan kemajuan siswa tetap.</span>
        <label class="cek"><input type="checkbox" id="ak-aman"> Berkas arsip sudah saya simpan di tempat aman (mis. Google Drive sekolah, dua salinan)</label>
        <input type="text" id="ak-ketik" autocomplete="off" spellcheck="false" placeholder="Ketik ${esc(kata)}" aria-label="Ketik ${esc(kata)}">
        <input type="password" id="ak-pin" autocomplete="off" placeholder="PIN admin" aria-label="PIN admin">
        <div class="aksi"><button class="bahaya kecil" id="ak-hapus" disabled>Hapus rincian semester ini</button>${A ? '<button class="garis kecil" id="ak-batal">Batalkan arsip</button>' : ""}</div>
        <div class="arsip-maju hidden" id="ak-maju2"><div class="batang"><i id="ak-b2" style="width:0"></i></div><span class="kecil" id="ak-t2"></span></div></li>
    </ol></div>`;
  w.scrollIntoView({ behavior: "smooth", block: "nearest" });
  const lapor = (n, teks, persen) => { $("ak-maju" + n).classList.remove("hidden"); $("ak-t" + n).innerHTML = teks; $("ak-b" + n).style.width = Math.max(0, Math.min(100, persen)) + "%"; };
  const langkah2 = () => {
    const siap = A && A.status === "hapus";
    $("ak-l2").classList.toggle("mati", !siap);
    $("ak-hapus").disabled = !(siap && $("ak-aman").checked && $("ak-ketik").value.trim().replace(/\s+/g, " ").toUpperCase() === kata && $("ak-pin").value.trim());
  };
  ["ak-aman", "ak-ketik", "ak-pin"].forEach((id) => $(id).addEventListener("input", langkah2));
  $("ak-aman").addEventListener("change", langkah2);
  $("ak-tutup").onclick = () => { w.innerHTML = ""; };
  $("ak-unduh").onclick = async (ev) => {
    const t = ev.currentTarget; t.disabled = true;
    try {
      A = await rpc("er_arsip_buat", { p_pin: PIN, p_periode: periode }, 30000);
      while (A.status === "rekap") {
        lapor(1, `Merangkum per siswa: ${angkaTeks(A.rekap_ke)} dari ${angkaTeks(A.n_siswa)}…`, 5 * A.rekap_ke / Math.max(1, A.n_siswa));
        A = await rpc("er_arsip_rekap", { p_pin: PIN, p_arsip: A.id }, 30000);
      }
      const hasil = await buatBerkasArsip("english_reading", { rpcFn: rpc, pin: PIN, arsip: A, sekolah: typeof SEKOLAH === "string" ? SEKOLAH : "",
        lapor: (teks, persen) => lapor(1, esc(teks), 5 + persen * 0.93) });
      await simpanBerkas(hasil.bytes, hasil.nama, "application/vnd.sqlite3");
      A = await rpc("er_arsip_tandai", { p_pin: PIN, p_arsip: A.id, p_n_hasil: hasil.jumlah.n_hasil, p_n_sesi: hasil.jumlah.n_sesi, p_berkas: hasil.nama }, 30000);
      lapor(1, `<span class="arsip-selesai">Berkas diunduh: ${esc(hasil.nama)} (${mbTeks(hasil.bytes.length)}) — ${angkaTeks(hasil.jumlah.n_hasil)} hasil, ${angkaTeks(hasil.jumlah.n_sesi)} sesi, ${angkaTeks(A.n_rekap)} rekap siswa. Jumlahnya cocok dengan server.</span> Lihat folder Unduhan.`, 100);
      t.textContent = "Unduh ulang berkas";
      langkah2(); muatArsip();
    } catch (e) { lapor(1, `<span style="color:var(--absen-tua)">${esc(e.message)}</span> Tekan tombol lagi untuk melanjutkan.`, 0); }
    finally { t.disabled = false; }
  };
  $("ak-hapus").onclick = async (ev) => {
    const t = ev.currentTarget, pin = $("ak-pin").value.trim(), ketik = $("ak-ketik").value;
    if (!confirm(`Hapus semua rincian hasil latihan dan sesi semester ${p.nama} dari database?\n\nPastikan berkas ${A.berkas} sudah tersimpan. Rekap per siswa dan kemajuan siswa tetap.`)) return;
    t.disabled = true; let n = 0; const total = Number(A.n_hasil) + Number(A.n_sesi);
    try {
      do {
        A = await rpc("er_arsip_hapus", { p_pin: pin, p_arsip: A.id, p_konfirmasi: ketik }, 30000);
        n += A.dihapus || 0;
        lapor(2, `Menghapus rincian: ${angkaTeks(n)} dari ${angkaTeks(total)}…`, 100 * n / Math.max(1, total));
      } while (A.status !== "selesai");
      lapor(2, `<span class="arsip-selesai">Selesai. Rincian semester ${esc(p.nama)} sudah diarsipkan (${angkaTeks(n)} baris dihapus).</span>`, 100);
      toast(`Arsip ${p.nama} selesai`); muatArsip();
    } catch (e) { lapor(2, `<span style="color:var(--absen-tua)">${esc(e.message)}</span> Tekan tombol lagi untuk melanjutkan.`, 100 * n / Math.max(1, total)); t.disabled = false; }
  };
  if ($("ak-batal")) $("ak-batal").onclick = async () => {
    if (!A || !confirm(`Batalkan arsip ${p.nama}? Rekap yang sudah dibuat dibuang; rincian tetap di database.`)) return;
    try { await rpc("er_arsip_batal", { p_pin: PIN, p_arsip: A.id }); toast("Arsip dibatalkan"); w.innerHTML = ""; muatArsip(); }
    catch (e) { toast(e.message); }
  };
  langkah2();
}

async function muatAdmin() {
  try { ADM = await rpc("er_admin_guru", { p_pin: PIN }); }
  catch (e) { $("f-admin").innerHTML = `<p class="pesan buruk">${esc(e.message)}</p>`; return; }
  gambarAdmin();
}
const statusPin = (g) => g.status === "acak" ? `<span class="lencana baik">PIN pribadi</span><b class="pin-teks">${esc(g.pin)}</b>`
  : `<span class="lencana emas">Sementara: ID guru</span><b class="pin-teks">${esc(g.id)}</b>`;
function gambarAdmin() {
  const L = ADM.guru, belum = L.filter((g) => g.aktif && g.status !== "acak").length;
  $("f-admin").innerHTML = `
  <section class="kartu seksi">
    <div class="seksi-kepala"><span class="seksi-ikon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 20a6.5 6.5 0 0 0-3-5.5"/></svg></span>
      <div><h2>Guru dan PIN masuk</h2><p>Guru yang mengajar Bahasa Inggris (termasuk Bahasa Inggris TL) beserta rombelnya, dari jadwal KBM Data Induk. PIN pribadi yang sama dipakai di Asesmen Merdeka dan Matematika Dasar. ${ADM.disinkron ? "Terakhir ditarik " + esc(tglTeks(ADM.disinkron, true)) + "." : "Belum pernah ditarik."}</p></div>
      <span class="seksi-aksi admin-aksi"><button class="garis kecil" id="adm-tarik">Tarik guru dari Data Induk</button>${belum ? `<button class="kecil" id="adm-acak-semua">Buat PIN untuk ${belum} guru</button>` : ""}</span></div>
    ${(ADM.rombel_tanpa_guru || []).length ? `<p class="sesi-peringatan"><b>${ADM.rombel_tanpa_guru.length} rombel</b> belum punya guru Bahasa Inggris tercatat (${esc(ADM.rombel_tanpa_guru.join(", "))}); rombel ini hanya bisa dikelola admin. Lengkapi jadwal KBM di Data Induk lalu tarik ulang.</p>` : ""}
    ${L.length ? `<div class="adm-pilih"><label><input type="checkbox" id="adm-pilih-semua"> pilih semua guru ber-PIN pribadi</label><span class="kecil redup" id="adm-n-pilih"></span>
        <span class="aksi"><button class="kecil" id="adm-bagi">Bagikan kartu terpilih</button><button class="garis kecil" id="adm-png">Unduh kartu PNG terpilih</button><button class="btn-unduh garis kecil" data-fmt="xlsx" id="adm-unduh" title="Daftar PIN guru yang dicentang; bila tidak ada yang dicentang, semua guru aktif">Unduh XLSX</button></span></div>
      <p class="kecil redup">Kartu PIN per guru ada di kolom <b>Kartu PIN</b>: <b>Bagikan</b> (HP) → WhatsApp → chat pribadi guru · <b>Unduh</b> PNG lalu lampirkan di WhatsApp Web · <b>Kartu</b> untuk melihat kartunya (di sana juga ada <i>Salin gambar</i>). Kirim ke chat pribadi, jangan ke grup.</p>
      <div class="gulir seksi-tabel"><table class="tabel adm-tabel" data-beku="2"><thead><tr><th></th><th>Guru</th><th>Rombel Bahasa Inggris</th><th>PIN masuk</th><th>Kartu PIN (PNG)</th><th></th></tr></thead><tbody>${L.map((g) => `<tr class="${g.aktif ? "" : "nonaktif"}">
        <td>${g.aktif && g.status === "acak" ? `<input type="checkbox" data-pilih="${esc(g.id)}" ${ADM_PILIH.has(g.id) ? "checked" : ""} aria-label="Pilih ${esc(g.nama)}">` : ""}</td>
        <td><b>${esc(g.nama)}</b><span class="kecil redup">${esc(g.id)}${g.aktif ? "" : " · tidak aktif di Data Induk"}</span></td>
        <td>${esc(g.kelas.join(", ") || "–")}</td>
        <td><span class="pin-sel">${statusPin(g)}</span>${g.n_ganti_90 ? `<span class="g-ganti">diganti/dihapus ${g.n_ganti_90}× dalam 90 hari</span>` : ""}</td>
        <td class="gk-aksi">${g.aktif && g.status === "acak" ? `<span class="gk-baris"><button class="garis kecil" data-k="lihat" data-id="${esc(g.id)}">Kartu</button>${bisaBagiBerkas() ? `<button class="kecil" data-k="bagi" data-id="${esc(g.id)}">Bagikan</button>` : ""}<button class="garis kecil" data-k="unduh" data-id="${esc(g.id)}">Unduh</button></span>` : `<span class="kecil redup">${g.aktif ? "buat PIN dulu" : ""}</span>`}</td>
        <td class="kanan">${g.status === "acak" ? `<button class="garis kecil" data-ubah="${esc(g.id)}" title="Buat PIN baru atau hapus PIN (dengan alasan dan konfirmasi)">Ubah PIN…</button>` : g.aktif ? `<button class="garis kecil" data-acak="${esc(g.id)}">Buat PIN</button>` : ""}</td></tr>`).join("")}</tbody></table></div>
      <div id="adm-lihat" class="hidden" role="dialog" aria-label="Kartu PIN"><div class="kl-in"><div class="aksi" style="justify-content:space-between"><b id="kl-nama"></b><button class="garis kecil" id="kl-tutup-kartu">Tutup</button></div>
        <p id="kl-pesan" class="kecil hidden" style="margin:0;color:var(--emas-teks)"></p><div id="kl-isi"></div><div class="aksi" id="kl-aksi"></div>
        <p class="kecil redup" style="margin:0">Bila tombol tidak bekerja: klik kanan gambar → <i>Salin gambar</i> / <i>Simpan gambar</i> (laptop), atau tekan lama gambar (HP).</p></div></div>
      <div id="adm-ubah" class="hidden" role="dialog" aria-label="Ubah PIN guru"><div class="kl-in">
        <div class="aksi" style="justify-content:space-between"><b id="up-judul">Ubah PIN</b><button class="garis kecil" id="up-tutup">Batal</button></div>
        <div id="up-riwayat" class="up-kotak"></div>
        <div class="up-saran" id="up-saran"><span><b>Guru lupa PIN?</b> Tidak perlu diganti — kirim ulang kartunya.</span><button class="kecil" id="up-kartu">Kirim ulang kartu</button></div>
        <fieldset class="up-langkah"><legend>1. Yang dilakukan</legend>
          <label><input type="radio" name="up-aksi" value="ulang"> <span><b>Buat PIN baru</b> — PIN lama langsung tidak berlaku (juga di Asesmen Merdeka dan Matdas)</span></label>
          <label><input type="radio" name="up-aksi" value="hapus"> <span><b>Hapus PIN</b> — guru masuk English Reading dengan ID gurunya dan tidak bisa masuk Asesmen Merdeka</span></label></fieldset>
        <label class="up-langkah"><span>2. Alasan</span><select id="up-alasan"><option value="">— pilih alasan —</option><option>PIN diketahui orang lain (siswa/rekan)</option><option>Guru meminta PIN baru</option><option>Guru tidak mengajar lagi / pindah</option><option value="lain">Lainnya…</option></select>
          <input type="text" id="up-alasan-lain" class="hidden" maxlength="200" placeholder="Tuliskan alasannya (paling sedikit 5 huruf)"></label>
        <label class="up-langkah"><span>3. Ketik ID guru <b id="up-id-contoh"></b> untuk memastikan gurunya benar</span><input type="text" id="up-id" autocomplete="off" spellcheck="false"></label>
        <label class="up-langkah"><span>4. Masukkan lagi PIN admin Anda</span><input type="password" id="up-pin" autocomplete="off"></label>
        <p id="up-pesan" class="kecil hidden" style="margin:0;color:var(--absen-tua);font-weight:600"></p>
        <p class="kecil redup" style="margin:0">Setiap penggantian dan penghapusan dicatat beserta alasannya dan siapa yang melakukannya.</p>
        <div class="aksi" style="justify-content:flex-end"><button class="bahaya" id="up-ok" disabled>Ubah PIN</button></div></div></div>`
      : '<p class="butir redup">Belum ada guru. Tekan <b>Tarik guru dari Data Induk</b>.</p>'}
    <p class="catatan-seksi"><span>PIN guru: PIN pribadi 8 angka, berlaku di English Reading, Asesmen Merdeka, dan Matematika Dasar. Sebelum dibuat, guru bisa masuk English Reading dengan ID gurunya di Data Induk (mis. G161), tetapi tidak bisa masuk Asesmen Merdeka. Halaman ini hanya terbuka untuk guru yang mengajar Bahasa Inggris. Bagikan PIN pribadi langsung ke guru yang bersangkutan.</span></p>
  </section>
  <section class="kartu seksi">
    <div class="seksi-kepala"><span class="seksi-ikon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span>
      <div><h2>PIN admin English Reading</h2><p>Dipakai untuk masuk sebagai admin. PIN admin Matematika Dasar dan PIN operator Asesmen Merdeka juga diterima.</p></div></div>
    <div class="atur-baris"><div class="l"><b>PIN admin baru</b><span>Paling sedikit 8 karakter. Setelah diganti, gunakan PIN baru untuk masuk berikutnya.</span></div>
      <div class="kendali"><div class="kosongkan dua"><input type="password" id="adm-pin-baru" autocomplete="new-password" placeholder="PIN baru" aria-label="PIN admin baru">
        <input type="password" id="adm-pin-ulang" autocomplete="new-password" placeholder="Ulangi PIN baru" aria-label="Ulangi PIN admin baru">
        <button class="gelap" id="adm-pin-simpan">Ganti PIN</button></div></div></div>
  </section>
  <section class="kartu seksi">
    <div class="seksi-kepala"><span class="seksi-ikon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/></svg></span>
      <div><h2>Ukuran database &amp; arsip semester</h2><p>Rincian latihan semester yang sudah berakhir disimpan sebagai berkas arsip, lalu dihapus dari database supaya tetap muat di paket gratis.</p></div></div>
    <div id="arsip-isi"><p class="butir redup">Memuat…</p></div>
    <div id="arsip-kerja"></div>
  </section>
  <section class="kartu seksi bahaya">
    <div class="seksi-kepala"><span class="seksi-ikon" aria-hidden="true">${IKON.sampah}</span><div><h2>Kosongkan data latihan</h2><p>Untuk memulai dari nol, misalnya setelah uji coba atau di awal tahun ajaran.</p></div></div>
    <div class="atur-baris susun"><div class="l"><b>Kosongkan semua data latihan</b><span>Menghapus kemajuan, riwayat nilai, dan sesi <strong>semua siswa</strong> English Reading. Data siswa, pengaturan, dan tahapan khusus tetap. Hanya dengan <strong>PIN kepala sekolah</strong>. Tidak bisa dibatalkan.</span></div>
      <div class="kendali"><div class="kosongkan"><input type="password" id="ks-pin" autocomplete="off" placeholder="PIN kepala sekolah" aria-label="PIN kepala sekolah">
        <input type="text" id="ks-ketik" autocomplete="off" spellcheck="false" placeholder="Ketik KOSONGKAN untuk memastikan" aria-label="Ketik KOSONGKAN">
        <button class="bahaya" id="ks-tombol" disabled>Kosongkan semua</button></div></div></div>
    <p class="catatan-seksi"><span>Hanya beberapa siswa? Hapus satu siswa di <b>Analisis Siswa</b>; beberapa siswa atau satu rombel di <b>Sesi Kegiatan</b> → centang → <b>Hapus data latihan</b>.</span></p>
  </section>`;
  muatArsip();

  if ($("adm-unduh")) $("adm-unduh").onclick = (ev) => jalankanUnduh(ev.currentTarget, async () => {
    const pilih = L.filter((g) => ADM_PILIH.has(g.id) && g.aktif && g.status === "acak"), A = pilih.length ? pilih : L.filter((g) => g.aktif);
    const nama = `Daftar_PIN_Guru_English_Reading_${tglBerkas()}.xlsx`;
    await unduhBukuXLSX({ namaBerkas: nama, judulBuku: "Daftar PIN Guru", lembar: [{
      nama: "PIN guru", judul: "Daftar PIN Guru English Reading", sub: "RAHASIA: jangan dibagikan ke siswa atau grup umum",
      kolom: [{ t: "No", w: 5, rata: "center" }, { t: "Nama guru", w: 36, tebal: true }, { t: "ID guru", w: 10, rata: "center" }, { t: "Rombel Bahasa Inggris", w: 30 },
        { t: "Jenis PIN", w: 18 }, { t: "PIN masuk", w: 14, rata: "center", tebal: true }],
      baris: A.map((g, i) => [i + 1, g.nama, g.id, g.kelas.join(", "), g.status === "acak" ? "PIN pribadi" : "Sementara (ID guru)", g.status === "acak" ? g.pin : g.id]),
      info: [["Isi", pilih.length ? `${A.length} guru terpilih` : `semua guru aktif (${A.length})`], ["Belum punya PIN pribadi", `${A.filter((g) => g.status !== "acak").length} guru`]],
      ubin: [["Guru", A.length], ["PIN pribadi", A.filter((g) => g.status === "acak").length], ["Sementara", A.filter((g) => g.status !== "acak").length]] }] });
    return nama;
  });
  $("adm-tarik").onclick = async (ev) => {
    const b = ev.currentTarget, t = b.textContent; b.disabled = true; b.textContent = "Menarik…";
    try {
      const I = await rpc("er_induk_ambil", { p_pin: PIN });
      if (!I.url || !I.key || !I.pin) throw new Error("Alamat Data Induk belum tersimpan. Simpan dulu lewat admin Aplikasi Tryout (Data siswa → Tarik dari data induk, centang simpan di server).");
      const r = await fetch(`${I.url}/rest/v1/rpc/guru_ekspor`, { method: "POST", headers: { "Content-Type": "application/json", apikey: I.key, Authorization: "Bearer " + I.key }, body: JSON.stringify({ p_pin: I.pin }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.message || "Data Induk menolak permintaan");
      const nG = j.filter((g) => (g.er_kelas || []).length).length, nR = new Set(j.flatMap((g) => g.er_kelas || [])).size;
      if (!confirm(`Tertarik ${nG} guru Bahasa Inggris yang mengajar ${nR} rombel.\n\nSimpan? Daftar rombel tiap guru diganti sesuai jadwal KBM. PIN pribadi yang sudah dibuat tetap berlaku.`)) return;
      const h = await rpc("er_sinkron_guru", { p_pin: PIN, p_rows: j });
      toast(`${h.guru} guru Bahasa Inggris, ${h.rombel} rombel${h.guru_baru ? ` (${h.guru_baru} guru baru)` : ""}`);
      G.rombel = await rpc("er_buka_daftar", { p_pin: PIN }); isiPilihanRombel(); gambarSinkron(); muatAdmin();
    } catch (e) { toast(e.message); } finally { b.disabled = false; b.textContent = t; }
  };
  const acakPin = async (ids, pesan) => {
    if (!confirm(pesan)) return;
    try { const r = await rpc("er_admin_acak", { p_pin: PIN, p_guru: ids }); ADM_PILIH.clear(); r.guru.forEach((g) => ADM_PILIH.add(g.id));
      toast(`PIN pribadi dibuat untuk ${r.guru.length} guru dan sudah dicentang — bagikan kartunya`); muatAdmin(); }
    catch (e) { toast(e.message); }
  };
  if ($("adm-acak-semua")) $("adm-acak-semua").onclick = () => acakPin(null, `Buat PIN pribadi untuk ${belum} guru yang belum punya?\n\nSetelah itu ID guru tidak bisa dipakai lagi untuk masuk oleh guru-guru tersebut. PIN yang sama berlaku di Asesmen Merdeka dan Matematika Dasar. Bagikan PIN masing-masing kepada gurunya.`);
  $("f-admin").querySelectorAll("[data-acak]").forEach((b) => b.onclick = () => { const g = L.find((x) => x.id === b.dataset.acak); acakPin([g.id], `Buat PIN pribadi untuk ${g.nama}?`); });
  // Ubah PIN pribadi — berlapis seperti Matdas: tawarkan kirim ulang kartu, tampilkan riwayat, wajib alasan + ketik ID guru + PIN admin lagi.
  let upG = null;
  const tglUp = (s) => new Date(s).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const hariLalu = (s) => Math.floor((Date.now() - new Date(s)) / 864e5);
  const riwayatPin = (g) => { const n = g.n_ganti_90 || 0, t = g.ganti_terakhir, baru = g.pin_sejak && hariLalu(g.pin_sejak) < 7;
    return `<div>PIN sekarang ${g.pin_sejak ? `dipakai sejak <b>${esc(tglUp(g.pin_sejak))}</b> (${hariLalu(g.pin_sejak)} hari)` : "dibuat sebelum riwayat PIN dicatat"}.</div>`
      + `<div>Diganti/dihapus <b>${n}×</b> dalam 90 hari terakhir${t ? ` · terakhir ${esc(tglUp(t.waktu))}, ${t.aksi === "hapus" ? "dihapus" : "diganti"} oleh ${esc(t.oleh || "?")}: “${esc(t.alasan || "")}”` : ""}.</div>`
      + (n >= 2 || baru ? `<div class="up-awas">${n >= 2 ? "PIN guru ini sudah sering diganti. " : ""}${baru ? "PIN ini baru dibuat; mungkin gurunya belum membaca kartunya. " : ""}Ganti hanya bila benar-benar perlu.</div>` : ""); };
  const aksiUp = () => ($("adm-ubah").querySelector("[name=up-aksi]:checked") || {}).value;
  const alasanUp = () => $("up-alasan").value === "lain" ? $("up-alasan-lain").value.trim() : $("up-alasan").value;
  const cekUbahPin = () => { const a = aksiUp(), b = $("up-ok"); $("up-alasan-lain").classList.toggle("hidden", $("up-alasan").value !== "lain");
    b.textContent = a === "hapus" ? "Hapus PIN" : a === "ulang" ? "Buat PIN baru" : "Ubah PIN";
    b.disabled = !(upG && a && alasanUp().length >= 5 && $("up-id").value.trim().toUpperCase() === upG.id.toUpperCase() && $("up-pin").value.trim()); };
  const tutupUbah = () => { $("adm-ubah").classList.add("hidden"); upG = null; };
  $("f-admin").querySelectorAll("[data-ubah]").forEach((b) => b.onclick = () => {
    const g = L.find((x) => x.id === b.dataset.ubah); if (!g) return; upG = g;
    $("up-judul").textContent = "Ubah PIN · " + g.nama; $("up-id-contoh").textContent = g.id; $("up-riwayat").innerHTML = riwayatPin(g);
    $("adm-ubah").querySelectorAll("[name=up-aksi]").forEach((r) => r.checked = false);
    $("up-alasan").value = ""; $("up-alasan-lain").value = ""; $("up-id").value = ""; $("up-pin").value = "";
    $("up-pesan").classList.add("hidden"); $("up-saran").classList.toggle("hidden", !g.aktif);
    cekUbahPin(); $("adm-ubah").classList.remove("hidden");
  });
  if ($("adm-ubah")) {
    $("up-tutup").onclick = tutupUbah;
    $("adm-ubah").querySelectorAll("input,select").forEach((i) => i.oninput = i.onchange = cekUbahPin);
    $("up-kartu").onclick = () => { const g = upG; tutupUbah(); if (g) lihatKartu(g, `PIN tidak diganti. Kirim ulang kartu ini ke chat pribadi ${g.nama}.`); };
    $("up-ok").onclick = async () => {
      const g = upG, a = aksiUp(), b = $("up-ok"), t = b.textContent; if (!g || !a) return;
      b.disabled = true; b.textContent = "Memproses…"; $("up-pesan").classList.add("hidden");
      try {
        const r = await rpc("er_admin_ubah_pin", { p_pin: PIN, p_guru: g.id, p_aksi: a, p_alasan: alasanUp(), p_id_ketik: $("up-id").value.trim(), p_pin_ulang: $("up-pin").value.trim() });
        tutupUbah();
        if (a === "ulang") { ADM_PILIH.clear(); ADM_PILIH.add(g.id); }
        await muatAdmin(); const baru = ADM && ADM.guru.find((x) => x.id === g.id);
        if (a === "ulang" && baru && baru.pin) lihatKartu(baru, `PIN baru ${r.pin} sudah berlaku; PIN lama tidak bisa dipakai lagi. Kirim kartu ini ke chat pribadi ${g.nama}.`);
        else toast(`PIN pribadi ${g.nama} dihapus — sementara masuk English Reading dengan ID ${g.id}`);
      } catch (e) { $("up-pesan").textContent = e.message; $("up-pesan").classList.remove("hidden"); b.textContent = t; cekUbahPin(); }
    };
  }
  const berPin = L.filter((g) => g.aktif && g.status === "acak");
  [...ADM_PILIH].forEach((id) => { if (!berPin.some((g) => g.id === id)) ADM_PILIH.delete(id); });
  const tombolPilihan = () => { if (!$("adm-n-pilih")) return; const nP = berPin.filter((g) => ADM_PILIH.has(g.id)).length;
    $("adm-n-pilih").textContent = nP ? `${nP} guru terpilih` : "belum ada yang dicentang";
    $("adm-bagi").disabled = !nP; $("adm-png").disabled = !nP; $("adm-bagi").classList.toggle("hidden", !bisaBagiBerkas());
    $("adm-unduh").textContent = nP ? `Unduh XLSX (${nP} guru)` : "Unduh XLSX (semua guru)";
    $("adm-pilih-semua").checked = berPin.length > 0 && berPin.every((g) => ADM_PILIH.has(g.id)); };
  $("f-admin").querySelectorAll("[data-pilih]").forEach((c) => c.onchange = () => { c.checked ? ADM_PILIH.add(c.dataset.pilih) : ADM_PILIH.delete(c.dataset.pilih); tombolPilihan(); });
  $("f-admin").querySelectorAll("[data-k][data-id]").forEach((b) => b.onclick = async () => { const g = L.find((x) => x.id === b.dataset.id); if (!g) return;
    const t = b.textContent; b.disabled = true; b.textContent = "Menyiapkan…";
    try { await aksiKartu(b.dataset.k, g); } catch (e) { toast("Gagal: " + e.message); } finally { b.disabled = false; b.textContent = t; } });
  if ($("adm-pilih-semua")) {
    $("adm-pilih-semua").onchange = (e) => { berPin.forEach((g) => e.target.checked ? ADM_PILIH.add(g.id) : ADM_PILIH.delete(g.id));
      $("f-admin").querySelectorAll("[data-pilih]").forEach((c) => c.checked = ADM_PILIH.has(c.dataset.pilih)); tombolPilihan(); };
    const dipilih = () => berPin.filter((g) => ADM_PILIH.has(g.id));
    $("adm-bagi").onclick = () => bagiKartuBanyak(dipilih());
    $("adm-png").onclick = () => unduhKartuBanyak(dipilih());
    $("kl-tutup-kartu").onclick = () => $("adm-lihat").classList.add("hidden");
    $("adm-lihat").onclick = (e) => { if (e.target.id === "adm-lihat") e.target.classList.add("hidden"); };
    tombolPilihan();
  }
  $("adm-pin-simpan").onclick = async () => {
    const p1 = $("adm-pin-baru").value.trim(), p2 = $("adm-pin-ulang").value.trim();
    if (p1.length < 8) return toast("PIN admin paling sedikit 8 karakter.");
    if (p1 !== p2) return toast("Kedua isian PIN baru belum sama.");
    try { await rpc("er_admin_ganti_pin", { p_pin: PIN, p_baru: p1 }); PIN = p1; ssSet(KUNCI_PIN, p1); $("adm-pin-baru").value = $("adm-pin-ulang").value = ""; toast("PIN admin English Reading diganti"); }
    catch (e) { toast(e.message); }
  };
  const siapKosong = () => { $("ks-tombol").disabled = !($("ks-pin").value.trim() && $("ks-ketik").value.trim().toUpperCase() === "KOSONGKAN"); };
  $("ks-pin").oninput = siapKosong; $("ks-ketik").oninput = siapKosong;
  $("ks-tombol").onclick = async () => {
    if (!confirm("Kosongkan SEMUA data latihan English Reading untuk seluruh siswa? Tindakan ini tidak bisa dibatalkan.")) return;
    $("ks-tombol").disabled = true;
    try {
      const r = await rpc("er_kosongkan_semua", { p_pin_kepsek: $("ks-pin").value.trim() });
      toast(`Data latihan dikosongkan: ${r.siswa} siswa, ${r.hasil} hasil`);
      $("ks-pin").value = ""; $("ks-ketik").value = ""; muatKelas(); if (DAFTAR.length) muatDaftar(true);
    } catch (e) { toast(e.message); siapKosong(); }
  };
}

/* Grafik digambar selebar wadahnya; gambar ulang bila lebar layar berubah (HP diputar). */
let ukurLalu = innerWidth, ukurT = null;
window.addEventListener("resize", () => { clearTimeout(ukurT); ukurT = setTimeout(() => {
  if (Math.abs(innerWidth - ukurLalu) < 40 || !G) return; ukurLalu = innerWidth;
  if (REKAP.length) gambarKelas();
  if (DETAIL && !$("p-siswa").classList.contains("hidden")) gambarSiswa();
}, 250); });

/* ----------------------------------------------------------- mulai */
(() => { const p = ssGet(KUNCI_PIN, null); if (p) masuk(p, true); })();
