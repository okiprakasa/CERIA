import { antara, pilih, type Acak } from '../../inti/acak';

export const BUAH = ['apel', 'jeruk', 'mangga'] as const;
export type Buah = (typeof BUAH)[number];
/**
 * `jumlah`: `suku` dijumlahkan; yang negatif berarti dikurangi.
 * `kali`: `suku` berisi [banyak keranjang, isi tiap keranjang].
 */
export interface SoalBuah { jenis: 'jumlah' | 'kali'; suku: number[]; jawab: number; buah: Buah; dipohon: number }

export const TEMPAT_BUAH = 24;
export const JAWAB_MAKS = 20;

/** T1 tambah dan kurang sampai 10, T2 tambah sampai 20, T3 kurang dari 20, T4 tiga bilangan, T5 kelompok yang sama banyak. */
function suku(tingkat: number, r: Acak): number[] {
  if (tingkat === 1) {
    const [a, b] = [antara(r, 1, 10), antara(r, 1, 9)];
    return [a, r() < 0.5 ? b : -b];
  }
  if (tingkat === 2) return [antara(r, 2, 18), antara(r, 2, 18)];
  if (tingkat === 3) return [antara(r, 11, 20), -antara(r, 2, 19)];
  if (tingkat === 4) {
    const [b, c] = [antara(r, 2, 9), antara(r, 2, 9)];
    return [antara(r, 3, 15), ...pilih(r, [[b, c], [b, -c], [-b, c], [-b, -c]])];
  }
  return [antara(r, 2, 5), antara(r, 2, 10)];
}
const BATAS = [[1, 10], [11, 20], [1, 18], [1, 20], [4, 20]];

export function buatSoal(tingkat: number, r: Acak, lalu = 0): SoalBuah {
  const [bawah, atas] = BATAS[tingkat - 1];
  for (;;) {
    const s = suku(tingkat, r);
    const jenis = tingkat === 5 ? 'kali' : 'jumlah';
    const jawab = jenis === 'kali' ? s[0] * s[1] : s.reduce((a, b) => a + b);
    if (jawab === lalu || jawab < bawah || jawab > atas) continue;
    // Hasil sementaranya juga tidak boleh kurang dari nol atau lebih dari dua puluh.
    if (jenis === 'jumlah' && (s[0] + s[1] < 0 || s[0] + s[1] > JAWAB_MAKS)) continue;
    return { jenis, suku: s, jawab, buah: pilih(r, BUAH), dipohon: Math.min(TEMPAT_BUAH, jawab + antara(r, 2, 4)) };
  }
}
