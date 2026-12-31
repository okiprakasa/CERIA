import isi from '../../isi/istana.json';
import { kocok, pilih, type Acak } from '../../inti/acak';

export type JenisBalok = 'balok' | 'tabung' | 'kerucut' | 'atap' | 'pintu' | 'jendela' | 'bintang' | 'pohon' | 'bunga' | 'lentera';
/** x, y, z adalah sudut terkecil; satu satuan sama dengan satu tonjolan balok. */
export interface Balok { jenis: JenisBalok; warna: string; x: number; y: number; z: number; lx: number; lz: number; t: number }
/** Satu macam balok di baki. Balok pengecoh berjumlah 0 kebutuhan. */
export interface Macam { kunci: string; contoh: Balok; jumlah: number }
export interface SoalIstana {
  bagian: number;
  tema: number;
  sudah: Balok[];
  target: Balok[];
  baki: Macam[];
  /** Bayangan polos di tempat balok berikutnya. */
  bayangan: boolean;
  putar: boolean;
}

/** Dua rancangan istana yang dibangun bergantian; keduanya terdiri atas `BAGIAN` bagian. */
export const RANCANGAN: Balok[][][] = [isi.bagian, isi.bagian2].map((r) => r.map((b) => b.balok.map((p) => {
  const [jenis, warna, x, y, z, lx, lz, t] = p as [JenisBalok, string, number, number, number, number, number, number];
  return { jenis, warna, x, y, z, lx, lz, t };
})));
export const BAGIAN = isi.bagian.length;
/** Macam balok yang muat di baki. */
export const BAKI_MAKS = 8;
export const TEMA = isi.tema as Record<string, string>[];

/** Balok yang sama tetap satu macam walau dipasang melintang. */
export const kunci = (b: Balok) => [b.jenis, b.warna, Math.max(b.lx, b.lz), Math.min(b.lx, b.lz), b.t].join('-');
export const melintang = (b: Balok) => b.lx < b.lz;
export const putarBalok = (b: Balok): Balok => ({ ...b, lx: b.lz, lz: b.lx });
const tumpuk = (a: Balok, b: Balok) => a.x < b.x + b.lx && b.x < a.x + a.lx && a.z < b.z + b.lz && b.z < a.z + a.lz;
export const bertabrakan = (a: Balok, b: Balok) => tumpuk(a, b) && a.y < b.y + b.t && b.y < a.y + a.t;
export const menopang = (bawah: Balok, atas: Balok) => bawah.y + bawah.t === atas.y && tumpuk(bawah, atas);

/** Balok boleh dipasang bila semua penopangnya di bagian ini sudah terpasang. */
export const siap = (target: readonly Balok[], i: number, pasang: ReadonlySet<number>) =>
  target.every((b, j) => pasang.has(j) || !menopang(b, target[i]));

/** Istana yang sudah jadi sampai langkah ke-`istana`. Istana utuh tetap berdiri sampai yang baru dimulai. */
export function berdiri(istana: number): { balok: Balok[]; tema: number } {
  const utuh = istana > 0 && istana % BAGIAN === 0;
  const ke = Math.floor((utuh ? istana - 1 : istana) / BAGIAN);
  return { balok: RANCANGAN[ke % RANCANGAN.length].slice(0, utuh ? BAGIAN : istana % BAGIAN).flat(), tema: ke % TEMA.length };
}

/** T1 bayangan polos dan pengecoh, T2 tanpa bayangan, T3 balok juga harus diputar, T4 baki penuh pengecoh. */
export function buatSoal(istana: number, tingkat: number, r: Acak): SoalIstana {
  const bagian = istana % BAGIAN;
  const ke = Math.floor(istana / BAGIAN);
  const rancangan = RANCANGAN[ke % RANCANGAN.length];
  const target = rancangan[bagian];
  const macam = new Map<string, Macam>();
  for (const b of target) {
    const k = kunci(b);
    const ada = macam.get(k);
    if (ada) ada.jumlah++;
    else macam.set(k, { kunci: k, contoh: melintang(b) ? putarBalok(b) : b, jumlah: 1 });
  }
  const asli = [...macam.values()].filter((m) => ['balok', 'tabung', 'kerucut', 'atap'].includes(m.contoh.jenis));
  const warna = Object.keys(TEMA[0]);
  const jumlah = tingkat === 4 ? BAKI_MAKS : macam.size + [2, 2, 3][tingkat - 1];
  while (macam.size < jumlah) {
    const c = pilih(r, asli).contoh;
    const palsu: Balok = r() < 0.5 ? { ...c, warna: pilih(r, warna) } : { ...c, lx: c.lx > 2 ? c.lx - 1 : c.lx + 1 };
    const k = kunci(palsu);
    if (!macam.has(k)) macam.set(k, { kunci: k, contoh: palsu, jumlah: 0 });
  }
  return {
    bagian, target, tema: ke % TEMA.length, sudah: rancangan.slice(0, bagian).flat(), baki: kocok(r, [...macam.values()]),
    bayangan: tingkat === 1, putar: tingkat > 2,
  };
}
