import * as THREE from 'three';
import { bahan, gabung, type Bagian } from './bentuk';

const HITAM = '#2b2b38';
const [merah, jingga, kuning, hijau, daun, biru, muda, ungu, dadu, putih, krem, coklat, tua, abu] =
  ['#ef4b4b', '#ff9434', '#ffd23f', '#5fc75f', '#3a9d52', '#3d8bfd', '#9fdcff', '#9160e8', '#ff9cc0', '#ffffff', '#ffe9c4', '#b5763f', '#7a4a28', '#a9b4c2'];

const mata = (x: number, y: number, z: number, s = 0.16): Bagian[] => [['bola', HITAM, -x, y, z, s, s * 1.2, s * 0.7], ['bola', HITAM, x, y, z, s, s * 1.2, s * 0.7]];
const kembar = (b: Bagian): Bagian[] => {
  const c = [...b] as Bagian;
  c[2] = -b[2];
  if (b[9]) c[9] = -b[9];
  if (b[10]) c[10] = -b[10];
  return [b, c];
};
const kaki4 = (w: string, x: number, z: number, t: number, s = 0.26): Bagian[] =>
  [[x, z], [-x, z], [x, -z], [-x, -z]].map(([a, b]): Bagian => ['tabung', w, a, t / 2, b, s, t, s]);

/** Benda untuk gambar soal dan hadiah warna. Tinggi kira-kira 2 satuan, menghadap +z, berdiri di y = 0. */
const BENDA: Record<string, Bagian[]> = {
  bola: [['bola', merah, 0, 1, 0, 1.8, 1.8, 1.8], ['donat', putih, 0, 1, 0, 1.88, 1.88, 1.3], ['donat', kuning, 0, 1, 0, 1.88, 1.88, 1.3, 0, 90]],
  buku: [['kotak', biru, 0, 1, 0.2, 1.5, 1.9, 0.12], ['kotak', putih, 0.04, 1, 0, 1.4, 1.75, 0.34], ['kotak', biru, 0, 1, -0.2, 1.5, 1.9, 0.12], ['kotak', biru, -0.74, 1, 0, 0.14, 1.9, 0.5], ['bola', kuning, 0.08, 1.15, 0.27, 0.7, 0.7, 0.1], ['kotak', kuning, 0.08, 0.5, 0.27, 0.8, 0.12, 0.08]],
  topi: [['tabung', kuning, 0, 0.45, 0, 2.3, 0.14, 2.3], ['tabung', kuning, 0, 0.8, 0, 1.3, 0.7, 1.3], ['kubah', kuning, 0, 1.12, 0, 1.3, 0.7, 1.3], ['tabung', merah, 0, 0.68, 0, 1.36, 0.28, 1.36]],
  meja: [['kotak', coklat, 0, 1.4, 0, 2.3, 0.22, 1.4], ...kaki4(tua, 0.9, 0.5, 1.35, 0.2)],
  roti: [['kotak', '#c9823c', 0, 0.75, 0, 1.6, 1.3, 0.7], ['tabung', '#c9823c', -0.4, 1.35, 0, 0.95, 0.7, 0.75, 90], ['tabung', '#c9823c', 0.4, 1.35, 0, 0.95, 0.7, 0.75, 90], ['kotak', '#ffe2ad', 0, 0.78, 0.2, 1.36, 1.1, 0.42], ['tabung', '#ffe2ad', -0.38, 1.33, 0.2, 0.75, 0.42, 0.58, 90], ['tabung', '#ffe2ad', 0.38, 1.33, 0.2, 0.75, 0.42, 0.58, 90]],
  dadu: [['kotak', putih, 0, 0.95, 0, 1.6, 1.6, 1.6], ...[[0, 0], [0.42, 0.42], [-0.42, 0.42], [0.42, -0.42], [-0.42, -0.42]].map(([x, y]): Bagian => ['bola', merah, x, 0.95 + y, 0.79, 0.3, 0.3, 0.12]), ['bola', biru, 0, 1.74, 0, 0.36, 0.12, 0.36], ['bola', hijau, 0.79, 1.3, 0.35, 0.12, 0.3, 0.3], ['bola', hijau, 0.79, 0.6, -0.35, 0.12, 0.3, 0.3]],
  batu: [['batu', abu, -0.15, 0.7, 0, 1.9, 1.5, 1.5, 0, 20], ['batu', '#8d99a8', 0.8, 0.35, 0.35, 0.8, 0.7, 0.8], ['bola', daun, -0.4, 1.35, 0.1, 0.8, 0.25, 0.7]],
  susu: [['kotak', putih, 0, 0.7, 0, 1.15, 1.4, 1], ['kotak', biru, 0, 0.16, 0, 1.18, 0.32, 1.03], ['kotak', biru, 0, 1.42, 0, 1.14, 0.7, 0.7, 45], ['kotak', putih, 0, 1.98, 0, 1.15, 0.3, 0.12], ['bola', putih, 0, 0.85, 0.5, 0.66, 0.62, 0.3], ['bola', dadu, 0, 0.68, 0.6, 0.5, 0.3, 0.24], ...mata(0.15, 0.98, 0.62, 0.1), ...kembar(['bola', HITAM, 0.4, 1.02, 0.5, 0.26, 0.15, 0.1, 0, 0, -15])],
  baju: [['kotak', hijau, 0, 0.9, 0, 1.2, 1.6, 0.5], ...kembar(['kotak', hijau, 0.78, 1.35, 0, 0.8, 0.55, 0.46, 0, 0, -30]), ['donat', putih, 0, 1.66, 0, 0.62, 0.62, 0.8, 90], ['bola', kuning, 0, 0.95, 0.25, 0.55, 0.55, 0.1]],
  palu: [['tabung', coklat, 0, 0.8, 0, 0.28, 1.7, 0.28], ['kotak', abu, 0, 1.65, 0, 1.5, 0.52, 0.52], ['tabung', '#77869a', 0.75, 1.65, 0, 0.62, 0.24, 0.62, 0, 0, 90]],
  sapi: [['kotak', putih, 0, 0.95, -0.3, 1.1, 0.95, 1.5], ['bola', HITAM, 0.5, 1.1, -0.4, 0.2, 0.5, 0.6], ['bola', HITAM, -0.3, 1.4, -0.6, 0.5, 0.2, 0.6], ['bola', HITAM, 0.3, 1.78, 0.93, 0.34, 0.3, 0.2], ...kaki4(putih, 0.38, 0.6, 0.6).map((b): Bagian => [b[0], b[1], b[2], b[3], b[4] - 0.3, b[5], b[6], b[7]]), ['kotak', putih, 0, 1.45, 0.65, 0.85, 0.85, 0.7], ['kotak', dadu, 0, 1.2, 1, 0.75, 0.42, 0.35], ...mata(0.24, 1.6, 1), ...kembar(['kerucut', krem, 0.3, 2, 0.6, 0.16, 0.36, 0.16, 0, 0, -15]), ...kembar(['bola', putih, 0.56, 1.7, 0.6, 0.4, 0.2, 0.14, 0, 0, -15])],
  kuda: [['kotak', coklat, 0, 1, -0.35, 0.85, 0.75, 1.5], ...kaki4(coklat, 0.28, 0.6, 0.75, 0.22).map((b): Bagian => [b[0], b[1], b[2], b[3], b[4] - 0.35, b[5], b[6], b[7]]), ['kotak', coklat, 0, 1.5, 0.45, 0.5, 1.05, 0.55, 20], ['kotak', coklat, 0, 1.95, 0.8, 0.5, 0.5, 0.95, 18], ['bola', krem, 0, 1.83, 1.24, 0.5, 0.44, 0.36], ['kotak', tua, 0, 1.75, 0.2, 0.2, 1, 0.3, 20], ['bola', tua, 0, 1, -1.2, 0.26, 0.9, 0.3, -15], ...mata(0.25, 2.08, 0.85, 0.14), ...kembar(['kerucut', coklat, 0.16, 2.35, 0.5, 0.18, 0.35, 0.16])],
  labu: [...[0, 60, 120].map((s): Bagian => ['bola', jingga, 0, 0.8, 0, 2, 1.45, 1.1, 0, s]), ['bola', '#ff8420', 0, 0.8, 0, 1.55, 1.5, 1.55], ['tabung', daun, 0, 1.65, 0, 0.24, 0.45, 0.24, 0, 0, 12], ['bola', hijau, 0.42, 1.55, 0.15, 0.7, 0.1, 0.4, 0, 0, -15]],
  gigi: [['kotak', putih, 0, 1.3, 0, 1.45, 1, 1], ...kembar(['kerucut', putih, 0.38, 0.5, 0, 0.66, 1.1, 0.8, 180, 0, 8]), ...mata(0.28, 1.35, 0.5), ['lengkung', merah, 0, 1.12, 0.5, 0.36, 0.3, 0.3, 0, 0, 180]],
  mata: [['bola', putih, 0, 1, 0, 2.1, 1.5, 1.1], ['bola', biru, 0, 1, 0.34, 1, 1, 0.5], ['bola', HITAM, 0, 1, 0.52, 0.5, 0.5, 0.22], ['bola', putih, 0.16, 1.18, 0.62, 0.18, 0.18, 0.08], ...[-35, 0, 35].map((s): Bagian => ['kotak', tua, -s * 0.022, 1.85 - Math.abs(s) * 0.006, 0.15, 0.12, 0.42, 0.12, 0, 0, s])],
  pita: [...kembar(['kerucut', dadu, 0.6, 1.2, 0, 1.15, 1.15, 0.5, 0, 0, 90]), ['bola', '#ff6fa3', 0, 1.2, 0, 0.5, 0.55, 0.55], ...kembar(['kotak', dadu, 0.3, 0.55, -0.05, 0.34, 1, 0.14, 0, 0, 22])],
  madu: [['cawan', '#ffb52e', 0, 0.8, 0, 1.6, 0.5, 1.6, 180], ['bola', '#ffb52e', 0, 0.85, 0, 1.75, 1.4, 1.75], ['tabung', krem, 0, 1.55, 0, 1.15, 0.22, 1.15], ['tabung', coklat, 0, 1.7, 0, 1.25, 0.18, 1.25], ['kotak', putih, 0, 0.85, 0.82, 0.8, 0.55, 0.12], ['bola', '#ffb52e', 0, 0.85, 0.9, 0.3, 0.3, 0.1], ['bola', kuning, 0.85, 1.75, 0.5, 0.56, 0.4, 0.4], ['tabung', HITAM, 0.8, 1.75, 0.5, 0.42, 0.1, 0.42, 0, 0, 90], ['bola', HITAM, 1.12, 1.76, 0.5, 0.24, 0.26, 0.26], ...[-30, 30].map((r): Bagian => ['bola', muda, 0.8, 2.02, 0.5, 0.2, 0.44, 0.1, r])],
  kado: [['kotak', ungu, 0, 0.65, 0, 1.6, 1.2, 1.6], ['kotak', ungu, 0, 1.3, 0, 1.75, 0.3, 1.75], ['kotak', kuning, 0, 0.75, 0, 0.3, 1.45, 1.8], ['kotak', kuning, 0, 0.75, 0, 1.8, 1.45, 0.3], ...kembar(['donat', kuning, 0.32, 1.7, 0, 0.66, 0.5, 0.9, 0, 0, 25])],
  dasi: [['kotak', merah, 0, 1.85, 0, 0.55, 0.42, 0.34], ['kerucut', merah, 0, 1.15, 0, 0.95, 1.5, 0.3], ['kerucut', merah, 0, 0.23, 0, 0.95, 0.45, 0.3, 180], ['kotak', kuning, 0, 1.15, 0.1, 0.62, 0.13, 0.2, 0, 0, 25], ['kotak', kuning, 0, 0.75, 0.1, 0.8, 0.13, 0.2, 0, 0, 25]],
  kayu: [...[[-0.5, 0.42], [0.5, 0.42], [0, 1.25]].flatMap(([x, y]): Bagian[] => [['tabung', coklat, x, y, 0, 0.94, 1.7, 0.94, 90], ['tabung', krem, x, y, 0, 0.74, 1.74, 0.74, 90], ['tabung', '#dcb47c', x, y, 0, 0.36, 1.78, 0.36, 90]])],
  kucing: [['bola', '#8f9bb3', 0, 0.6, -0.1, 1.1, 1.2, 1.1], ['bola', putih, 0, 0.55, 0.3, 0.7, 0.85, 0.5], ['bola', '#8f9bb3', 0, 1.45, 0.05, 1.3, 1.1, 1.1], ...kembar(['kerucut', '#8f9bb3', 0.4, 2, 0, 0.42, 0.5, 0.3, 0, 0, -14]), ...kembar(['kerucut', dadu, 0.4, 1.98, 0.09, 0.24, 0.34, 0.2, 0, 0, -14]), ...mata(0.27, 1.5, 0.52, 0.2), ['bola', dadu, 0, 1.33, 0.59, 0.16, 0.11, 0.1], ...kembar(['bola', putih, 0.3, 0.13, 0.4, 0.36, 0.26, 0.5]), ['tabung', '#8f9bb3', 0.62, 0.6, -0.45, 0.2, 1.1, 0.2, 0, 0, -28]],
  bulan: [['sabit', kuning, 0.1, 1.05, 0, 2, 2, 0.5, 0, 0, 20]],
  ikan: [['bola', jingga, 0.15, 1, 0, 1.7, 1.15, 0.7], ['kerucut', kuning, -0.9, 1, 0, 1, 0.8, 0.24, 0, 0, -90], ['kerucut', kuning, 0.1, 1.6, 0, 0.8, 0.5, 0.16, 0, 0, 20], ['bola', kuning, 0.1, 0.85, 0.34, 0.45, 0.28, 0.16, 0, 0, 20], ['bola', putih, 0.6, 1.15, 0.26, 0.32, 0.32, 0.2], ['bola', HITAM, 0.64, 1.15, 0.35, 0.16, 0.18, 0.1]],
  bintang: [['bintang', kuning, 0, 1.05, 0, 2.1, 2.1, 0.6], ...mata(0.2, 1.15, 0.3), ['lengkung', '#e0902a', 0, 0.98, 0.3, 0.3, 0.26, 0.2, 0, 0, 180]],
  mobil: [['kotak', biru, 0, 0.7, 0, 2.2, 0.65, 1.1], ['kotak', putih, -0.1, 1.25, 0, 1.25, 0.65, 0.95], ['kotak', muda, -0.1, 1.27, 0.03, 1.05, 0.42, 0.95], ['kotak', putih, -0.1, 1.27, 0.03, 0.12, 0.5, 0.97], ...[[0.65, 0.5], [-0.65, 0.5], [0.65, -0.5], [-0.65, -0.5]].flatMap(([x, z]): Bagian[] => [['tabung', HITAM, x, 0.36, z, 0.66, 0.24, 0.66, 90], ['tabung', abu, x, 0.36, z, 0.32, 0.28, 0.32, 90]]), ['bola', kuning, 1.06, 0.78, 0.3, 0.18, 0.24, 0.24], ['bola', kuning, 1.06, 0.78, -0.3, 0.18, 0.24, 0.24]],
  payung: [['kubah', ungu, 0, 1.1, 0, 2.3, 1.7, 2.3], ...[0, 60, 120].map((s): Bagian => ['lengkung', kuning, 0, 1.1, 0, 2.36, 2.2, 0.5, 0, s]), ['tabung', coklat, 0, 0.8, 0, 0.12, 1.6, 0.12], ['lengkung', coklat, 0.17, 0.05, 0, 0.44, 0.4, 0.8, 0, 0, 180]],
  bebek: [['bola', kuning, 0, 0.65, -0.1, 1.3, 1.05, 1.6], ['bola', kuning, 0, 1.45, 0.35, 0.95, 0.95, 0.95], ['kotak', jingga, 0, 1.35, 0.92, 0.46, 0.16, 0.4], ...mata(0.24, 1.58, 0.76), ...kembar(['bola', '#ffb930', 0.62, 0.75, -0.15, 0.24, 0.6, 0.95]), ['kerucut', kuning, 0, 0.95, -0.95, 0.5, 0.6, 0.4, -60], ...kembar(['bola', jingga, 0.3, 0.1, 0.25, 0.36, 0.16, 0.5])],
  bunga: [['tabung', daun, 0, 0.55, -0.1, 0.14, 1.2, 0.14], ...kembar(['bola', hijau, 0.35, 0.45, -0.1, 0.7, 0.18, 0.32, 0, 0, 30]), ...[0, 60, 120, 180, 240, 300].map((s): Bagian => ['bola', dadu, Math.cos(s * 0.01745) * 0.5, 1.45 + Math.sin(s * 0.01745) * 0.5, 0, 0.66, 0.5, 0.26, 0, 0, s]), ['bola', kuning, 0, 1.45, 0.08, 0.55, 0.55, 0.36]],
  pisang: [...[-1, 0, 1].flatMap((i): Bagian[] => [['lengkung', kuning, i * 0.1, 1.15, i * 0.3, 2.1, 2, 1.5, 0, i * 12, 200], ['bola', tua, 0.88, 1.5, i * 0.12, 0.26, 0.36, 0.3]])],
  penyu: [['kubah', daun, 0, 0.5, -0.1, 1.8, 1.9, 1.9], ['tabung', krem, 0, 0.46, -0.1, 1.7, 0.2, 1.8], ...[[0, 1.4, -0.1], [0.5, 1.1, 0.2], [-0.5, 1.1, 0.2], [0, 1.02, 0.55]].map(([x, y, z]): Bagian => ['bola', kuning, x, y, z, 0.42, 0.2, 0.42, z > 0.4 ? 50 : 0, 0, x * -60]), ['bola', hijau, 0, 0.8, 1.05, 0.65, 0.62, 0.65], ...mata(0.18, 0.92, 1.31, 0.13), ...kembar(['bola', hijau, 0.85, 0.32, 0.5, 0.95, 0.2, 0.42, 0, 25, -12]), ...kembar(['bola', hijau, 0.65, 0.3, -0.8, 0.6, 0.2, 0.36, 0, -30])],
  sepatu: [['kotak', putih, 0, 0.22, 0, 2.2, 0.3, 0.9], ['bola', merah, 0.5, 0.55, 0, 1.2, 0.85, 0.84], ['kotak', merah, -0.35, 0.6, 0, 1.35, 0.6, 0.8], ['kotak', merah, -0.62, 1.05, 0, 0.85, 0.9, 0.78], ['tabung', putih, -0.62, 1.5, 0, 0.74, 0.12, 0.64], ...[0, 1, 2].map((i): Bagian => ['kotak', kuning, -0.12 + i * 0.22, 1.08 - i * 0.12, 0, 0.1, 0.1, 0.6, 0, 0, -30])],
  kelapa: [['bola', tua, -0.45, 0.8, 0, 1.4, 1.4, 1.4], ...[[-0.62, 1.05], [-0.28, 1.05], [-0.45, 0.78]].map(([x, y]): Bagian => ['bola', HITAM, x, y, 0.65, 0.18, 0.18, 0.12]), ['kubah', tua, 0.75, 0.66, 0.5, 1.35, 1.35, 1.35, -65], ['tabung', putih, 0.75, 0.66, 0.5, 1.2, 0.12, 1.2, -65], ['tabung', '#d3ece6', 0.75, 0.68, 0.54, 0.8, 0.12, 0.8, -65]],
  kereta: [['kotak', hijau, -0.55, 1.15, 0, 0.95, 1.3, 1], ['kotak', muda, -0.55, 1.35, 0.03, 0.55, 0.5, 1.02], ['kotak', merah, -0.55, 1.88, 0, 1.2, 0.18, 1.2], ['tabung', hijau, 0.45, 0.95, 0, 0.85, 1.2, 0.85, 0, 0, 90], ['cawan', merah, 0.7, 1.6, 0, 0.45, 0.55, 0.45], ['bola', kuning, 1.06, 0.95, 0, 0.24, 0.42, 0.42], ['kotak', HITAM, 0, 0.45, 0, 2.2, 0.2, 0.8], ...[-0.65, 0.1, 0.75].flatMap((x): Bagian[] => [['tabung', merah, x, 0.32, 0.45, 0.6, 0.16, 0.6, 90], ['tabung', merah, x, 0.32, -0.45, 0.6, 0.16, 0.6, 90], ['tabung', kuning, x, 0.32, 0.5, 0.24, 0.16, 0.24, 90]])],
  kelinci: [['bola', krem, 0, 0.55, -0.05, 1, 1.1, 0.95], ['bola', putih, 0, 0.5, 0.3, 0.6, 0.75, 0.42], ['bola', krem, 0, 1.25, 0.1, 1.05, 0.9, 0.9], ...kembar(['bola', krem, 0.24, 1.95, 0, 0.3, 0.95, 0.2, 0, 0, -8]), ...kembar(['bola', dadu, 0.24, 1.95, 0.07, 0.16, 0.7, 0.14, 0, 0, -8]), ...mata(0.22, 1.32, 0.5), ['bola', dadu, 0, 1.18, 0.56, 0.14, 0.1, 0.1], ...kembar(['bola', putih, 0.28, 0.12, 0.35, 0.34, 0.24, 0.6]), ['bola', putih, 0, 0.4, -0.55, 0.36, 0.36, 0.36]],
  semangka: [['bola', daun, 0, 0.95, -0.35, 1.7, 1.7, 1.7], ...[0, 45, 90, 135].map((s): Bagian => ['donat', hijau, 0, 0.95, -0.35, 1.78, 1.78, 0.9, 0, s]), ['tabung', daun, 0.45, 0.62, 0.85, 1.4, 0.3, 1.4, 90], ['tabung', putih, 0.45, 0.62, 0.86, 1.26, 0.32, 1.26, 90], ['tabung', merah, 0.45, 0.62, 0.87, 1.12, 0.34, 1.12, 90], ...[[0.2, 0.75], [0.65, 0.8], [0.45, 0.45], [0.15, 0.4], [0.78, 0.45]].map(([x, y]): Bagian => ['bola', HITAM, x, y, 1.05, 0.09, 0.15, 0.06])],
  jendela: [['kotak', muda, 0, 1.1, 0, 1.5, 1.7, 0.1], ...kembar(['kotak', coklat, 0.8, 1.1, 0, 0.2, 2, 0.26]), ['kotak', coklat, 0, 2.02, 0, 1.8, 0.2, 0.26], ['kotak', coklat, 0, 1.1, 0, 1.6, 0.13, 0.2], ['kotak', coklat, 0, 1.1, 0, 0.13, 1.8, 0.2], ['kotak', coklat, 0, 0.15, 0.08, 2.05, 0.2, 0.5], ...kembar(['kotak', dadu, 0.6, 1.45, 0.16, 0.42, 1, 0.12])],
  bendera: [['tabung', abu, -0.8, 1.05, 0, 0.13, 2.1, 0.13], ['bola', kuning, -0.8, 2.15, 0, 0.26, 0.26, 0.26], ['kotak', merah, 0.05, 1.78, 0, 1.6, 0.46, 0.1], ['kotak', putih, 0.05, 1.32, 0, 1.6, 0.46, 0.1], ['tabung', coklat, -0.8, 0.08, 0, 0.75, 0.16, 0.75]],
  boneka: [['kerucut', dadu, 0, 0.65, 0, 1.4, 1.3, 1.1], ['bola', '#f5c9a0', 0, 1.5, 0, 0.95, 0.95, 0.9], ['bola', tua, 0, 1.62, -0.12, 1.08, 1, 0.92], ...kembar(['bola', tua, 0.6, 1.5, -0.1, 0.4, 0.5, 0.4]), ...kembar(['bola', merah, 0.5, 1.75, 0, 0.2, 0.2, 0.2]), ...mata(0.18, 1.48, 0.42, 0.13), ['lengkung', merah, 0, 1.34, 0.4, 0.24, 0.2, 0.2, 0, 0, 180], ...kembar(['tabung', '#f5c9a0', 0.48, 0.85, 0, 0.17, 0.65, 0.17, 0, 0, 48]), ...kembar(['bola', merah, 0.22, 0.06, 0.1, 0.28, 0.2, 0.42])],
  cemara: [['tabung', tua, 0, 0.25, 0, 0.36, 0.5, 0.36], ['kerucut', daun, 0, 0.85, 0, 1.75, 1, 1.75], ['kerucut', '#45ad5e', 0, 1.35, 0, 1.4, 0.9, 1.4], ['kerucut', hijau, 0, 1.85, 0, 1, 0.8, 1]],
  perahu: [['kotak', merah, 0, 0.42, 0, 1.5, 0.5, 0.86], ...kembar(['kerucut', merah, 0.92, 0.46, 0, 0.42, 0.62, 0.8, 0, 0, -78]), ['kotak', putih, 0, 0.7, 0, 1.9, 0.12, 0.94], ['tabung', tua, 0, 1.3, 0, 0.12, 1.4, 0.12], ['limas', merah, 0.36, 1.42, 0, 0.72, 1.05, 0.1], ['limas', putih, -0.33, 1.32, 0, 0.6, 0.82, 0.1], ['bola', putih, 0, 2.04, 0, 0.2, 0.2, 0.2]],
  kerang: [...[-52, -26, 0, 26, 52].map((s): Bagian => ['bola', ungu, Math.sin(s * -0.01745) * 0.62, 0.42 + Math.cos(s * 0.01745) * 0.62, 0, 0.5, 1.25, 0.5, 0, 0, s]), ...[-39, -13, 13, 39].map((s): Bagian => ['bola', putih, Math.sin(s * -0.01745) * 0.7, 0.42 + Math.cos(s * 0.01745) * 0.7, 0.14, 0.1, 0.9, 0.26, 0, 0, s]), ['kotak', ungu, 0, 0.26, 0, 0.8, 0.34, 0.46]],
  kepiting: [['bola', merah, 0, 0.7, 0, 1.5, 0.95, 1], ...kembar(['tabung', merah, 0.25, 1.25, 0.2, 0.1, 0.4, 0.1]), ...kembar(['bola', putih, 0.25, 1.48, 0.2, 0.32, 0.32, 0.3]), ...kembar(['bola', HITAM, 0.25, 1.5, 0.34, 0.15, 0.18, 0.1]), ...kembar(['tabung', jingga, 0.85, 0.95, 0.15, 0.18, 0.6, 0.18, 0, 0, -45]), ...kembar(['bola', jingga, 1.05, 1.35, 0.15, 0.5, 0.62, 0.4, 0, 0, -10]), ...[-0.3, 0, 0.3].flatMap((z) => kembar(['tabung', jingga, 0.78, 0.35, z, 0.13, 0.75, 0.13, 0, 0, 40])), ['lengkung', putih, 0, 0.68, 0.48, 0.4, 0.3, 0.2, 0, 0, 180]],
};

export const adaBenda = (nama: string) => Object.hasOwn(BENDA, nama);

/** Satu mesh berwarna asli. */
export const buatBenda = (nama: string) => new THREE.Mesh(gabung(BENDA[nama]), bahan());

/** Warna asli yang berbeda menjadi daerah yang bisa diwarnai; hitam (mata, ban) tetap. */
const daerah = (nama: string) => [...new Set(BENDA[nama].map((b) => b[1]))].filter((w) => w !== HITAM);

/** Benda polos untuk Sanggar Warna: satu mesh per daerah. */
export function bendaPolos(nama: string): { grup: THREE.Group; daerah: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>[] } {
  const grup = new THREE.Group();
  const isi = daerah(nama).map((w) => {
    const g = gabung(BENDA[nama].filter((b) => b[1] === w));
    g.deleteAttribute('color');
    return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#f4f1ea' }));
  });
  grup.add(...isi);
  const tetap = BENDA[nama].filter((b) => b[1] === HITAM);
  if (tetap.length) grup.add(new THREE.Mesh(gabung(tetap), bahan()));
  return { grup, daerah: isi };
}

/** Karya anak sebagai satu mesh, untuk dipajang di pulau. */
export function bendaBerwarna(nama: string, warna: readonly string[]): THREE.Mesh {
  const d = daerah(nama);
  return new THREE.Mesh(gabung(BENDA[nama].map((b) => {
    const c = [...b] as Bagian;
    c[1] = warna[d.indexOf(b[1])] ?? b[1];
    return c;
  })), bahan());
}
