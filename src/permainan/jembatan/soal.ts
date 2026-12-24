import semua from '../../isi/kata.json';
import { antara, kocok, pilih, type Acak } from '../../inti/acak';

export interface Kata { kata: string; suku: string[]; inggris: string; tingkat: number }
export interface SoalJembatan { kata: Kata; batu: string[] }

/** T1 tanpa pengecoh; T2 ke atas 1-2 batu pengecoh dari kata setingkat. */
export function buatSoal(tingkat: number, r: Acak, baru: readonly string[] = []): SoalJembatan {
  const setingkat = (semua as Kata[]).filter((k) => k.tingkat === tingkat);
  const segar = setingkat.filter((k) => !baru.includes(k.kata));
  const kata = pilih(r, segar.length ? segar : setingkat);
  const lain = [...new Set(setingkat.flatMap((k) => k.suku))].filter((s) => !kata.suku.includes(s));
  const pengecoh = tingkat === 1 ? [] : kocok(r, lain).slice(0, antara(r, 1, 2));
  let batu = kocok(r, [...kata.suku, ...pengecoh]);
  // Tanpa pengecoh, batu tidak boleh sudah berurutan benar.
  if (tingkat === 1 && batu[0] === kata.suku[0]) batu = [...batu].reverse();
  return { kata, batu };
}
