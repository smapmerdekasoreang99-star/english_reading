// node alat/ganti.js <berkas> <pasangan.json>  : ganti teks persis sekali per pasangan
const fs = require('fs'); const [f, j] = process.argv.slice(2); let s = fs.readFileSync(f, 'utf8');
for (const [a, b] of JSON.parse(fs.readFileSync(j, 'utf8'))) { if (s.split(a).length !== 2) throw new Error('tidak unik/tidak ada: ' + a); s = s.split(a).join(b); }
fs.writeFileSync(f, s);
