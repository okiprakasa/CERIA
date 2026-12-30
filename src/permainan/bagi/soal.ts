import { antara, kocok, type Acak } from '../../inti/acak';
import type { NamaTokoh } from '../../inti/nama';

/** `awal`: kue yang sudah ada di piring. `nampan`: kue yang dibagikan. `sisa`: kue yang memang tidak habis dibagi. */
export interface Soal { teman: NamaTokoh[]; awal: number[]; nampan: number; tujuan: number; sisa: number }
export const NAMPAN_MAKS = 14;
export const PIRING_MAKS = 5;
const TEMAN: NamaTokoh[] = ['lila', 'nuri', 'baut', 'wawo', 'cimi'];

/** Tingkat 1: dua teman. 2: tiga teman. 3: sebagian sudah punya kue. 4: ada sisa yang tidak cukup dibagi. */
export function buatSoal(tingkat: number, r: Acak, lalu = 0): Soal {
  const n = tingkat === 1 ? 2 : 3;
  const teman = kocok(r, TEMAN).slice(0, n);
  let tujuan: number;
  do tujuan = tingkat === 3 ? antara(r, 3, PIRING_MAKS) : antara(r, tingkat === 1 ? 1 : 2, 4); while (tujuan === lalu);
  const awal = teman.map(() => 0);
  if (tingkat === 3) {
    awal[0] = antara(r, 0, tujuan - 2);
    awal[1] = antara(r, awal[0] + 1, tujuan - 1);
    awal[2] = antara(r, 0, tujuan - 1);
  }
  const sisa = tingkat === 4 ? antara(r, 1, n - 1) : 0;
  return { teman, awal: kocok(r, awal), nampan: tujuan * n - awal.reduce((x, y) => x + y, 0) + sisa, tujuan, sisa };
}

export type Hasil = { jenis: 'adil' } | { jenis: 'masih' } | { jenis: 'kurang' } | { jenis: 'beda'; siapa: number };
export function periksa(s: Soal, piring: readonly number[], nampan: number): Hasil {
  const sedikit = Math.min(...piring);
  if (Math.max(...piring) === sedikit) return nampan === s.sisa ? { jenis: 'adil' } : { jenis: 'masih' };
  if (nampan === 0 && s.sisa) return { jenis: 'kurang' };
  return { jenis: 'beda', siapa: piring.indexOf(sedikit) };
}
/** Satu langkah menuju bagian yang adil: kembalikan yang kebanyakan dulu, lalu tambah yang kurang. */
export function saran(s: Soal, piring: readonly number[]): { ke: number; tambah: 1 | -1 } | undefined {
  const lebih = piring.findIndex((p) => p > s.tujuan);
  if (lebih >= 0) return { ke: lebih, tambah: -1 };
  const sedikit = Math.min(...piring); // teman yang sama dengan yang disebut saat diperiksa
  return sedikit < s.tujuan ? { ke: piring.indexOf(sedikit), tambah: 1 } : undefined;
}
