import type { Adegan } from '../dunia/adegan';
import type { Karya } from '../inti/data';

export interface Konteks {
  /** Lapisan HTML milik permainan; dikosongkan aplikasi saat keluar. */
  lapisan: HTMLElement;
  /** Tingkat saat ini, dibaca ulang setiap soal. */
  tingkat(): number;
  /** Menetapkan ucapan petunjuk; tombol suara mengulanginya. */
  petunjuk(...kunci: string[]): Promise<void>;
  /** Dipanggil setelah satu soal selesai. `false` berarti aplikasi akan berpindah adegan. */
  selesai(benarLangsung: boolean): boolean;
  /** Hanya untuk Istana Balok: bagian yang sudah selesai. */
  istana: { ke(): number; maju(): void };
  /** Hanya untuk Sanggar Warna. */
  hadiah: { benda: string; simpan(k: Karya): void };
}

/** Pola setiap permainan: dibuat, `mulai`, lalu `akhiri` saat ditinggalkan. */
export interface Permainan {
  adegan: Adegan;
  mulai(): void;
  akhiri(): void;
}
export type PembuatPermainan = (k: Konteks) => Permainan;

export const pujian = () => `umum.hebat${1 + Math.floor(Math.random() * 3)}`;
