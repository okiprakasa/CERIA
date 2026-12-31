import * as THREE from 'three';
import { el, tombol } from '../../antarmuka/el';
import { IKON } from '../../antarmuka/ikon';
import { bahan, gabung, jala, type Bagian } from '../../dunia/bentuk';
import { Taman, type Aktor } from '../../dunia/taman';
import { efek, ucap } from '../../inti/suara';
import type { PembuatPermainan } from '../jenis';
import { buatSoal, periksa, PIRING_MAKS, saran, type Soal } from './soal';

const Z_PIRING = 0.75;
const Z_NAMPAN = 2.25;
/** Letak kue di piring: dua, dua, lalu satu di atas. */
const DI_PIRING: [number, number, number][] = [[-0.23, 0.13, 0.14], [0.23, 0.13, 0.14], [-0.23, 0.13, -0.2], [0.23, 0.13, -0.2], [0, 0.27, -0.02]];

/** Bagi Adil: membagikan kue sampai semua teman mendapat sama banyak. */
export const buat: PembuatPermainan = (k) => {
  const a = new Taman();
  a.bingkai = { arah: [0, 0.62, 1], sasaran: [0, 0.75, 0.55], lebar: 6.2, tinggi: 5.6, atas: 0.14, bawah: 0.29 };
  const uti = a.tambahAktor('uti', 0, -1.7, 0, 0.95);
  a.scene.add(jala([['kotak', '#ff9cc0', 0, 0.02, 1.35, 6, 0.06, 3], ['kotak', '#ffd3e2', 0, 0.03, 1.35, 5.6, 0.07, 2.6],
    ['kotak', '#c08a52', 0, 0.1, Z_NAMPAN, 4.3, 0.12, 1.15], ['kotak', '#e3b071', 0, 0.13, Z_NAMPAN, 4.05, 0.12, 0.92]]));
  const bentukKue = gabung([['tabung', '#d9a05b', 0, 0, 0, 0.42, 0.12, 0.42], ...[[0.08, 0.07], [-0.1, 0.03], [0.02, -0.11]].map(([x, z]): Bagian => ['bola', '#7a4a28', x, 0.06, z, 0.09, 0.06, 0.09])]);
  const bahanKue = bahan();

  const kolom = el('div', { kelas: 'bagian-kue' });
  const cek = tombol('bulat hijau', 'Periksa', IKON.cek, () => { void nilai(); });
  k.lapisan.append(kolom, el('div', { kelas: 'bawah' }, cek));

  let soal: Soal;
  let aktor: Aktor[] = [];
  let piring: THREE.Mesh[] = [];
  let kue: THREE.Mesh[] = [];
  /** Nomor kue di nampan dan di setiap piring; yang terakhir ditaruh diambil lebih dulu. */
  let nampan: number[] = [];
  let tumpuk: number[][] = [];
  let papan: { angka: HTMLElement; tambah: HTMLButtonElement; kurang: HTMLButtonElement; kotak: HTMLElement }[] = [];
  let keliru = 0;
  let nomor = 0;
  let sibuk = true;

  const isiPiring = () => tumpuk.map((t) => t.length);
  const x = (i: number) => (i - (aktor.length - 1) / 2) * (aktor.length === 4 ? 1.52 : 2);
  const letakNampan = (n: number) => new THREE.Vector3(((n % 7) - 3) * 0.54, 0.25, Z_NAMPAN + (n < 7 ? 0.21 : -0.24));
  const letakPiring = (i: number, n: number) => { const [dx, y, dz] = DI_PIRING[n]; return new THREE.Vector3(x(i) + dx, y, Z_PIRING + dz); };

  a.saatTata = () => {
    papan.forEach(({ kotak }, i) => {
      const p = a.keLayar(new THREE.Vector3(x(i), 0, 2.95));
      kotak.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, 0)`;
    });
  };

  function perbarui() {
    papan.forEach(({ angka, tambah, kurang }, i) => {
      const n = tumpuk[i].length;
      angka.textContent = String(n);
      tambah.disabled = n >= PIRING_MAKS || !nampan.length;
      kurang.disabled = n <= soal.awal[i];
    });
    k.lapisan.querySelectorAll('.bersinar').forEach((b) => b.classList.remove('bersinar'));
  }

  function beri(i: number) {
    if (sibuk || !nampan.length || tumpuk[i].length >= PIRING_MAKS) return;
    const j = nampan.pop()!;
    void a.pindah(kue[j], letakPiring(i, tumpuk[i].length), 0.35, 0.9);
    tumpuk[i].push(j);
    aktor.forEach((t) => { t.rasa = 'diam'; });
    efek('taruh');
    void ucap(`angka.${tumpuk[i].length}`);
    perbarui();
  }
  function ambil(i: number) {
    if (sibuk || tumpuk[i].length <= soal.awal[i]) return;
    const j = tumpuk[i].pop()!;
    void a.pindah(kue[j], letakNampan(j), 0.35, 0.9);
    nampan.push(j);
    efek('petik');
    void ucap(`angka.${tumpuk[i].length}`);
    perbarui();
  }

  function soalBaru() {
    aktor.forEach((t) => a.lepas(t));
    piring.forEach((p) => a.lepas(p));
    kue.forEach((m) => m.removeFromParent());
    soal = buatSoal(k.tingkat(), Math.random, soal?.tujuan);
    keliru = 0;
    nomor++;
    uti.rasa = 'diam';
    aktor = soal.teman.map((t) => a.tambahAktor(t, 0, -0.35, 0, (t === 'wawo' ? 0.78 : 0.95) * (soal.teman.length === 4 ? 0.8 : 1)));
    uti.grup.position.x = aktor.length === 3 ? 1 : 0; // selalu di celah antara dua teman
    aktor.forEach((t, i) => { t.grup.position.x = x(i); t.grup.rotation.y = x(i) * -0.12; });
    piring = aktor.map((_, i) => {
      const m = jala([['tabung', '#ffffff', 0, 0, 0, 1.2, 0.08, 1.1], ['tabung', '#8fc1ff', 0, 0.02, 0, 0.98, 0.08, 0.9]]);
      m.position.set(x(i), 0.09, Z_PIRING);
      a.scene.add(m);
      return m;
    });
    const kueBaru = (di: THREE.Vector3) => {
      const m = new THREE.Mesh(bentukKue, bahanKue);
      m.position.copy(di);
      a.scene.add(m);
      return kue.push(m) - 1;
    };
    kue = [];
    nampan = Array.from({ length: soal.nampan }, (_, n) => kueBaru(letakNampan(n)));
    tumpuk = soal.awal.map((n, i) => Array.from({ length: n }, (_, m) => kueBaru(letakPiring(i, m))));
    papan = aktor.map((t, i) => {
      const angka = el('b', {}, '0');
      const tambah = tombol('bulat', `Beri satu kue ke ${t.nama}`, IKON.tambah, () => beri(i));
      const kurang = tombol('bulat redup', `Kembalikan satu kue dari ${t.nama}`, IKON.kurang, () => ambil(i));
      tambah.dataset.beri = String(i);
      kurang.dataset.ambil = String(i);
      return { angka, tambah, kurang, kotak: el('div', {}, angka, tambah, kurang) };
    });
    kolom.replaceChildren(...papan.map((p) => p.kotak));
    a.scene.updateMatrixWorld();
    a.saatTata?.();
    perbarui();
    k.lapisan.dataset.soal = JSON.stringify([nomor, soal.tujuan, soal.awal]);
    sibuk = false;
    k.lapisan.classList.remove('terkunci');
    void k.petunjuk(...(soal.awal.some(Boolean) ? ['bagi.samakan'] : soal.sisa ? [] : ['bagi.mulai']), ...(soal.sisa ? ['bagi.sisa'] : []));
  }

  async function nilai() {
    if (sibuk) return;
    const h = periksa(soal, isiPiring(), nampan.length);
    if (h.jenis !== 'adil') {
      keliru++;
      efek('lagi');
      if (h.jenis === 'beda') aktor[h.siapa].rasa = 'sedih';
      const s = keliru >= 2 ? saran(soal, isiPiring()) : undefined;
      if (s) (s.tambah > 0 ? papan[s.ke].tambah : papan[s.ke].kurang).classList.add('bersinar');
      void ucap(h.jenis === 'beda' ? `bagi.${soal.teman[h.siapa]}` : `bagi.${h.jenis}`, ...(s ? ['bagi.saran'] : []));
      return;
    }
    sibuk = true;
    k.lapisan.classList.add('terkunci');
    efek('benar');
    for (const t of aktor) t.rasa = 'senang';
    a.rayakan(new THREE.Vector3(0, 2.2, 0.6));
    if (soal.sisa) {
      nampan.forEach((j, n) => { void a.pindah(kue[j], new THREE.Vector3(uti.grup.position.x + (n - (nampan.length - 1) / 2) * 0.45, 0.1, -0.85), 0.9, 1.6); });
      uti.rasa = 'senang';
    }
    await a.tunggu(ucap('bagi.adil', ...(soal.sisa ? ['bagi.uti'] : [])));
    await a.jeda(0.4);
    if (k.selesai(keliru === 0)) soalBaru();
  }

  /** Mengetuk teman atau piringnya sama dengan tombol tambah. */
  a.saatKetuk = (px, py) => {
    const i = aktor.findIndex((t, n) => a.kena(px, py, [t.grup, piring[n]]));
    if (i >= 0) beri(i);
  };
  return { adegan: a, mulai: soalBaru, akhiri: () => { bentukKue.dispose(); bahanKue.dispose(); } };
};
