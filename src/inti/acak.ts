export type Acak = () => number;

/** Pengacak berbenih supaya soal dapat diuji. */
export function acakBenih(benih: number): Acak {
  let a = benih >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Bilangan bulat dari `a` sampai `b`, keduanya termasuk. */
export const antara = (r: Acak, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
export const pilih = <T>(r: Acak, isi: readonly T[]): T => isi[Math.floor(r() * isi.length)];

export function kocok<T>(r: Acak, isi: readonly T[]): T[] {
  const hasil = [...isi];
  for (let i = hasil.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [hasil[i], hasil[j]] = [hasil[j], hasil[i]];
  }
  return hasil;
}
