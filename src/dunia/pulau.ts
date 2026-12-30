import * as THREE from 'three';
import peta from '../isi/peta.json';
import type { Data, NamaPermainan } from '../inti/data';
import { Adegan } from './adegan';
import { berdiri, TEMA } from '../permainan/istana/soal';
import { alasIstana, bagianBalok } from './balok';
import { adaBenda, bendaBerwarna } from './benda';
import { bayangan, jala, type Bagian } from './bentuk';
import { Baut, Nuri, Cimi, Gugu, Lila, Wawo, Tito, Uti, type Tokoh } from './tokoh';

export type NamaPulau = 'hutan' | 'salju' | 'penemu' | 'laut' | 'kebaikan';
export const PULAU: readonly NamaPulau[] = ['hutan', 'salju', 'penemu', 'laut', 'kebaikan'];
export const TEMPAT = peta.tempat as { id: NamaPermainan; label: string; x: number; z: number; pulau: NamaPulau }[];
/** Tempat pajangan karya di tepi depan pulau. */
const PAJANGAN = [[-1.5, 3.4], [1.5, 3.4], [0, 3.75], [-2.9, 2.7], [2.9, 2.7], [-3.8, 1.9], [3.8, 1.9], [0, 2.7]];

const pohon = (x: number, z: number, s: number, w: string): Bagian[] => [
  ['tabung', '#a8703f', x, 0.45 * s, z, 0.32 * s, 0.9 * s, 0.32 * s], ['bola', w, x, 1.3 * s, z, 1.5 * s, 1.4 * s, 1.5 * s], ['bola', w, x + 0.45 * s, 1 * s, z + 0.2 * s, 0.9 * s, 0.8 * s, 0.9 * s]];
const cemara = (x: number, z: number, s: number): Bagian[] => [
  ['tabung', '#8a5a34', x, 0.3 * s, z, 0.28 * s, 0.6 * s, 0.28 * s], ['kerucut', '#2f9457', x, 1 * s, z, 1.5 * s, 1.2 * s, 1.5 * s], ['kerucut', '#3fae5a', x, 1.65 * s, z, 1.1 * s, 1.1 * s, 1.1 * s]];

const cemaraSalju = (x: number, z: number, s: number): Bagian[] => [...cemara(x, z, s),
  ['kerucut', '#ffffff', x, 1.32 * s, z, 0.98 * s, 0.62 * s, 0.98 * s], ['kerucut', '#ffffff', x, 1.98 * s, z, 0.6 * s, 0.56 * s, 0.6 * s]];
const kristal = (x: number, z: number, s: number, w: string): Bagian[] => [
  ['kerucut', w, x, 0.6 * s, z, 0.5 * s, 1.3 * s, 0.5 * s, 0, 0, 6], ['kerucut', w, x + 0.3 * s, 0.38 * s, z + 0.08, 0.36 * s, 0.8 * s, 0.36 * s, 0, 0, -20], ['kerucut', w, x - 0.28 * s, 0.32 * s, z + 0.1, 0.32 * s, 0.68 * s, 0.32 * s, 0, 0, 24]];
const lampu = (x: number, z: number, w: string): Bagian[] => [
  ['tabung', '#8a5a34', x, 0.55, z, 0.09, 1.1, 0.09], ['tabung', '#8a5a34', x, 1.1, z, 0.32, 0.07, 0.32], ['bola', w, x, 1.32, z, 0.4, 0.42, 0.4], ['kerucut', '#8a5a34', x, 1.58, z, 0.42, 0.2, 0.42]];

/** Roda gigi berdiri, setengah terbenam di tanah. */
const roda = (x: number, z: number, s: number, w: string): Bagian[] => [
  ['tabung', w, x, 0.35 * s, z, s, 0.24, s, 90], ['tabung', '#fff6e6', x, 0.35 * s, z, 0.4 * s, 0.3, 0.4 * s, 90],
  ...[0, 45, 90, 135].map((p): Bagian => ['papan', w, x, 0.35 * s, z, 1.25 * s, 0.2 * s, 0.2, 0, 0, p])];
const kincir = (x: number, z: number, w: string): Bagian[] => [
  ['kerucut', '#fff6e6', x, 0.9, z, 0.6, 1.9, 0.6], ...[45, 135].map((p): Bagian => ['papan', w, x, 1.65, z + 0.2, 1.5, 0.2, 0.06, 0, 0, p]), ['bola', '#ffffff', x, 1.65, z + 0.26, 0.24, 0.24, 0.16]];

const palem = (x: number, z: number, s: number, miring = 8): Bagian[] => {
  const [px, py] = [x + Math.sin(miring * 0.01745) * -1.9 * s, 1.85 * s];
  return [['tabung', '#b98752', (x + px) / 2, py / 2, z, 0.2 * s, 1.95 * s, 0.2 * s, 0, 0, miring],
    ...[0, 60, 120, 180, 240, 300].map((p): Bagian => ['bola', p % 120 ? '#3fae5a' : '#58c26b', px + Math.cos(p * 0.01745) * 0.5 * s, py - 0.02 * s, z + Math.sin(p * 0.01745) * 0.5 * s, 1.15 * s, 0.14 * s, 0.4 * s, 0, -p, -20]),
    ['bola', '#7a4a28', px + 0.12 * s, py - 0.16 * s, z + 0.14 * s, 0.24 * s, 0.24 * s, 0.24 * s], ['bola', '#7a4a28', px - 0.14 * s, py - 0.18 * s, z + 0.08 * s, 0.22 * s, 0.22 * s, 0.22 * s]];
};
const karang = (x: number, z: number, s: number, w: string): Bagian[] => [
  ['tonjol', w, x, 0.3 * s, z, 0.2 * s, 0.7 * s, 0.2 * s], ['tonjol', w, x + 0.22 * s, 0.4 * s, z, 0.16 * s, 0.62 * s, 0.16 * s, 0, 0, -32], ['tonjol', w, x - 0.22 * s, 0.34 * s, z, 0.16 * s, 0.56 * s, 0.16 * s, 0, 0, 34],
  ['bola', w, x, 0.68 * s, z, 0.28 * s, 0.28 * s, 0.28 * s], ['bola', w, x + 0.4 * s, 0.68 * s, z, 0.24 * s, 0.24 * s, 0.24 * s], ['bola', w, x - 0.38 * s, 0.58 * s, z, 0.24 * s, 0.24 * s, 0.24 * s]];

/** Hati berdiri, menghadap +z. */
export const hati = (x: number, y: number, z: number, s: number, w: string): Bagian[] => [
  ['bola', w, x - 0.17 * s, y, z, 0.56 * s, 1 * s, 0.4 * s, 0, 0, 38], ['bola', w, x + 0.17 * s, y, z, 0.56 * s, 1 * s, 0.4 * s, 0, 0, -38]];
const pagar = (x: number, z: number, putar: number): Bagian[] => [-0.36, 0, 0.36].flatMap((g): Bagian[] => {
  const [px, pz] = [x + Math.cos(putar * 0.01745) * g, z - Math.sin(putar * 0.01745) * g];
  return [['papan', '#ffffff', px, 0.24, pz, 0.15, 0.5, 0.07, 0, putar], ...(g ? [] : [['papan', '#ffffff', x, 0.3, z, 1.1, 0.09, 0.05, 0, putar] as Bagian])];
});
const semak = (x: number, z: number, s: number, w: string): Bagian[] => [
  ['bola', '#5fb865', x, 0.22 * s, z, 0.9 * s, 0.62 * s, 0.8 * s], ...[[-0.22, 0.44, 0.22], [0.2, 0.5, 0.16], [0.02, 0.3, 0.38]].map(([a, b, c]): Bagian => ['bola', w, x + a * s, b * s, z + c * s, 0.17 * s, 0.17 * s, 0.17 * s])];

const ALAM: Record<NamaPulau, () => Bagian[]> = {
  hutan: () => [
    ['cakram', '#ffe2a0', 0, -0.6, 0, 10.6, 1, 10.6], ['cakram', '#7ed36b', 0, -0.13, 0, 9.4, 0.26, 9.4],
    // Jembatan: sungai kecil dan papan
    ['kotak', '#5cc8ee', -2.6, -0.02, 0.7, 0.9, 0.08, 2.1], ['kotak', '#c08a52', -3.3, 0.14, 0.7, 0.5, 0.2, 0.9], ['kotak', '#aeb9c7', -2.6, 0.16, 0.7, 0.42, 0.24, 0.8], ['kotak', '#c08a52', -1.9, 0.14, 0.7, 0.5, 0.2, 0.9],
    // Pesta buah: tikar dan pohon berbuah
    ['kotak', '#ff9cc0', 0.6, 0.02, -1.9, 1.7, 0.06, 1.1], ...pohon(1.5, -3, 1.1, '#48b562'),
    ...[[1.1, 1.2, -2.3], [1.7, 1.7, -2.3], [2, 1.1, -2.4], [1.3, 1.9, -2.5]].map(([x, y, z]): Bagian => ['bola', '#ef4b4b', x, y, z, 0.26, 0.26, 0.26]),
    ['cawan', '#c08a52', 1, 0.22, -1.8, 0.6, 0.36, 0.6], ['bola', '#ff9434', 0.9, 0.42, -1.75, 0.26, 0.26, 0.26], ['bola', '#ef4b4b', 1.1, 0.42, -1.85, 0.26, 0.26, 0.26],
    // Lintasan Tito
    ...[0, 1, 2, 3, 4, 5].map((i): Bagian => ['kotak', i % 2 ? '#fff1d0' : '#f7c873', 2.3 + (i % 3) * 0.62, 0.02, 0.75 + Math.floor(i / 3) * 0.62, 0.58, 0.08, 0.58]), ['bintang', '#ffd23f', 3.54, 0.5, 0.75, 0.6, 0.6, 0.2],
    ...pohon(-3.6, -1.6, 0.95, '#58c26b'), ...pohon(-2.4, -3.1, 1.15, '#ff8fab'), ...pohon(-0.9, -3.8, 0.9, '#58c26b'), ...pohon(3.3, -1.9, 1, '#ffb04d'), ...pohon(-1.5, -1.9, 0.7, '#ffb04d'),
    ...cemara(-3.2, -2.5, 0.9), ...cemara(2.7, -2.9, 1), ...cemara(-4.1, -0.5, 0.8), ...cemara(4, -0.7, 0.85), ...cemara(0.2, -4.2, 0.9),
    ...[[-1.2, -0.9], [1.3, -0.4], [-0.9, 2.1], [2, 2.4], [-2.2, 2.6], [0.7, 2.9], [-3.3, 1.9], [3.9, 0.2]].flatMap(([x, z], i): Bagian[] => [
      ['bola', ['#ff86b3', '#ffffff', '#ffd23f', '#b892ff'][i % 4], x, 0.12, z, 0.24, 0.14, 0.24], ['bola', '#ffd23f', x, 0.19, z, 0.1, 0.08, 0.1]]),
  ],
  salju: () => [
    ['cakram', '#d9c9ea', 0, -0.6, 0, 10.6, 1, 10.6], ['cakram', '#fbf7ff', 0, -0.13, 0, 9.4, 0.26, 9.4],
    ['bola', '#ffffff', -2.6, 0, -2.9, 3.4, 1.3, 2], ['bola', '#f3ebfb', 2.5, 0, -3, 3.2, 1.1, 1.8], 
    // Lentera Pola: tali lampu di antara dua tiang
    ['tabung', '#8a5a34', -3.4, 0.7, 0.1, 0.12, 1.5, 0.12], ['tabung', '#8a5a34', -1.3, 0.7, 0.1, 0.12, 1.5, 0.12], ['kotak', '#8a5a34', -2.35, 1.42, 0.1, 2.3, 0.07, 0.07],
    ['bintang', '#ffcf3f', -3, 1.1, 0.1, 0.5, 0.5, 0.2], ['bola', '#ef5f5f', -2.35, 1.1, 0.1, 0.44, 0.44, 0.44], ['bintang', '#ffcf3f', -1.7, 1.1, 0.1, 0.5, 0.5, 0.2],
    // Es Kejutan: kolam beku dan bongkahan es
    ['cakram', '#a8e6e0', 2.3, 0.01, 0.6, 2.5, 0.06, 2], ['kotak', '#c5f1ec', 1.9, 0.38, 0.2, 0.7, 0.7, 0.7, 0, 15], ['kotak', '#c5f1ec', 2.8, 0.34, 0.35, 0.62, 0.62, 0.62, 0, -20], ['kotak', '#d8f7f3', 2.35, 0.95, 0.2, 0.55, 0.55, 0.55, 0, 35],
    ...cemaraSalju(-3.6, -1.7, 1), ...cemaraSalju(-2.5, -2.6, 1.2), ...cemaraSalju(-1.75, -3.7, 0.8), ...cemaraSalju(1.75, -3.7, 0.8), ...cemaraSalju(2.7, -2.4, 1.15), ...cemaraSalju(3.8, -1.3, 0.9), ...cemaraSalju(-4.1, -0.4, 0.75),
    ...kristal(-1.6, -1.5, 0.6, '#ffb9a3'), ...kristal(1.7, -1.5, 0.6, '#a5ead2'), ...kristal(4, 0.1, 0.6, '#cdb2f5'), ...kristal(-3.9, 1.1, 0.6, '#a5ead2'),
    // Papan luncur Nuri
    ['kotak', '#c08a52', 1.5, 0.16, 2.35, 0.36, 0.07, 1], ['kotak', '#f58a3c', 1.36, 0.06, 2.35, 0.06, 0.12, 1.1], ['kotak', '#f58a3c', 1.64, 0.06, 2.35, 0.06, 0.12, 1.1],
    ...lampu(-2.1, 2.7, '#ffcf66'), ...lampu(2.1, 2.7, '#ffcf66'),
  ],
  penemu: () => [
    ['cakram', '#e9c9a2', 0, -0.6, 0, 10.6, 1, 10.6], ['cakram', '#a5dcc4', 0, -0.13, 0, 9.4, 0.26, 9.4],
    // Jalan setapak dari tengah ke setiap tempat
    ['cakram', '#fff1d0', 0, 0.01, 0.4, 2.6, 0.05, 2.6], ['papan', '#fff1d0', -1.5, 0.01, 0.6, 1.6, 0.05, 0.6], ['papan', '#fff1d0', 1.5, 0.01, 0.6, 1.6, 0.05, 0.6], ['papan', '#fff1d0', 0, 0.01, -1.2, 0.6, 0.05, 1.6],
    // Program Baut: papan petak dengan lampu dan petak ungu
    ...Array.from({ length: 9 }, (_, i): Bagian => ['kotak', i === 4 ? '#b48cf0' : i % 2 ? '#ffffff' : '#ffe0a3', -3.2 + (i % 3) * 0.6, 0.05, 0.1 + Math.floor(i / 3) * 0.6, 0.56, 0.12, 0.56]),
    ['bola', '#ffd23f', -3.2, 0.26, 0.1, 0.34, 0.34, 0.34], ['bola', '#ffd23f', -2, 0.26, 1.3, 0.34, 0.34, 0.34],
    // Gerbang Lampu: menara dengan dua kabel dan lampu besar
    ['kotak', '#5d7196', 0, 0.5, -2.8, 1.5, 1, 0.8], ['tabung', '#ffffff', -0.35, 0.6, -2.38, 0.3, 0.08, 0.3, 90], ['tabung', '#ffffff', 0.35, 0.6, -2.38, 0.3, 0.08, 0.3, 90], ['tonjol', '#8b98ab', -0.35, 1.2, -2.8, 0.1, 0.6, 0.1], ['tonjol', '#8b98ab', 0.35, 1.2, -2.8, 0.1, 0.6, 0.1], ['tonjol', '#8b98ab', 0, 1.5, -2.8, 0.8, 0.14, 0.2], ['bola', '#ffd23f', 0, 1.9, -2.8, 0.75, 0.8, 0.75],
    // Detektif Robot: deretan rumah kecil
    ...[['#ff9cc0', 1.9], ['#ffd98a', 2.6], ['#9cc9ff', 3.3]].flatMap(([w, x]): Bagian[] => [['kotak', w as string, x as number, 0.35, 0.4, 0.58, 0.7, 0.58], ['limas', '#e8765a', x as number, 0.92, 0.4, 0.72, 0.46, 0.72], ['papan', '#7a4a28', x as number, 0.22, 0.7, 0.22, 0.4, 0.04]]),
    // Roda gigi dan kincir
    ...roda(-3.5, -1.4, 1.5, '#f0a35e'), ...roda(-2.45, -2.35, 1.1, '#7fb4e8'), ...roda(3.4, -1.4, 1.4, '#c9a5f0'),
    ...kincir(-1.7, -3.7, '#ff8fab'), ...kincir(2.2, -3.2, '#ffd23f'),
    ...pohon(-3.9, 0, 0.6, '#58c26b'), ...pohon(4, -0.3, 0.6, '#ffb04d'), ...pohon(1.3, -3.9, 0.6, '#58c26b'),
    ...[[-1.4, -0.9], [1.4, -0.9], [-2.4, 2.4], [2.4, 2.4], [0.9, 2.9], [-0.9, 2.9]].map(([x, z], i): Bagian => ['bola', ['#ff86b3', '#ffffff', '#ffd23f'][i % 3], x, 0.12, z, 0.24, 0.16, 0.24]),
  ],
  laut: () => [
    ['cakram', '#f0c987', 0, -0.6, 0, 10.6, 1, 10.6], ['cakram', '#ffe7b3', 0, -0.13, 0, 9.4, 0.26, 9.4],
    // Tulis di Pasir: kotak pasir basah dengan coretan dan ranting
    ['kotak', '#c08a52', -2.6, 0.06, 0.7, 2.1, 0.16, 1.7], ['kotak', '#f3cd8c', -2.6, 0.09, 0.7, 1.85, 0.16, 1.45], ['donat', '#c9924e', -2.95, 0.17, 0.75, 0.66, 0.66, 0.4, 90], ['papan', '#c9924e', -2.05, 0.17, 0.7, 0.12, 0.06, 0.95], ['tabung', '#8a5a34', -1.75, 0.3, 0.95, 0.09, 0.95, 0.09, 50, 0, -30],
    // Botol Pesan: laguna kecil dengan botol
    ['cakram', '#ffffff', 2.6, 0.005, 0.7, 2.5, 0.05, 2.1], ['cakram', '#6fd3e6', 2.6, 0.02, 0.7, 2.25, 0.06, 1.85], ['bola', '#d9f4fb', 2.55, 0.32, 0.65, 0.85, 0.7, 0.66, 0, 0, -20], ['tabung', '#d9f4fb', 2.7, 0.7, 0.65, 0.28, 0.2, 0.28, 0, 0, -20], ['tabung', '#b98752', 2.77, 0.86, 0.65, 0.24, 0.18, 0.24, 0, 0, -20], ['tabung', '#fff6dc', 2.55, 0.34, 0.94, 0.18, 0.5, 0.18, 0, 0, 55], ['tabung', '#ef5f5f', 2.55, 0.34, 0.94, 0.2, 0.09, 0.2, 0, 0, 55],
    // Timbangan Mutiara
    ['tabung', '#b0713a', 0, 0.12, -2.8, 1.1, 0.24, 1.1], ['tabung', '#d6a24a', 0, 0.95, -2.8, 0.16, 1.7, 0.16], ['kotak', '#d6a24a', 0, 1.72, -2.8, 2.3, 0.12, 0.14, 0, 0, 7], ['bola', '#ffd23f', 0, 1.82, -2.8, 0.3, 0.3, 0.3],
    ...[[-1.05, 1.02], [1.05, 1.28]].flatMap(([x, y]): Bagian[] => [['tonjol', '#d6a24a', x, y + 0.3, -2.8, 0.05, 0.62, 0.05], ['cawan', '#ff9cc0', x, y - 0.06, -2.8, 0.86, 0.18, 0.86]]),
    ['bola', '#ffffff', -1.18, 1.1, -2.7, 0.28, 0.28, 0.28], ['bola', '#ffffff', -0.9, 1.1, -2.72, 0.28, 0.28, 0.28], ['bola', '#ffffff', -1.04, 1.12, -2.95, 0.28, 0.28, 0.28], ['bola', '#ffffff', 1.05, 1.36, -2.75, 0.28, 0.28, 0.28],
    ...palem(-3.4, -1.7, 1.15, 10), ...palem(-2.2, -3.1, 1.3, -6), ...palem(3.3, -1.9, 1.2, -10), ...palem(2.1, -3.3, 1.05, 8), ...palem(4.1, -0.5, 0.8, -8),
    ...karang(-4, 0, 0.7, '#ff8f7f'), ...karang(-1.5, -1.4, 0.6, '#c79af0'), ...karang(1.6, -1.4, 0.6, '#ff8f7f'), ...karang(3.9, 1.7, 0.55, '#ffb347'),
    // Payung pantai dan tikar
    ['kotak', '#7fd1c4', -0.65, 0.03, 2.35, 0.9, 0.06, 0.6, 0, 12], ['tabung', '#ffffff', -1.15, 0.5, 2.3, 0.06, 1, 0.06], ['kubah', '#ff7a6b', -1.15, 0.8, 2.3, 1, 0.6, 1], ['bola', '#ffffff', -1.15, 1.12, 2.3, 0.12, 0.12, 0.12],
    ...[[1.9, 2.7, '#ff8fab'], [0.3, 3.2, '#ffb347'], [-3, 2.2, '#ffb347']].map(([x, z, w]): Bagian => ['bintang', w as string, x as number, 0.08, z as number, 0.44, 0.44, 0.12, -90]),
  ],
  kebaikan: () => [
    ['cakram', '#e8c39a', 0, -0.6, 0, 10.6, 1, 10.6], ['cakram', '#c3e48c', 0, -0.13, 0, 9.4, 0.26, 9.4],
    // Jalan setapak bercabang dari tengah
    ['cakram', '#fff1d0', 0, 0.01, 0.4, 2.4, 0.05, 2.4], ['papan', '#fff1d0', -1.4, 0.01, 0.6, 1.5, 0.05, 0.55], ['papan', '#fff1d0', 1.4, 0.01, 0.6, 1.5, 0.05, 0.55], ['papan', '#fff1d0', 0, 0.01, -1.2, 0.55, 0.05, 1.8],
    // Tebak Rasa: panggung boneka dengan wajah senang dan sedih
    ['kotak', '#c08a52', -2.6, 0.2, 0.55, 2, 0.4, 0.8], ...[-3.5, -1.7].map((x): Bagian => ['tonjol', '#c08a52', x, 1, 0.5, 0.12, 1.4, 0.12]), ['kotak', '#ef6f8f', -2.6, 1.72, 0.5, 2.1, 0.32, 0.3], ...[-3.36, -1.84].map((x): Bagian => ['kotak', '#ef6f8f', x, 1, 0.42, 0.26, 1.3, 0.14]),
    ...[[-2.95, '#ffd23f', 180], [-2.25, '#8cc5ff', 0]].flatMap(([x, w, p]): Bagian[] => [['bola', w as string, x as number, 0.85, 0.55, 0.66, 0.66, 0.36], ...[-0.12, 0.12].map((g): Bagian => ['bola', '#2b2b38', (x as number) + g, 0.92, 0.72, 0.08, 0.11, 0.06]), ['lengkung', '#2b2b38', x as number, p ? 0.79 : 0.7, 0.72, 0.24, 0.18, 0.2, 0, 0, p as number]]),
    // Pilihan Baik: papan penunjuk dua arah dengan hati di puncaknya
    ['tabung', '#a8703f', 0, 0.85, -2.8, 0.18, 1.7, 0.18], ['kotak', '#fff1d0', 0.42, 1.22, -2.7, 1.2, 0.36, 0.12, 0, 0, 5], ['kotak', '#ffd98a', -0.42, 0.78, -2.7, 1.2, 0.36, 0.12, 0, 0, 5], ['limas', '#fff1d0', 1.1, 1.28, -2.7, 0.36, 0.3, 0.12, 0, 0, -85], ['limas', '#ffd98a', -1.1, 0.72, -2.7, 0.36, 0.3, 0.12, 0, 0, 95], ...hati(0, 2.02, -2.8, 0.7, '#ff6f91'),
    // Bagi Adil: meja bundar dengan kue dan bangku
    ['cakram', '#ff9cc0', 2.6, 0.015, 0.7, 2.3, 0.05, 1.9], ['tabung', '#c08a52', 2.6, 0.26, 0.6, 0.3, 0.5, 0.3], ['tabung', '#ffffff', 2.6, 0.54, 0.6, 1.3, 0.1, 1.1], ...[[2.3, 0.55], [2.9, 0.55], [2.6, 0.85]].flatMap(([x, z]): Bagian[] => [['tabung', '#d9a05b', x, 0.64, z, 0.34, 0.1, 0.34], ['bola', '#7a4a28', x + 0.05, 0.7, z, 0.08, 0.05, 0.08]]),
    ...[[1.75, 0.8], [3.45, 0.8], [2.6, 1.5]].map(([x, z]): Bagian => ['tabung', '#7fb4e8', x, 0.16, z, 0.42, 0.3, 0.42]),
    ...pohon(-3.4, -1.7, 1, '#ffb3cd'), ...pohon(-2.2, -3.1, 1.2, '#58c26b'), ...pohon(3.4, -1.7, 1.05, '#58c26b'), ...pohon(2.1, -3.2, 1.1, '#ffb3cd'), ...pohon(-4.1, -0.3, 0.65, '#ffd98a'), ...pohon(4.1, -0.4, 0.65, '#ffd98a'),
    ...pagar(-1.3, -3.9, 14), ...pagar(1.2, -3.9, -14), ...pagar(-3.7, 1.75, -62), ...pagar(3.7, 1.75, 62),
    ...semak(-1.5, -1.4, 0.9, '#ff86b3'), ...semak(1.5, -1.4, 0.9, '#ffd23f'), ...semak(-2, 2.5, 0.8, '#ffffff'), ...semak(2.2, 2.6, 0.8, '#b892ff'),
    ...[[-0.8, 2.9, '#ff86b3'], [0.4, 3.1, '#ffd23f'], [-1.2, 2, '#b892ff'], [1.9, 2, '#ff86b3']].map(([x, z, w]): Bagian => ['bola', w as string, x as number, 0.12, z as number, 0.24, 0.16, 0.24]),
  ],
};

const JAUH: Record<NamaPulau, Bagian[]> = {
  kebaikan: [['bola', '#c3e48c', 0, 0, 0, 6, 1.6, 4], ...pohon(-1.6, 0, 1, '#ffb3cd'), ...pohon(1.6, 0, 1, '#58c26b'), ['tabung', '#a8703f', 0, 1.2, 0.2, 0.2, 1.4, 0.2], ...hati(0, 2.2, 0.2, 1.2, '#ff6f91')],
  laut: [['bola', '#ffe7b3', 0, 0, 0, 6, 1.6, 4], ...[...palem(-1.2, 0, 1.1, 10), ...palem(1.2, -0.2, 0.95, -10), ...karang(0.1, 0.8, 1, '#ff8f7f')].map((b): Bagian => { const c = [...b] as Bagian; c[3] += 0.6; return c; })],
  penemu: [['bola', '#a5dcc4', 0, 0, 0, 6, 1.6, 4], ...[...roda(-1.4, 0, 1.6, '#f0a35e'), ...kincir(0.2, -0.2, '#ff8fab'), ...roda(1.6, 0.1, 1.3, '#c9a5f0')].map((b): Bagian => { const c = [...b] as Bagian; c[3] += 0.55; return c; })],
  salju: [['bola', '#fbf7ff', 0, 0, 0, 6, 1.6, 4], ...cemaraSalju(-1.5, 0, 0.9), ...cemaraSalju(1.5, -0.2, 1), ...kristal(0, 0.4, 1.3, '#ffb9a3').map((b): Bagian => { const c = [...b] as Bagian; c[3] += 0.6; return c; })],
  hutan: [['bola', '#7ed36b', 0, 0, 0, 6, 1.6, 4], ...pohon(-1.5, 0, 1, '#48b562'), ...pohon(0, -0.3, 1.3, '#ff8fab'), ...pohon(1.5, 0, 1, '#ffb04d')],
};

type Letak = [x: number, z: number, skala: number];
/** Pulau lain yang bisa didatangi: dua di kejauhan, dan dua di tempat layar masih lapang. */
const LETAK_JAUH: Letak[] = [[-4.3, -12, 1], [4.3, -12, 1]];
/** Layar tegak lapang di depan pulau, layar lebar lapang di kiri dan kanannya. `lebar` dan `tinggi` membuat semuanya muat. */
const TEGAK = { letak: [[-2.5, 8.6, 0.55], [2.5, 8.6, 0.55]] as Letak[], lebar: 12.6, tinggi: 18.5 };
const LEBAR = { letak: [[-8.4, 1, 0.7], [8.4, 1, 0.7]] as Letak[], lebar: 22, tinggi: 13 };

export class Pulau extends Adegan {
  readonly cimi = new Cimi();
  readonly tanah = new THREE.Group();
  /** Pulau lain yang bisa didatangi. */
  readonly tujuan: { nama: NamaPulau; grup: THREE.Object3D }[];
  /** Dua pulau terakhir di `tujuan` berada di depan pulau ini, bukan di sampingnya. */
  tegak = true;
  /** Tokoh yang memperkenalkan diri saat diketuk. */
  readonly penyapa: { tokoh: Tokoh; kunci: string }[] = [];
  berputar = false;
  private cincin: THREE.Mesh[];

  constructor({ karya, istana }: Pick<Data, 'karya' | 'istana'>, readonly nama: NamaPulau = 'hutan') {
    super();
    this.bingkai = { arah: [0, 0.66, 0.8], sasaran: [0, 0.3, -0.6], lebar: TEGAK.lebar, tinggi: TEGAK.tinggi, atas: 0.08, bawah: 0.06 };
    const laut = new THREE.Mesh(new THREE.CircleGeometry(70, 48), this.laut);
    laut.rotation.x = -Math.PI / 2;
    laut.position.y = -0.85;
    const buih = new THREE.Mesh(new THREE.RingGeometry(5.15, 5.6, 56), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 }));
    buih.rotation.x = -Math.PI / 2;
    buih.position.y = -0.83;
    this.scene.add(laut, buih, this.tanah);
    this.tujuan = PULAU.filter((n) => n !== nama).map((n) => ({ nama: n, grup: jala(JAUH[n]) }));
    this.scene.add(...this.tujuan.map(({ grup }) => grup));

    this.tanah.add(jala(ALAM[nama]()));

    const warga: Tokoh[] = nama === 'hutan' ? [new Lila(), new Tito()] : nama === 'salju' ? [new Wawo(), new Nuri()] : nama === 'penemu' ? [new Baut()] : nama === 'laut' ? [new Gugu()] : [new Uti()];
    if (nama === 'hutan') {
      const [lila, tito] = warga;
      lila.grup.position.set(-0.35, 0.02, -2.3);
      lila.grup.scale.setScalar(0.72);
      tito.grup.position.set(2.3, 0.08, 1.37);
      tito.grup.rotation.y = 0.5;
      tito.grup.scale.setScalar(0.72);
    } else if (nama === 'laut' || nama === 'kebaikan') {
      warga[0].grup.position.set(0.95, 0.02, 2.25);
      warga[0].grup.scale.setScalar(0.8);
      this.penyapa.push({ tokoh: warga[0], kunci: nama === 'laut' ? 'gugu.halo' : 'uti.halo' });
    } else if (nama === 'penemu') {
      warga[0].grup.position.set(0, 0.02, -0.75);
      this.penyapa.push({ tokoh: warga[0], kunci: 'baut.halo' });
    } else {
      warga[0].grup.position.set(-1.05, 0.02, 2.25);
      warga[0].grup.scale.setScalar(0.8);
      warga[1].grup.position.set(0.75, 0, 2.5);
      warga[1].grup.scale.setScalar(0.66);
      this.penyapa.push(...(['wawo', 'nuri'] as const).map((n, i) => ({ tokoh: warga[i], kunci: `${n}.halo` })));
    }
    if (nama === 'salju') {
      // Istana Balok tumbuh di pulau sesuai bagian yang sudah disusun anak.
      const { balok, tema } = berdiri(istana);
      const m = jala([...alasIstana(TEMA[tema]), ...bagianBalok(balok, TEMA[tema])]);
      const t = TEMPAT.find((p) => p.id === 'istana')!;
      m.scale.setScalar(0.13);
      m.position.set(t.x, 0.1, t.z);
      this.tanah.add(m);
    }
    this.cimi.grup.position.set(0, 0, 1.2);
    this.tanah.add(...warga.map((w) => w.grup), this.cimi.grup);
    this.tiapBingkai.push((dt) => { for (const w of [...warga, this.cimi]) w.perbarui(dt); });

    this.cincin = TEMPAT.filter((t) => t.pulau === nama).map(({ x, z }) => {
      const c = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.38, 40), new THREE.MeshBasicMaterial({ color: 0xfff6b0, transparent: true, depthWrite: false }));
      c.rotation.x = -Math.PI / 2;
      c.position.set(x, 0.07, z);
      this.tanah.add(c);
      return c;
    });

    karya.filter((k) => adaBenda(k.benda)).slice(-PAJANGAN.length).forEach((k, i) => {
      const [x, z] = PAJANGAN[i];
      const m = bendaBerwarna(k.benda, k.warna);
      m.scale.setScalar(0.42);
      m.position.set(x, 0.12, z);
      m.rotation.y = x * -0.12;
      this.tanah.add(m, bayangan(x, z, 1.05, 0.015));
      this.tiapBingkai.push((_, t) => { m.rotation.y = x * -0.12 + Math.sin(t * 0.8 + i) * 0.25; });
    });

    this.tiapBingkai.push((dt, t) => {
      this.cincin.forEach((c, i) => {
        const p = (Math.sin(t * 2 + i * 2) + 1) / 2;
        c.scale.setScalar(0.95 + p * 0.12);
        (c.material as THREE.MeshBasicMaterial).opacity = 0.35 + p * 0.55;
      });
      buih.scale.setScalar(1 + Math.sin(t * 1.1) * 0.025);
      if (this.berputar) this.tanah.rotation.y += dt * 0.12;
    });
    this.saatGeser = (dx) => { this.tanah.rotation.y += dx * 0.008; };
  }

  /** Memilih susunan pulau yang membuat pulau ini tampak paling besar di layar. */
  override tata(w: number, h: number) {
    const { atas, bawah } = this.bingkai;
    const jarak = (s: typeof TEGAK) => Math.max((s.lebar * h) / w, s.tinggi / (1 - atas - bawah));
    this.tegak = jarak(TEGAK) <= jarak(LEBAR);
    const { letak, lebar, tinggi } = this.tegak ? TEGAK : LEBAR;
    Object.assign(this.bingkai, { lebar, tinggi });
    [...LETAK_JAUH, ...letak].forEach(([x, z, skala], i) => {
      const { grup } = this.tujuan[i];
      grup.position.set(x, -0.8, z);
      grup.scale.setScalar(skala);
    });
    super.tata(w, h);
  }

  posisi(id: NamaPermainan, tinggi = 0): THREE.Vector3 {
    const t = TEMPAT.find((p) => p.id === id)!;
    return this.tanah.localToWorld(new THREE.Vector3(t.x, tinggi, t.z));
  }
  async jalanKe(id: NamaPermainan) {
    const t = TEMPAT.find((p) => p.id === id)!;
    const { cimi } = this;
    const ke = new THREE.Vector3(t.x, 0, t.z).lerp(cimi.grup.position, 0.3);
    cimi.hadap(t.x, t.z);
    cimi.sikap = 'jalan';
    await this.pindah(cimi.grup, ke, 0.8);
    cimi.sikap = 'senang';
    await this.jeda(0.35);
  }
}
