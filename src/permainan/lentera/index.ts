import * as THREE from 'three';
import { el, tombol } from '../../antarmuka/el';
import { IKON } from '../../antarmuka/ikon';
import { Adegan } from '../../dunia/adegan';
import { jala, type Bagian } from '../../dunia/bentuk';
import { Nuri, Wawo } from '../../dunia/tokoh';
import { efek, ucap } from '../../inti/suara';
import { pujian, type PembuatPermainan } from '../jenis';
import { buatSoal, type Lentera, type SoalLentera } from './soal';

const TIANG = '#8a5a34';
/** Bentuk dan warna selalu berpasangan, jadi pola tetap terbaca tanpa membedakan warna. */
const BENTUK: Record<Lentera, Bagian[]> = {
  bintang: [['bintang', '#ffcf3f', 0, 0, 0, 1, 1, 0.4]],
  bulan: [['sabit', '#a583ee', 0, 0, 0, 0.95, 0.95, 0.4]],
  bola: [['bola', '#f26a6a', 0, 0, 0, 0.8, 0.8, 0.8]],
  kotak: [['kotak', '#3dbcae', 0, 0, 0, 0.72, 0.72, 0.6]],
  segitiga: [['kerucut', '#7cc94b', 0, 0, 0, 0.92, 0.85, 0.7]],
  hati: [['bola', '#ff7fb5', -0.2, 0.14, 0, 0.52, 0.52, 0.42], ['bola', '#ff7fb5', 0.2, 0.14, 0, 0.52, 0.52, 0.42], ['kotak', '#ff7fb5', 0, -0.06, 0, 0.53, 0.53, 0.4, 0, 0, 45]],
};
const TALI = 5;

interface Gantungan { grup: THREE.Group; x: number; y: number }

export const buat: PembuatPermainan = (k) => {
  const a = new Adegan();
  a.bingkai = { arah: [0, 0.16, 1], sasaran: [0, 2.9, 0], lebar: 7, tinggi: 7.4, atas: 0.1, bawah: 0.2 };
  const pelangi = new THREE.Mesh(jala([
    ['lengkung', '#a5ead2', 0, 0, 0, 34, 24, 1], ['lengkung', '#cdb2f5', 1.5, 0, -0.5, 30, 20, 1], ['lengkung', '#ffc6b0', -1, 0, -1, 26, 16, 1],
  ]).geometry, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.45, depthWrite: false }));
  pelangi.position.set(0, 1, -18);
  const cemara = (x: number, z: number, s: number): Bagian[] => [['tabung', TIANG, x, 0.3 * s, z, 0.3 * s, 0.6 * s, 0.3 * s],
    ['kerucut', '#3b9a78', x, 1.1 * s, z, 1.6 * s, 1.4 * s, 1.6 * s], ['kerucut', '#ffffff', x, 1.75 * s, z, 1.15 * s, 1.2 * s, 1.15 * s]];
  a.scene.add(pelangi, jala([
    ['tabung', '#fbf7ff', 0, -0.25, 0, 50, 0.5, 34], ['bola', '#f0e6fa', -8, -1, -13, 16, 7, 6], ['bola', '#ffffff', 8, -1, -14, 18, 9, 6],
    ...cemara(-3.6, -4, 1.5), ...cemara(3.8, -4.5, 1.7), ...cemara(-5.6, -6, 1.8), ...cemara(5.8, -6.5, 1.6),
  ]));
  const wawo = new Wawo();
  wawo.grup.position.set(-0.9, 0, 0.8);
  wawo.grup.scale.setScalar(1.15);
  const nuri = new Nuri();
  nuri.grup.position.set(1.2, 0, 0.8);
  const warga = [wawo, nuri];
  a.scene.add(...warga.map((w) => w.grup));

  const baki = el('div', { kelas: 'pilihan-lentera' });
  k.lapisan.append(el('div', { kelas: 'bawah' }, baki));

  let soal: SoalLentera;
  let grup = new THREE.Group();
  a.scene.add(grup);
  let gantungan: Gantungan[] = [];
  let tanda: THREE.Mesh[] = [];
  let sisa: number[] = [];
  let keliru = 0;
  let keliruIni = 0;
  let nomor = 0;
  let terpasang = -1; // waktu lentera terakhir dipasang
  a.tiapBingkai.push((dt, t) => {
    for (const w of warga) w.perbarui(dt);
    gantungan.forEach((g, i) => { g.grup.rotation.z = Math.sin(t * 1.4 + i * 0.7) * 0.05; });
    tanda.forEach((m, i) => { m.scale.setScalar(i === soal.kosong.length - sisa.length ? 1 + Math.sin(t * 4) * 0.14 : 0.8); });
  });

  function bersihkan() {
    grup.traverse((o) => {
      const m = o as THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
      m.geometry?.dispose();
      m.material?.dispose();
    });
    grup.removeFromParent();
    grup = new THREE.Group();
    a.scene.add(grup);
  }

  function pasang(i: number, jenis: Lentera) {
    const m = jala([['tabung', TIANG, 0, 0.5, 0, 0.3, 0.1, 0.3], ...BENTUK[jenis]]);
    m.position.y = -0.85;
    gantungan[i].grup.add(m);
    return m;
  }

  function nyalakan(i: number) {
    const cahaya = new THREE.Mesh(new THREE.CircleGeometry(0.72, 24), new THREE.MeshBasicMaterial({ color: 0xffe28a, transparent: true, opacity: 0.6, depthWrite: false }));
    cahaya.position.set(0, -0.85, -0.45);
    gantungan[i].grup.add(cahaya);
    void a.gerak(0.3, (p) => cahaya.scale.setScalar(0.2 + p * 0.8));
  }

  function soalBaru() {
    bersihkan();
    soal = buatSoal(k.tingkat(), Math.random);
    sisa = [...soal.kosong];
    keliru = keliruIni = 0;
    for (const w of warga) w.sikap = 'diam';
    k.lapisan.classList.remove('terkunci');
    const n = soal.deret.length;
    const tepi = n / 2 + 0.25;
    a.bingkai.lebar = tepi * 2 + 0.5;
    a.tata(a.lebarLayar, a.tinggiLayar);
    // Tali melengkung di antara dua tiang; lentera menggantung di titiknya.
    const lengkung = (x: number) => TALI - 0.55 * (1 - (x / tepi) ** 2);
    const ruas = Array.from({ length: n + 1 }, (_, i): Bagian => {
      const [x1, x2] = [-tepi + (i * 2 * tepi) / (n + 1), -tepi + ((i + 1) * 2 * tepi) / (n + 1)];
      const [y1, y2] = [lengkung(x1), lengkung(x2)];
      return ['kotak', TIANG, (x1 + x2) / 2, (y1 + y2) / 2, 0, Math.hypot(x2 - x1, y2 - y1) + 0.03, 0.07, 0.07, 0, 0, Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI)];
    });
    grup.add(jala([...ruas, ['tabung', TIANG, -tepi, TALI / 2, 0, 0.16, TALI + 0.3, 0.16], ['tabung', TIANG, tepi, TALI / 2, 0, 0.16, TALI + 0.3, 0.16]]));
    gantungan = soal.deret.map((_, i) => {
      const x = i - (n - 1) / 2;
      const g = new THREE.Group();
      g.position.set(x, lengkung(x), 0.1);
      grup.add(g);
      return { grup: g, x, y: lengkung(x) - 0.85 };
    });
    soal.deret.forEach((j, i) => { if (!sisa.includes(i)) pasang(i, j); });
    tanda = sisa.map((i) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 8, 24), new THREE.MeshBasicMaterial({ color: 0xf4742b }));
      m.position.y = -0.85;
      gantungan[i].grup.add(m);
      return m;
    });
    baki.replaceChildren(...soal.pilihan.map((j) => {
      const b: HTMLButtonElement = tombol(`lampu ${j}`, j, IKON[j], () => pilih(j, b));
      b.dataset.lentera = j;
      return b;
    }));
    k.lapisan.dataset.soal = JSON.stringify([++nomor, ...sisa.map((i) => soal.deret[i])]);
    void k.petunjuk(...aturan(), 'lentera.mulai');
  }

  /** Pola yang tidak sekadar berulang dijelaskan aturannya. */
  const aturan = () => (soal.jenis === 'ulang' ? [] : [`lentera.${soal.jenis}`]);

  function pilih(j: Lentera, b: HTMLButtonElement) {
    // Ketukan ganda pada jawaban benar tidak ikut dinilai untuk tempat berikutnya.
    if (!sisa.length || a.waktu - terpasang < 0.5) return;
    const i = sisa[0];
    const benar = soal.deret[i];
    if (j !== benar) {
      keliru++;
      keliruIni++;
      efek('lagi');
      b.classList.add('goyang');
      b.addEventListener('animationend', () => b.classList.remove('goyang'), { once: true });
      // Menyebutkan pola sampai tempat yang kosong, supaya anak mendengar kelanjutannya.
      if (soal.jenis === 'cermin') void ucap('lentera.cermin'); else void ucap('lentera.lihat', ...soal.deret.slice(0, i).map((l) => `lentera.${l}`));
      if (keliruIni >= 2) baki.querySelector(`[data-lentera="${benar}"]`)?.classList.add('bersinar');
      return;
    }
    baki.querySelector('.bersinar')?.classList.remove('bersinar');
    tanda[soal.kosong.length - sisa.length].visible = false;
    sisa.shift();
    terpasang = a.waktu;
    keliruIni = 0;
    const m = pasang(i, j);
    void a.gerak(0.3, (p) => m.scale.setScalar(0.4 + 0.6 * p));
    efek('taruh');
    if (sisa.length) void ucap(`lentera.${j}`); else void selesai(j);
  }

  async function selesai(j: Lentera) {
    k.lapisan.classList.add('terkunci');
    const suara = ucap(`lentera.${j}`, 'lentera.nyala', pujian());
    for (let i = 0; i < gantungan.length; i++) { nyalakan(i); await a.jeda(0.14); }
    for (const w of warga) w.sikap = 'senang';
    efek('benar');
    a.rayakan(new THREE.Vector3(0, 3, 1.5));
    await a.tunggu(suara);
    await a.jeda(0.5);
    if (k.selesai(keliru === 0)) soalBaru();
  }

  return { adegan: a, mulai: soalBaru, akhiri: () => undefined };
};
