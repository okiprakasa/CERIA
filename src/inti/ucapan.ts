import isi from '../isi/ucapan.json';
import kata from '../isi/kata.json';
import warna from '../isi/warna.json';

export interface Ucapan { teks: string; bahasa: 'id' | 'en' }
export const KELOMPOK: Record<string, string> = {
  petunjuk: 'Petunjuk', suku: 'Suku kata', kata: 'Kata', inggris: 'Bahasa Inggris', angka: 'Angka', huruf: 'Huruf', warna: 'Warna',
};

/** Semua ucapan di aplikasi. Kuncinya juga dipakai untuk rekaman orang tua. */
export const UCAPAN = new Map<string, Ucapan & { kelompok: string }>();
const daftar = (kunci: string, kelompok: string, teks: string, bahasa: 'id' | 'en' = 'id') => UCAPAN.set(kunci, { teks, bahasa, kelompok });

for (const [k, t] of Object.entries(isi.petunjuk)) daftar(k, 'petunjuk', t);
for (const s of [...new Set(kata.flatMap((k) => k.suku))].sort()) daftar(`suku.${s}`, 'suku', s);
for (const k of kata) {
  daftar(`kata.${k.kata}`, 'kata', k.kata);
  daftar(`inggris.${k.kata}`, 'inggris', k.inggris, 'en');
}
isi.angka.forEach((t, i) => daftar(`angka.${i}`, 'angka', t));
for (const [h, t] of Object.entries(isi.huruf)) daftar(`huruf.${h}`, 'huruf', t);
for (const w of warna) daftar(`warna.${w.nama}`, 'warna', w.nama);
