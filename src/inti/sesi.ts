/** Lama bermain. Waktu dalam detik dan hanya bertambah saat aplikasi terlihat. */
export interface Sesi { tanggal: string; terpakai: number; batas: number }
export type Fase = 'siang' | 'senja' | 'malam';

const SENJA = 5 * 60;

export const hariIni = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Hari dengan waktu bermain khusus, dalam menit. Hari lain mengikuti pilihan orang tua. */
const HARI_KHUSUS: Record<string, number> = { '2026-12-25': 240 };
export const jatah = (menit: number, tanggal: string) => HARI_KHUSUS[tanggal] ?? menit;

export const sesiBaru = (menit: number, tanggal = hariIni()): Sesi => ({ tanggal, terpakai: 0, batas: jatah(menit, tanggal) * 60 });

/** Hari baru berarti sesi baru; pada hari yang sama waktu yang sudah terpakai tetap dihitung. */
export const segarkan = (s: Sesi, menit: number, tanggal = hariIni()): Sesi =>
  s.tanggal === tanggal ? s : sesiBaru(menit, tanggal);

export const sisa = (s: Sesi) => Math.max(0, s.batas - s.terpakai);

export const fase = (s: Sesi): Fase => (sisa(s) <= 0 ? 'malam' : sisa(s) <= SENJA ? 'senja' : 'siang');

/** Mode malam menurut jam setempat, pukul 18.00 sampai 06.00. Tidak berhubungan dengan sisa waktu bermain. */
export const jamMalam = (d = new Date()) => d.getHours() >= 18 || d.getHours() < 6;

export const tambahWaktu = (s: Sesi, menit: number): Sesi => ({ ...s, batas: Math.max(s.batas, s.terpakai) + menit * 60 });
