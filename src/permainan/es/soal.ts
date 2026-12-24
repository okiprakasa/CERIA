import semua from '../../isi/kata.json';
import { kocok, type Acak } from '../../inti/acak';
import type { Kata } from '../jembatan/soal';

/** `minta` dicari berurutan; selalu tersisa satu bongkah supaya kata terakhir tetap perlu didengar. */
export interface SoalEs { pilihan: Kata[]; minta: Kata[]; denganArti: boolean }

/** T1-T2 menyebut arti Indonesianya, T3-T4 hanya bahasa Inggris. Kosakata bertambah mengikuti tingkat kata. */
export function buatSoal(tingkat: number, r: Acak, baru: readonly string[] = []): SoalEs {
  const boleh = kocok(r, (semua as Kata[]).filter((k) => k.tingkat <= tingkat));
  const segar = boleh.filter((k) => !baru.includes(k.kata));
  const pilihan = [...segar, ...boleh.filter((k) => baru.includes(k.kata))].slice(0, tingkat <= 2 ? 3 : 4);
  return { pilihan, minta: kocok(r, pilihan).slice(1), denganArti: tingkat <= 2 };
}
