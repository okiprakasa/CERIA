import { antara, kocok, pilih, type Acak } from '../../inti/acak';
import { gerak, type Letak } from '../tito/soal';

/** `resep` menjalankan isi kotak resep (fungsi), `ulang` mengulang kartu berikutnya, `jika` belok kanan hanya di petak ungu. */
export type Kartu = 'maju' | 'kiri' | 'kanan' | 'nyala' | 'resep' | 'ulang' | 'jika';
export type Kotak = 'utama' | 'resep';
export type Program = Record<Kotak, (Kartu | null)[]>;
export interface Titik { x: number; y: number }
export interface SoalRobot {
  ukuran: number;
  mulai: Letak;
  lampu: Titik[];
  rintangan: Titik[];
  ungu: Titik[];
  kartu: Kartu[];
  /** Isi awal; panjangnya sama dengan jumlah petak. */
  isi: Program;
  contoh: Record<Kotak, Kartu[]>;
}
export interface Langkah { kotak: Kotak; kartu: number; aksi: Kartu; letak: Letak; gagal: boolean; lampu: number | null }
export interface Hasil { langkah: Langkah[]; sampai: boolean; salah: { kotak: Kotak; kartu: number } | null }
type Papan = Pick<SoalRobot, 'ukuran' | 'mulai' | 'lampu' | 'rintangan' | 'ungu'>;

export const KALI = 3;
const LANGKAH_MAKS = 150;
const di = (isi: readonly Titik[], l: Titik) => isi.findIndex((t) => t.x === l.x && t.y === l.y);
const bebas = (s: Papan, l: Titik) => l.x >= 0 && l.y >= 0 && l.x < s.ukuran && l.y < s.ukuran && di(s.rintangan, l) < 0;

/** Menjalankan program sampai semua lampu menyala, menabrak, atau kartunya habis. */
export function jalankan(s: Papan, program: Program): Hasil {
  const langkah: Langkah[] = [];
  const menyala = new Set<number>();
  let letak = s.mulai;
  let salah: Hasil['salah'] = null;
  let sampai = false;
  const baca = (kotak: Kotak): boolean => {
    let kali = 1;
    for (const [kartu, aksi] of program[kotak].entries()) {
      if (!aksi || (aksi === 'resep' && kotak === 'resep')) continue;
      const catat = (gagal = false, lampu: number | null = null) => langkah.push({ kotak, kartu, aksi, letak, gagal, lampu });
      if (aksi === 'ulang') { kali = KALI; catat(); continue; }
      for (; kali > 0; kali--) {
        if (langkah.length >= LANGKAH_MAKS) return false;
        if (aksi === 'resep') { catat(); if (!baca('resep')) return false; continue; }
        if (aksi === 'nyala') {
          const i = di(s.lampu, letak);
          catat(false, i < 0 ? null : i);
          if (i >= 0) menyala.add(i);
          if (menyala.size === s.lampu.length) { sampai = true; return false; }
          continue;
        }
        const baru = aksi === 'jika' ? (di(s.ungu, letak) >= 0 ? gerak(letak, 'kanan') : letak) : gerak(letak, aksi);
        if (!bebas(s, baru)) { catat(true); salah = { kotak, kartu }; return false; }
        letak = baru;
        catat();
      }
      kali = 1;
    }
    return true;
  };
  baca('utama');
  return { langkah, sampai, salah };
}

const DASAR = ['maju', 'kiri', 'kanan', 'nyala'] as const;

/** Susunan kartu dasar terpendek, paling panjang `maks`; `null` bila tidak ada. */
export function terpendek(s: Papan, maks: number): Kartu[] | null {
  const penuh = (1 << s.lampu.length) - 1;
  const antre: { l: Letak; m: number; susun: Kartu[] }[] = [{ l: s.mulai, m: 0, susun: [] }];
  const pernah = new Set<number>();
  for (let i = 0; i < antre.length; i++) {
    const { l, m, susun } = antre[i];
    if (susun.length >= maks) continue;
    for (const k of DASAR) {
      const n = k === 'nyala' ? l : gerak(l, k);
      if (!bebas(s, n)) continue;
      const lampu = k === 'nyala' ? di(s.lampu, l) : -1;
      const menyala = lampu < 0 ? m : m | (1 << lampu);
      if (menyala === penuh) return [...susun, k];
      const kunci = ((n.y * 8 + n.x) * 4 + n.arah) * 256 + menyala;
      if (pernah.has(kunci)) continue;
      pernah.add(kunci);
      antre.push({ l: n, m: menyala, susun: [...susun, k] });
    }
  }
  return null;
}

const kosong = (n: number): null[] => Array<null>(n).fill(null);
const acakTitik = (r: Acak, ukuran: number): Titik => ({ x: antara(r, 0, ukuran - 1), y: antara(r, 0, ukuran - 1) });

/** T1: urutan panjang tanpa resep. */
function urutan(r: Acak): SoalRobot {
  for (;;) {
    const ukuran = 4;
    const semua = kocok(r, Array.from({ length: ukuran * ukuran }, (_, i) => ({ x: i % ukuran, y: Math.floor(i / ukuran) })));
    const s: Papan = { ukuran, mulai: { ...semua[0], arah: antara(r, 0, 3) }, lampu: semua.slice(1, 3), rintangan: semua.slice(3, 6), ungu: [] };
    const contoh = terpendek(s, 9);
    if (!contoh || contoh.length < 6) continue;
    return { ...s, kartu: [...DASAR], isi: { utama: kosong(Math.min(10, contoh.length + 1)), resep: [] }, contoh: { utama: contoh, resep: [] } };
  }
}

const [R, U] = ['resep', 'ulang'] as const;
const K = null; // diisi satu kartu dasar
const POLA: Record<number, (Kartu | null)[][]> = {
  2: [[R, R], [R, K, R], [K, R, R]],
  3: [[R, K, R, R], [R, R, K, R], [K, R, K, R]],
  4: [[U, R], [K, U, R], [U, R, K, R], [R, K, U, R]],
  5: [[R, K, R], [R, K, R, R], [R, R, K, R]],
  6: [[U, R], [U, R, R], [U, R, U, R]],
};

/**
 * T2-T6: program dibuat lebih dulu, lalu papannya mengikuti jalan robot, jadi soal selalu dapat diselesaikan.
 * Petak utama terlalu sedikit untuk kartu dasar saja, jadi resep memang dibutuhkan.
 */
export function buatSoal(tingkat: number, r: Acak): SoalRobot {
  if (tingkat === 1) return urutan(r);
  const ukuran = 5;
  const belok = () => pilih(r, ['kiri', 'kanan', 'maju'] as const);
  for (;;) {
    const utama = pilih(r, POLA[tingkat]).map((k) => k ?? belok());
    const panjang = tingkat === 2 ? 3 : antara(r, 3, 4);
    const wajib: Kartu[] = tingkat === 6 ? ['maju', 'nyala', 'jika'] : ['maju', 'nyala'];
    const resep: Kartu[] = kocok(r, [...wajib, ...Array.from({ length: panjang - wajib.length }, () => (tingkat === 6 ? 'maju' : belok()))]);
    // Belok kiri lalu kanan saling menghapus.
    if (resep.some((k, i) => i > 0 && [k, resep[i - 1]].sort().join() === 'kanan,kiri')) continue;
    const contoh = { utama, resep };
    const mulai: Letak = { ...acakTitik(r, ukuran), arah: antara(r, 0, 3) };
    const ungu = tingkat === 6 ? Array.from({ length: 8 }, () => acakTitik(r, ukuran)).filter((t, i, a) => di(a, t) === i) : [];
    // Lampu yang mustahil membuat program berjalan sampai habis.
    const jalan = jalankan({ ukuran, mulai, rintangan: [], ungu, lampu: [{ x: -1, y: -1 }] }, contoh);
    if (jalan.salah) continue;
    const lampu = jalan.langkah.filter((l) => l.aksi === 'nyala').map(({ letak: { x, y } }) => ({ x, y }));
    if (lampu.length < 2 || lampu.length > 6 || lampu.some((t, i) => di(lampu, t) !== i)) continue;
    const dilewati = [mulai, ...jalan.langkah.map((l) => l.letak)];
    const sisa = kocok(r, Array.from({ length: ukuran * ukuran }, (_, i) => ({ x: i % ukuran, y: Math.floor(i / ukuran) })).filter((t) => di(dilewati, t) < 0 && di(ungu, t) < 0));
    const s: Papan = { ukuran, mulai, lampu, rintangan: sisa.slice(0, 3), ungu };
    const longgar = tingkat <= 3 ? 1 : 0;
    const petak = { utama: Math.min(4, utama.length + longgar), resep: Math.min(4, resep.length + longgar) };
    if (terpendek(s, petak.utama)) continue;
    // Kartu JIKA harus berarti: tidak pernah belok atau selalu belok tidak boleh menyelesaikan soal.
    if (tingkat === 6 && (jalankan({ ...s, ungu: [] }, contoh).sampai || jalankan(s, { utama, resep: resep.map((k) => (k === 'jika' ? 'kanan' : k)) }).sampai)) continue;
    const kartu: Kartu[] = [...DASAR, 'resep', ...(tingkat === 4 || tingkat === 6 ? ['ulang' as const] : []), ...(tingkat === 6 ? ['jika' as const] : [])];
    const isi: Program = { utama: kosong(petak.utama), resep: kosong(petak.resep) };
    if (tingkat === 5) {
      // Satu kartu dasar keliru, di kotak utama atau di dalam resep.
      isi.utama = [...utama];
      isi.resep = [...resep];
      const kotak = pilih(r, ['utama', 'resep'] as const);
      const calon = contoh[kotak].flatMap((k, i) => (k === 'resep' ? [] : [i]));
      const i = pilih(r, calon);
      isi[kotak][i] = pilih(r, DASAR.filter((k) => k !== contoh[kotak][i]));
      if (jalankan(s, isi).sampai) continue;
    }
    return { ...s, kartu, isi, contoh };
  }
}
