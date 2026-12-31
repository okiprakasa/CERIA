import { antara, kocok, type Acak } from '../../inti/acak';

/**
 * Kedua piring harus sama berat. T1: mutiara ditambah atau diambil satu per satu.
 * T2 ke atas: pilih kantong yang isinya tepat, jadi jumlahnya perlu dipikirkan dulu.
 */
export interface SoalTimbang {
  /** Isi piring kanan, yang tidak berubah; pada T4 berupa dua bilangan yang harus dijumlahkan dulu. */
  kanan: number[];
  tujuan: number;
  /** Banyak mutiara yang sudah ada di piring kiri, milik anak. */
  awal: number;
  /** Banyak mutiara yang perlu ditambahkan ke piring kiri; negatif berarti diambil. */
  jawab: number;
  /** Kosong pada T1. */
  kantong: number[];
  /** Kantong yang tepat: satu, atau dua pada T5. */
  tepat: number[];
}
export const MAKS = 20;

export function buatSoal(tingkat: number, r: Acak, lalu?: number): SoalTimbang {
  for (;;) {
    const kanan = tingkat === 1 ? [antara(r, 4, 12)] : tingkat === 2 ? [antara(r, 5, 10)] : tingkat === 4 ? [antara(r, 3, 10), antara(r, 2, 9)] : [antara(r, 11, MAKS)];
    const tujuan = kanan.reduce((a, b) => a + b);
    if (tujuan === lalu || tujuan < 4) continue;
    const awal = antara(r, 1, tingkat === 1 ? 12 : tujuan - 1);
    const jawab = tujuan - awal;
    if (tingkat === 1) {
      if (jawab === 0 || Math.abs(jawab) > 6) continue;
      return { kanan, tujuan, awal, jawab, kantong: [], tepat: [] };
    }
    if (tingkat === 5) {
      const [x, y] = [antara(r, 1, 9), antara(r, 1, 9)];
      if (x === y || x + y !== jawab) continue;
      const lain = kocok(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]).filter((n) => n !== x && n !== y);
      // Hanya satu pasangan yang jumlahnya tepat, dan tidak ada satu kantong pun yang sudah cukup sendirian.
      const pas = lain.filter((n) => n !== jawab && n + x !== jawab && n + y !== jawab);
      const c = pas.find((n) => pas.some((m) => m !== n && m + n !== jawab));
      if (c === undefined) continue;
      const d = pas.find((m) => m !== c && m + c !== jawab)!;
      return { kanan, tujuan, awal, jawab, kantong: kocok(r, [x, y, c, d]), tepat: [x, y] };
    }
    if (jawab > 10 || (tingkat === 4 && kanan.includes(awal))) continue;
    // Pengecoh berdekatan dengan jawaban, supaya menebak dari besarnya saja tidak cukup.
    const dekat = [-2, -1, 1, 2, 3].map((d) => jawab + d).filter((n) => n >= 1 && n <= 10);
    return { kanan, tujuan, awal, jawab, kantong: kocok(r, [jawab, ...kocok(r, dekat).slice(0, 2)]), tepat: [jawab] };
  }
}
