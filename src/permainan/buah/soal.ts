import { antara, pilih, type Acak } from '../../inti/acak';

export const BUAH = ['apel', 'jeruk', 'mangga'] as const;
export type Buah = (typeof BUAH)[number];
export interface SoalBuah { jenis: 'hitung' | 'tambah' | 'kurang'; a: number; b: number; jawab: number; buah: Buah; dipohon: number }

export const TEMPAT_BUAH = 24;

export function buatSoal(tingkat: number, r: Acak, lalu = 0): SoalBuah {
  const satu = (): Pick<SoalBuah, 'jenis' | 'a' | 'b' | 'jawab'> => {
    if (tingkat <= 2) {
      const a = tingkat === 1 ? antara(r, 1, 10) : antara(r, 11, 20);
      return { jenis: 'hitung', a, b: 0, jawab: a };
    }
    if (tingkat === 4) {
      const a = antara(r, 3, 10);
      const b = antara(r, 1, a - 1);
      return { jenis: 'kurang', a, b, jawab: a - b };
    }
    const jawab = tingkat === 3 ? antara(r, 2, 10) : antara(r, 11, 20);
    const a = antara(r, Math.max(1, jawab - 10), Math.min(10, jawab - 1));
    return { jenis: 'tambah', a, b: jawab - a, jawab };
  };
  let s = satu();
  while (s.jawab === lalu) s = satu();
  return { ...s, buah: pilih(r, BUAH), dipohon: Math.min(TEMPAT_BUAH, s.jawab + antara(r, 2, 4)) };
}
