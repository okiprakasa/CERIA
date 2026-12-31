import { kocok, type Acak } from '../../inti/acak';

export const ROBOT = ['merah', 'kuning', 'biru', 'hijau', 'ungu', 'putih'] as const;
export type NamaRobot = (typeof ROBOT)[number];
/** `kiri` berarti di mana saja di sebelah kiri; `dekat` bersebelahan; `jauh` tidak bersebelahan; `ujung` di rumah pertama atau terakhir. Rumah dihitung dari 0. */
export type Petunjuk =
  | { jenis: 'di' | 'bukan'; a: NamaRobot; rumah: number }
  | { jenis: 'kiri' | 'dekat' | 'jauh'; a: NamaRobot; b: NamaRobot }
  | { jenis: 'ujung'; a: NamaRobot };
export interface SoalDetektif { robot: NamaRobot[]; petunjuk: Petunjuk[]; jawab: NamaRobot[] }

export function cocok(p: Petunjuk, susunan: readonly (NamaRobot | null)[]): boolean {
  const a = susunan.indexOf(p.a);
  if ('rumah' in p) return (a === p.rumah) === (p.jenis === 'di');
  if (p.jenis === 'ujung') return a === 0 || a === susunan.length - 1;
  const b = susunan.indexOf(p.b);
  if (p.jenis === 'kiri') return a < b;
  return (Math.abs(a - b) === 1) === (p.jenis === 'dekat');
}

const acak = (isi: readonly number[]): number[][] => (isi.length ? isi.flatMap((x, i) => acak([...isi.slice(0, i), ...isi.slice(i + 1)]).map((s) => [x, ...s])) : [[]]);
/** Semua urutan untuk 0-5 robot, dihitung sekali saja karena pembuat soal memakainya berulang kali. */
const URUTAN = [0, 1, 2, 3, 4, 5].map((n) => acak(Array.from({ length: n }, (_, i) => i)));
const susunan = <T>(isi: readonly T[]): T[][] => URUTAN[isi.length].map((u) => u.map((i) => isi[i]));
export const penyelesaian = (robot: readonly NamaRobot[], p: readonly Petunjuk[]) => susunan(robot).filter((s) => p.every((q) => cocok(q, s)));

/** [banyak robot, jenis yang boleh, `di` paling banyak, petunjuk paling sedikit, petunjuk paling banyak] */
const TINGKAT: Record<number, [number, Petunjuk['jenis'][], number, number, number]> = {
  1: [4, ['di', 'bukan', 'kiri', 'dekat'], 1, 3, 4],
  2: [4, ['bukan', 'kiri', 'dekat', 'jauh', 'ujung'], 0, 3, 5],
  3: [5, ['di', 'bukan', 'kiri', 'dekat', 'jauh', 'ujung'], 1, 4, 6],
  4: [5, ['bukan', 'kiri', 'dekat', 'jauh', 'ujung'], 0, 4, 6],
  5: [5, ['kiri', 'dekat', 'jauh', 'ujung'], 0, 4, 6],
};

/** Petunjuk selalu benar, tidak ada yang mubazir, dan hanya cocok dengan satu susunan. */
export function buatSoal(tingkat: number, r: Acak): SoalDetektif {
  const [n, jenis, maksDi, min, maks] = TINGKAT[tingkat];
  for (;;) {
    const jawab = kocok(r, ROBOT).slice(0, n);
    const semua: Petunjuk[] = jawab.flatMap((a) => [
      { jenis: 'ujung', a },
      ...jawab.flatMap((_, rumah): Petunjuk[] => [{ jenis: 'di', a, rumah }, { jenis: 'bukan', a, rumah }]),
      ...jawab.filter((b) => b !== a).flatMap((b): Petunjuk[] => [{ jenis: 'kiri', a, b }, ...(a < b ? [{ jenis: 'dekat', a, b } as const, { jenis: 'jauh', a, b } as const] : [])]),
    ]);
    let petunjuk: Petunjuk[] = [];
    let sisa = susunan(jawab);
    for (const p of kocok(r, semua)) {
      if (sisa.length === 1) break;
      if (!jenis.includes(p.jenis) || !cocok(p, jawab) || (p.jenis === 'di' && petunjuk.filter((q) => q.jenis === 'di').length >= maksDi)) continue;
      const baru = sisa.filter((s) => cocok(p, s));
      if (baru.length < sisa.length) { petunjuk.push(p); sisa = baru; }
    }
    if (sisa.length !== 1 || petunjuk.length < min) continue;
    const semuaSusunan = susunan(jawab);
    for (const p of [...petunjuk]) {
      const tanpa = petunjuk.filter((q) => q !== p);
      // Jawabannya sendiri selalu cocok, jadi cukup dicari satu susunan lain.
      if (!semuaSusunan.some((s) => s.some((n, i) => n !== jawab[i]) && tanpa.every((q) => cocok(q, s)))) petunjuk = tanpa;
    }
    if (petunjuk.length < min || petunjuk.length > maks || new Set(petunjuk.map((p) => p.jenis)).size < 2) continue;
    return { robot: ROBOT.filter((n) => jawab.includes(n)), petunjuk, jawab };
  }
}
