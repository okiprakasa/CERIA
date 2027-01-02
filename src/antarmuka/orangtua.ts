import { antara } from '../inti/acak';
import { dataAwal, PERMAINAN, PILIHAN_LAMA, PILIHAN_VOLUME, TINGKAT_MAKS, type NamaPermainan } from '../inti/data';
import { sesiBaru, sisa, tambahWaktu } from '../inti/sesi';
import * as S from '../inti/simpanan';
import { adaSuara, bukaSuara, efek, hentikanUcapan, putarRekaman, rekam, ucap, type Perekam } from '../inti/suara';
import { alamatSurel, SUREL, tanggalPanjang, VERSI_KINI } from '../inti/tentang';
import { pasangPembaruan, periksaPembaruan } from '../pembaruan';
import { akhiran, namaBerkas, susunBerkas, zip } from '../inti/unduhan';
import peta from '../isi/peta.json';
import riwayat from '../isi/versi.json';
import { cariUcapan, KELOMPOK, rekamanUcapan, teksUcapan, UCAPAN } from '../inti/ucapan';
import { el, tombol } from './el';
import { isiHukum } from './hukum';
import { IKON } from './ikon';
import { kolomNama, type Potret } from './nama';

/** Hasil pencarian yang ditampilkan sekaligus, supaya daftar tetap ringan di HP. */
const HASIL_MAKS = 40;

const judul = (n: NamaPermainan) => teksUcapan(`tempat.${n}`);
const ISI_TINGKAT: Record<NamaPermainan, string[]> = {
  jembatan: ['2 suku kata terbuka', 'Suku kata tertutup, ng, ny', '3 suku kata', '3 suku kata yang sulit', '4 suku kata'],
  buah: ['Tambah dan kurang sampai 10', 'Penjumlahan sampai 20', 'Pengurangan dari 11-20', 'Tiga bilangan', 'Kelompok sama banyak (perkalian awal)'],
  tito: ['Belok', 'Rintangan', 'Kartu ulang', 'Memperbaiki susunan', 'Papan besar dengan kartu ulang', 'Memperbaiki susunan berkartu ulang'],
  lentera: ['Pola tiga lentera', 'Lentera hilang di tengah', 'Dua lentera hilang', 'Pola yang bertambah', 'Pola cermin'],
  es: ['Kata Inggris dengan artinya', 'Hanya bahasa Inggris', 'Lebih banyak kata', 'Semua kata, dua kata sekaligus'],
  istana: ['Bayangan polos dan balok pengecoh', 'Mengingat bentuk tanpa bayangan', 'Mengingat dan memutar balok', 'Memutar balok dengan banyak pengecoh'],
  robot: ['Resep (fungsi)', 'Resep dipakai berkali-kali', 'Mengulang resep', 'Memperbaiki program', 'Percabangan (jika)', 'Memperbaiki percabangan'],
  gerbang: ['DAN, ATAU, dan BUKAN', 'Empat sakelar', 'Empat sakelar, dua lampu', 'Gerbang BEDA', 'Gerbang BEDA, dua lampu'],
  detektif: ['4 robot', '4 robot tanpa petunjuk pasti', '5 robot', '5 robot tanpa petunjuk pasti', '5 robot, hanya letak antarteman'],
  pasir: ['Huruf kecil dan angka', 'Huruf besar dan bilangan sampai 99', 'Kata 4 huruf', 'Kata 5 huruf'],
  botol: ['Benda, warna, dan ukuran', 'Jumlah, benda, dan warna', 'Benda dan hiasannya', 'Jumlah, benda, dan hiasannya'],
  timbang: ['Menambah atau mengambil sampai 12', 'Mencari pelengkap sampai 10', 'Mencari pelengkap sampai 20', 'Dua penjumlahan yang sama besar', 'Dua kantong sekaligus'],
  rasa: ['Senang, sedih, dan takut', 'Ditambah marah', 'Ditambah malu dan bangga', 'Perasaan dua orang yang berbeda'],
  baik: ['Kata santun dan menolong', 'Peduli, antre, dan menghargai', 'Jujur dan mengendalikan diri', 'Pilihan yang sulit'],
  bagi: ['Membagi untuk tiga teman', 'Menyamakan yang belum sama', 'Membagi dengan sisa', 'Membagi untuk empat teman', 'Empat teman, belum sama, dan bersisa'],
};

type AcaraPasang = Event & { prompt(): Promise<unknown> };
let acaraPasang: AcaraPasang | null = null;
let saatPasangBerubah: (() => void) | null = null;
const aturPasang = (e: AcaraPasang | null) => { acaraPasang = e; saatPasangBerubah?.(); };
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); aturPasang(e as AcaraPasang); });

export const terpasang = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
export const iphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function lembar(kelas: string, label: string): HTMLElement {
  const l = el('section', { kelas: `lembar ${kelas}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': label });
  document.body.append(l);
  return l;
}

/** Di iPhone, simpanan aplikasi terpasang terpisah dari Safari, jadi ajakan ini tampil sebelum bermain. */
export function ajakanPasang(): Promise<void> {
  return new Promise((selesai) => {
    const l = lembar('kecil', 'Pasang CERIA');
    l.append(el('div', { kelas: 'isi' },
      el('h2', {}, 'Untuk orang tua'),
      el('p', {}, 'Pasang CERIA ke Layar Utama sebelum anak mulai bermain. Kemajuan dan rekaman suara di Safari tidak ikut pindah ke aplikasi yang dipasang.'),
      el('ol', {}, el('li', {}, 'Ketuk tombol Bagikan di Safari.'), el('li', {}, 'Pilih "Tambah ke Layar Utama".'), el('li', {}, 'Buka CERIA dari Layar Utama.')),
      tombol('teks utama', 'Nanti saja', undefined, () => { l.remove(); selesai(); }, 'Nanti saja')));
  });
}

/** Kunci orang tua: tahan 3 detik, lalu jawab perkalian. */
export function kunciOrangTua(): Promise<boolean> {
  return new Promise((selesai) => {
    const l = lembar('kecil', 'Kunci orang tua');
    const tutup = (hasil: boolean) => { l.remove(); selesai(hasil); };
    const isi = el('div', { kelas: 'isi' });
    l.append(isi);
    const batal = () => tombol('teks', 'Batal', undefined, () => tutup(false), 'Batal');

    const tahan = el('button', { type: 'button', kelas: 'tahan' }, 'Tahan 3 detik');
    let jam = 0;
    const lepas = () => { clearTimeout(jam); tahan.classList.remove('ditahan'); };
    tahan.addEventListener('pointerdown', (e) => {
      tahan.setPointerCapture(e.pointerId);
      tahan.classList.add('ditahan');
      clearTimeout(jam);
      jam = window.setTimeout(soal, 3000);
    });
    for (const p of ['pointerup', 'pointercancel'] as const) tahan.addEventListener(p, lepas);
    // Android mengirim contextmenu saat jari masih menahan; menunya dicegah, hitungannya tetap berjalan.
    tahan.addEventListener('contextmenu', (e) => e.preventDefault());
    isi.append(el('h2', {}, 'Untuk orang tua'), el('p', {}, 'Tahan tombol ini selama 3 detik.'), tahan, batal());

    function soal() {
      const [a, b] = [antara(Math.random, 12, 49), antara(Math.random, 3, 9)];
      const jawab = el('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: '4', 'aria-label': 'Jawaban' });
      const form = el('form', {}, jawab, el('button', { type: 'submit', kelas: 'teks utama' }, 'Buka'));
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (Number(jawab.value) === a * b) tutup(true); else soal();
      });
      isi.replaceChildren(el('h2', {}, `Berapa ${a} × ${b}?`), form, batal());
      jawab.focus();
    }
  });
}

/**
 * Menyimpan berkas ke HP. Di iPhone lewat lembar Bagikan, supaya bisa dipilih "Simpan ke File".
 * `false`: berkasnya terlalu lama disiapkan sehingga iPhone meminta satu ketukan lagi.
 */
async function unduh(f: File): Promise<boolean> {
  const nama = f.name;
  if (iphone() && navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f] }); return true; } catch (e) {
      const sebab = (e as Error).name;
      if (sebab === 'AbortError') return true; // dibatalkan sendiri
      if (sebab === 'NotAllowedError') return false;
    }
  }
  const a = el('a', { href: URL.createObjectURL(f), download: nama });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  return true;
}

type Halaman = 'menu' | 'kemajuan' | 'nama' | 'suara' | 'rekam' | 'data' | 'bagikan' | 'masukan' | 'hukum' | 'versi';

/** Ruang orang tua: satu menu tanpa gulir, lalu satu halaman per urusan. Selesai saat ditutup. `keRekaman` langsung membuka halaman rekam suara. */
export function ruangOrangTua(potret: Potret, keRekaman = false): Promise<void> {
  bukaSuara();
  return new Promise((selesai) => {
    const l = lembar('penuh', 'Ruang orang tua');
    let perekam: Perekam | null = null;
    let membuka = false; // izin mikrofon sedang ditanyakan
    let tertutup = false;
    let kini: Halaman = keRekaman ? 'rekam' : 'menu';
    /** Mematikan mikrofon dan membuang rekaman yang belum disimpan. */
    const batalRekam = async () => {
      const p = perekam;
      perekam = null;
      const t = l.querySelector('.merekam');
      if (t) { t.textContent = 'Rekam'; t.classList.remove('merekam'); }
      await p?.berhenti();
    };
    /** Mikrofon tidak boleh tetap menyala saat orang tua berpindah aplikasi atau mengunci layar. */
    const saatSembunyi = () => { if (document.hidden && perekam) { void batalRekam(); beri('Rekaman dihentikan karena CERIA ditinggalkan. Silakan rekam lagi.'); } };
    document.addEventListener('visibilitychange', saatSembunyi);
    const kabar = el('p', { kelas: 'kabar', role: 'status' });
    let jamKabar = 0;
    /** Pesan singkat di bawah layar. Hilang sendiri supaya tidak menutupi bagian paling bawah. */
    const beri = (t: string) => {
      kabar.textContent = t;
      clearTimeout(jamKabar);
      jamKabar = window.setTimeout(() => { kabar.textContent = ''; }, 8000);
    };
    const simpan = () => void S.simpan();

    async function tutup() {
      tertutup = true;
      saatPasangBerubah = null;
      document.removeEventListener('visibilitychange', saatSembunyi);
      await batalRekam();
      hentikanUcapan();
      l.remove();
      selesai();
    }

    const bagian = (judul: string, ...anak: (Node | string | null)[]) => el('section', {}, el('h3', {}, judul), ...anak);
    const saklar = (nama: string, kunci: 'suara' | 'musik' | 'malam') => {
      const c = el('input', { type: 'checkbox', checked: S.data.setelan[kunci] });
      c.addEventListener('change', () => { S.data.setelan[kunci] = c.checked; if (kunci === 'suara' && !c.checked) hentikanUcapan(); simpan(); });
      return el('label', { kelas: 'baris' }, nama, c);
    };

    function waktu() {
      const teks = el('p', { role: 'status' });
      const tulis = () => { teks.textContent = `Sisa hari ini: ${Math.ceil(sisa(S.data.sesi) / 60)} menit`; };
      const lama = el('select', {}, ...PILIHAN_LAMA.map((m) => el('option', { value: m, selected: m === S.data.setelan.lama }, `${m} menit`)));
      lama.addEventListener('change', () => {
        S.data.setelan.lama = Number(lama.value);
        S.data.sesi = { ...S.data.sesi, batas: S.data.setelan.lama * 60 };
        tulis(); simpan();
      });
      tulis();
      return bagian('Waktu bermain', el('label', { kelas: 'baris' }, 'Lama per hari', lama), teks, el('div', { kelas: 'tombol2' },
        tombol('teks', 'Tambah 10 menit', undefined, () => { S.data.sesi = tambahWaktu(S.data.sesi, 10); tulis(); simpan(); }, 'Tambah 10 menit'),
        tombol('teks', 'Mulai sesi baru', undefined, () => { S.data.sesi = sesiBaru(S.data.setelan.lama); tulis(); simpan(); }, 'Mulai sesi baru')));
    }

    const nama = () => bagian('Ketuk nama untuk menggantinya', kolomNama(potret));

    /** Satu lipatan per pulau, supaya 15 permainan tidak menjadi satu daftar panjang. */
    const kemajuan = () => [el('p', { kelas: 'redup' }, 'Ketuk pulau untuk melihat permainannya. Tingkat berubah sendiri mengikuti kemampuan anak, dan anak tidak melihat angkanya.'),
      ...[...new Set(peta.tempat.map((t) => t.pulau))].map((p) => {
        const isi = PERMAINAN.filter((n) => peta.tempat.some((t) => t.id === n && t.pulau === p));
        const jumlah = isi.reduce((j, n) => j + S.data.ringkasan[n].soal, 0);
        return el('details', { kelas: 'lipat', name: 'pulau' }, el('summary', {}, teksUcapan(`pulau.${p}`), el('span', { kelas: 'redup' }, jumlah ? `${jumlah} soal` : 'Belum dimainkan')), ...isi.map((n) => {
          const r = S.data.ringkasan[n];
          const t = el('select', { 'aria-label': `Tingkat ${judul(n)}` }, ...Array.from({ length: TINGKAT_MAKS[n] }, (_, i) =>
            el('option', { value: i + 1, selected: S.data.tingkat[n].nilai === i + 1 }, `${i + 1}. ${ISI_TINGKAT[n][i]}`)));
          t.addEventListener('change', () => { S.data.tingkat[n] = { nilai: Number(t.value), lancar: 0, bantuan: 0 }; simpan(); });
          return el('div', { kelas: 'kemajuan' }, el('b', {}, judul(n)),
            el('p', {}, r.soal ? `${r.soal} soal selesai, ${Math.round((r.langsung / r.soal) * 100)}% benar pada percobaan pertama.` : 'Belum dimainkan.'), t);
        }));
      })];

    const volume = () => {
      const v = el('select', {}, ...Object.entries(PILIHAN_VOLUME).map(([n, x]) => el('option', { value: x, selected: x === S.data.setelan.volume }, n)));
      v.addEventListener('change', () => { S.data.setelan.volume = Number(v.value); simpan(); efek('benar'); });
      return el('label', { kelas: 'baris' }, 'Volume CERIA', v);
    };
    const suara = () => bagian('Yang terdengar saat bermain', saklar('Suara dan ucapan', 'suara'), saklar('Musik', 'musik'), volume(),
      adaSuara('id') ? null : el('p', { kelas: 'peringatan' }, 'HP ini belum punya suara bahasa Indonesia. Pasang lewat pengaturan teks ke ucapan di HP, atau rekam suara Anda.'),
      adaSuara('en') ? null : el('p', { kelas: 'peringatan' }, 'HP ini belum punya suara bahasa Inggris.'),
      el('p', { kelas: 'redup' }, 'Volume ini mengikuti volume HP. Atur volume HP secukupnya, terutama bila anak memakai penyuara telinga.'),
      el('div', { kelas: 'tombol2' }, tombol('teks', 'Rekam suara Anda', undefined, () => void buka('rekam'), 'Rekam suara Anda')));

    const tampilan = () => bagian('Tampilan layar', saklar('Mode malam otomatis', 'malam'),
      el('p', { kelas: 'redup' }, 'Bila dinyalakan, layar menjadi lebih redup dan kekuningan pada pukul 18.00-06.00. Bila dimatikan, layar selalu terang.'));

    function rekaman() {
      const daftar = el('ul', { kelas: 'rekaman' });
      const pilih = el('select', { 'aria-label': 'Kelompok ucapan' }, ...Object.entries(KELOMPOK).map(([k, n]) => el('option', { value: k }, n)));
      const cari = el('input', { type: 'search', kelas: 'cari', placeholder: 'Cari kalimat atau kata', 'aria-label': 'Cari kalimat atau kata', autocomplete: 'off', enterkeyhint: 'search' });
      const hasil = el('p', { kelas: 'redup', role: 'status' });
      const semua = tombol('teks', 'Unduh semua rekaman', undefined, () => void unduhSemua(), 'Unduh semua');
      semua.removeAttribute('aria-label'); // tulisannya berganti dan sudah cukup jelas
      let siap: File | undefined; // ZIP yang tinggal disimpan dengan satu ketukan lagi
      const hitung = async () => {
        siap = undefined;
        const n = (await S.daftarRekaman()).filter((k) => UCAPAN.has(k)).length;
        semua.disabled = n === 0;
        semua.textContent = n ? `Unduh semua (${n} rekaman)` : 'Unduh semua';
      };
      const unduhSemua = async () => {
        semua.disabled = true;
        if (siap && await unduh(siap)) { await hitung(); return; }
        try {
          const ada = new Set(await S.daftarRekaman());
          const isi: Parameters<typeof susunBerkas>[0][number][] = [];
          for (const [kunci, u] of UCAPAN) {
            const r = ada.has(kunci) ? await S.rekaman(kunci) : undefined;
            if (r) isi.push({ kelompok: KELOMPOK[u.kelompok], teks: teksUcapan(kunci), r });
          }
          const f = new File([zip(susunBerkas(isi))], 'rekaman-ceria.zip', { type: 'application/zip' });
          const selesai = !isi.length || await unduh(f);
          await hitung();
          if (!selesai) { siap = f; semua.textContent = 'Simpan ZIP sekarang'; }
        } catch { beri('Rekaman gagal diunduh. Coba lagi.'); await hitung(); }
      };
      let giliran = 0; // hanya permintaan terakhir yang boleh mengisi daftar
      const isi = async () => {
        const ini = ++giliran;
        await batalRekam();
        const mencari = cari.value.trim() !== '';
        const cocok = mencari ? cariUcapan(cari.value) : [...UCAPAN].filter(([, u]) => u.kelompok === pilih.value).map(([kunci]) => kunci);
        const tampil = mencari ? cocok.slice(0, HASIL_MAKS) : cocok;
        const ada = new Set(await S.daftarRekaman());
        const baris = await Promise.all(tampil.map(async (kunci) =>
          barisRekam(kunci, teksUcapan(kunci), ada.has(kunci), ada.has(kunci) && (await rekamanUcapan(kunci)).usang, mencari, hitung)));
        if (ini !== giliran) return;
        pilih.hidden = mencari;
        hasil.textContent = !mencari ? '' : !cocok.length ? 'Tidak ditemukan. Coba satu kata saja dari kalimatnya.'
          : cocok.length > tampil.length ? `${cocok.length} ditemukan, ${tampil.length} teratas ditampilkan. Tambah kata agar lebih tepat.` : `${cocok.length} ditemukan.`;
        daftar.replaceChildren(...baris);
        void hitung();
      };
      pilih.addEventListener('change', () => void isi());
      cari.addEventListener('input', () => void isi());
      cari.addEventListener('keydown', (e) => { if (e.key === 'Enter') cari.blur(); }); // menutup papan ketik
      void isi();
      const b = bagian('Ganti suara perangkat', el('p', {}, 'Rekaman Anda menggantikan suara perangkat dan hanya tersimpan di HP ini. Unduh untuk menyimpan atau mendengarkannya di luar CERIA.'), semua, el('div', { kelas: 'saring' }, cari, pilih, hasil), daftar);
      b.classList.add('bagian-rekam');
      return b;
    }

    function barisRekam(kunci: string, teks: string, ada: boolean, usang: boolean, denganKelompok: boolean, saatBerubah: () => Promise<void>): HTMLElement {
      const status = el('span', { kelas: 'redup' }, usang ? 'Nama tokoh berubah, rekam ulang' : ada ? 'Suara Anda' : 'Suara perangkat');
      const rekamTombol = el('button', { type: 'button', kelas: 'teks' }, 'Rekam');
      const hapus = el('button', { type: 'button', kelas: 'teks', disabled: !ada }, 'Hapus');
      const unduhTombol = el('button', { type: 'button', kelas: 'teks', disabled: !ada }, 'Unduh');
      unduhTombol.addEventListener('click', async () => {
        const r = await S.rekaman(kunci);
        if (r && !await unduh(new File([r.isi], `${namaBerkas(r.teks ?? teks)}.${akhiran(r.tipe)}`, { type: r.tipe.split(';')[0] }))) beri('Ketuk Unduh sekali lagi.');
      });
      let milik: Perekam | null = null; // hanya perekam yang dimulai dari baris ini yang boleh disimpan di sini
      rekamTombol.addEventListener('click', async () => {
        rekamTombol.disabled = true;
        try {
          if (perekam && perekam === milik) {
            const alat = perekam;
            perekam = null;
            milik = null;
            const r = { ...(await alat.berhenti()), teks };
            rekamTombol.textContent = 'Rekam';
            rekamTombol.classList.remove('merekam');
            await S.simpanRekaman(kunci, r);
            status.textContent = 'Suara Anda';
            hapus.disabled = unduhTombol.disabled = false;
            void saatBerubah();
            await putarRekaman(r);
          } else if (!perekam && !membuka) {
            membuka = true;
            const baru = await rekam().finally(() => { membuka = false; });
            if (tertutup || !rekamTombol.isConnected) { await baru.berhenti(); return; }
            perekam = milik = baru;
            rekamTombol.textContent = 'Berhenti';
            rekamTombol.classList.add('merekam');
          }
        } catch {
          beri('Rekaman gagal. Pastikan CERIA diizinkan memakai mikrofon.');
        } finally { rekamTombol.disabled = false; }
      });
      hapus.addEventListener('click', async () => { await S.hapusRekaman(kunci); status.textContent = 'Suara perangkat'; hapus.disabled = unduhTombol.disabled = true; void saatBerubah(); });
      return el('li', {}, el('div', {}, el('b', {}, teks), denganKelompok && el('span', { kelas: 'redup' }, `${KELOMPOK[UCAPAN.get(kunci)!.kelompok]} · `), status), el('div', { kelas: 'tombol2' }, rekamTombol,
        el('button', { type: 'button', kelas: 'teks', saat: { click: () => { if (!perekam) void ucap(kunci); } } }, 'Dengar'), unduhTombol, hapus));
    }

    function cadangan() {
      const berkas = el('input', { type: 'file', accept: 'application/json,.json', hidden: true });
      berkas.addEventListener('change', async () => {
        const f = berkas.files?.[0];
        berkas.value = '';
        if (!f) return;
        try {
          const { sesi, setuju } = S.data;
          const n = await S.pulihkan(await f.text());
          S.data.sesi = sesi; // waktu bermain hari ini tidak ikut berubah
          S.data.setuju = Math.max(setuju, S.data.setuju);
          await S.simpan();
          gambar();
          beri(`Data dan ${n} rekaman suara sudah dipulihkan.`);
        } catch { beri('Berkas itu bukan cadangan CERIA yang utuh. Data Anda tidak berubah.'); }
      });
      const cadangkan = tombol('teks', 'Cadangkan', undefined, () => void simpanBerkas(), 'Cadangkan');
      cadangkan.removeAttribute('aria-label'); // tulisannya berganti dan sudah cukup jelas
      let siap: File | undefined; // berkas yang tinggal disimpan dengan satu ketukan lagi
      const siapkan = (f?: File) => { siap = f; cadangkan.textContent = f ? 'Simpan cadangan sekarang' : 'Cadangkan'; };
      const simpanBerkas = async () => {
        cadangkan.disabled = true;
        try {
          const f = siap ?? new File([await S.cadangkan()], 'cadangan-ceria.json', { type: 'application/json' });
          const selesai = await unduh(f);
          siapkan(selesai ? undefined : f);
          // Berkas yang lama menunggu bisa ketinggalan perubahan terbaru.
          if (!selesai) setTimeout(() => { if (siap === f) siapkan(); }, 30_000);
        } catch { beri('Cadangan gagal dibuat. Coba lagi.'); siapkan(); }
        cadangkan.disabled = false;
      };
      const isi = el('p', { kelas: 'isi-cadangan' });
      void (async () => {
        const n = (await S.daftarRekaman()).filter((k) => UCAPAN.has(k)).length;
        isi.textContent = `Isi cadangan: kemajuan, karya, nama tokoh, setelan, dan ${n ? `${n} rekaman suara` : 'rekaman suara (belum ada)'}.`;
      })();
      const hapus = el('button', { type: 'button', kelas: 'teks bahaya' }, 'Hapus semua data');
      let yakin = false;
      hapus.addEventListener('click', async () => {
        if (!yakin) { yakin = true; hapus.textContent = 'Ketuk lagi untuk menghapus kemajuan, karya, dan rekaman'; return; }
        const { sesi } = S.data;
        await S.hapusSemua();
        // Waktu yang sudah terpakai hari ini tetap dihitung.
        S.data.sesi = { ...sesi, batas: dataAwal().sesi.batas };
        await S.simpan();
        gambar();
        beri('Semua data sudah dihapus.');
      });
      return [bagian('Cadangan', el('p', {}, 'Semua data hanya ada di perangkat ini. Untuk pindah ke HP atau komputer lain, cadangkan di sini, lalu pulihkan berkasnya di sana.'), isi, el('div', { kelas: 'tombol2' },
        cadangkan,
        tombol('teks', 'Pulihkan', undefined, () => berkas.click(), 'Pulihkan')), berkas),
      bagian('Hapus data', el('p', {}, 'Kemajuan, karya, nama tokoh, setelan, rekaman, dan persetujuan Anda dihapus dari perangkat ini. Tidak dapat dibatalkan tanpa cadangan.'), hapus)];
    }

    const salin = async (teks: string, kabarnya: string) => {
      try { await navigator.clipboard.writeText(teks); beri(kabarnya); } catch { beri(teks); }
    };

    /** CERIA tidak mengirim apa pun sendiri: isinya dibuka di aplikasi email milik orang tua. */
    function masukan() {
      const tulisan = el('textarea', { rows: 4, maxlength: 1000, placeholder: 'Tulis pesan Anda', 'aria-label': 'Pesan' });
      const jenis = el('select', { 'aria-label': 'Jenis pesan' }, ...[['Masukan', 'Masukan atau saran'], ['Laporan', 'Laporan isi atau keamanan anak'], ['Privasi', 'Pertanyaan privasi']].map(([v, t]) => el('option', { value: v }, t)));
      const kirim = () => {
        if (!tulisan.value.trim()) { tulisan.focus(); beri('Tulis pesan Anda dulu.'); return; }
        beri('Aplikasi email dibuka. Tekan kirim di sana. Bila tidak terbuka, salin alamat emailnya.');
        el('a', { href: alamatSurel(tulisan.value, jenis.value) }).click();
      };
      return bagian('Tulis kepada pengembang', el('p', {}, 'Laporkan juga isi yang tidak pantas untuk anak atau masalah keamanan.'), jenis, tulisan, el('div', { kelas: 'tombol2' },
        tombol('teks utama', 'Kirim lewat email', undefined, kirim, 'Kirim lewat email'),
        tombol('teks', 'Salin alamat email', undefined, () => void salin(SUREL, 'Alamat email sudah disalin.'), 'Salin alamat email')),
      el('p', { kelas: 'surel' }, 'Email pengembang: ', el('b', {}, SUREL)),
      el('p', { kelas: 'redup' }, 'Hanya jenis pesan, tulisan Anda, dan nomor versi yang dimasukkan ke email. Data anak tidak disertakan.'));
    }

    function bagikan() {
      const url = new URL('./', location.href).href.split(/[?#]/)[0];
      const kirim = async () => {
        if (navigator.share) {
          try { await navigator.share({ title: 'CERIA', text: 'CERIA, game 3D belajar untuk anak TK sampai awal SD.', url }); return; } catch (e) {
            if ((e as Error).name === 'AbortError') return; // dibatalkan sendiri
          }
        }
        await salin(url, 'Tautan CERIA sudah disalin.');
      };
      return bagian('Bagikan CERIA', el('p', {}, 'Ajak keluarga dan teman ikut bermain. Yang dibagikan hanya tautannya.'),
        el('div', { kelas: 'tombol2' }, tombol('teks utama', 'Bagikan', undefined, () => void kirim(), 'Bagikan')));
    }

    /** Satu tombol: memeriksa dan mengunduh, lalu berganti menjadi tombol pasang. */
    function pembaruan() {
      const kata = el('p', { role: 'status' }, `Versi di perangkat ini: ${VERSI_KINI}`);
      const wadah = el('div', { kelas: 'tombol2' });
      const siap = () => {
        kata.textContent = 'Versi baru siap dipasang. CERIA akan dimuat ulang. Kemajuan dan rekaman Anda tetap tersimpan.';
        wadah.replaceChildren(tombol('teks utama', 'Pasang sekarang', undefined, async () => {
          await S.simpan();
          if (!pasangPembaruan()) beri('Belum dapat dipasang. Tutup CERIA, lalu buka lagi.');
        }, 'Pasang sekarang'));
      };
      const cek = tombol('teks utama', 'Periksa pembaruan', undefined, async () => {
        cek.disabled = true;
        kata.textContent = 'Sedang memeriksa dan mengunduh...';
        const hasil = await periksaPembaruan();
        cek.disabled = false;
        if (hasil === 'ada') siap();
        else kata.textContent = hasil === 'terkini' ? `CERIA sudah versi terbaru, yaitu ${VERSI_KINI}.` : 'Belum dapat memeriksa. Pastikan internet tersambung, lalu coba lagi.';
      }, 'Periksa pembaruan');
      wadah.append(cek);
      return bagian('Pembaruan', kata, wadah);
    }

    const versi = () => [pembaruan(), ...riwayat.map((v) => bagian(`Versi ${v.versi}`, el('p', { kelas: 'redup' }, tanggalPanjang(v.tanggal)), el('ul', {}, ...v.isi.map((t) => el('li', {}, t)))))];

    /** Tombol bila peramban mengizinkan, atau langkah manual. Isinya menyusul bila izin datang belakangan. */
    function pasang() {
      if (terpasang()) return null;
      const isi = el('div', {});
      const tulis = () => {
        if (acaraPasang) {
          isi.replaceChildren(tombol('teks utama', 'Pasang CERIA', undefined, () => { const e = acaraPasang; aturPasang(null); void e?.prompt(); }, 'Pasang di HP ini'));
          return;
        }
        const langkah = iphone()
          ? ['Buka CERIA di Safari.', 'Ketuk tombol Bagikan.', 'Pilih "Tambah ke Layar Utama".']
          : ['Buka CERIA di Chrome.', 'Ketuk menu titik tiga di kanan atas.', 'Pilih "Tambahkan ke layar utama" atau "Instal aplikasi".'];
        isi.replaceChildren(el('ol', {}, ...langkah.map((t) => el('li', {}, t))), el('p', { kelas: 'redup' }, 'Bila CERIA sudah terpasang, buka dari ikonnya di layar utama.'));
      };
      saatPasangBerubah = tulis;
      tulis();
      return bagian('Pasang aplikasi', isi);
    }

    const HALAMAN: Record<Exclude<Halaman, 'menu'>, { judul: string; ikon?: string; isi: () => (Node | null)[] }> = {
      kemajuan: { judul: 'Kemajuan anak', ikon: IKON.kemajuan, isi: kemajuan },
      nama: { judul: 'Nama tokoh', ikon: IKON.nama, isi: () => [nama()] },
      suara: { judul: 'Suara dan tampilan', ikon: IKON.suara, isi: () => [suara(), tampilan()] },
      rekam: { judul: 'Rekam suara Anda', ikon: IKON.mikrofon, isi: () => [rekaman()] },
      data: { judul: 'Data dan cadangan', ikon: IKON.data, isi: cadangan },
      bagikan: { judul: 'Pasang dan bagikan', ikon: IKON.bagikan, isi: () => [pasang(), bagikan()] },
      masukan: { judul: 'Masukan dan laporan', ikon: IKON.surat, isi: () => [masukan()] },
      hukum: { judul: 'Privasi dan ketentuan', ikon: IKON.perisai, isi: isiHukum },
      versi: { judul: 'Versi dan pembaruan', isi: versi },
    };
    const menu = () => [waktu(), el('nav', { kelas: 'menu', 'aria-label': 'Menu orang tua' }, ...Object.entries(HALAMAN).filter(([, h]) => h.ikon).map(([k, h]) =>
      el('button', { type: 'button', kelas: `pintu ${k}`, 'data-halaman': k, saat: { click: () => void buka(k as Halaman) } }, el('span', { ikon: h.ikon }), h.judul))),
    el('button', { type: 'button', kelas: 'versi-kini', 'data-halaman': 'versi', saat: { click: () => void buka('versi') } }, `CERIA versi ${VERSI_KINI} · Periksa pembaruan`)];

    async function buka(ke: Halaman) {
      const dari = kini;
      kini = ke;
      hentikanUcapan();
      await batalRekam();
      if (tertutup || kini !== ke) return;
      gambar();
      // Pembaca layar dan papan ketik melanjutkan dari tempat yang tepat.
      (ke === 'menu' ? l.querySelector<HTMLElement>(`[data-halaman="${dari}"]`) : l.querySelector<HTMLElement>('h2'))?.focus();
    }

    function gambar() {
      saatPasangBerubah = null;
      const h = kini === 'menu' ? null : HALAMAN[kini];
      l.replaceChildren(el('header', {}, h && tombol('bulat', 'Kembali ke menu', IKON.kembali, () => void buka('menu')),
        el('h2', { tabindex: '-1' }, h?.judul ?? 'Ruang orang tua'), tombol('bulat', 'Tutup dan kembali bermain', IKON.tutup, () => void tutup())),
      el('div', { kelas: h ? 'isi' : 'isi utama-menu' }, ...(h ? h.isi() : menu())), kabar);
    }
    gambar();
  });
}
