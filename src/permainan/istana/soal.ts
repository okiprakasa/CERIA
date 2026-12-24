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
  /** Bayangan tempat balok: berwarna, polos, atau tidak ada. */
  bayangan: 'warna' | 'polos' | 'tidak';
  putar: boolean;
}

export const BAGIAN: Balok[][] = isi.bagian.map((b) => b.balok.map((p) => {
  const [jenis, warna, x, y, z, lx, lz, t] = p as [JenisBalok, string, number, number, number, number, number, number];
  return { jenis, warna, x, y, z, lx, lz, t };
}));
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
  const n = BAGIAN.length;
  const utuh = istana > 0 && istana % n === 0;
  return { balok: BAGIAN.slice(0, utuh ? n : istana % n).flat(), tema: Math.floor((utuh ? istana - 1 : istana) / n) % TEMA.length };
}

/** T1 bayangan berwarna, T2 bayangan polos dan pengecoh, T3 tanpa bayangan, T4 balok harus diputar. */
export function buatSoal(istana: number, tingkat: number, r: Acak): SoalIstana {
  const n = BAGIAN.length;
  const bagian = istana % n;
  const target = BAGIAN[bagian];
  const macam = new Map<string, Macam>();
  for (const b of target) {
    const k = kunci(b);
    const ada = macam.get(k);
    if (ada) ada.jumlah++;
    else macam.set(k, { kunci: k, contoh: melintang(b) ? putarBalok(b) : b, jumlah: 1 });
  }
  const asli = [...macam.values()].filter((m) => ['balok', 'tabung', 'kerucut', 'atap'].includes(m.contoh.jenis));
  const warna = Object.keys(TEMA[0]);
  const jumlah = macam.size + [0, 2, 2, 3][tingkat - 1];
  while (macam.size < jumlah) {
    const c = pilih(r, asli).contoh;
    const palsu: Balok = r() < 0.5 ? { ...c, warna: pilih(r, warna) } : { ...c, lx: c.lx > 2 ? c.lx - 1 : c.lx + 1 };
    const k = kunci(palsu);
    if (!macam.has(k)) macam.set(k, { kunci: k, contoh: palsu, jumlah: 0 });
  }
  return {
    bagian, target, tema: Math.floor(istana / n) % TEMA.length, sudah: BAGIAN.slice(0, bagian).flat(), baki: kocok(r, [...macam.values()]),
    bayangan: tingkat === 1 ? 'warna' : tingkat === 2 ? 'polos' : 'tidak', putar: tingkat === 4,
  };
}
