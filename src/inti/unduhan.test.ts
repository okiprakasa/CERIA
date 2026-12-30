import { expect, test } from 'vitest';
import { akhiran, crc32, namaBerkas, susunBerkas, zip } from './unduhan';

const rekaman = (isi: string, tipe = 'audio/mp4', teks?: string) => ({ tipe, teks, isi: new TextEncoder().encode(isi).buffer as ArrayBuffer });

test('nama berkas aman dan akhirannya sesuai isi', () => {
  expect(namaBerkas('Halo! Aku Cimi. Ayo bermain!')).toBe('halo-aku-cimi-ayo-bermain');
  expect(namaBerkas('../../é?')).toBe('e');
  expect(namaBerkas('?!')).toBe('rekaman');
  expect(namaBerkas('kata '.repeat(40)).length).toBeLessThanOrEqual(60);
  expect(['audio/mp4', 'audio/webm;codecs=opus', 'audio/ogg'].map(akhiran)).toEqual(['m4a', 'webm', 'ogg']);
});
test('kalimat yang sama tidak saling menimpa, dan kalimat saat direkam yang dipakai', () => {
  const nama = susunBerkas([
    { kelompok: 'Kata', teks: 'bola', r: rekaman('a') }, { kelompok: 'Kata', teks: 'bola', r: rekaman('b') },
    { kelompok: 'Petunjuk', teks: 'Halo Baru', r: rekaman('c', 'audio/webm', 'Halo Lama') },
  ]).map((b) => b.nama);
  expect(nama).toEqual(['kata/bola.m4a', 'kata/bola-2.m4a', 'petunjuk/halo-lama.webm']);
});
test('ZIP utuh: daftar isi menunjuk ke berkas yang benar', () => {
  const kode = new TextEncoder(), baca = new TextDecoder();
  expect(crc32(kode.encode('123456789'))).toBe(0xcbf43926);
  const berkas = susunBerkas([{ kelompok: 'Kata', teks: 'bola', r: rekaman('suara bola') }, { kelompok: 'Angka', teks: 'satu', r: rekaman('') }]);
  const z = zip(berkas, new Date(2026, 11, 30, 10, 20));
  const v = new DataView(z.buffer);
  const akhir = z.length - 22;
  expect(v.getUint32(akhir, true)).toBe(0x06054b50);
  expect(v.getUint16(akhir + 10, true)).toBe(2);
  let di = v.getUint32(akhir + 16, true);
  for (const b of berkas) {
    expect(v.getUint32(di, true)).toBe(0x02014b50);
    expect(v.getUint32(di + 16, true)).toBe(crc32(b.isi));
    const [panjang, nama, letak] = [v.getUint32(di + 24, true), v.getUint16(di + 28, true), v.getUint32(di + 42, true)];
    expect(baca.decode(z.subarray(di + 46, di + 46 + nama))).toBe(b.nama);
    expect(v.getUint32(letak, true)).toBe(0x04034b50);
    const isi = letak + 30 + v.getUint16(letak + 26, true);
    expect(z.slice(isi, isi + panjang)).toEqual(b.isi);
    di += 46 + nama;
  }
  expect(di).toBe(akhir);
});
