import type { Bagian } from './bentuk';

export const HITAM = '#2b2b38';
export const [merah, jingga, kuning, hijau, daun, biru, muda, ungu, dadu, putih, krem, coklat, tua, abu] =
  ['#ef4b4b', '#ff9434', '#ffd23f', '#5fc75f', '#3a9d52', '#3d8bfd', '#9fdcff', '#9160e8', '#ff9cc0', '#ffffff', '#ffe9c4', '#b5763f', '#7a4a28', '#a9b4c2'];

export const mata = (x: number, y: number, z: number, s = 0.16): Bagian[] => [['bola', HITAM, -x, y, z, s, s * 1.2, s * 0.7], ['bola', HITAM, x, y, z, s, s * 1.2, s * 0.7]];
export const kembar = (b: Bagian): Bagian[] => {
  const c = [...b] as Bagian;
  c[2] = -b[2];
  if (b[9]) c[9] = -b[9];
  if (b[10]) c[10] = -b[10];
  return [b, c];
};
export const kaki4 = (w: string, x: number, z: number, t: number, s = 0.26): Bagian[] =>
  [[x, z], [-x, z], [x, -z], [-x, -z]].map(([a, b]): Bagian => ['tabung', w, a, t / 2, b, s, t, s]);
