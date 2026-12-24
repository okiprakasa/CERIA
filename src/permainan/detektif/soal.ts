import { kocok, type Acak } from '../../inti/acak';

export const ROBOT = ['merah', 'kuning', 'biru', 'hijau', 'ungu'] as const;
export type NamaRobot = (typeof ROBOT)[number];
/** `kiri` berarti di mana saja di sebelah kiri; `dekat` bersebelahan; `jauh` tidak bersebelahan. Rumah dihitung dari 0. */
export type Petunjuk =
  | { jenis: 'di' | 'bukan'; a: NamaRobot; rumah: number }
  | { jenis: 'kiri' | 'dekat' | 'jauh'; a: NamaRobot; b: NamaRobot };
export interface SoalDetektif { robot: NamaRobot[]; petunjuk: Petunjuk[]; jawab: NamaRobot[] }

export function cocok(p: Petunjuk, susunan: readonly (NamaRobot | null)[]): boolean {
  const a = susunan.indexOf(p.a);
  if ('rumah' in p) return (a === p.rumah) === (p.jenis === 'di');
  const b = susunan.indexOf(p.b);
  if (p.jenis === 'kiri') return a < b;
  return (Math.abs(a - b) === 1) === (p.jenis === 'dekat');
}

function susunan<T>(isi: readonly T[]): T[][] {
  return isi.length ? isi.flatMap((x, i) => susunan([...isi.slice(0, i), ...isi.slice(i + 1)]).map((s) => [x, ...s])) : [[]];
}
export const penyelesaian = (robot: readonly NamaRobot[], p: readonly Petunjuk[]) => susunan(robot).filter((s) => p.every((q) => cocok(q, s)));

/** [banyak robot, jenis yang boleh, `di` paling banyak, petunjuk paling sedikit, petunjuk paling banyak] */
const TINGKAT: Record<number, [number, Petunjuk['jenis'][], number, number, number]> = {
  1: [3, ['di', 'kiri', 'dekat'], 1, 2, 3],
  2: [4, ['di', 'bukan', 'kiri', 'dekat'], 1, 3, 4],
  3: [4, ['bukan', 'kiri', 'dekat', 'jauh'], 0, 3, 5],
  4: [5, ['di', 'bukan', 'kiri', 'dekat', 'jauh'], 1, 4, 6],
  5: [5, ['bukan', 'kiri', 'dekat', 'jauh'], 0, 4, 6],
};

/** Petunjuk selalu benar, tidak ada yang mubazir, dan hanya cocok dengan satu susunan. */
export function buatSoal(tingkat: number, r: Acak): SoalDetektif {
  const [n, jenis, maksDi, min, maks] = TINGKAT[tingkat];
  for (;;) {
    const jawab = kocok(r, ROBOT).slice(0, n);
    const semua: Petunjuk[] = jawab.flatMap((a) => [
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
    if (sisa.length !== 1) continue;
    for (const p of [...petunjuk]) {
      const tanpa = petunjuk.filter((q) => q !== p);
      if (penyelesaian(jawab, tanpa).length === 1) petunjuk = tanpa;
    }
    if (petunjuk.length < min || petunjuk.length > maks || new Set(petunjuk.map((p) => p.jenis)).size < 2) continue;
    return { robot: ROBOT.filter((n) => jawab.includes(n)), petunjuk, jawab };
  }
}
