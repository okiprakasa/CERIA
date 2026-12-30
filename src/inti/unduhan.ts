import type { Rekaman } from './simpanan';

export interface Berkas { nama: string; isi: Uint8Array }

/** Kalimat menjadi nama berkas yang aman di HP dan komputer mana pun. */
export function namaBerkas(teks: string): string {
  const bersih = teks.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60).replace(/^-+|-+$/g, '');
  return bersih || 'rekaman';
}
/** iPhone merekam mp4 dan Android bisa mp4 atau webm; akhirannya mengikuti isi supaya dapat diputar. */
export const akhiran = (tipe: string) => (/mp4|aac|m4a/.test(tipe) ? 'm4a' : /ogg/.test(tipe) ? 'ogg' : /wav/.test(tipe) ? 'wav' : 'webm');

/** Satu berkas per rekaman di folder kelompoknya. Kalimat yang sama mendapat nomor. */
export function susunBerkas(daftar: readonly { kelompok: string; teks: string; r: Rekaman }[]): Berkas[] {
  const dipakai = new Set<string>();
  return daftar.map(({ kelompok, teks, r }) => {
    const dasar = `${namaBerkas(kelompok)}/${namaBerkas(r.teks ?? teks)}`;
    let nama = `${dasar}.${akhiran(r.tipe)}`;
    for (let n = 2; dipakai.has(nama); n++) nama = `${dasar}-${n}.${akhiran(r.tipe)}`;
    dipakai.add(nama);
    return { nama, isi: new Uint8Array(r.isi) };
  });
}

const TABEL = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let i = 0; i < 8; i++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
export function crc32(isi: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of isi) c = TABEL[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Berkas ZIP tanpa pemampatan, karena suara sudah mampat. */
export function zip(berkas: readonly Berkas[], waktu = new Date()): Uint8Array<ArrayBuffer> {
  const jam = (waktu.getHours() << 11) | (waktu.getMinutes() << 5) | (waktu.getSeconds() >> 1);
  const tanggal = ((waktu.getFullYear() - 1980) << 9) | ((waktu.getMonth() + 1) << 5) | waktu.getDate();
  const isian = berkas.map(({ nama, isi }) => ({ nama: new TextEncoder().encode(nama), isi, crc: crc32(isi) }));
  const jumlah = (f: (b: (typeof isian)[number]) => number) => isian.reduce((n, b) => n + f(b), 0);
  const [lokal, pusat] = [jumlah((b) => 30 + b.nama.length + b.isi.length), jumlah((b) => 46 + b.nama.length)];
  const hasil = new Uint8Array(lokal + pusat + 22);
  const v = new DataView(hasil.buffer);
  let di = 0;
  const u16 = (...n: number[]) => { for (const x of n) { v.setUint16(di, x, true); di += 2; } };
  const u32 = (...n: number[]) => { for (const x of n) { v.setUint32(di, x, true); di += 4; } };
  const bita = (b: Uint8Array) => { hasil.set(b, di); di += b.length; };
  const kepala = (b: (typeof isian)[number]) => { u16(20, 0x0800, 0, jam, tanggal); u32(b.crc, b.isi.length, b.isi.length); u16(b.nama.length, 0); };
  const letak = isian.map((b) => { const mulai = di; u32(0x04034b50); kepala(b); bita(b.nama); bita(b.isi); return mulai; });
  isian.forEach((b, i) => { u32(0x02014b50); u16(20); kepala(b); u16(0, 0, 0); u32(0, letak[i]); bita(b.nama); });
  u32(0x06054b50); u16(0, 0, isian.length, isian.length); u32(pusat, lokal); u16(0);
  return hasil;
}
