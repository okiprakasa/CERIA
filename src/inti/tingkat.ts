/** Kesulitan otomatis: naik setelah 3 benar langsung, turun setelah 2 soal berturut-turut butuh bantuan. */
export interface Tingkat { nilai: number; lancar: number; bantuan: number }

export const awal = (): Tingkat => ({ nilai: 1, lancar: 0, bantuan: 0 });

export function catat(t: Tingkat, benarLangsung: boolean, maks: number): Tingkat {
  if (benarLangsung) {
    const lancar = t.lancar + 1;
    return lancar < 3 ? { ...t, lancar, bantuan: 0 } : { nilai: Math.min(maks, t.nilai + 1), lancar: 0, bantuan: 0 };
  }
  const bantuan = t.bantuan + 1;
  return bantuan < 2 ? { ...t, lancar: 0, bantuan } : { nilai: Math.max(1, t.nilai - 1), lancar: 0, bantuan: 0 };
}
