// Dijalankan setiap rilis: ucapan baru ikut dikunci di src/inti/ucapan-lama.json supaya rekaman orang tua untuknya tetap terpakai di versi berikutnya.
// Hanya menambah. Ucapan yang sudah terkunci tidak pernah diubah atau dihapus.
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const berkas = 'src/inti/ucapan-lama.json';
const lama = JSON.parse(readFileSync(berkas, 'utf8'));
const server = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const { UCAPAN } = await server.ssrLoadModule('/src/inti/ucapan.ts');
const baru = [...UCAPAN].filter(([k]) => !Object.hasOwn(lama, k));
for (const [k, u] of baru) lama[k] = u.teks;
await server.close();
if (baru.length) writeFileSync(berkas, JSON.stringify(lama, null, 1) + '\n');
console.log(`${baru.length} ucapan baru dikunci, ${Object.keys(lama).length} seluruhnya.`);
