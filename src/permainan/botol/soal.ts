import isi from '../../isi/laut.json';
import { kocok, pilih, type Acak } from '../../inti/acak';

export type Sifat = 'jumlah' | 'benda' | 'warna' | 'ukuran' | 'hiasan';
export type Makhluk = { benda: string } & Partial<Record<Exclude<Sifat, 'benda'>, string>>;
export interface Pesan { kata: { teks: string; kunci: string; sifat: Sifat }[]; pilihan: Makhluk[]; benar: number }

/** Urutan kata dalam pesan, paling banyak 3 kata. Pengecoh selalu berbeda tepat satu sifat, jadi setiap kata perlu dibaca. */
export const SUSUNAN: Record<number, Sifat[]> = {
  1: ['benda', 'warna', 'ukuran'], 2: ['jumlah', 'benda', 'warna'], 3: ['benda', 'hiasan', 'warna'], 4: ['jumlah', 'benda', 'hiasan'],
};
export const JUMLAH_MAKS = 4;
const ANGKA = ['nol', 'satu', 'dua', 'tiga', 'empat'];
const NILAI: Record<Sifat, readonly string[]> = {
  jumlah: ANGKA.slice(1, JUMLAH_MAKS + 1), benda: isi.benda, warna: isi.warna, ukuran: isi.ukuran, hiasan: isi.hiasan,
};
export const kunciKata = (sifat: Sifat, nilai: string) =>
  sifat === 'jumlah' ? `angka.${ANGKA.indexOf(nilai)}` : sifat === 'warna' ? `warna.${nilai}` : `laut.${nilai}`;

export function buatSoal(tingkat: number, r: Acak, lalu?: string): Pesan {
  const susunan = SUSUNAN[tingkat];
  // Hiasan dan jumlah memakai benda yang bertubuh ringkas; empat hewan berhias terlalu sesak di satu rakit.
  const boleh = (s: Sifat) => (s === 'benda' && tingkat > 1 ? isi.ringkas : s === 'jumlah' ? NILAI.jumlah.slice(0, tingkat === 4 ? 3 : JUMLAH_MAKS) : NILAI[s]);
  const benar = Object.fromEntries(susunan.map((s) => [s, s === 'jumlah' ? pilih(r, boleh(s).slice(1)) : pilih(r, boleh(s).filter((n) => s !== 'benda' || n !== lalu))])) as Makhluk;
  // Tanpa kata warna, hiasan di semua rakit sewarna supaya warnanya tidak menjadi petunjuk.
  if (tingkat === 4) benar.warna = pilih(r, isi.warna);
  const lain = susunan.map((s): Makhluk => ({ ...benar, [s]: pilih(r, boleh(s).filter((n) => n !== benar[s])) }));
  // Satu pengecoh untuk tiap kata; tingkat 4 mendapat satu lagi dengan hiasan yang lain.
  if (tingkat === 4) lain.push({ ...benar, hiasan: pilih(r, isi.hiasan.filter((n) => n !== benar.hiasan && n !== lain[2].hiasan)) });
  const pilihan = kocok(r, [benar, ...lain]);
  return {
    kata: susunan.map((sifat) => ({ teks: benar[sifat]!, kunci: kunciKata(sifat, benar[sifat]!), sifat })),
    pilihan, benar: pilihan.indexOf(benar),
  };
}
/** Sifat yang membedakan pilihan keliru dari pesan: kata inilah yang perlu dibaca lagi. */
export const beda = (p: Pesan, i: number): Sifat => p.kata.find(({ sifat }) => p.pilihan[i][sifat] !== p.pilihan[p.benar][sifat])!.sifat;
export const jumlah = (m: Makhluk) => (m.jumlah ? ANGKA.indexOf(m.jumlah) : 1);
