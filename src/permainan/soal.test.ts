import { expect, test } from 'vitest';
import kata from '../isi/kata.json';
import { acakBenih } from '../inti/acak';
import { buatSoal as jembatan } from './jembatan/soal';
import { buatSoal as buah, TEMPAT_BUAH } from './buah/soal';
import { buatSoal as es } from './es/soal';
import { buatSoal as lentera, PANJANG_MAKS } from './lentera/soal';
import { buatSoal as tito, jalankan, terpendek, type SoalTito } from './tito/soal';

const ulangi = (n: number, f: (benih: number) => void) => { for (let i = 0; i < n; i++) f(i); };

test('40 kata, 10 per tingkat, suku kata menyusun katanya', () => {
  expect(kata).toHaveLength(40);
  expect(new Set(kata.map((k) => k.kata)).size).toBe(40);
  for (const k of kata) expect(k.suku.join('')).toBe(k.kata);
  for (const t of [1, 2, 3, 4]) expect(kata.filter((k) => k.tingkat === t)).toHaveLength(10);
  expect(kata.every((k) => k.suku.length === (k.tingkat === 4 ? 3 : 2))).toBe(true);
});

test('jembatan: batu cukup, jumlah sesuai tingkat, kata tidak langsung terulang', () => ulangi(200, (i) => {
  for (const t of [1, 2, 3, 4]) {
    const s = jembatan(t, acakBenih(i), ['bola', 'sapi']);
    const sisa = [...s.batu];
    for (const k of s.kata.suku) { expect(sisa).toContain(k); sisa.splice(sisa.indexOf(k), 1); }
    expect(sisa.some((b) => s.kata.suku.includes(b))).toBe(false);
    expect(sisa.length).toBeGreaterThanOrEqual(t === 1 ? 0 : 1);
    expect(sisa.length).toBeLessThanOrEqual(t === 1 ? 0 : 2);
    expect(['bola', 'sapi']).not.toContain(s.kata.kata);
    if (t === 1 && s.batu[0] !== s.batu[1]) expect(s.batu).not.toEqual(s.kata.suku);
  }
}));

test('buah: rentang jawaban dan buah di pohon cukup', () => ulangi(300, (i) => {
  const rentang = [[1, 10], [11, 20], [2, 10], [1, 9], [11, 20]];
  rentang.forEach(([bawah, atas], j) => {
    const s = buah(j + 1, acakBenih(i));
    expect(s.jawab).toBeGreaterThanOrEqual(bawah);
    expect(s.jawab).toBeLessThanOrEqual(atas);
    expect(s.dipohon).toBeGreaterThan(s.jawab);
    expect(s.dipohon).toBeLessThanOrEqual(TEMPAT_BUAH);
    if (s.jenis === 'tambah') { expect(s.a + s.b).toBe(s.jawab); expect(Math.max(s.a, s.b)).toBeLessThanOrEqual(10); expect(Math.min(s.a, s.b)).toBeGreaterThan(0); }
    if (s.jenis === 'kurang') expect(s.a - s.b).toBe(s.jawab);
  });
}));

test('tito: setiap soal dapat diselesaikan dengan petak yang tersedia', () => ulangi(150, (i) => {
  for (const t of [1, 2, 3, 4, 5]) {
    const s = tito(t, acakBenih(i));
    expect(s.contoh.length).toBeLessThanOrEqual(s.petak);
    expect(s.isi).toHaveLength(s.petak);
    expect(s.petak).toBeLessThanOrEqual(10);
    expect(s.contoh.every((k) => s.kartu.includes(k))).toBe(true);
    expect(jalankan(s, s.contoh).sampai).toBe(true);
    expect(jalankan(s, s.isi).sampai).toBe(false);
    if (t === 4) expect(terpendek(s, ['maju', 'kiri', 'kanan'])!.length).toBeGreaterThan(s.petak);
  }
}));

test('tito: menabrak tepi menunjuk kartu yang salah, petak kosong dilewati, ulang tiga kali', () => {
  const s: SoalTito = { ukuran: 4, mulai: { x: 0, y: 3, arah: 0 }, tujuan: { x: 0, y: 0 }, rintangan: [], kartu: [], petak: 4, isi: [], contoh: [] };
  expect(jalankan(s, ['kiri', 'maju'])).toMatchObject({ sampai: false, salahDi: 1 });
  expect(jalankan(s, ['maju', null, 'maju'])).toMatchObject({ sampai: false, salahDi: null });
  expect(jalankan(s, ['ulang', null, 'maju']).sampai).toBe(true);
  expect(jalankan({ ...s, rintangan: [{ x: 0, y: 1 }] }, ['ulang', 'maju'])).toMatchObject({ sampai: false, salahDi: 1 });
});

test('lentera: ulangan pertama utuh, jawabannya selalu tersedia, jumlah hilang sesuai tingkat', () => ulangi(300, (i) => {
  for (const t of [1, 2, 3, 4]) {
    const s = lentera(t, acakBenih(i));
    const p = s.pola.length;
    expect(s.deret.length).toBeGreaterThanOrEqual(p * 2);
    expect(s.deret.length).toBeLessThanOrEqual(PANJANG_MAKS);
    s.deret.forEach((l, j) => expect(l).toBe(s.pola[j % p]));
    expect(new Set(s.kosong).size).toBe(t === 4 ? 2 : 1);
    expect(s.kosong).toEqual([...s.kosong].sort((a, b) => a - b));
    expect(Math.min(...s.kosong)).toBeGreaterThanOrEqual(p);
    if (t <= 2) expect(s.kosong).toEqual([s.deret.length - 1]);
    if (t === 3) expect(s.kosong[0]).toBeLessThan(s.deret.length - 1);
    expect(new Set(s.pilihan).size).toBe([2, 3, 3, 4][t - 1]);
    for (const l of s.pola) expect(s.pilihan).toContain(l);
  }
}));

test('es: kata berbeda, yang diminta ada di pilihan, kosakata sesuai tingkat', () => ulangi(200, (i) => {
  for (const t of [1, 2, 3, 4]) {
    const s = es(t, acakBenih(i), ['bola', 'buku']);
    expect(new Set(s.pilihan.map((k) => k.inggris)).size).toBe(t <= 2 ? 3 : 4);
    expect(s.minta).toHaveLength(s.pilihan.length - 1);
    for (const k of s.minta) expect(s.pilihan).toContain(k);
    for (const k of s.pilihan) { expect(k.tingkat).toBeLessThanOrEqual(t); expect(['bola', 'buku']).not.toContain(k.kata); }
    expect(s.denganArti).toBe(t <= 2);
  }
}));
