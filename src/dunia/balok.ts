import type { Balok } from '../permainan/istana/soal';
import type { Bagian } from './bentuk';

const CELAH = 0.05;
const TANGKAI = '#8a5a34';

/** Bagian 3D sebuah balok. Tonjolan yang tertutup balok lain tidak digambar. */
function bagian(b: Balok, w: Record<string, string>, tertutup: (x: number, y: number, z: number) => boolean): Bagian[] {
  const c = w[b.warna];
  const [x, z, atas] = [b.x + b.lx / 2, b.z + b.lz / 2, b.y + b.t];
  const [lx, lz, t] = [b.lx - CELAH, b.lz - CELAH, b.t - CELAH];
  const y = b.y + t / 2;
  const tonjol = (): Bagian[] => Array.from({ length: b.lx * b.lz }, (_, i) => [b.x + (i % b.lx), b.z + Math.floor(i / b.lx)])
    .filter(([sx, sz]) => !tertutup(sx, atas, sz)).map(([sx, sz]): Bagian => ['tonjol', c, sx + 0.5, atas + 0.06, sz + 0.5, 0.58, 0.2, 0.58]);
  switch (b.jenis) {
    case 'balok': return [['papan', c, x, y, z, lx, t, lz], ...tonjol()];
    case 'tabung': return [['tabung', c, x, y, z, lx, t, lz], ...tonjol()];
    case 'kerucut': return [['kerucut', c, x, y, z, lx * 1.1, t, lz * 1.1]];
    case 'atap': return [['limas', c, x, y, z, lx * 1.06, t, lz * 1.06]];
    case 'pintu': return [['papan', c, x, y, z, lx, t, lz], ['papan', w.toska, x, b.y + 0.85, b.z + b.lz, 1.1, 1.7, 0.08], ['tabung', w.toska, x, b.y + 1.7, b.z + b.lz, 1.1, 0.08, 1.1, 90], ['bola', w.kuning, x + 0.3, b.y + 1, b.z + b.lz + 0.07, 0.18, 0.18, 0.18], ...tonjol()];
    case 'jendela': return [['papan', c, x, y, z, lx, t, lz], ['papan', w.kuning, x, b.y + 0.8, z, 0.9, 1, lz + 0.1], ['tabung', w.kuning, x, b.y + 1.3, z, 0.9, lz + 0.1, 0.9, 90], ...tonjol()];
    case 'bintang': return [['tonjol', c, x, b.y + 0.45, z, 0.18, 0.9, 0.18], ['bintang', c, x, b.y + 1.35, z, 1.5, 1.5, 0.5]];
    case 'pohon': return [['tonjol', TANGKAI, x, b.y + 0.3, z, 0.5, 0.6, 0.5], ['kerucut', c, x, b.y + 1.15, z, 2, 1.3, 2], ['kerucut', c, x, b.y + 1.85, z, 1.5, 1.2, 1.5], ['kerucut', '#ffffff', x, b.y + 2.5, z, 0.95, 1, 0.95]];
    case 'bunga': return [['tonjol', '#5fc75f', x, b.y + 0.3, z, 0.18, 0.6, 0.18], ['bola', c, x, b.y + 0.7, z, 0.95, 0.5, 0.95], ['bola', w.kuning, x, b.y + 0.92, z, 0.4, 0.25, 0.4]];
    case 'lentera': return [['tonjol', TANGKAI, x, b.y + 1, z, 0.22, 2, 0.22], ['bola', c, x, b.y + 2.3, z, 0.9, 0.95, 0.9], ['kerucut', TANGKAI, x, b.y + 2.85, z, 0.9, 0.4, 0.9]];
  }
}

export function bagianBalok(isi: readonly Balok[], w: Record<string, string>, semua: readonly Balok[] = isi): Bagian[] {
  const penuh = new Set(semua.flatMap((b) => Array.from({ length: b.lx * b.lz }, (_, i) => `${b.x + (i % b.lx)},${b.y},${b.z + Math.floor(i / b.lx)}`)));
  return isi.flatMap((b) => bagian(b, w, (x, y, z) => penuh.has(`${x},${y},${z}`)));
}

/** Alas istana: salju, kolam, dan tepi biru. Selalu ada, tidak perlu disusun. */
export const alasIstana = (w: Record<string, string>): Bagian[] => [
  ['papan', w.biru, 0, -0.45, 1, 18, 0.7, 16], ['papan', '#dfe5f6', 0, -0.3, 1, 17, 0.6, 15], ['papan', '#6cc4ea', 0, -0.05, 3, 10, 0.12, 4],
];

/** Gambar balok di baki, dari arah pandang yang sama dengan adegannya: sisi depan dan sisi atas. */
export function gambarBalok(b: Balok, w: Record<string, string>): string {
  const c = w[b.warna];
  const [L, T, D] = [b.lx, b.t * 0.85, b.lz * 0.55];
  const sisi = Math.max(3.4, L + 0.5, T + D + 0.7);
  const e = (cx: number, cy: number, rx: number, ry: number, f: string) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
  const k = (x: number, y: number, l: number, t: number, f: string) => `<rect x="${x}" y="${y}" width="${l}" height="${t}" fill="${f}"/>`;
  const p = (d: string, f: string) => `<path d="${d}" fill="${f}"/>`;
  const gelap = `#${[1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.78 + parseInt('34405c'.slice(i - 1, i + 1), 16) * 0.22).toString(16).padStart(2, '0')).join('')}`;
  const tonjol = (z0: number) => Array.from({ length: b.lx * b.lz }, (_, i) => {
    const [x, y] = [(i % b.lx) + 0.5, z0 + (Math.floor(i / b.lx) + 0.5) * 0.55];
    return e(x, y, 0.29, 0.17, gelap) + e(x, y - 0.12, 0.29, 0.17, c);
  }).join('');
  const kotak = k(0, D, L, T, gelap) + k(0, 0, L, D, c) + tonjol(0);
  const isi: Record<Balok['jenis'], () => string> = {
    balok: () => kotak,
    tabung: () => k(0, D / 2, L, T, gelap) + e(L / 2, D / 2 + T, L / 2, D / 2, gelap) + e(L / 2, D / 2, L / 2, D / 2, c) + tonjol(0),
    kerucut: () => e(L / 2, D / 2 + T, L / 2, D / 2, gelap) + p(`M0 ${D / 2 + T}L${L / 2} 0 ${L} ${D / 2 + T}z`, c),
    atap: () => p(`M0 ${D + T}L${L / 2} ${D / 2} ${L} ${D + T}z`, gelap) + p(`M0 ${D + T}L${L / 2} ${D / 2} 0 ${T + D * 0.2}z M${L} ${D + T}L${L / 2} ${D / 2} ${L} ${T + D * 0.2}z`, c),
    pintu: () => kotak + p(`M${L / 2 - 0.5} ${D + T}v-1.3a.5 .5 0 0 1 1 0v1.3z`, w.toska),
    jendela: () => kotak + p(`M${L / 2 - 0.4} ${D + T - 0.2}v-.8a.4 .4 0 0 1 .8 0v.8z`, w.kuning),
    bintang: () => k(L / 2 - 0.08, 1.2, 0.16, 1.2, gelap) + p(`M${Array.from({ length: 10 }, (_, i) => { const [r, a] = [i % 2 ? 0.45 : 0.95, (i / 5 - 0.5) * Math.PI]; return `${(L / 2 + Math.cos(a) * r).toFixed(2)} ${(0.95 + Math.sin(a) * r).toFixed(2)}`; }).join('L')}z`, c),
    pohon: () => k(L / 2 - 0.2, 2.6, 0.4, 0.7, TANGKAI) + p(`M0 2.8L${L / 2} 1.1 ${L} 2.8z`, gelap) + p(`M.2 2L${L / 2} .5 ${L - 0.2} 2z`, c) + p(`M.5 1.1L${L / 2} 0 ${L - 0.5} 1.1z`, '#fff'),
    bunga: () => k(0.42, 0.8, 0.16, 1, '#5fc75f') + e(0.5, 0.6, 0.6, 0.5, c) + e(0.5, 0.55, 0.22, 0.18, w.kuning),
    lentera: () => k(0.4, 1, 0.2, 2, TANGKAI) + e(0.5, 0.9, 0.5, 0.52, c) + p('M0 .5L.5 0 1 .5z', TANGKAI),
  };
  const tinggi = { bintang: 2.4, pohon: 3.3, bunga: 1.8, lentera: 3 }[b.jenis as string] ?? T + D;
  return `<svg viewBox="${(L - sisi) / 2} ${(tinggi - sisi) / 2} ${sisi} ${sisi}" aria-hidden="true"><g stroke="#34405c" stroke-opacity=".35" stroke-width=".05" stroke-linejoin="round">${isi[b.jenis]()}</g></svg>`;
}
