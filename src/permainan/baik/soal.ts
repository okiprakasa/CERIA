import isi from '../../isi/kebaikan.json';
import type { Rasa } from '../../dunia/taman';
import { kocok, pilih, type Acak } from '../../inti/acak';
import type { NamaTokoh } from '../../inti/nama';

export interface Cerita {
  id: string; tingkat: number; tokoh: NamaTokoh; rasa?: Rasa; benda?: string;
  /** Benda terguling di awal cerita. */
  rebah?: boolean;
  /** Ke mana bendanya berpindah setelah pilihan yang baik. */
  ke?: 'tokoh' | 'cimi' | 'hilang';
  baik: string; lain: string[]; akibat: Record<string, string>;
}
export interface Soal { cerita: Cerita; pilihan: string[] }
export const CERITA = isi.cerita as unknown as Cerita[];

export function buatSoal(tingkat: number, r: Acak, lalu: readonly string[] = []): Soal {
  const cerita = pilih(r, CERITA.filter((c) => c.tingkat === tingkat && !lalu.includes(c.id)));
  return { cerita, pilihan: kocok(r, [cerita.baik, ...cerita.lain]) };
}
/** Semua pilihannya kata santun, jadi yang ditanyakan adalah ucapan, bukan perbuatan. */
export const tentangKata = (c: Cerita) => [c.baik, ...c.lain].every((p) => p in isi.arti);
/** Ucapan setelah memilih: akibatnya di cerita itu, atau arti kata santunnya. */
export const kunciAkibat = (c: Cerita, p: string) => (p in c.akibat ? `akibat.${c.id}.${p}` : `arti.${p}`);
