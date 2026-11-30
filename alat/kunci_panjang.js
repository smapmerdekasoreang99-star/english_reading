// node alat/kunci_panjang.js <berkas naskah>  → daftar soal PG tunggal yang kuncinya paling panjang
const d = require(require('path').resolve(process.argv[2]));
d.soal.forEach((q, i) => {
  if (!q.p || Array.isArray(q.j)) return;
  const pj = q.p.map(x => x.length), m = Math.max(...pj);
  if (pj[0] === m && pj.filter(x => x === m).length === 1) console.log(`${i + 1}. [${q.k}] kunci ${pj[0]} vs ${pj.slice(1).join('/')} :: ${q.p[0]}`);
});
