import isi from '../isi/ucapan.json';
import kebaikan from '../isi/kebaikan.json';
import kata from '../isi/kata.json';
import warna from '../isi/warna.json';
import { isiNama } from './nama';
import { data, rekaman, type Rekaman } from './simpanan';

export interface Ucapan { teks: string; bahasa: 'id' | 'en' }
export const KELOMPOK: Record<string, string> = {
  salam: 'Pembuka CERIA', petunjuk: 'Petunjuk', cerita: 'Cerita kebaikan', suku: 'Suku kata', kata: 'Kata', inggris: 'Bahasa Inggris', angka: 'Angka', huruf: 'Huruf', warna: 'Warna',
};

/** Semua ucapan di aplikasi. Kuncinya juga dipakai untuk rekaman orang tua. */
export const UCAPAN = new Map<string, Ucapan & { kelompok: string }>();
const daftar = (kunci: string, kelompok: string, teks: string, bahasa: 'id' | 'en' = 'id') => UCAPAN.set(kunci, { teks, bahasa, kelompok });

for (const [k, t] of Object.entries(isi.salam)) daftar(k, 'salam', t);
for (const [k, t] of Object.entries(isi.petunjuk)) daftar(k, 'petunjuk', t);
for (const s of [...kebaikan.situasi, ...kebaikan.berdua]) daftar(`situasi.${s.id}`, 'cerita', s.teks);
for (const c of kebaikan.cerita) {
  daftar(`cerita.${c.id}`, 'cerita', c.teks);
  for (const [p, t] of Object.entries(c.akibat)) daftar(`akibat.${c.id}.${p}`, 'cerita', t);
}
for (const [p, t] of Object.entries(kebaikan.pilihan)) daftar(`pilihan.${p}`, 'cerita', t);
for (const [p, t] of Object.entries(kebaikan.arti)) daftar(`arti.${p}`, 'cerita', t);
for (const s of [...new Set(kata.flatMap((k) => k.suku))].sort()) daftar(`suku.${s}`, 'suku', s);
for (const k of kata) {
  daftar(`kata.${k.kata}`, 'kata', k.kata);
  daftar(`inggris.${k.kata}`, 'inggris', k.inggris, 'en');
}
isi.angka.forEach((t, i) => daftar(`angka.${i}`, 'angka', t));
isi.puluhan.forEach((t, i) => daftar(`puluhan.${i + 3}`, 'angka', t));
for (const [h, t] of Object.entries(isi.huruf)) daftar(`huruf.${h}`, 'huruf', t);
for (const w of warna) daftar(`warna.${w.nama}`, 'warna', w.nama);

/** Kunci untuk membaca bilangan 0-99; di atas dua puluh disusun dari puluhan dan satuannya. */
export function kunciBilangan(n: number): string[] {
  if (n <= 20) return [`angka.${n}`];
  const [p, s] = [Math.floor(n / 10), n % 10];
  return [p === 2 ? 'angka.20' : `puluhan.${p}`, ...(s ? [`angka.${s}`] : [])];
}

/** Kalimat dengan nama tokoh pilihan pemain. */
export const teksUcapan = (kunci: string) => isiNama(UCAPAN.get(kunci)?.teks ?? '', data.nama);

const polos = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** Kunci ucapan yang memuat semua kata yang dicari, dari semua kelompok. Yang sama persis di depan, lalu yang cocok di awal kata. */
export function cariUcapan(cari: string): string[] {
  const c = polos(cari);
  if (!c) return [];
  const kataCari = c.split(' ');
  const hasil: string[][] = [[], [], []];
  for (const kunci of UCAPAN.keys()) {
    const t = polos(teksUcapan(kunci));
    if (!kataCari.every((k) => t.includes(k))) continue;
    hasil[t === c ? 0 : kataCari.every((k) => ` ${t}`.includes(` ${k}`)) ? 1 : 2].push(kunci);
  }
  return hasil.flat();
}

/** Rekaman orang tua untuk satu ucapan. `usang` berarti nama tokoh di dalamnya sudah diganti sejak direkam. */
export async function rekamanUcapan(kunci: string): Promise<{ r?: Rekaman; usang: boolean }> {
  const r = await rekaman(kunci);
  const usang = !!r && !!UCAPAN.get(kunci)?.teks.includes('{') && r.teks !== teksUcapan(kunci);
  return { r: usang ? undefined : r, usang };
}
