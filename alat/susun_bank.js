/* Memeriksa naskah bacaan baru (alat/naskah/*.js) lalu merakit bank_ujian.js.
   Pemakaian (dari folder English_Reading):
     node alat/susun_bank.js            periksa + tulis bank_ujian.js
     node alat/susun_bank.js cek [id]   periksa saja (boleh satu id)
   Patokan: RENCANA_ER_BANK_UJIAN.md di folder induk. Tidak dimuat halaman. */
'use strict';
const fs = require('fs'), path = require('path');
const AKAR = path.join(__dirname, '..');
const DIR = path.join(__dirname, 'naskah');
const args = process.argv.slice(2), hanyaCek = args[0] === 'cek', satuId = hanyaCek ? args[1] : null;

// Bank lama, untuk memeriksa id ganda.
global.window = global;
for (const f of ['bacaan.js', 'soal.js']) eval(fs.readFileSync(path.join(AKAR, f), 'utf8'));
const idLama = new Set(window.BACAAN.map(b => b.id));

const RE_KALIMAT = /[^.!?]+[.!?]+["'”’]?|[^.!?]+$/g;   // sama dengan app.js
const kalimat = s => (s.match(RE_KALIMAT) || []).map(x => x.trim()).filter(Boolean);
const jumlahKata = s => s.trim().split(/\s+/).filter(Boolean).length;
const reKata = k => new RegExp('\\b' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
const RENTANG = { 3: [130, 200], 4: [250, 350], 5: [350, 450] };
const KATEGORI = ['ide', 'organisasi', 'rinci', 'kata', 'rujukan', 'inferensi', 'tujuan', 'sikap', 'evaluasi'];
const MIN_KAT = { ide: 2, organisasi: 1, rinci: 3, kata: 1, rujukan: 1, inferensi: 3, tujuan: 3, sikap: 2, evaluasi: 3 };

const berkas = fs.readdirSync(DIR).filter(f => f.endsWith('.js')).sort();
const semua = [], galat = [];
const idBaru = new Set();
let pgTunggal = 0, kunciTerpanjang = 0;

for (const f of berkas) {
  delete require.cache[require.resolve(path.join(DIR, f))];
  const d = require(path.join(DIR, f));
  d._f = f;
  if (satuId && d.id !== satuId) { semua.push(d); continue; }
  const e = m => galat.push(`${f} (${d.id}): ${m}`);
  if (!d.id || !/^[a-z0-9-]+$/.test(d.id)) e('id tidak sah');
  if (idLama.has(d.id) || idBaru.has(d.id)) e('id sudah dipakai');
  idBaru.add(d.id);
  if (![3, 4, 5].includes(d.tahap)) e('tahap harus 3, 4, atau 5');
  const nOpsi = d.tahap >= 5 ? 5 : 4;
  const [lo, hi] = RENTANG[d.tahap] || [0, 1e9];
  const nk = jumlahKata(d.teks);
  if (nk < lo || nk > hi) e(`panjang ${nk} kata, harus ${lo}–${hi}`);
  if (/\b(Dr|Mr|Mrs|Ms|St|etc|vs|e\.g|i\.e)\.|\d\.\d|\b[A-Z]\.[A-Z]\./.test(d.teks)) e('ada singkatan/angka bertitik yang memecah kalimat');
  const kEn = kalimat(d.teks), kId = kalimat(d.arti);
  if (kEn.length !== kId.length) e(`kalimat teks ${kEn.length} ≠ kalimat arti ${kId.length}`);
  const par = d.teks.split(/\n\s*\n/);
  if (d.tahap >= 4 && (par.length < 4 || par.length > 7)) e(`paragraf ${par.length}, harus 4–7`);
  if (d.tahap === 3 && (par.length < 3 || par.length > 4)) e(`paragraf ${par.length}, harus 3–4 (jembatan Tahap 3)`);
  // Tahap 3: sub level 6 juga memakai struktur teks (BAGIAN) seperti bacaan Tahap 3 lama.
  if (d.tahap === 3) {
    const g = d.bagian;
    if (!g || !g.jenis || !Array.isArray(g.bagian) || g.bagian.length < 2) e('bagian (struktur teks) wajib untuk Tahap 3, minimal 2 bagian');
    else {
      const urutK = g.bagian.flatMap(x => x[2] || []);
      g.bagian.forEach(([nm, ket, ks]) => { if (!window.BAGIAN_SEMUA.includes(nm)) e(`bagian "${nm}" tidak ada di BAGIAN_SEMUA`); if (!ket || !Array.isArray(ks) || !ks.length) e(`bagian "${nm}" tidak lengkap`); });
      if (urutK.join() !== kEn.map((_, i) => i).join()) e(`indeks kalimat bagian harus 0–${kEn.length - 1} berurutan tanpa celah`);
    }
  } else if (d.bagian) e('bagian hanya untuk Tahap 3');
  if (!Array.isArray(d.ide) || d.ide.length !== par.length) e(`ide pokok ${d.ide && d.ide.length} ≠ paragraf ${par.length}`);
  if (!d.kata || d.kata.length < 10) e('kata penting kurang dari 10');
  (d.kata || []).forEach(([w, a]) => { if (!reKata(w).test(d.teks)) e(`kata "${w}" tidak ada di teks`); if (!a) e(`arti "${w}" kosong`); });
  if (!d.bs || d.bs.length < 6) e('bs kurang dari 6');
  (d.bs || []).forEach(x => { if (x.length !== 3 || typeof x[1] !== 'boolean' || !x[2]) e(`bs tidak lengkap: ${x[0]}`); });
  if (!d.rujukan || d.rujukan.length < 5) e('rujukan kurang dari 5');
  (d.rujukan || []).forEach(([k, pot, ben, pc]) => {
    if (!d.teks.includes(pot)) e(`potongan rujukan tidak ada di teks: "${pot}"`);
    else if (!reKata(k).test(pot)) e(`kata rujukan "${k}" tidak ada di potongannya`);
    if (!ben || !Array.isArray(pc) || pc.length !== nOpsi - 1) e(`rujukan "${k}": pengecoh harus ${nOpsi - 1}`);
  });
  if (!d.sinonim || d.sinonim.length < 8) e('sinonim kurang dari 8');
  (d.sinonim || []).forEach(([k, s, pc]) => {
    if (!reKata(k).test(d.teks)) e(`sinonim: "${k}" tidak ada di teks`);
    if (!s || !Array.isArray(pc) || pc.length !== nOpsi - 1) e(`sinonim "${k}": pengecoh harus ${nOpsi - 1}`);
  });
  const hit = {};
  const pg0 = pgTunggal, kt0 = kunciTerpanjang;
  (d.soal || []).forEach((q, i) => {
    const n = `soal ${i + 1}`;
    if (!q.t || !q.b) e(`${n}: t/b kosong`);
    if (!KATEGORI.includes(q.k)) e(`${n}: k "${q.k}" tidak dikenal`);
    hit[q.k] = (hit[q.k] || 0) + 1;
    if (q.bs) { if (q.bs.length < 4 || q.bs.some(x => typeof x[1] !== 'boolean')) e(`${n}: tabel bs harus ≥4 baris`); return; }
    if (!Array.isArray(q.p)) { e(`${n}: p kosong`); return; }
    if (Array.isArray(q.j)) {
      if (q.p.length < 4 || q.p.length > 5 || !q.j.length || q.j.length >= q.p.length || q.j.some(x => x < 0 || x >= q.p.length)) e(`${n}: PG kompleks tidak sah`);
      return;
    }
    if (q.p.length !== nOpsi) e(`${n}: opsi ${q.p.length}, harus ${nOpsi}`);
    if (q.j !== 0) e(`${n}: kunci harus di indeks 0`);
    if (new Set(q.p).size !== q.p.length) e(`${n}: opsi ganda`);
    pgTunggal++;
    const pj = q.p.map(x => x.length), maks = Math.max(...pj);
    if (pj[0] === maks && pj.filter(x => x === maks).length === 1) kunciTerpanjang++;
  });
  if (pgTunggal > pg0 && (kunciTerpanjang - kt0) / (pgTunggal - pg0) > 0.25) e(`kunci terpanjang ${kunciTerpanjang - kt0}/${pgTunggal - pg0} soal (maks 25%)`);
  for (const [k, m] of Object.entries(MIN_KAT)) if ((hit[k] || 0) < m) e(`soal ${k} ${hit[k] || 0}, minimal ${m}`);
  if (!(d.soal || []).some(q => Array.isArray(q.j))) e('belum ada PG kompleks');
  if (!(d.soal || []).some(q => q.bs)) e('belum ada tabel benar/salah');
  const s9 = (d.soal || []).filter(q => ['inferensi', 'sikap', 'tujuan', 'evaluasi'].includes(q.k)).length;
  if (s9 < 10) e(`soal sub level 9 ${s9}, minimal 10`);
  semua.push(d);
  console.log(`${d.id.padEnd(28)} tahap ${d.tahap}  ${nk} kata  ${par.length} paragraf  ${kEn.length} kalimat  ${(d.soal || []).length} soal`);
}
if (pgTunggal) {
  const pr = Math.round(100 * kunciTerpanjang / pgTunggal);
  console.log(`Kunci terpanjang: ${kunciTerpanjang}/${pgTunggal} PG tunggal (${pr}%)`);
  if (pr > 25) galat.push(`kunci terpanjang ${pr}% (maks 25%)`);
}
if (galat.length) { console.error('\nGALAT:\n' + galat.join('\n')); process.exit(1); }
const t = {}; semua.forEach(d => { t[d.tahap] = (t[d.tahap] || 0) + 1; });
console.log(`OK: ${semua.length} bacaan baru (${Object.entries(t).map(([k, v]) => `tahap ${k}: ${v}`).join(', ')})`);
if (hanyaCek) process.exit(0);

// Rakit bank_ujian.js
const urut = [...semua].sort((a, b) => a.tahap - b.tahap || berkas.indexOf(a._f) - berkas.indexOf(b._f));
const isi = urut.map(d => JSON.stringify({
  b: { id: d.id, tahap: d.tahap, judul: d.judul, teks: d.teks, arti: d.arti },
  soal: d.soal, kata: d.kata, bs: d.bs, ide: d.ide, rujukan: d.rujukan, sinonim: d.sinonim, ...(d.bagian ? { bagian: d.bagian } : {})
}));
const out = `/* Bank bacaan tambahan Level TKA/UTBK (dan jembatan Tahap 3). DIBUAT OTOMATIS oleh alat/susun_bank.js
   dari alat/naskah/*.js — jangan disunting langsung. Dimuat sesudah bacaan.js dan soal.js.
   Bacaan ditambahkan sesudah bacaan lama setahap, jadi urutan level lama tidak bergeser. */
(function () {
  var D = [
${isi.map(s => '    ' + s).join(',\n')}
  ];
  ['SOAL', 'KATA_BACAAN', 'SOAL_BS', 'IDE_POKOK', 'RUJUKAN', 'SINONIM', 'BAGIAN'].forEach(function (k) { window[k] = window[k] || {}; });
  D.forEach(function (d) {
    var id = d.b.id;
    if (window.BACAAN.some(function (x) { return x.id === id; })) return;
    var akhir = -1;
    window.BACAAN.forEach(function (x, i) { if (x.tahap === d.b.tahap) akhir = i; });
    window.BACAAN.splice(akhir + 1, 0, d.b);
    window.SOAL[id] = d.soal;
    window.KATA_BACAAN[id] = d.kata;
    window.SOAL_BS[id] = d.bs;
    window.IDE_POKOK[id] = d.ide;
    window.RUJUKAN[id] = d.rujukan;
    window.SINONIM[id] = d.sinonim;
    if (d.bagian) window.BAGIAN[id] = d.bagian;
  });
})();
`;
fs.writeFileSync(path.join(AKAR, 'bank_ujian.js'), out);
console.log(`Ditulis bank_ujian.js (${Math.round(out.length / 1024)} KB)`);
