import { NAMA_BAWAAN, rapikanNama, TOKOH, type DaftarNama } from './nama';
import { awal, type Tingkat } from './tingkat';
import { jatah, sesiBaru, type Sesi } from './sesi';

/** Versi 3: lama bermain bawaan 45 menit. Simpanan lama yang masih memakai bawaan sebelumnya ikut disesuaikan sekali. */
export const VERSI = 3;
export const PERMAINAN = ['jembatan', 'buah', 'tito', 'lentera', 'es', 'istana', 'robot', 'gerbang', 'detektif', 'pasir', 'botol', 'timbang', 'rasa', 'baik', 'bagi'] as const;
export type NamaPermainan = (typeof PERMAINAN)[number];
export const TINGKAT_MAKS: Record<NamaPermainan, number> = { jembatan: 5, buah: 5, tito: 6, lentera: 5, es: 4, istana: 4, robot: 6, gerbang: 5, detektif: 5, pasir: 4, botol: 4, timbang: 5, rasa: 4, baik: 4, bagi: 5 };
export const PILIHAN_LAMA = [15, 20, 30, 45, 60, 75, 90, 120];

/** Kerasnya semua suara CERIA terhadap volume perangkat. Simpanan sebelum 1.10 mendapat VOLUME_BAWAAN. */
export const PILIHAN_VOLUME = { Pelan: 0.3, Sedang: 0.5, Keras: 1 };
export const VOLUME_BAWAAN = PILIHAN_VOLUME.Sedang;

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
  nama: DaftarNama;
  /** Layar nama tokoh sudah pernah diselesaikan. */
  kenal: boolean;
  /** Versi `hukum.json` yang sudah disetujui orang tua; 0 berarti belum. */
  setuju: number;
  setelan: { lama: number; suara: boolean; musik: boolean; volume: number; /** Mode malam otomatis menurut jam; mati kecuali orang tua menyalakannya. */ malam: boolean };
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
  sesi: sesiBaru(45),
  nama: { ...NAMA_BAWAAN },
  kenal: false,
  setuju: 0,
  setelan: { lama: 45, suara: true, musik: true, volume: VOLUME_BAWAAN, malam: false },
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
  const [tingkat, ringkasan, sesi, setelan, nama] = [objek(d.tingkat), objek(d.ringkasan), objek(d.sesi), objek(d.setelan), objek(d.nama)];
  const versi = typeof d.versi === 'number' ? d.versi : 1;
  const lawas = versi < 2;
  const bawaanLama = versi === 2 && setelan.lama === 60; // bawaan versi 2
  const lama = !lawas && !bawaanLama && PILIHAN_LAMA.includes(setelan.lama as number) ? (setelan.lama as number) : a.setelan.lama;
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
    sesi: typeof sesi.tanggal === 'string' && /^\d{4}-\d\d-\d\d$/.test(sesi.tanggal)
      ? {
        tanggal: sesi.tanggal, terpakai: bulat(sesi.terpakai, 0, 86400, 0),
        batas: Math.max(lawas ? jatah(lama, sesi.tanggal) * 60 : 0, bulat(sesi.batas, 60, 86400, jatah(lama, sesi.tanggal) * 60) - (bawaanLama ? 15 * 60 : 0), 60),
      }
      : sesiBaru(lama),
    nama: Object.fromEntries(TOKOH.map((t) => [t, rapikanNama(nama[t], t)])) as DaftarNama,
    kenal: benar(d.kenal, false),
    setuju: bulat(d.setuju, 0, 1e6, 0),
    setelan: { lama, suara: benar(setelan.suara, true), musik: benar(setelan.musik, true), volume: Object.values(PILIHAN_VOLUME).includes(setelan.volume as number) ? (setelan.volume as number) : VOLUME_BAWAAN, malam: benar(setelan.malam, false) },
  };
}
