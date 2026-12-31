import * as S from '../inti/simpanan';
import { SUREL, tanggalPanjang } from '../inti/tentang';
import hukum from '../isi/hukum.json';
import { el, tombol } from './el';
import { IKON } from './ikon';
import { kunciOrangTua, lembar } from './orangtua';

/** Persetujuan diminta lagi bila `versi` di hukum.json naik. */
export const perluSetuju = () => S.data.setuju < hukum.versi;

/** Ringkasan, lalu setiap dokumen dalam lipatan supaya mudah dipilih tanpa menggulir jauh. */
export const isiHukum = () => [
  el('section', {}, el('h3', {}, 'Ringkasnya'), el('ul', {}, ...hukum.ringkas.map((t) => el('li', {}, t))),
    el('p', { kelas: 'redup' }, `Berlaku sejak ${tanggalPanjang(hukum.tanggal)}.`)),
  ...hukum.dokumen.map((d) => el('details', { kelas: 'lipat', name: 'hukum' }, el('summary', {}, d.judul),
    ...d.bagian.map((b) => el('div', { kelas: 'pasal' }, el('h4', {}, b.judul), ...b.isi.map((t) => el('p', {}, t.replace('{surel}', SUREL))))),
    d.id === 'hakcipta' && el('div', { kelas: 'pasal redup', lang: 'en' }, el('h4', {}, 'The MIT License'), ...hukum.mit.map((t) => el('p', {}, t))))),
];

function bacaHukum() {
  const l = lembar('penuh', 'Privasi dan ketentuan');
  l.append(el('header', {}, tombol('bulat', 'Kembali', IKON.kembali, () => l.remove()), el('h2', {}, 'Privasi dan ketentuan')), el('div', { kelas: 'isi' }, ...isiHukum()));
}

/** Tampil sebelum anak bermain, sampai orang tua setuju dan membuka kunci. Tidak ada jalan melewatinya. */
export function persetujuan(): Promise<void> {
  return new Promise((selesai) => {
    const l = lembar('kecil', 'Persetujuan orang tua');
    l.append(el('div', { kelas: 'isi persetujuan' },
      el('h2', {}, 'Persetujuan orang tua'),
      el('p', {}, 'CERIA untuk anak sekitar 5 sampai 9 tahun, didampingi orang tua atau wali. Tanpa akun dan iklan. Data bermain hanya tersimpan di perangkat ini.'),
      tombol('teks', 'Baca privasi dan ketentuan', undefined, bacaHukum, 'Baca privasi dan ketentuan'),
      el('p', {}, 'Dengan menekan Saya setuju, Anda menyatakan sebagai orang tua atau wali, menyetujui kebijakan privasi dan ketentuan, dan mengizinkan anak bermain.'),
      tombol('teks utama', 'Saya setuju', undefined, async () => {
        if (!(await kunciOrangTua())) return;
        S.data.setuju = hukum.versi;
        await S.simpan();
        l.remove();
        selesai();
      }, 'Saya setuju')));
  });
}
