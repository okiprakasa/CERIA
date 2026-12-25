import { awal, type Tingkat } from './tingkat';
import { jatah, sesiBaru, type Sesi } from './sesi';

/** Versi 2: lama bermain bawaan 60 menit. Simpanan versi 1 ikut dinaikkan sekali. */
export const VERSI = 2;
export const PERMAINAN = ['jembatan', 'buah', 'tito', 'lentera', 'es', 'istana', 'robot', 'gerbang', 'detektif', 'pasir', 'botol', 'timbang'] as const;
export type NamaPermainan = (typeof PERMAINAN)[number];
export const TINGKAT_MAKS: Record<NamaPermainan, number> = { jembatan: 4, buah: 5, tito: 5, lentera: 4, es: 4, istana: 4, robot: 6, gerbang: 5, detektif: 5, pasir: 4, botol: 4, timbang: 5 };
export const PILIHAN_LAMA = [15, 20, 30, 45, 60];

export interface Karya { benda: string; warna: string[] }
export interface Ringkasan { soal: number; langsung: number }
export interface Data {
  versi: number;
  tingkat: Record<NamaPermainan, Tingkat>;
  ringkasan: Record<NamaPermainan, Ringkasan>;
  menujuHadiah: number;
  hadiahKe: number;
  karya: Karya[];
  /** Bagian Istana Balok yang sudah selesai, terus bertambah dari satu istana ke istana berikutnya. */
  istana: number;
  sesi: Sesi;
  setelan: { lama: number; suara: boolean; musik: boolean };
}

const tiap = <T>(isi: (n: NamaPermainan) => T) =>
  Object.fromEntries(PERMAINAN.map((n) => [n, isi(n)])) as Record<NamaPermainan, T>;

export const dataAwal = (): Data => ({
  versi: VERSI,
  tingkat: tiap(awal),
  ringkasan: tiap(() => ({ soal: 0, langsung: 0 })),
  menujuHadiah: 0,
  hadiahKe: 0,
  karya: [],
  istana: 0,
  sesi: sesiBaru(60),
  setelan: { lama: 60, suara: true, musik: true },
});

type Objek = Record<string, unknown>;
const objek = (x: unknown): Objek => (typeof x === 'object' && x !== null && !Array.isArray(x) ? (x as Objek) : {});
const bulat = (x: unknown, bawah: number, atas: number, cadangan: number) =>
  typeof x === 'number' && Number.isFinite(x) ? Math.min(atas, Math.max(bawah, Math.round(x))) : cadangan;
const benar = (x: unknown, cadangan: boolean) => (typeof x === 'boolean' ? x : cadangan);

/** Menerima isi simpanan atau berkas cadangan apa pun dan selalu mengembalikan data yang sah. */
export function rapikan(mentah: unknown): Data {
  const d = objek(mentah);
  const a = dataAwal();
  const [tingkat, ringkasan, sesi, setelan] = [objek(d.tingkat), objek(d.ringkasan), objek(d.sesi), objek(d.setelan)];
  const lawas = !(typeof d.versi === 'number' && d.versi >= 2);
  const lama = !lawas && PILIHAN_LAMA.includes(setelan.lama as number) ? (setelan.lama as number) : a.setelan.lama;
  const karya = (Array.isArray(d.karya) ? d.karya : []).map(objek).flatMap((k): Karya[] =>
    typeof k.benda === 'string' && Array.isArray(k.warna) && k.warna.every((w) => typeof w === 'string' && /^#[0-9a-f]{6}$/i.test(w))
      ? [{ benda: k.benda, warna: k.warna as string[] }] : []);
  return {
    versi: VERSI,
    tingkat: tiap((n) => {
      const t = objek(tingkat[n]);
      return { nilai: bulat(t.nilai, 1, TINGKAT_MAKS[n], 1), lancar: bulat(t.lancar, 0, 2, 0), bantuan: bulat(t.bantuan, 0, 1, 0) };
    }),
    ringkasan: tiap((n) => {
      const r = objek(ringkasan[n]);
      const soal = bulat(r.soal, 0, 1e6, 0);
      return { soal, langsung: bulat(r.langsung, 0, soal, 0) };
    }),
    menujuHadiah: bulat(d.menujuHadiah, 0, 3, 0),
    hadiahKe: bulat(d.hadiahKe, 0, 1e6, 0),
    karya: karya.slice(-60),
    istana: bulat(d.istana, 0, 1e6, 0),
    sesi: typeof sesi.tanggal === 'string'
      ? {
        tanggal: sesi.tanggal, terpakai: bulat(sesi.terpakai, 0, 86400, 0),
        batas: Math.max(lawas ? jatah(lama, sesi.tanggal) * 60 : 0, bulat(sesi.batas, 60, 86400, jatah(lama, sesi.tanggal) * 60)),
      }
      : sesiBaru(lama),
    setelan: { lama, suara: benar(setelan.suara, true), musik: benar(setelan.musik, true) },
  };
}
