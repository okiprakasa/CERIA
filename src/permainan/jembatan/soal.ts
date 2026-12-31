import semua from '../../isi/kata.json';
import { kocok, pilih, type Acak } from '../../inti/acak';

export interface Kata { kata: string; suku: string[]; inggris: string; tingkat: number }
export interface SoalJembatan { kata: Kata; batu: string[] }

const SUKU = [...new Set((semua as Kata[]).flatMap((k) => k.suku))];
/** Suku yang mirip: berbeda satu huruf saja, misalnya "ba" dengan "pa" atau "lan" dengan "la". */
export function mirip(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1);
}

/** Setiap kata mendapat dua batu pengecoh yang mirip, supaya sukunya benar-benar dibaca. */
export function buatSoal(tingkat: number, r: Acak, baru: readonly string[] = []): SoalJembatan {
  const setingkat = (semua as Kata[]).filter((k) => k.tingkat === tingkat);
  const segar = setingkat.filter((k) => !baru.includes(k.kata));
  const kata = pilih(r, segar.length ? segar : setingkat);
  const lain = kocok(r, SUKU.filter((s) => !kata.suku.includes(s)));
  const dekat = lain.filter((s) => kata.suku.some((k) => mirip(k, s)));
  const pengecoh = [...dekat, ...lain.filter((s) => !dekat.includes(s))].slice(0, 2);
  return { kata, batu: kocok(r, [...kata.suku, ...pengecoh]) };
}
