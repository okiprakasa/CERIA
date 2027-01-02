import { adaBenda } from '../dunia/benda';
import { expect, test } from 'vitest';
import { dataAwal, PILIHAN_VOLUME, rapikan, VOLUME_BAWAAN } from './data';
import { isiNama, NAMA_BAWAAN, rapikanNama } from './nama';
import { fase, jamMalam, segarkan, sesiBaru, tambahWaktu } from './sesi';

test('data rusak atau kosong menjadi data awal yang sah', () => {
  for (const x of [undefined, null, 5, 'x', [], { tingkat: 3, karya: 'a' }]) expect(rapikan(x)).toEqual(dataAwal());
});
test('cadangan yang dirusak tidak membuat aplikasi macet', () => {
  for (const tanggal of ['constructor', '__proto__', '<b>', '']) expect(rapikan({ versi: 3, sesi: { tanggal, terpakai: 5, batas: 60 } }).sesi).toEqual(dataAwal().sesi);
  for (const nama of ['__proto__', 'constructor', 'toString', 'tidakada']) expect(adaBenda(nama)).toBe(false);
  expect(adaBenda('mobil')).toBe(true);
});
test('nilai di luar batas dijepit, karya tidak sah dibuang', () => {
  const d = rapikan({
    tingkat: { jembatan: { nilai: 99 } }, ringkasan: { buah: { soal: 2, langsung: 9 } },
    karya: [{ benda: 'mobil', warna: ['#ff0000'] }, { benda: 'mobil', warna: ['url(x)'] }], setelan: { lama: 7, musik: false },
  });
  expect(d.tingkat.jembatan.nilai).toBe(5);
  expect(d.ringkasan.buah.langsung).toBe(2);
  expect(d.karya).toHaveLength(1);
  expect(d.setelan).toEqual({ lama: 45, suara: true, musik: false, volume: VOLUME_BAWAAN, malam: false });
});
test('data sah tidak berubah', () => {
  const d = dataAwal();
  d.tingkat.tito.nilai = 3;
  expect(rapikan(JSON.parse(JSON.stringify(d)))).toEqual(d);
});
test('pembaruan dari 1.7 tidak mengubah kemajuan, karya, nama, waktu, atau setelan', () => {
  const lama: Partial<ReturnType<typeof dataAwal>> = dataAwal();
  delete lama.setuju; // belum ada di 1.7
  lama.tingkat!.buah = { nilai: 4, lancar: 2, bantuan: 0 };
  lama.ringkasan!.buah = { soal: 40, langsung: 31 };
  lama.karya = [{ benda: 'mobil', warna: ['#ff0000'] }];
  lama.nama!.cimi = 'Momo';
  lama.kenal = true;
  const setelan = { lama: 30, suara: true, musik: false }; // volume belum ada sebelum 1.10
  expect(rapikan(JSON.parse(JSON.stringify({ ...lama, setelan })))).toEqual({ ...lama, setelan: { ...setelan, volume: VOLUME_BAWAAN, malam: false }, setuju: 0 });
});
test('volume bawaan lebih pelan, pilihan orang tua tetap, nilai aneh ditolak', () => {
  expect(VOLUME_BAWAAN).toBeLessThan(1);
  for (const v of Object.values(PILIHAN_VOLUME)) expect(rapikan({ versi: 3, setelan: { volume: v } }).setelan.volume).toBe(v);
  for (const v of [5, -1, '1', null]) expect(rapikan({ versi: 3, setelan: { volume: v } }).setelan.volume).toBe(VOLUME_BAWAAN);
});
test('mode malam mati kecuali dinyalakan orang tua', () => {
  expect(dataAwal().setelan.malam).toBe(false);
  expect(rapikan({ versi: 3, setelan: { malam: true } }).setelan.malam).toBe(true);
  expect(rapikan({ versi: 3, setelan: { malam: 'ya' } }).setelan.malam).toBe(false);
});
test('mode malam menyala pukul 18.00 dan padam pukul 06.00 waktu setempat', () => {
  const pada = (jam: number, menit: number) => jamMalam(new Date(2026, 11, 31, jam, menit));
  expect([pada(17, 59), pada(18, 0), pada(23, 59), pada(0, 0), pada(5, 59), pada(6, 0), pada(12, 0)]).toEqual([false, true, true, true, true, false, false]);
});
test('simpanan tanpa persetujuan orang tua dianggap belum setuju', () => {
  expect(rapikan({ versi: 3, kenal: true }).setuju).toBe(0);
  expect(rapikan({ versi: 3, setuju: 'ya' }).setuju).toBe(0);
  expect(rapikan({ versi: 3, setuju: 1 }).setuju).toBe(1);
});
test('simpanan versi 1 beralih ke 45 menit sekali, waktu terpakai tetap', () => {
  const lama = { versi: 1, setelan: { lama: 30 }, sesi: { tanggal: '2026-01-01', terpakai: 1800, batas: 1800 } };
  const d = rapikan(lama);
  expect(d.setelan.lama).toBe(45);
  expect(d.sesi).toEqual({ tanggal: '2026-01-01', terpakai: 1800, batas: 2700 });
  expect(rapikan({ ...lama, sesi: { ...lama.sesi, tanggal: '2026-12-25' } }).sesi.batas).toBe(4 * 3600);
  const pilihan = { ...d, setelan: { ...d.setelan, lama: 30 }, sesi: { ...d.sesi, batas: 1800 } };
  expect(rapikan(pilihan)).toEqual(pilihan);
});
test('25 Desember 2026 mendapat 4 jam, besoknya kembali 1 jam', () => {
  const s = segarkan(sesiBaru(60, '2026-12-24'), 60, '2026-12-25');
  expect(s.batas).toBe(4 * 3600);
  expect(segarkan({ ...s, terpakai: 9000 }, 60, '2026-12-26')).toEqual({ tanggal: '2026-12-26', terpakai: 0, batas: 3600 });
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
test('versi 2: bawaan 60 menit menjadi 45, pilihan lain dan waktu tambahan tetap', () => {
  const v2 = (lama: number, batas: number) => rapikan({ versi: 2, setelan: { lama }, sesi: { tanggal: '2026-12-26', terpakai: 600, batas } });
  expect([v2(60, 3600).setelan.lama, v2(60, 3600).sesi.batas]).toEqual([45, 2700]);
  expect(v2(60, 4200).sesi.batas).toBe(3300);
  expect([v2(30, 1800).setelan.lama, v2(30, 1800).sesi.batas]).toEqual([30, 1800]);
  expect(rapikan({ versi: 3, setelan: { lama: 60 } }).setelan.lama).toBe(60);
});
test('nama tokoh dirapikan, yang kosong kembali ke bawaan', () => {
  expect(rapikanNama('  Bu   Kucing ', 'cimi')).toBe('Bu Kucing');
  expect(rapikanNama('<b>{x}', 'cimi')).toBe('bx');
  expect(rapikanNama('Nama yang panjang sekali', 'cimi')).toBe('Nama yang pa');
  for (const x of ['', '  ', 5, null]) expect(rapikanNama(x, 'tito')).toBe('Tito');
  const d = rapikan({ versi: 3, nama: { tito: 'Brum' } });
  expect(d.nama).toEqual({ ...NAMA_BAWAAN, tito: 'Brum' });
  expect(isiNama('{tito} dan {cimi} {lain}', d.nama)).toBe('Brum dan Cimi {lain}');
});
