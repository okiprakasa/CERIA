import { antara, kocok, type Acak } from '../../inti/acak';

/**
 * Kedua piring harus sama berat. T1-T2: mutiara ditambah atau diambil satu per satu.
 * T3-T5: pilih satu kantong yang isinya tepat, jadi jumlahnya perlu dipikirkan dulu.
 */
export interface SoalTimbang {
  /** Banyak mutiara di piring kanan, yang tidak berubah. */
  tujuan: number;
  /** Banyak mutiara yang sudah ada di piring kiri, milik anak. */
  awal: number;
  /** Banyak mutiara yang perlu ditambahkan ke piring kiri; negatif berarti diambil. */
  jawab: number;
  /** Kosong pada T1-T2. */
  kantong: number[];
  /** T4 ke atas: isi piring hanya ditulis angkanya. */
  tertutup: boolean;
}
export const MAKS = 20;

export function buatSoal(tingkat: number, r: Acak, lalu?: number): SoalTimbang {
  for (;;) {
    const tujuan = tingkat === 1 ? antara(r, 2, 6) : tingkat === 2 ? antara(r, 4, 10) : tingkat <= 4 ? antara(r, 5, 10) : antara(r, 11, MAKS);
    if (tujuan === lalu) continue;
    const awal = tingkat === 1 ? 0 : tingkat === 2 ? antara(r, 1, 10) : tingkat <= 4 ? antara(r, 1, tujuan - 1) : antara(r, Math.max(2, tujuan - 10), 10);
    const jawab = tujuan - awal;
    if (jawab === 0 || Math.abs(jawab) > (tingkat === 2 ? 5 : 10)) continue;
    if (tingkat <= 2) return { tujuan, awal, jawab, kantong: [], tertutup: false };
    // Pengecoh berdekatan dengan jawaban, supaya menebak dari besarnya saja tidak cukup.
    const dekat = [-2, -1, 1, 2, 3].map((d) => jawab + d).filter((n) => n >= 1 && n <= 10);
    return { tujuan, awal, jawab, kantong: kocok(r, [jawab, ...kocok(r, dekat).slice(0, 2)]), tertutup: tingkat >= 4 };
  }
}
