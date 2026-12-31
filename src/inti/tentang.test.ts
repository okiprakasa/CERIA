import { expect, test } from 'vitest';
import paket from '../../package.json';
import hukum from '../isi/hukum.json';
import riwayat from '../isi/versi.json';
import { alamatSurel, tanggalPanjang, VERSI_KINI } from './tentang';

test('riwayat versi urut dari yang terbaru dan sama dengan package.json', () => {
  expect(paket.version).toBe(`${VERSI_KINI}.0`);
  const nilai = riwayat.map(({ versi }) => { const [a, b] = versi.split('.').map(Number); return a * 1000 + b; });
  expect(nilai).toEqual([...new Set(nilai)].sort((a, b) => b - a));
  const tanggal = riwayat.map((v) => v.tanggal);
  expect(tanggal).toEqual([...tanggal].sort().reverse());
  expect(riwayat.every((v) => v.isi.length > 0)).toBe(true);
  expect(tanggalPanjang('2026-12-30')).toBe('30 Desember 2026');
});
test('dokumen hukum lengkap dan memuat alamat pengembang', () => {
  expect(hukum.dokumen.map((d) => d.id)).toEqual(['privasi', 'ketentuan', 'penafian', 'hakcipta']);
  expect(hukum.versi).toBeGreaterThan(0);
  expect(hukum.dokumen.every((d) => d.bagian.every((b) => b.isi.length > 0))).toBe(true);
  expect(JSON.stringify(hukum).match(/\{(\w+)\}/g)).toEqual(['{surel}', '{surel}']);
});
test('masukan masuk utuh ke email, termasuk tanda khusus dan baris baru', () => {
  const u = new URL(alamatSurel(' Bagus & seru?\nTambah #lagu '));
  expect(u.searchParams.get('body')).toBe('Bagus & seru?\r\nTambah #lagu');
  expect(u.searchParams.get('subject')).toBe(`Masukan CERIA ${VERSI_KINI}`);
});
