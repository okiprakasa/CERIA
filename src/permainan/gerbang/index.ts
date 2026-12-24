import * as THREE from 'three';
import { el, tombol } from '../../antarmuka/el';
import { IKON } from '../../antarmuka/ikon';
import { Adegan } from '../../dunia/adegan';
import { jala, type Bagian } from '../../dunia/bentuk';
import { Baut } from '../../dunia/tokoh';
import { efek, ucap } from '../../inti/suara';
import { pujian, type PembuatPermainan } from '../jenis';
import { buatSoal, hitung, saran, type Kabel, type SoalGerbang } from './soal';

const BARIS = 3;
const [MATI, HIDUP] = [0x6f7d9c, 0xffd23f];
type Warna = THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
/** `hulu` sebelum pembalik, `hilir` sesudahnya; `tanda` adalah letak pembalik. */
interface Jalur { kabel: Kabel; hulu: Warna; hilir: Warna; baris: number; tanda: THREE.Vector3 | null }

export const buat: PembuatPermainan = (k) => {
  const a = new Adegan();
  a.bingkai = { arah: [0, 0.04, 1], sasaran: [0, 4.7, 0], lebar: 7, tinggi: 11.6, atas: 0.1, bawah: 0.14 };
  const baut = new Baut();
  a.scene.add(baut.grup);
  let papan = new THREE.Group();
  a.scene.add(papan);

  const daya = tombol('bulat besar hijau', 'Nyalakan rangkaian', IKON.daya, () => { void coba(); });
  k.lapisan.append(el('div', { kelas: 'bawah' }, daya));

  let soal: SoalGerbang;
  let sebelum: boolean[] = [];
  let sakelar: boolean[] = [];
  let tuas: HTMLButtonElement[] = [];
  let label: HTMLButtonElement[] = [];
  let jalur: Jalur[] = [];
  let bola: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>[] = [];
  let keliru = 0;
  let sibuk = false;
  const kenal = new Set<string>();

  a.tiapBingkai.push((dt) => baut.perbarui(dt));
  const simpul = (i: number) => (i < soal.sakelar.length ? { x: soal.sakelar[i].x, y: 0 } : { x: soal.gerbang[i - soal.sakelar.length].x, y: soal.gerbang[i - soal.sakelar.length].y * BARIS });
  const atas = () => (Math.max(...soal.gerbang.map((g) => g.y)) + 1) * BARIS;

  function bersihkan() {
    papan.traverse((o) => {
      const m = o as THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
      m.geometry?.dispose();
      m.material?.dispose();
    });
    papan.removeFromParent();
    papan = new THREE.Group();
    a.scene.add(papan);
    for (const b of [...tuas, ...label]) b.remove();
  }

  /** Kabel tegak, mendatar, lalu tegak lagi ke sisi bawah tujuan. */
  function kabelBaru(kabel: Kabel, xKe: number, yKe: number, baris: number): Jalur {
    const { x, y } = simpul(kabel.dari);
    const belok = yKe - 1.6;
    const potong = yKe - 0.95;
    const ruas = (x1: number, y1: number, x2: number, y2: number): Bagian => ['papan', '#ffffff', (x1 + x2) / 2, (y1 + y2) / 2, 0.1, Math.abs(x2 - x1) + 0.13, Math.abs(y2 - y1) + 0.13, 0.1];
    const garis = (isi: Bagian[]): Warna => {
      const m = new THREE.Mesh(jala(isi).geometry, new THREE.MeshBasicMaterial({ color: MATI }));
      papan.add(m);
      return m;
    };
    const hulu = garis([ruas(x, y, x, belok), ruas(x, belok, xKe, belok), ruas(xKe, belok, xKe, potong)]);
    const hilir = garis([ruas(xKe, potong, xKe, yKe)]);
    if (kabel.balik) papan.add(jala([['tabung', '#ef4b6b', xKe, potong, 0.15, 0.62, 0.2, 0.62, 90], ['papan', '#ffffff', xKe, potong, 0.28, 0.42, 0.1, 0.06, 0, 0, 45], ['papan', '#ffffff', xKe, potong, 0.28, 0.42, 0.1, 0.06, 0, 0, -45]]));
    return { kabel, hulu, hilir, baris, tanda: kabel.balik ? new THREE.Vector3(xKe, potong, 0.2) : null };
  }

  function soalBaru() {
    bersihkan();
    soal = buatSoal(k.tingkat(), Math.random, sebelum);
    [sebelum] = soal.jawab;
    sakelar = soal.sakelar.map(() => false);
    keliru = 0;
    baut.sikap = 'diam';
    const n = soal.sakelar.length;
    const t = atas();
    const lebar = n === 3 ? 6 : 6.9;
    papan.add(jala([['kotak', '#dfe6f5', 0, t / 2 - 0.1, -0.35, lebar + 0.3, t + 2.6, 0.5], ['kotak', '#46557a', 0, t / 2 - 0.1, -0.2, lebar, t + 2.3, 0.4], ['tabung', '#9fdcc3', 0, -2.3, 0, 60, 0.5, 40]]));
    jalur = [
      ...soal.gerbang.flatMap((g) => g.masuk.map((m, i) => kabelBaru(m, g.x + (i ? 0.42 : -0.42), g.y * BARIS, g.y))),
      ...soal.lampu.map((l) => kabelBaru({ dari: l.dari, balik: false }, l.x, t, t / BARIS)),
    ];
    bola = soal.lampu.map((l) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 14), new THREE.MeshLambertMaterial());
      m.position.set(l.x, t + 0.15, 0.3);
      papan.add(m, jala([['tabung', '#c9d3e6', l.x, t - 0.5, 0.2, 0.6, 0.35, 0.5]]));
      return m;
    });
    // Baut berdiri di sisi atas yang kosong.
    baut.grup.position.set(soal.lampu.length > 1 ? (soal.lampu[0].x + soal.lampu[1].x) / 2 : soal.lampu[0].x > 0 ? -1.7 : 1.9, t - 0.75, 0.55);
    baut.grup.scale.setScalar(0.85);
    a.bingkai.lebar = lebar + 0.6;
    a.bingkai.tinggi = t + 3;
    a.bingkai.sasaran = [0, t / 2 - 0.1, 0];

    tuas = soal.sakelar.map((_, i) => tombol('sakelar', `Sakelar ${i + 1}`, undefined, () => {
      if (sibuk) return;
      sakelar[i] = !sakelar[i];
      tuas[i].classList.remove('bersinar');
      efek('ketuk');
      padamkan();
    }, el('i', {})));
    label = soal.gerbang.map((g) => tombol(`logika ${g.jenis}`, `Gerbang ${g.jenis}`, undefined, () => { void ucap(`gerbang.${g.jenis}`); }, el('span', { ikon: IKON[g.jenis] }), el('b', {}, g.jenis.toUpperCase())));
    k.lapisan.prepend(...tuas, ...label);
    k.lapisan.dataset.soal = JSON.stringify(soal.jawab[0]);
    kunci(false);
    padamkan();
    a.tata(a.lebarLayar, a.tinggiLayar);
    // Gerbang yang baru pertama kali muncul dijelaskan lebih dulu.
    const baru = [...new Set([...soal.gerbang.map((g) => g.jenis), 'bukan'])].filter((j) => !kenal.has(j));
    baru.forEach((j) => kenal.add(j));
    void k.petunjuk('gerbang.mulai', ...(soal.lampu.length > 1 ? ['gerbang.dua'] : []), ...baru.map((j) => `gerbang.${j}`));
  }

  a.saatTata = () => {
    const taruh = (b: HTMLElement, x: number, y: number) => {
      const p = a.keLayar(new THREE.Vector3(x, y, 0.2));
      b.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
    };
    tuas.forEach((b, i) => taruh(b, soal.sakelar[i].x, -0.2));
    label.forEach((b, i) => taruh(b, soal.gerbang[i].x, soal.gerbang[i].y * BARIS));
  };
  a.saatKetuk = (x, y) => {
    const dekat = jalur.some(({ tanda }) => { const p = tanda && a.keLayar(tanda); return !!p && Math.hypot(p.x - x, p.y - y) < 36; });
    if (dekat && !sibuk) void ucap('gerbang.bukan');
  };

  function kunci(ya: boolean) {
    sibuk = ya;
    daya.disabled = ya;
    k.lapisan.classList.toggle('terkunci', ya);
  }
  const terangi = (i: number, ya: boolean) => {
    bola[i].material.color.setHex(ya ? HIDUP : 0xb9c4d8);
    bola[i].material.emissive.setHex(ya ? 0xa87400 : 0);
  };
  function padamkan() {
    tuas.forEach((b, i) => { b.classList.toggle('nyala', sakelar[i]); b.setAttribute('aria-pressed', String(sakelar[i])); });
    for (const { hulu, hilir } of jalur) for (const m of [hulu, hilir]) m.material.color.setHex(MATI);
    label.forEach((b) => b.classList.remove('nyala'));
    bola.forEach((_, i) => terangi(i, false));
  }

  /** Sinyal naik baris demi baris, jadi anak bisa melihat di mana ia berhenti. */
  async function coba() {
    if (sibuk) return;
    kunci(true);
    padamkan();
    tuas.forEach((b) => b.classList.remove('bersinar'));
    const nilai = hitung(soal, sakelar);
    for (let baris = 1; baris <= atas() / BARIS; baris++) {
      const ini = jalur.filter((j) => j.baris === baris);
      efek('jalan');
      for (const j of ini) if (nilai[j.kabel.dari]) j.hulu.material.color.setHex(HIDUP);
      await a.jeda(0.45);
      for (const j of ini) if (nilai[j.kabel.dari] !== j.kabel.balik) j.hilir.material.color.setHex(HIDUP);
      await a.jeda(0.3);
      soal.gerbang.forEach((g, i) => { if (g.y === baris) label[i].classList.toggle('nyala', nilai[soal.sakelar.length + i]); });
      await a.jeda(0.25);
    }
    soal.lampu.forEach((l, i) => terangi(i, nilai[l.dari]));
    if (soal.lampu.every((l) => nilai[l.dari])) {
      baut.sikap = 'senang';
      efek('benar');
      a.rayakan(new THREE.Vector3(0, atas(), 1.5));
      await a.tunggu(ucap(pujian()));
      await a.jeda(0.9);
      if (k.selesai(keliru === 0)) soalBaru();
      return;
    }
    keliru++;
    efek('lagi');
    const bantu = keliru >= 2;
    void ucap(bantu ? 'gerbang.saran' : 'gerbang.belum');
    await a.jeda(0.5);
    // Nyala kabel dibiarkan sampai sakelar diubah, supaya bisa diperiksa.
    if (bantu) tuas[saran(soal, sakelar)].classList.add('bersinar');
    kunci(false);
  }

  return { adegan: a, mulai: soalBaru, akhiri: () => undefined };
};
