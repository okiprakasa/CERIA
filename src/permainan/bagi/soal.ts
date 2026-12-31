import { antara, kocok, type Acak } from '../../inti/acak';
import type { NamaTokoh } from '../../inti/nama';

/** `awal`: kue yang sudah ada di piring. `nampan`: kue yang dibagikan. `sisa`: kue yang memang tidak habis dibagi. */
export interface Soal { teman: NamaTokoh[]; awal: number[]; nampan: number; tujuan: number; sisa: number }
export const NAMPAN_MAKS = 14;
export const PIRING_MAKS = 5;
const TEMAN: NamaTokoh[] = ['lila', 'nuri', 'baut', 'wawo', 'cimi'];

/** T1 tiga teman, T2 sebagian sudah punya kue, T3 ada sisa yang tidak cukup dibagi, T4 empat teman, T5 empat teman yang sudah punya kue dan ada sisa. */
export function buatSoal(tingkat: number, r: Acak, lalu = 0): Soal {
  const n = tingkat >= 4 ? 4 : 3;
  const tidakSama = tingkat === 2 || tingkat === 5;
  for (;;) {
    const teman = kocok(r, TEMAN).slice(0, n);
    const tujuan = tidakSama ? antara(r, 3, PIRING_MAKS) : antara(r, 2, n === 4 ? 3 : 4);
    const awal = teman.map(() => (tidakSama ? antara(r, 0, tujuan - 1) : 0));
    const sisa = tingkat === 3 ? antara(r, 1, 2) : tingkat === 4 ? antara(r, 0, 2) : tingkat === 5 ? antara(r, 1, 3) : 0;
    const nampan = tujuan * n - awal.reduce((x, y) => x + y, 0) + sisa;
    if (tujuan === lalu || nampan > NAMPAN_MAKS || (tidakSama && new Set(awal).size === 1)) continue;
    return { teman, awal, nampan, tujuan, sisa };
  }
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
