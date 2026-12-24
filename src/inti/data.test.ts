import { expect, test } from 'vitest';
import { dataAwal, rapikan } from './data';
import { fase, segarkan, sesiBaru, tambahWaktu } from './sesi';

test('data rusak atau kosong menjadi data awal yang sah', () => {
  for (const x of [undefined, null, 5, 'x', [], { tingkat: 3, karya: 'a' }]) expect(rapikan(x)).toEqual(dataAwal());
});
test('nilai di luar batas dijepit, karya tidak sah dibuang', () => {
  const d = rapikan({
    tingkat: { jembatan: { nilai: 99 } }, ringkasan: { buah: { soal: 2, langsung: 9 } },
    karya: [{ benda: 'mobil', warna: ['#ff0000'] }, { benda: 'mobil', warna: ['url(x)'] }], setelan: { lama: 7, musik: false },
  });
  expect(d.tingkat.jembatan.nilai).toBe(4);
  expect(d.ringkasan.buah.langsung).toBe(2);
  expect(d.karya).toHaveLength(1);
  expect(d.setelan).toEqual({ lama: 30, suara: true, musik: false });
});
test('data sah tidak berubah', () => {
  const d = dataAwal();
  d.tingkat.tito.nilai = 3;
  expect(rapikan(JSON.parse(JSON.stringify(d)))).toEqual(d);
});
test('fase sesi 30 menit: senja menit 25, malam menit 30', () => {
  const s = sesiBaru(30, '2026-01-01');
  const di = (menit: number) => fase({ ...s, terpakai: menit * 60 });
  expect([di(0), di(24.9), di(25), di(29.9), di(30)]).toEqual(['siang', 'siang', 'senja', 'senja', 'malam']);
});
test('hari baru memulai sesi baru; tambah waktu setelah malam', () => {
  const s = { ...sesiBaru(30, '2026-01-01'), terpakai: 1900 };
  expect(segarkan(s, 30, '2026-01-01')).toBe(s);
  expect(segarkan(s, 20, '2026-01-02')).toEqual(sesiBaru(20, '2026-01-02'));
  expect(tambahWaktu(s, 10).batas).toBe(2500);
});
