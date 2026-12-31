import { antara, pilih, type Acak } from '../../inti/acak';

export type Kartu = 'maju' | 'kiri' | 'kanan' | 'ulang';
/** Arah: 0 atas, 1 kanan, 2 bawah, 3 kiri. */
export interface Letak { x: number; y: number; arah: number }
export interface SoalTito {
  ukuran: number;
  mulai: Letak;
  tujuan: { x: number; y: number };
  rintangan: { x: number; y: number }[];
  kartu: Kartu[];
  petak: number;
  isi: (Kartu | null)[];
  contoh: Kartu[];
}
export interface Langkah { kartu: number; letak: Letak; gagal: boolean }
export interface Hasil { langkah: Langkah[]; sampai: boolean; salahDi: number | null }

export const KALI = 3;
const DX = [0, 1, 0, -1];
const DY = [-1, 0, 1, 0];

type Papan = Pick<SoalTito, 'ukuran' | 'tujuan' | 'rintangan'>;
const bebas = (s: Papan, x: number, y: number) =>
  x >= 0 && y >= 0 && x < s.ukuran && y < s.ukuran && !s.rintangan.some((r) => r.x === x && r.y === y);
const tiba = (s: Papan, l: Letak) => l.x === s.tujuan.x && l.y === s.tujuan.y;

export function gerak(l: Letak, k: Kartu): Letak {
  if (k === 'kiri') return { ...l, arah: (l.arah + 3) % 4 };
  if (k === 'kanan') return { ...l, arah: (l.arah + 1) % 4 };
  return { ...l, x: l.x + DX[l.arah], y: l.y + DY[l.arah] };
}

/** Menjalankan susunan. ULANG membuat kartu berikutnya berjalan tiga kali. Tito berhenti begitu sampai di bintang. */
export function jalankan(s: Papan & Pick<SoalTito, 'mulai'>, susunan: readonly (Kartu | null)[]): Hasil {
  const langkah: Langkah[] = [];
  let l = s.mulai;
  let kali = 1;
  for (let i = 0; i < susunan.length; i++) {
    const k = susunan[i];
    if (!k) continue;
    if (k === 'ulang') { kali = KALI; langkah.push({ kartu: i, letak: l, gagal: false }); continue; }
    for (; kali > 0; kali--) {
      const n = gerak(l, k);
      if (!bebas(s, n.x, n.y)) {
        langkah.push({ kartu: i, letak: l, gagal: true });
        return { langkah, sampai: false, salahDi: i };
      }
      l = n;
      langkah.push({ kartu: i, letak: l, gagal: false });
      if (tiba(s, l)) return { langkah, sampai: true, salahDi: null };
    }
    kali = 1;
  }
  return { langkah, sampai: false, salahDi: null };
}

/** Susunan terpendek (telusur melebar), atau null bila bintang tidak terjangkau. */
export function terpendek(s: Papan & Pick<SoalTito, 'mulai'>, kartu: readonly Kartu[]): Kartu[] | null {
  const kunci = (l: Letak, u: boolean) => `${l.x},${l.y},${l.arah},${u}`;
  const antre: { l: Letak; u: boolean; susun: Kartu[] }[] = [{ l: s.mulai, u: false, susun: [] }];
  const pernah = new Set([kunci(s.mulai, false)]);
  for (let i = 0; i < antre.length; i++) {
    const { l, u, susun } = antre[i];
    for (const k of kartu) {
      if (k === 'ulang' && u) continue;
      let n = l;
      let aman = true;
      if (k !== 'ulang') {
        for (let j = 0; j < (u ? KALI : 1); j++) {
          n = gerak(n, k);
          if (!bebas(s, n.x, n.y)) { aman = false; break; }
          if (tiba(s, n)) return [...susun, k];
        }
      }
      if (!aman || pernah.has(kunci(n, k === 'ulang'))) continue;
      pernah.add(kunci(n, k === 'ulang'));
      antre.push({ l: n, u: k === 'ulang', susun: [...susun, k] });
    }
  }
  return null;
}

const DASAR: Kartu[] = ['maju', 'kiri', 'kanan'];
const SEMUA: Kartu[] = [...DASAR, 'ulang'];

function papan(r: Acak, ukuran: number, batu: number) {
  const titik = () => ({ x: antara(r, 0, ukuran - 1), y: antara(r, 0, ukuran - 1) });
  const mulai = { x: antara(r, 0, ukuran - 1), y: ukuran - 1, arah: 0 };
  let tujuan = titik();
  while (tujuan.x === mulai.x && tujuan.y === mulai.y) tujuan = titik();
  const rintangan: { x: number; y: number }[] = [];
  while (rintangan.length < batu) {
    const t = titik();
    const terisi = [mulai, tujuan, ...rintangan].some((p) => p.x === t.x && p.y === t.y);
    if (!terisi) rintangan.push(t);
  }
  return { ukuran, mulai, tujuan, rintangan };
}

/** T1 belok, T2 rintangan, T3 kartu ulang, T4 memperbaiki susunan, T5 kartu ulang di papan besar, T6 memperbaiki susunan yang memakai kartu ulang. */
export function buatSoal(tingkat: number, r: Acak): SoalTito {
  const pakaiUlang = tingkat === 3 || tingkat >= 5;
  const perbaiki = tingkat === 4 || tingkat === 6;
  for (;;) {
    const p = tingkat >= 5 ? papan(r, 5, antara(r, 4, 7)) : papan(r, 4, tingkat === 1 ? antara(r, 1, 2) : tingkat === 3 ? antara(r, 1, 3) : antara(r, 3, 5));
    const biasa = terpendek(p, DASAR);
    if (!biasa || !biasa.some((k) => k !== 'maju')) continue;
    const kartu = pakaiUlang ? SEMUA : DASAR;
    let contoh = biasa;
    // Paling banyak dua baris kartu di layar.
    let petak = Math.min(10, biasa.length + 1);
    if (pakaiUlang) {
      contoh = terpendek(p, SEMUA)!;
      if (contoh.length >= biasa.length || contoh.length > (tingkat === 3 ? 6 : 8) || biasa.length > 11 || (tingkat >= 5 && biasa.length < 7)) continue;
      // Petak dibatasi supaya kartu ULANG memang dibutuhkan.
      petak = biasa.length - 1;
    } else if (tingkat === 1) { if (biasa.length > 6) continue; } else if (tingkat === 2) {
      if (biasa.length <= terpendek({ ...p, rintangan: [] }, DASAR)!.length || biasa.length > 9) continue;
    } else if (biasa.length < 4 || biasa.length > 8) continue;
    if (!perbaiki) return { ...p, kartu, petak, isi: Array(petak).fill(null), contoh };
    const isi = [...contoh];
    const di = antara(r, 0, isi.length - 1);
    isi[di] = pilih(r, kartu.filter((k) => k !== isi[di]));
    if (jalankan(p, isi).sampai) continue;
    return { ...p, kartu, petak: isi.length, isi, contoh };
  }
}
