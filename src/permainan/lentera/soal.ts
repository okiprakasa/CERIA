import { antara, kocok, pilih, type Acak } from '../../inti/acak';

export const LENTERA = ['bintang', 'bulan', 'bola', 'kotak'] as const;
export type Lentera = (typeof LENTERA)[number];
/** `pola` adalah satu ulangan; `kosong` adalah urutan lentera yang hilang, dari kiri ke kanan. */
export interface SoalLentera { pola: Lentera[]; deret: Lentera[]; kosong: number[]; pilihan: Lentera[] }

export const PANJANG_MAKS = 8;
const TIGA = [[0, 1, 2], [0, 0, 1], [0, 1, 1]];
const POLA: Record<number, number[][]> = { 1: [[0, 1]], 2: TIGA, 3: [[0, 1], ...TIGA], 4: [[0, 1, 2], [0, 0, 1, 1], [0, 1, 0, 2]] };

/** Ulangan pertama selalu utuh supaya polanya bisa dibaca. T1-T2 hilang di ujung, T3 di tengah, T4 dua lentera. */
export function buatSoal(tingkat: number, r: Acak): SoalLentera {
  const jenis = kocok(r, LENTERA);
  const pola = pilih(r, POLA[tingkat]).map((i) => jenis[i]);
  const panjang = Math.min(PANJANG_MAKS, pola.length * 2 + antara(r, 1, 2));
  const deret = Array.from({ length: panjang }, (_, i) => pola[i % pola.length]);
  const boleh = Array.from({ length: panjang - pola.length }, (_, i) => i + pola.length);
  const kosong = tingkat <= 2 ? [panjang - 1] : kocok(r, tingkat === 3 ? boleh.slice(0, -1) : boleh).slice(0, tingkat - 2).sort((a, b) => a - b);
  const dipakai = [...new Set(pola)];
  const lain = jenis.filter((j) => !dipakai.includes(j));
  const jumlah = tingkat === 1 ? 2 : tingkat === 4 ? 4 : 3;
  return { pola, deret, kosong, pilihan: kocok(r, [...dipakai, ...lain].slice(0, jumlah)) };
}
