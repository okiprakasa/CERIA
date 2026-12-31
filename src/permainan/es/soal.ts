import semua from '../../isi/kata.json';
import { kocok, type Acak } from '../../inti/acak';
import type { Kata } from '../jembatan/soal';

/** `minta` dicari berurutan; satu permintaan bisa berisi dua kata. Selalu tersisa satu bongkah supaya kata terakhir tetap perlu didengar. */
export interface SoalEs { pilihan: Kata[]; minta: Kata[][]; denganArti: boolean }

/** T1 menyebut arti Indonesianya, T2 ke atas hanya bahasa Inggris, T4 dua kata sekaligus. Kosakata bertambah di setiap tingkat. */
export function buatSoal(tingkat: number, r: Acak, baru: readonly string[] = []): SoalEs {
  const boleh = kocok(r, (semua as Kata[]).filter((k) => k.tingkat <= tingkat + 1));
  const segar = boleh.filter((k) => !baru.includes(k.kata));
  const pilihan = [...segar, ...boleh.filter((k) => baru.includes(k.kata))].slice(0, 4);
  const [a, b, c] = kocok(r, pilihan);
  return { pilihan, minta: tingkat === 4 ? [[a, b], [c]] : [[a], [b], [c]], denganArti: tingkat === 1 };
}
