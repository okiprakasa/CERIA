import isi from '../../isi/goresan.json';
import semua from '../../isi/kata.json';
import { pilih, type Acak } from '../../inti/acak';
import type { Kata } from '../jembatan/soal';

export interface Titik { x: number; y: number }
/** Ruas berisi 2 angka adalah titik tujuan garis lurus; 6 angka adalah busur [x, y, jari-jari x, jari-jari y, dari, sampai] dalam derajat. */
interface Tanda { tanda: string; goresan: number[][][] }
const TANDA = isi as Tanda[];

/** `goresan` berurutan menurut cara menulis; `milik` menunjuk huruf keberapa. Sumbu y ke atas, garis tulis di y = 0. */
export interface SoalPasir {
  tulisan: string;
  jenis: 'huruf' | 'besar' | 'angka' | 'kata';
  goresan: Titik[][];
  milik: number[];
  /** Kata bergambar: kata itu sendiri, atau kata yang berawalan (bila tidak ada, yang memuat) huruf ini. */
  gambar?: string;
}

export const JARAK = 0.05;
const SELA = 0.5;
const jarak = (a: Titik, b: Titik) => Math.hypot(a.x - b.x, a.y - b.y);

/** Titik-titik berjarak sama sepanjang satu goresan. */
export function titikGoresan(ruas: number[][]): Titik[] {
  const kasar: Titik[] = [];
  for (const r of ruas) {
    if (r.length === 2) { kasar.push({ x: r[0], y: r[1] }); continue; }
    const [x, y, rx, ry, dari, sampai] = r;
    for (let i = 0; i <= 48; i++) {
      const s = ((dari + ((sampai - dari) * i) / 48) * Math.PI) / 180;
      kasar.push({ x: x + Math.cos(s) * rx, y: y + Math.sin(s) * ry });
    }
  }
  const hasil = [kasar[0]];
  let sisa = JARAK;
  for (let i = 1; i < kasar.length; i++) {
    let dari = kasar[i - 1];
    for (let d = jarak(dari, kasar[i]); d >= sisa; d = jarak(dari, kasar[i])) {
      dari = { x: dari.x + ((kasar[i].x - dari.x) * sisa) / d, y: dari.y + ((kasar[i].y - dari.y) * sisa) / d };
      hasil.push(dari);
      sisa = JARAK;
    }
    sisa -= jarak(dari, kasar[i]);
  }
  const akhir = kasar[kasar.length - 1];
  if (jarak(hasil[hasil.length - 1], akhir) > 1e-6) hasil.push(akhir);
  return hasil;
}

/** Menyusun huruf-huruf dari kiri ke kanan. */
export function tulis(tulisan: string): Pick<SoalPasir, 'goresan' | 'milik'> {
  const goresan: Titik[][] = [];
  const milik: number[] = [];
  let kiri = 0;
  [...tulisan].forEach((huruf, i) => {
    const bentuk = TANDA.find((t) => t.tanda === huruf)!.goresan.map(titikGoresan);
    const x = bentuk.flat().map((t) => t.x);
    const geser = kiri - Math.min(...x);
    for (const g of bentuk) { goresan.push(g.map((t) => ({ x: t.x + geser, y: t.y }))); milik.push(i); }
    kiri += Math.max(...x) - Math.min(...x) + SELA;
  });
  return { goresan, milik };
}

/** Kata yang masih muat ditulis dalam satu baris dengan ukuran yang nyaman untuk jari. */
const kataSepanjang = (n: number) => (semua as Kata[]).map((k) => k.kata).filter((k) => k.length === n);
const CALON = [
  TANDA.map((t) => t.tanda).filter((t) => /[a-z\d]/.test(t)),
  [...TANDA.map((t) => t.tanda).filter((t) => /[A-Z]/.test(t)), ...Array.from({ length: 90 }, (_, i) => String(i + 10))],
  kataSepanjang(4), kataSepanjang(5),
];

/** T1 huruf kecil dan angka, T2 huruf besar dan bilangan dua angka, T3 kata empat huruf, T4 kata lima huruf. */
export function buatSoal(tingkat: number, r: Acak, baru: readonly string[] = []): SoalPasir {
  // Bilangan jauh lebih banyak daripada huruf besar, jadi jenisnya dipilih lebih dulu supaya seimbang.
  const angka = tingkat === 2 && r() < 0.5;
  const calon = tingkat === 2 ? CALON[1].filter((c) => /\d/.test(c) === angka) : CALON[tingkat - 1];
  const segar = calon.filter((c) => !baru.includes(c));
  const tulisan = pilih(r, segar.length ? segar : calon);
  const jenis = tingkat >= 3 ? 'kata' : /\d/.test(tulisan) ? 'angka' : tingkat === 2 ? 'besar' : 'huruf';
  const huruf = tulisan.toLowerCase();
  const kata = (cocok: (k: string) => boolean) => (semua as Kata[]).find((k) => cocok(k.kata))?.kata;
  const gambar = jenis === 'angka' ? undefined : jenis === 'kata' ? tulisan : kata((k) => k.startsWith(huruf)) ?? kata((k) => k.includes(huruf));
  return { tulisan, jenis, ...tulis(tulisan), gambar };
}

/**
 * Mengikuti jari di sepanjang satu goresan. Hanya bisa maju dan hanya melihat sedikit ke depan,
 * jadi persilangan dan lingkaran tidak bisa dilompati.
 */
export class Jejak {
  di = 0;
  /** Jari sedang berada di alur. */
  diJalur = false;
  constructor(readonly titik: readonly Titik[], readonly longgar: number) {}
  get selesai() { return this.di >= this.titik.length - 1; }
  dekat(p: Titik) { return jarak(p, this.titik[this.di]) <= this.longgar * 1.4; }
  /** Jari menyentuh pasir: garis hanya berlanjut dari tempat terakhir. */
  mulai(p: Titik): boolean {
    this.diJalur = this.dekat(p);
    if (this.diJalur) this.ikuti(p);
    return this.diJalur;
  }
  /** `keluar` berarti jari baru saja meninggalkan alur. */
  geser(dari: Titik, ke: Titik): 'jalan' | 'keluar' | 'luar' {
    const langkah = Math.max(1, Math.ceil(jarak(dari, ke) / JARAK));
    let keluar = false;
    for (let i = 1; i <= langkah && !this.selesai; i++) {
      const p = { x: dari.x + ((ke.x - dari.x) * i) / langkah, y: dari.y + ((ke.y - dari.y) * i) / langkah };
      if (!this.diJalur) this.diJalur = jarak(p, this.titik[this.di]) <= this.longgar;
      if (!this.diJalur) continue;
      this.ikuti(p);
      if (jarak(p, this.titik[this.di]) > this.longgar * 1.6) { this.diJalur = false; keluar = true; }
    }
    return keluar ? 'keluar' : this.diJalur ? 'jalan' : 'luar';
  }
  private ikuti(p: Titik) {
    const batas = Math.min(this.titik.length - 1, this.di + Math.round(0.4 / JARAK));
    let [terbaik, dekat] = [this.di, jarak(p, this.titik[this.di])];
    for (let i = this.di + 1; i <= batas; i++) {
      const d = jarak(p, this.titik[i]);
      if (d < dekat) [terbaik, dekat] = [i, d];
    }
    if (dekat <= this.longgar) this.di = terbaik;
    // Ujung goresan tidak perlu tepat, cukup dekat.
    if (this.titik.length - 1 - this.di <= Math.max(2, (this.longgar * 0.5) / JARAK)) this.di = this.titik.length - 1;
  }
}
