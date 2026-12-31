import type { Rasa } from '../dunia/taman';

/** Gambar berwarna untuk Pulau Kebaikan. Warnanya tidak pernah menandai pilihan yang benar. */
const T = '#34405c';
const svg = (d: string) => `<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const bulat = (x: number, y: number, r: number, isi = T) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${isi}"/>`;
const titik = (x: number, y: number, r = 3.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${T}" stroke="none"/>`;
const jalur = (d: string, isi = 'none') => `<path d="${d}" fill="${isi}"/>`;
const muka = (w: string, d: string) => svg(bulat(32, 32, 27, w) + d);

export const WAJAH: Record<Rasa, string> = {
  senang: muka('#ffd23f', jalur('M17 27q5-7 10 0M37 27q5-7 10 0') + jalur('M18 38q14 17 28 0z', '#fff')),
  sedih: muka('#9ccbff', titik(22, 29) + titik(42, 29) + jalur('M15 22l10-4M49 22l-10-4M22 48q10-11 20 0') + jalur('M47 35q6 9 0 10-6-1 0-10z', '#fff')),
  takut: muka('#d2bdf7', bulat(21, 27, 7, '#fff') + bulat(43, 27, 7, '#fff') + titik(21, 27, 2.5) + titik(43, 27, 2.5) + jalur('M20 47l5-5 5 5 5-5 5 5 5-5')),
  marah: muka('#ff9a86', jalur('M14 20l13 6M50 20l-13 6') + titik(22, 32) + titik(42, 32) + jalur('M21 47q11-9 22 0')),
  malu: muka('#ffc2cf', jalur('M17 31q5 4 10 0M37 31q5 4 10 0M27 45q5 3 10 0') + '<g stroke="none" fill="#f0708e"><ellipse cx="17" cy="40" rx="6" ry="4"/><ellipse cx="47" cy="40" rx="6" ry="4"/></g>'),
  bangga: muka('#a9dfa0', jalur('M16 28q5-6 10 0M38 28q5-6 10 0M22 36q10 8 20 0') + jalur('M32 41l3.500 6 6.500 1-4.700 4.600 1.200 6.700-6.500-3.200-6.500 3.200 1.200-6.700L22 48l6.500-1z', '#ffd23f')),
};

const K = '#ffe0a8';
const balon = (d: string) => svg(jalur('M7 9h50v34H30L18 55V43H7z', '#fff') + d);
const orang = (x: number, y: number, w: string, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${jalur('M-10 24v-6a10 10 0 0 1 20 0v6z', w)}${bulat(0, -1, 7, K)}</g>`;
const [BIRU, UNGU, HIJAU, DADU, KUNING, PUTIH] = ['#8fc1ff', '#c4a6f5', '#a6dba0', '#ffb0c8', '#ffd97a', '#fff'];
const hati = (x: number, y: number, s: number, w = '#ff8fab') => `<g transform="translate(${x} ${y}) scale(${s})">${jalur('M0 11C-18 0-12-12-5-12c3 0 5 3 5 5 0-2 2-5 5-5 7 0 13 12-5 23z', w)}</g>`;
const kotak = (x: number, y: number, l: number, w: string) => jalur(`M${x} ${y}h${l}v${l}h-${l}z`, w);
const kado = (x: number, y: number) => kotak(x, y, 16, DADU) + jalur(`M${x + 8} ${y}v16M${x} ${y + 8}h16`);
const tanya = (x: number, y: number) => jalur(`M${x - 6} ${y - 5}a6 6 0 1 1 9 5q-3 2-3 5`) + titik(x, y + 11, 2.5);
const bola = (x: number, y: number, r: number) => bulat(x, y, r, '#ff9a86') + jalur(`M${x - r} ${y}q${r} ${-r * 0.8} ${2 * r} 0`);
const kotakSimpan = svg(jalur('M10 26h44v30H10z', '#d9a566') + jalur('M10 26l6-12h32l6 12') + jalur('M26 40h12v9H26zM28 40v-3a4 4 0 0 1 8 0v3', KUNING));
const menjauh = svg(orang(22, 24, BIRU, 1.25) + jalur('M40 34h17M50 26l8 8-8 8'));

/** Satu gambar untuk setiap pilihan di `src/isi/kebaikan.json`. */
export const GAMBAR: Record<string, string> = {
  maaf: balon(hati(32, 26, 1) + jalur('M27 21l10 10M37 21L27 31')),
  tolong: balon(jalur('M24 36v-9l-4-5M24 27V16M30 25V13M36 25V14M42 27V18M42 27c0 6-2 9-4 10H26', K)),
  terimakasih: balon(hati(24, 24, 0.75) + hati(42, 28, 0.6, KUNING)),
  permisi: balon(jalur('M17 26h26M35 17l9 9-9 9')),
  bantu: svg(orang(20, 20, HIJAU, 1.4) + orang(47, 38, DADU, 0.95) + jalur('M33 40q4-6 8 3')),
  tertawa: muka(K, jalur('M15 27l9-5M15 22l9 5M49 27l-9-5M49 22l-9 5') + jalur('M17 36h30q-3 17-15 17T17 36z', '#ff9a86')),
  buang: svg(jalur('M15 30h34l-4 28H19z', HIJAU) + jalur('M26 38v12M38 38v12M12 30h40') + jalur('M32 5v15M25 14l7 7 7-7')),
  biarkan: menjauh, pergi: menjauh, tinggalkan: menjauh,
  ajak: svg(orang(15, 20, BIRU, 1.1) + orang(49, 20, DADU, 1.1) + bola(32, 52, 8)),
  rapikan: svg(jalur('M9 34h46v24H9z', '#d9a566') + kotak(14, 20, 14, BIRU) + bola(42, 26, 8) + jalur('M9 34h46v10H9z', '#d9a566')),
  dengarkan: svg(jalur('M18 27a15 15 0 1 1 27 9c-5 6-6 8-7 13a8 8 0 0 1-15 1M26 28a7 7 0 1 1 12 5q-4 3-4 7', K)),
  menyela: svg(jalur('M5 8h36v24H22l-8 8v-8H5z', PUTIH) + jalur('M25 26h34v22h-7v9l-9-9H25z', '#ff9a86') + jalur('M33 40l5-6 4 6 5-6')),
  makan: svg(jalur('M38 24L10 56q-5-2-3-7l19-29q9-6 12 4z', '#ff9a4a') + jalur('M36 21q0-12 6-15M38 23q8-10 14-9M39 26q10-2 15 2')),
  ganggu: svg(jalur('M5 27h27v-7a4 4 0 0 1 0 0h15a4 4 0 0 1 0 9H33M5 45h19q8 0 9-8v-8', K) + jalur('M55 13l4-5M57 25h5M55 36l4 5')),
  kembalikan: svg(kado(6, 34) + orang(47, 24, UNGU, 1.25) + jalur('M12 26q10-14 20-5M33 12v10H23')),
  simpan: kotakSimpan, umpetkan: kotakSimpan,
  antre: svg(orang(12, 26, BIRU, 0.95) + orang(32, 26, KUNING, 0.95) + orang(52, 26, DADU, 0.95)),
  serobot: svg(orang(12, 34, BIRU, 0.9) + orang(33, 34, KUNING, 0.9) + jalur('M12 20C18 2 46 2 53 24M44 18l9 8 6-10')),
  dorong: svg(orang(16, 22, BIRU, 1.2) + jalur('M28 36h9') + `<g transform="rotate(24 50 40)">${orang(50, 22, DADU, 1.1)}</g>`),
  izin: balon(tanya(32, 23)),
  diamdiam: muka(K, jalur('M16 27q5 5 10 0M38 27q5 5 10 0M24 42h16M32 34v22')),
  rebut: svg(kado(24, 24) + jalur('M18 32H4M10 25l-7 7 7 7M46 32h14M54 25l7 7-7 7')),
  mainlain: svg(bola(18, 18, 11) + kotak(36, 8, 20, BIRU) + jalur('M32 34l6 9 11 2-8 7 2 10-11-5-11 5 2-10-8-7 11-2z', KUNING)),
  ejek: muka(K, titik(21, 25) + jalur('M37 25h10M18 38h28') + jalur('M27 38h12v9a6 6 0 0 1-12 0z', '#ff8fab')),
  semangat: svg(jalur('M8 30h11v26H8z', BIRU) + jalur('M19 32l11-24q8 0 7 9l-2 10h15q7 1 5 8l-5 17q-1 4-6 4H19z', K)),
  pamer: svg(jalur('M18 8h28v16a14 14 0 0 1-28 0z', KUNING) + jalur('M18 13H8q0 14 12 15M46 13h10q0 14-12 15M32 38v11M20 56h24M24 56q0-7 8-7t8 7')),
  mengaku: balon(orang(26, 19, HIJAU, 0.85) + jalur('M37 34V18')),
  sembunyi: svg(bulat(32, 26, 17, K) + titik(25, 25) + titik(39, 25) + jalur('M4 34h56v24H4zM4 46h56M22 34v12M42 34v12M32 46v12', '#d9a566')),
  tuduh: svg(orang(47, 22, DADU, 1.3) + jalur('M4 36h13v-5h12a3.500 3.500 0 0 1 0 7H18M4 50h9q6 0 7-6v-6', K)),
  tepati: svg(jalur('M8 24h16q14 0 14 10T24 44H8', K) + jalur('M56 20H40Q26 20 26 30t14 10h16', BIRU)),
  bermain: svg(bola(32, 32, 24)),
  lupa: muka(K, titik(20, 34) + titik(37, 34) + jalur('M22 48h13') + tanya(47, 13)),
  lapor: svg(orang(14, 34, DADU, 0.95) + orang(35, 34, BIRU, 0.95) + orang(53, 22, HIJAU, 1.1) + hati(24, 13, 0.65)),
  diam: muka(K, titik(21, 28) + titik(43, 28) + jalur('M22 43h20')),
  berisatu: svg(bulat(15, 22, 10, '#e0ab66') + titik(12, 20, 2) + titik(18, 24, 2) + jalur('M9 44h17M19 37l8 7-8 7') + orang(47, 24, UNGU, 1.3)),
  habiskan: muka(K, jalur('M15 24q5-5 10 0M39 24q5-5 10 0') + bulat(32, 43, 10, '#7a4a28') + bulat(32, 47, 6, '#e0ab66')),
  lompati: svg(orang(32, 15, BIRU, 1) + jalur('M8 54q24-30 48 0M48 53l8 1 1-9') + jalur('M26 56q6-6 12 0z', KUNING)),
  suruh: svg(orang(14, 22, BIRU, 1.2) + orang(50, 34, DADU, 1) + jalur('M27 32h10M32 27l6 5-6 5') + kotak(42, 6, 14, KUNING)),
  tutup: svg(jalur('M6 24h26q14 0 14 14v4H34v-4q0-3-4-3H6z', BIRU) + jalur('M20 24V12M11 12h18') + jalur('M52 14L12 58', 'none')),
  mainair: svg(jalur('M5 44q7-7 14 0t14 0 14 0 12 0v14H5z', BIRU) + jalur('M18 32q-7-9 0-17 7 8 0 17zM44 30q-7-9 0-17 7 8 0 17z', BIRU)),
  pelan: muka(K, jalur('M16 27q5-6 10 0M38 27q5-6 10 0') + jalur('M27 58V38a5 5 0 0 1 10 0v20', PUTIH)),
  teriak: svg(bulat(25, 32, 21, K) + titik(18, 26) + titik(31, 26) + bulat(26, 41, 7, '#ff9a86') + jalur('M51 20l8-6M53 32h8M51 44l8 6')),
  bangunkan: svg(jalur('M6 40h52v14H6z', BIRU) + bulat(18, 32, 9, K) + jalur('M28 40q8-10 26-4v8H28z', UNGU) + jalur('M40 6v16M33 16l7 7 7-7')),
  tutupmulut: muka(K, titik(21, 25) + titik(43, 25) + jalur('M9 50l30-14 12 8-26 18z', BIRU)),
  hadapteman: svg(bulat(20, 32, 16, K) + titik(17, 27) + titik(28, 27) + bulat(29, 38, 4.500, '#ff9a86') + titik(43, 32, 2.500) + titik(49, 40, 2.500) + titik(50, 25, 2.500) + titik(57, 33, 2.500)),
  kenalan: svg(orang(14, 22, BIRU, 1.15) + orang(50, 22, HIJAU, 1.15) + jalur('M25 40h14') + bulat(32, 40, 5, K)),
  gantian: svg(orang(17, 28, BIRU, 1) + orang(47, 28, DADU, 1) + jalur('M16 14q16-12 30 0M46 5v10H36M48 58q-16 8-30 0')),
  panjat: svg(jalur('M36 58V26h8v32z', '#d9a566') + bulat(40, 18, 14, HIJAU) + orang(23, 32, BIRU, 0.9) + jalur('M8 22V8M3 13l5-5 5 5')),
  berbagi: svg(jalur('M6 28a26 22 0 0 1 52 0z', DADU) + jalur('M32 28v14') + orang(20, 40, BIRU, 0.8) + orang(44, 40, HIJAU, 0.8)),
  cobasendiri: svg(jalur('M8 10h34v46H8z', PUTIH) + jalur('M15 22h18M15 32h12') + jalur('M54 18L34 44l-3 10 9-5 20-26z', KUNING)),
  contek: svg(jalur('M34 12h24v36H34z', PUTIH) + jalur('M40 22h12M40 31h12') + bulat(17, 32, 13, K) + titik(20, 30) + titik(12, 30, 2) + jalur('M30 26l6-3', 'none')),
  selamat: balon(jalur('M32 14l4 8 9 1-6.500 6 1.500 9-8-4.500-8 4.500 1.500-9-6.500-6 9-1z', KUNING)),
  napas: muka(K, jalur('M15 28q5 5 10 0M39 28q5 5 10 0') + bulat(32, 43, 3.500, PUTIH) + jalur('M40 43h14M40 50q8 6 15 1')),
  lempar: svg(orang(14, 28, BIRU, 1.1) + kotak(44, 8, 14, DADU) + jalur('M26 34q4-14 14-18M28 44q8-14 18-16')),
  sabar: svg(jalur('M16 6h32M16 58h32') + jalur('M19 6h26q0 16-10 26 10 10 10 26H19q0-16 10-26Q19 22 19 6z', PUTIH) + jalur('M24 56q8-14 16 0z', KUNING)),
  tolak: svg(jalur('M18 38V18q4-5 7 0v-7q4-5 8 0v5q4-5 8 0v6q4-4 7 0v18q0 18-16 18-10 0-16-10l-8-12q4-6 10 2z', K)),
  ikuti: svg(orang(40, 14, UNGU, 1.25) + orang(17, 34, BIRU, 0.85) + jalur('M25 44l7-5') + jalur('M52 52h9M56 47l5 5-5 5')),
  ajakjujur: svg(orang(13, 34, HIJAU, 1) + orang(51, 34, DADU, 1) + jalur('M16 5h32v18H36l-4 6-4-6H16z', PUTIH) + hati(32, 13, 0.4)),
  berbohong: svg(bulat(26, 32, 21, K) + titik(19, 26) + titik(33, 26) + jalur('M35 34h22q3 3 0 6H35', K) + jalur('M17 45q8 5 14 0')),
  damaikan: svg(orang(11, 28, BIRU, 0.9) + orang(53, 28, DADU, 0.9) + orang(32, 34, HIJAU, 1) + hati(32, 13, 0.6)),
  bela: svg(orang(14, 26, HIJAU, 1) + orang(33, 26, BIRU, 1) + jalur('M46 8v48') + orang(56, 34, DADU, 0.7)),
  sportif: svg(kotak(8, 26, 28, PUTIH) + titik(16, 34) + titik(28, 46) + titik(22, 40) + jalur('M38 22l8 9 13-19')),
  curang: svg(kotak(20, 28, 26, PUTIH) + titik(28, 36) + titik(38, 46) + jalur('M4 20q10-10 20 2l6 12M6 34q8 0 12 6', K) + jalur('M50 24l8-6M52 36h8')),
  berhenti: svg(orang(20, 26, BIRU, 1.2) + kotak(40, 42, 16, PUTIH) + titik(48, 50) + jalur('M40 12l14 14M54 12L40 26')),
  bagitugas: svg(kotak(5, 10, 22, BIRU) + kotak(37, 10, 22, HIJAU) + jalur('M32 6v32') + orang(16, 44, BIRU, 0.7) + orang(48, 44, HIJAU, 0.7)),
  tanyakan: svg(orang(17, 32, BIRU, 1.15) + jalur('M28 6h30v26H42l-8 8v-8h-6z', PUTIH) + tanya(43, 16)),
  diamkan: svg(orang(16, 24, BIRU, 1.2) + orang(48, 24, DADU, 1.2) + jalur('M32 8v48') + jalur('M10 10h10M44 10h10')),
  belahdua: svg(jalur('M28 14A22 22 0 0 0 28 54z', '#ff9a86') + jalur('M36 14a22 22 0 0 1 0 40z', '#ff9a86') + titik(20, 30, 2) + titik(20, 40, 2) + titik(44, 30, 2) + titik(44, 40, 2)),
  larilagi: svg(bulat(34, 12, 7, K) + jalur('M33 20l-6 18 12 8-2 14M27 38l-8 12H8M31 26l12 6 9-6M29 26l-12 2') + jalur('M4 22h9M2 32h8')),
  maafkan: svg(orang(16, 30, BIRU, 1.1) + orang(48, 30, HIJAU, 1.1) + hati(32, 14, 0.8)),
  balas: svg(jalur('M8 8h30l-6 14 8 8-8 12 4 14H8z', PUTIH) + jalur('M44 8h12v48H42l5-14-7-12 8-9z', PUTIH) + jalur('M15 20h10M15 30h10M15 40h8')),
};
