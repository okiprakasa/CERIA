import { antara, kocok, pilih, type Acak } from '../../inti/acak';

export const LENTERA = ['bintang', 'bulan', 'bola', 'kotak', 'segitiga', 'hati'] as const;
export type Lentera = (typeof LENTERA)[number];
/**
 * `ulang`: `pola` berulang. `tumbuh`: satu bentuk bertambah satu setiap kali, dipisah bentuk lain. `cermin`: kanan adalah bayangan kiri.
 * `kosong` adalah urutan lentera yang hilang, dari kiri ke kanan.
 */
export interface SoalLentera { jenis: 'ulang' | 'tumbuh' | 'cermin'; pola: Lentera[]; deret: Lentera[]; kosong: number[]; pilihan: Lentera[] }

export const PANJANG_MAKS = 9;
const TIGA = [[0, 1, 2], [0, 0, 1], [0, 1, 1]];
const EMPAT = [[0, 0, 1, 1], [0, 1, 0, 2], [0, 1, 1, 2], [0, 0, 1, 2], [0, 1, 2, 3]];
const TUMBUH = [[0, 1, 0, 0, 1, 0, 0, 0, 1], [1, 0, 1, 0, 0, 1, 0, 0, 0]];
const CERMIN = [[0, 1, 2, 3, 2, 1, 0], [0, 1, 1, 2, 1, 1, 0], [0, 1, 2, 2, 1, 0], [0, 1, 2, 0, 0, 2, 1, 0], [0, 1, 2, 3, 3, 2, 1, 0], [0, 0, 1, 2, 2, 1, 0, 0]];

/** T1 pola tiga lentera, T2 hilang di tengah, T3 dua lentera hilang, T4 pola yang bertambah, T5 pola cermin. */
export function buatSoal(tingkat: number, r: Acak): SoalLentera {
  const lampu = kocok(r, LENTERA);
  const isi = (urutan: readonly number[]) => urutan.map((i) => lampu[i]);
  const jenis = tingkat === 4 ? 'tumbuh' : tingkat === 5 ? 'cermin' : 'ulang';
  const pola = isi(pilih(r, tingkat === 4 ? TUMBUH : tingkat === 5 ? CERMIN : tingkat === 1 ? TIGA : tingkat === 2 ? [...TIGA, EMPAT[1], EMPAT[2]] : EMPAT));
  const panjang = jenis === 'ulang' ? Math.min(PANJANG_MAKS, pola.length * 2 + antara(r, 1, 2)) : pola.length;
  const deret = Array.from({ length: panjang }, (_, i) => pola[i % pola.length]);
  // Awal polanya selalu utuh supaya aturannya bisa dibaca; pada pola cermin, sisi kirinya.
  const mulai = jenis === 'ulang' ? pola.length : jenis === 'tumbuh' ? 5 : Math.ceil(panjang / 2);
  const boleh = Array.from({ length: panjang - mulai }, (_, i) => i + mulai);
  const kosong = tingkat === 1 ? [panjang - 1] : tingkat === 2 ? [pilih(r, boleh.slice(0, -1))] : kocok(r, boleh).slice(0, 2).sort((a, b) => a - b);
  const dipakai = [...new Set(pola)];
  const lain = lampu.filter((j) => !dipakai.includes(j));
  return { jenis, pola, deret, kosong, pilihan: kocok(r, [...dipakai, ...lain].slice(0, tingkat === 1 ? 3 : 4)) };
}
