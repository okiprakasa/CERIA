import { antara, kocok, pilih, type Acak } from '../../inti/acak';

export type Jenis = 'dan' | 'atau' | 'beda';
/** `dari` menunjuk simpul: sakelar lebih dulu, lalu gerbang. `balik` berarti sinyalnya melewati pembalik (BUKAN). */
export interface Kabel { dari: number; balik: boolean }
export interface Gerbang { jenis: Jenis; masuk: [Kabel, Kabel]; x: number; y: number }
export interface SoalGerbang {
  sakelar: { x: number }[];
  gerbang: Gerbang[];
  lampu: { dari: number; x: number }[];
  /** Semua susunan sakelar yang menyalakan seluruh lampu. */
  jawab: boolean[][];
}

type Bentuk = { sakelar: number[]; gerbang: [number, number, number, number][]; lampu: [number, number][] };
/** Gerbang: [simpul kiri, simpul kanan, x, baris]. Lampu: [simpul, x]. Kabelnya tidak pernah bersilangan. */
const TIGA: Bentuk = { sakelar: [-2, 0, 2], gerbang: [[0, 1, -1, 1], [3, 2, 0.5, 2]], lampu: [[4, 0.5]] };
const EMPAT: Bentuk = { sakelar: [-2.55, -0.85, 0.85, 2.55], gerbang: [[0, 1, -1.7, 1], [2, 3, 1.7, 1], [4, 5, 0, 2]], lampu: [[6, 0]] };
const KEMBAR: Bentuk = { sakelar: [-2.55, -0.85, 0.85, 2.55], gerbang: [[0, 1, -1.8, 1], [1, 2, 0, 1], [5, 3, 1.3, 2]], lampu: [[4, -1.8], [6, 1.3]] };
/** Dua lampu berbagi sakelar tengah. */
const PASANG: Bentuk = { sakelar: [-2, 0, 2], gerbang: [[0, 1, -1.1, 1], [1, 2, 1.1, 1]], lampu: [[3, -1.1], [4, 1.1]] };
const cermin = (b: Bentuk): Bentuk => {
  const n = b.sakelar.length;
  const ke = (i: number) => (i < n ? n - 1 - i : i);
  return { sakelar: b.sakelar, gerbang: b.gerbang.map(([kiri, kanan, x, y]) => [ke(kanan), ke(kiri), -x, y]), lampu: b.lampu.map(([dari, x]) => [dari, -x]) };
};

/** [bentuk, paling sedikit dan paling banyak pembalik, gerbang yang boleh, jawaban paling banyak] */
const TINGKAT: Record<number, [Bentuk[], number, number, Jenis[], number]> = {
  1: [[TIGA, cermin(TIGA), PASANG, PASANG], 2, 3, ['dan', 'atau'], 3],
  2: [[EMPAT], 1, 3, ['dan', 'atau'], 4],
  3: [[KEMBAR, cermin(KEMBAR)], 2, 4, ['dan', 'atau'], 3],
  4: [[TIGA, cermin(TIGA), EMPAT, EMPAT], 1, 3, ['dan', 'atau', 'beda'], 4],
  5: [[KEMBAR, cermin(KEMBAR)], 2, 4, ['dan', 'atau', 'beda'], 3],
};

/** Nilai semua simpul: sakelar, lalu gerbang menurut urutannya. */
export function hitung(s: Pick<SoalGerbang, 'gerbang'>, sakelar: readonly boolean[]): boolean[] {
  const nilai = [...sakelar];
  for (const g of s.gerbang) {
    const [a, b] = g.masuk.map((k) => nilai[k.dari] !== k.balik);
    nilai.push(g.jenis === 'dan' ? a && b : g.jenis === 'atau' ? a || b : a !== b);
  }
  return nilai;
}
export const menyala = (s: Pick<SoalGerbang, 'gerbang' | 'lampu'>, sakelar: readonly boolean[]) => {
  const nilai = hitung(s, sakelar);
  return s.lampu.every((l) => nilai[l.dari]);
};

/** Menyalakan semua atau membiarkan semua mati tidak pernah menjadi jawaban, jadi rangkaiannya memang perlu dibaca. `lalu` adalah jawaban sebelumnya, supaya tidak terulang. */
export function buatSoal(tingkat: number, r: Acak, lalu: readonly boolean[] = []): SoalGerbang {
  const [pilihan, min, maks, jenis, batas] = TINGKAT[tingkat];
  for (;;) {
    const bentuk = pilih(r, pilihan);
    const n = bentuk.sakelar.length;
    const semua = Array.from({ length: 2 ** n }, (_, i) => Array.from({ length: n }, (_, j) => !!((i >> j) & 1)));
    const balik = new Set(kocok(r, bentuk.gerbang.flatMap((_, i) => [i * 2, i * 2 + 1])).slice(0, antara(r, min, maks)));
    const gerbang = bentuk.gerbang.map(([a, b, x, y], i): Gerbang => ({ jenis: pilih(r, jenis), x, y, masuk: [{ dari: a, balik: balik.has(i * 2) }, { dari: b, balik: balik.has(i * 2 + 1) }] }));
    if (tingkat > 1 && new Set(gerbang.map((g) => g.jenis)).size < 2) continue;
    if (tingkat >= 4 && !gerbang.some((g) => g.jenis === 'beda')) continue;
    const s = { sakelar: bentuk.sakelar.map((x) => ({ x })), gerbang, lampu: bentuk.lampu.map(([dari, x]) => ({ dari, x })) };
    const jawab = semua.filter((k) => menyala(s, k));
    if (!jawab.length || jawab.length > batas || menyala(s, semua[0]) || menyala(s, semua[semua.length - 1])) continue;
    if (jawab[0].join() === lalu.join()) continue;
    return { ...s, jawab };
  }
}

/** Sakelar yang perlu diubah menuju jawaban terdekat. */
export function saran(s: SoalGerbang, sakelar: readonly boolean[]): number {
  const beda = (j: boolean[]) => j.filter((v, i) => v !== sakelar[i]).length;
  const dekat = [...s.jawab].sort((a, b) => beda(a) - beda(b))[0];
  return dekat.findIndex((v, i) => v !== sakelar[i]);
}
