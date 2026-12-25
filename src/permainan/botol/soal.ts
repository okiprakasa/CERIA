import isi from '../../isi/laut.json';
import { antara, kocok, pilih, type Acak } from '../../inti/acak';

export type Sifat = 'jumlah' | 'benda' | 'warna' | 'ukuran' | 'hiasan';
export type Makhluk = { benda: string } & Partial<Record<Exclude<Sifat, 'benda'>, string>>;
export interface Pesan { kata: { teks: string; kunci: string; sifat: Sifat }[]; pilihan: Makhluk[]; benar: number }

/** Urutan kata dalam pesan. Pengecoh selalu berbeda tepat satu sifat, jadi setiap kata perlu dibaca. */
export const SUSUNAN: Record<number, Sifat[]> = {
  1: ['benda', 'warna'], 2: ['benda', 'warna', 'ukuran'], 3: ['jumlah', 'benda', 'warna'], 4: ['benda', 'hiasan', 'warna'],
};
export const JUMLAH_MAKS = 4;
const ANGKA = ['nol', 'satu', 'dua', 'tiga', 'empat'];
const NILAI: Record<Sifat, readonly string[]> = {
  jumlah: ANGKA.slice(1, JUMLAH_MAKS + 1), benda: isi.benda, warna: isi.warna, ukuran: isi.ukuran, hiasan: isi.hiasan,
};
/** Hiasan dan jumlah memakai benda yang bertubuh ringkas. */
const RINGKAS = ['ikan', 'penyu', 'bebek', 'kepiting'];

export const kunciKata = (sifat: Sifat, nilai: string) =>
  sifat === 'jumlah' ? `angka.${ANGKA.indexOf(nilai)}` : sifat === 'warna' ? `warna.${nilai}` : `laut.${nilai}`;

export function buatSoal(tingkat: number, r: Acak, lalu?: string): Pesan {
  const susunan = SUSUNAN[tingkat];
  // T1 memakai kata yang paling mudah dibaca.
  const boleh = (s: Sifat) => (tingkat === 1 && (s === 'benda' || s === 'warna') ? isi.mudah[s] : s === 'benda' && tingkat >= 3 ? RINGKAS : NILAI[s]);
  const benar = Object.fromEntries(susunan.map((s) => [s, s === 'jumlah' ? ANGKA[antara(r, 2, JUMLAH_MAKS)] : pilih(r, boleh(s).filter((n) => s !== 'benda' || n !== lalu))])) as Makhluk;
  const lain = susunan.map((s): Makhluk => ({ ...benar, [s]: pilih(r, boleh(s).filter((n) => n !== benar[s])) }));
  // T1 hanya dua kata: satu pengecoh untuk tiap kata, jadi tiga pilihan.
  const pilihan = kocok(r, [benar, ...lain]);
  return {
    kata: susunan.map((sifat) => ({ teks: benar[sifat]!, kunci: kunciKata(sifat, benar[sifat]!), sifat })),
    pilihan, benar: pilihan.indexOf(benar),
  };
}
/** Sifat yang membedakan pilihan keliru dari pesan: kata inilah yang perlu dibaca lagi. */
export const beda = (p: Pesan, i: number): Sifat => p.kata.find(({ sifat }) => p.pilihan[i][sifat] !== p.pilihan[p.benar][sifat])!.sifat;
export const jumlah = (m: Makhluk) => (m.jumlah ? ANGKA.indexOf(m.jumlah) : 1);
