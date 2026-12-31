import * as THREE from 'three';
import { el, tombol } from '../../antarmuka/el';
import { IKON } from '../../antarmuka/ikon';
import { Adegan } from '../../dunia/adegan';
import { jala, type Bagian, type Bentuk } from '../../dunia/bentuk';
import { Baut } from '../../dunia/tokoh';
import { efek, ucap } from '../../inti/suara';
import { pujian, type PembuatPermainan } from '../jenis';
import { buatSoal, cocok, type NamaRobot, type Petunjuk, type SoalDetektif } from './soal';

/** Warna dan bentuk puncak kepala selalu berpasangan, jadi robot dikenali tanpa membedakan warna. */
const RUPA: Record<NamaRobot, { warna: string; puncak: Bentuk; tanda: string }> = {
  merah: { warna: '#ef4b4b', puncak: 'bola', tanda: '<circle cx="24" cy="7" r="6"/>' },
  kuning: { warna: '#ffc928', puncak: 'bintang', tanda: '<path d="m24 0 2.500 5 5.500.6-4 3.800 1 5.400-5-2.700-5 2.700 1-5.400-4-3.800 5.500-.6z"/>' },
  biru: { warna: '#3d8bfd', puncak: 'kotak', tanda: '<path d="M18 1h12v12H18z"/>' },
  hijau: { warna: '#4fbf5f', puncak: 'kerucut', tanda: '<path d="m24 0 7 13H17z"/>' },
  ungu: { warna: '#9160e8', puncak: 'sabit', tanda: '<path d="M27 0a7 7 0 1 0 5 11A7 7 0 0 1 27 0z"/>' },
  putih: { warna: '#f1f4fb', puncak: 'donat', tanda: '<circle cx="24" cy="7" r="4.500" fill="none" stroke="#34405c" stroke-width="3.500"/>' },
};
const wajah = (n: NamaRobot) => `<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="#34405c">${RUPA[n].tanda}<path d="M22.500 12h3v5h-3z"/></g><rect x="5" y="16" width="38" height="30" rx="9" fill="${RUPA[n].warna}"/><rect x="10" y="21" width="28" height="19" rx="6" fill="#26324d"/><circle cx="19" cy="29" r="3" fill="#8ff3ff"/><circle cx="29" cy="29" r="3" fill="#8ff3ff"/><path d="M20 35q4 3 8 0" stroke="#8ff3ff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
const garis = (d: string) => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
/** `kiri`: titik-titik lalu panah ke kiri; `dekat`: dua rumah berdempetan; `jauh`: dua rumah berdempetan dicoret; `ujung`: rumah paling pinggir terisi. */
const HUBUNG = {
  kiri: garis('<path d="M42 24H8M18 13 7 24l11 11"/>'),
  dekat: garis('<path d="M4 40V22l10-9 10 9v18zM24 40V22l10-9 10 9v18z"/>'),
  jauh: garis('<path d="M4 40V22l10-9 10 9v18zM24 40V22l10-9 10 9v18z"/><path d="M8 6l32 38" stroke="#d93636" stroke-width="6"/>'),
  ujung: garis('<g stroke-width="3"><path d="M3 39V25l7-7 7 7v14z" fill="currentColor"/><path d="M19.500 39V28l4.500-5 4.500 5v11z"/><path d="M31 39V25l7-7 7 7v14z" fill="currentColor"/></g>'),
};
const JARAK = 1.5;

export const buat: PembuatPermainan = (k) => {
  const a = new Adegan();
  a.bingkai = { arah: [0, 0.36, 1], sasaran: [0, 0.9, 0], lebar: 8, tinggi: 3.6, atas: 0.42, bawah: 0.28 };
  let jalanan = new THREE.Group();
  a.scene.add(jalanan);

  const catatan = el('div', { kelas: 'catatan' });
  const baki = el('div', { kelas: 'pilihan' });
  const cek = tombol('jalan', 'Periksa', IKON.cek, () => { void periksa(); });
  const nomor = el('div', {});
  k.lapisan.append(nomor, catatan, el('div', { kelas: 'papan-kartu detektif' }, baki));

  let soal: SoalDetektif;
  let susunan: (NamaRobot | null)[] = [];
  let robot = new Map<NamaRobot, Baut>();
  let kolom: THREE.Mesh[] = [];
  let sorotRumah: THREE.Mesh | null = null;
  let terpilih: NamaRobot | null = null;
  let saran: { robot: NamaRobot; rumah: number } | null = null;
  let keliru = 0;
  let sibuk = false;

  const xRumah = (i: number) => (i - (soal.robot.length - 1) / 2) * JARAK;
  a.tiapBingkai.push((dt, t) => {
    robot.forEach((r) => r.perbarui(dt));
    if (sorotRumah) {
      sorotRumah.visible = !!saran;
      if (saran) sorotRumah.position.x = xRumah(saran.rumah);
      sorotRumah.scale.setScalar(1 + Math.sin(t * 5) * 0.12);
    }
  });

  function soalBaru() {
    jalanan.traverse((o) => {
      const m = o as THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
      m.geometry?.dispose();
      m.material?.dispose();
    });
    jalanan.removeFromParent();
    jalanan = new THREE.Group();
    a.scene.add(jalanan);
    soal = buatSoal(k.tingkat(), Math.random);
    const n = soal.robot.length;
    susunan = Array<null>(n).fill(null);
    keliru = 0;
    terpilih = null;
    saran = null;
    const isi: Bagian[] = [['tabung', '#a5dcc4', 0, -0.25, -2, 60, 0.5, 40], ['papan', '#fff1d0', 0, 0.01, 1.1, n * JARAK + 0.6, 0.05, 1.5]];
    for (let i = 0; i < n; i++) {
      const [x, w] = [xRumah(i), ['#ffe0b8', '#d6e6ff', '#ffd6e0', '#dcf3cf', '#e9dcfb'][i]];
      isi.push(['papan', w, x, 0.85, -0.7, 1.24, 1.7, 1.2], ['limas', '#e8765a', x, 2.1, -0.7, 1.5, 0.9, 1.5], ['papan', '#7a4a28', x, 0.55, -0.08, 0.6, 1.1, 0.06], ['bola', '#ffd23f', x + 0.18, 0.55, -0.03, 0.1, 0.1, 0.1]);
    }
    isi.push(['bola', '#ffffff', -7, 0, -9, 12, 6, 4], ['bola', '#c9efdc', 6, 0, -10, 14, 7, 4]);
    jalanan.add(jala(isi));
    robot = new Map(soal.robot.map((nama) => {
      const r = new Baut(RUPA[nama].warna, RUPA[nama].puncak, nama === 'kuning' ? '#ff9434' : nama === 'putih' ? '#5d6880' : '#ffd23f');
      r.grup.visible = false;
      r.grup.scale.setScalar(0.86);
      jalanan.add(r.grup);
      return [nama, r];
    }));
    // Bidang sentuh setinggi rumah; tidak digambar tetapi tetap terkena ketukan.
    kolom = Array.from({ length: n }, (_, i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(JARAK, 3, 3), new THREE.MeshBasicMaterial());
      m.position.set(xRumah(i), 1.2, 0.2);
      m.layers.set(1);
      m.updateMatrixWorld();
      jalanan.add(m);
      return m;
    });
    sorotRumah = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.64, 32), new THREE.MeshBasicMaterial({ color: 0xf4742b }));
    sorotRumah.rotation.x = -Math.PI / 2;
    sorotRumah.position.set(0, 0.06, 1.1);
    jalanan.add(sorotRumah);
    nomor.replaceChildren(...susunan.map((_, i) => el('b', { kelas: 'nomor' }, `${i + 1}`)));
    catatan.replaceChildren(...soal.petunjuk.map((p) => tombol('petunjuk', 'Dengarkan petunjuk', undefined, () => { void ucap(...bunyi(p)); }, ...gambar(p))));
    a.bingkai.lebar = Math.max(6, n * JARAK + 0.3);
    k.lapisan.dataset.soal = JSON.stringify(soal.jawab);
    kunci(false);
    gambarBaki();
    ukur();
    void k.petunjuk('detektif.mulai', 'detektif.taruh');
  }
  /** Adegan mengisi ruang di antara petunjuk dan baki. */
  function ukur() {
    const h = a.tinggiLayar;
    a.bingkai.atas = Math.min(0.55, (catatan.offsetTop + catatan.offsetHeight + 6) / h);
    a.bingkai.bawah = Math.min(0.4, (baki.parentElement!.offsetHeight + 40) / h);
    a.tata(a.lebarLayar, h);
  }
  a.saatTata = () => {
    [...nomor.children].forEach((b, i) => {
      const p = a.keLayar(new THREE.Vector3(xRumah(i), 0, 1.9));
      (b as HTMLElement).style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, 0)`;
    });
  };

  const bunyi = (p: Petunjuk) => [`robot.${p.a}`, `detektif.${p.jenis}`, ...('rumah' in p ? [`angka.${p.rumah + 1}`] : p.jenis === 'ujung' ? [] : [`robot.${p.b}`, ...(p.jenis === 'kiri' ? ['detektif.boleh'] : [])])];
  const gambar = (p: Petunjuk) => 'rumah' in p
    ? [el('span', { ikon: wajah(p.a) }), el('b', { kelas: p.jenis }, `${p.rumah + 1}`)]
    : [el('span', { ikon: wajah(p.a) }), el('span', { kelas: `hubung ${p.jenis}`, ikon: HUBUNG[p.jenis] }), 'b' in p && el('span', { ikon: wajah(p.b) })];

  function kunci(ya: boolean) {
    sibuk = ya;
    k.lapisan.classList.toggle('terkunci', ya);
  }
  function gambarBaki() {
    baki.replaceChildren(...soal.robot.filter((n) => !susunan.includes(n)).map((n) => {
      const b = tombol(`pilih-robot${n === terpilih ? ' terpilih' : ''}${n === saran?.robot ? ' bersinar' : ''}`, `Robot ${n}`, wajah(n), () => {
        if (sibuk) return;
        terpilih = terpilih === n ? null : n;
        efek('ketuk');
        if (terpilih) void ucap(`robot.${n}`);
        gambarBaki();
      });
      b.dataset.robot = n;
      return b;
    }), ...(susunan.includes(null) ? [] : [cek]));
  }

  function pasang(n: NamaRobot, i: number) {
    susunan[i] = n;
    const r = robot.get(n)!;
    r.grup.visible = true;
    r.grup.position.set(xRumah(i), 0.9, 1.1);
    void a.pindah(r.grup, new THREE.Vector3(xRumah(i), 0.03, 1.1), 0.25);
    if (saran?.robot === n || saran?.rumah === i) saran = null;
  }
  function lepas(i: number) {
    const n = susunan[i];
    if (!n) return;
    susunan[i] = null;
    robot.get(n)!.grup.visible = false;
  }

  a.saatKetuk = (x, y) => {
    if (sibuk) return;
    const r = new THREE.Raycaster();
    r.layers.set(1);
    r.setFromCamera(new THREE.Vector2((x / a.lebarLayar) * 2 - 1, 1 - (y / a.tinggiLayar) * 2), a.kamera);
    const i = kolom.indexOf(r.intersectObjects(kolom)[0]?.object as THREE.Mesh);
    if (i < 0) return;
    // Robot yang disarankan langsung terpilih bila anak mengetuk rumahnya.
    const n = terpilih ?? (saran?.rumah === i ? saran.robot : null);
    if (!n && !susunan[i]) {
      baki.classList.add('goyang');
      baki.addEventListener('animationend', () => baki.classList.remove('goyang'), { once: true });
      return;
    }
    catatan.querySelectorAll('.petunjuk').forEach((c) => c.classList.remove('cocok', 'belum'));
    lepas(i);
    if (n) { if (susunan.includes(n)) lepas(susunan.indexOf(n)); pasang(n, i); }
    terpilih = null;
    efek(n ? 'taruh' : 'ketuk');
    gambarBaki();
  };

  async function periksa() {
    if (sibuk) return;
    kunci(true);
    const chip = [...catatan.children];
    let salah = -1;
    for (const [i, p] of soal.petunjuk.entries()) {
      const ya = cocok(p, susunan);
      chip[i].classList.add(ya ? 'cocok' : 'belum');
      efek(ya ? 'petik' : 'lagi');
      if (!ya && salah < 0) salah = i;
      await a.jeda(0.35);
    }
    if (salah < 0) {
      robot.forEach((r) => { r.sikap = 'senang'; });
      efek('benar');
      a.rayakan(new THREE.Vector3(0, 1.5, 1.5));
      await a.tunggu(ucap(pujian()));
      await a.jeda(0.8);
      if (k.selesai(keliru === 0)) soalBaru();
      return;
    }
    keliru++;
    if (keliru >= 2) {
      const rumah = soal.jawab.findIndex((n, i) => susunan[i] !== n);
      saran = { robot: soal.jawab[rumah], rumah };
      // Robot yang disarankan kembali ke baki supaya terlihat bersinar.
      lepas(susunan.indexOf(saran.robot));
      gambarBaki();
      void ucap('detektif.saran');
    } else void ucap('detektif.belum', ...bunyi(soal.petunjuk[salah]));
    kunci(false);
  }

  return { adegan: a, mulai: soalBaru, akhiri: () => undefined };
};
