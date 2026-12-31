import { expect, test } from 'vitest';
import { acakBenih } from '../inti/acak';
import { TINGKAT_MAKS, type NamaPermainan } from '../inti/data';
import { CIRI } from './ragam';

/** Banyak soal berbeda pada versi 1.6, dihitung dengan cara yang sama: `benih` per tingkat. */
const LAMA: Record<string, [ragam: number, benih: number]> = {
  jembatan: [40, 4000], buah: [164, 4000], tito: [8781, 4000], lentera: [1100, 4000], es: [40, 4000], robot: [1807, 4000], gerbang: [324, 4000],
  // Soal detektif begitu banyak sehingga perlu lebih banyak benih supaya hitungannya tidak mentok.
  detektif: [16447, 12000],
  pasir: [82, 4000], botol: [169, 4000], timbang: [121, 4000], rasa: [20, 4000], baik: [22, 4000], bagi: [631, 4000],
};
test.each(Object.keys(CIRI))('ragam soal %s paling sedikit dua kali versi 1.6', (nama) => {
  const [lama, benih] = LAMA[nama];
  const semua = new Set<string>();
  for (let t = 1; t <= TINGKAT_MAKS[nama as NamaPermainan]; t++) for (let i = 0; i < benih && semua.size < lama * 2; i++) semua.add(CIRI[nama](t, acakBenih(i * 7 + t)));
  expect(semua.size).toBeGreaterThanOrEqual(lama * 2);
}, 60_000);
