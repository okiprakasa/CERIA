import { NAMA_BAWAAN, PANJANG_NAMA, rapikanNama, TOKOH, type NamaTokoh } from '../inti/nama';
import * as S from '../inti/simpanan';
import { hentikanUcapan, ucap } from '../inti/suara';
import { el, tombol } from './el';
import { perluSetuju, persetujuan } from './hukum';
import { IKON } from './ikon';
import { kunciOrangTua, lembar, ruangOrangTua } from './orangtua';

export type Potret = Record<NamaTokoh, string>;

/** Kolom nama setiap tokoh dengan gambarnya. Setiap perubahan langsung disimpan. */
export function kolomNama(potret: Potret): HTMLElement {
  const isian = TOKOH.map((t) => {
    const i = el('input', { type: 'text', value: S.data.nama[t], maxlength: PANJANG_NAMA, autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': `Nama untuk ${NAMA_BAWAAN[t]}`, 'data-tokoh': t });
    i.addEventListener('input', () => { S.data.nama[t] = rapikanNama(i.value, t); void S.simpan(); });
    i.addEventListener('change', () => { i.value = S.data.nama[t]; });
    i.addEventListener('keydown', (e) => { if (e.key === 'Enter') i.blur(); });
    return i;
  });
  return el('div', {},
    el('div', { kelas: 'daftar-nama' }, ...TOKOH.map((t, n) => el('label', {}, el('img', { src: potret[t], alt: '', width: 72, height: 72 }), isian[n]))),
    tombol('teks', 'Pakai nama awal', undefined, () => {
      S.data.nama = { ...NAMA_BAWAAN };
      TOKOH.forEach((t, n) => { isian[n].value = NAMA_BAWAAN[t]; });
      void S.simpan();
    }, 'Pakai nama awal'));
}

/** Layar berkenalan: memilih nama tokoh, dan memberi tahu orang tua bahwa suaranya bisa diganti. `lanjut` berarti permainan dimulai sesudahnya. */
export function perkenalan(potret: Potret, lanjut = true): Promise<void> {
  return new Promise((selesai) => {
    const l = lembar('penuh perkenalan', 'Nama tokoh');
    const gambar = () => l.replaceChildren(
      el('header', {}, el('h2', {}, 'Siapa nama mereka?'), tombol('bulat', 'Dengarkan lagi', IKON.suara, () => { void ucap('nama.tanya'); })),
      el('div', { kelas: 'isi' }, el('section', { kelas: 'info-suara' }, el('h3', {}, 'Untuk orang tua'),
          el('p', {}, 'Suara di game bisa diganti dengan suara Anda, sekarang atau nanti lewat Ruang orang tua.'),
          tombol('teks', 'Rekam suara Anda', undefined, async () => {
            hentikanUcapan();
            if (!(await kunciOrangTua())) return;
            await ruangOrangTua(potret, true);
            if (perluSetuju()) await persetujuan(); // semua data baru saja dihapus di sana
            gambar();
          }, 'Rekam suara Anda')),
        kolomNama(potret)),
      el('footer', {}, tombol('lanjut', lanjut ? 'Ayo main' : 'Sudah', undefined, () => {
        hentikanUcapan();
        S.data.kenal = true;
        void S.simpan();
        l.remove();
        selesai();
      }, el('span', { ikon: lanjut ? IKON.main : IKON.cek }), lanjut ? 'Ayo main' : 'Sudah')));
    gambar();
    // Ketukan beruntun dari layar judul tidak boleh mengenai kolom nama atau tombolnya.
    const isi = [...l.children] as HTMLElement[];
    for (const e of isi) e.inert = true;
    setTimeout(() => { for (const e of isi) e.inert = false; }, 700);
    void ucap('nama.tanya');
  });
}
