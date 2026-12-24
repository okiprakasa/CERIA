import * as THREE from 'three';
import { el } from '../../antarmuka/el';
import { Adegan } from '../../dunia/adegan';
import { buatBenda } from '../../dunia/benda';
import { jala, type Bagian } from '../../dunia/bentuk';
import { Cimi } from '../../dunia/tokoh';
import { efek, ucap } from '../../inti/suara';
import { pujian, type PembuatPermainan } from '../jenis';
import { buatSoal, type SoalJembatan } from './soal';

const LEBAR = 1.75;
const BATU = '#c3ccd8';

/** Batu jembatan dengan tulisan suku kata di sisi depan. */
function batu3D(teks: string): THREE.Group {
  const g = new THREE.Group();
  const k = document.createElement('canvas');
  k.width = 256; k.height = 176;
  const c = k.getContext('2d')!;
  c.fillStyle = '#3a4256';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = `800 ${teks.length > 4 ? 82 : 104}px ui-rounded, "Nunito", system-ui, sans-serif`;
  c.fillText(teks.toUpperCase(), 128, 94, 244);
  const peta = new THREE.CanvasTexture(k);
  peta.colorSpace = THREE.SRGBColorSpace;
  const muka = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.03), new THREE.MeshBasicMaterial({ map: peta, transparent: true }));
  muka.position.z = 0.86;
  g.add(jala([['kotak', BATU, 0, 0, 0, LEBAR - 0.08, 1.2, 1.7]]), muka);
  return g;
}

export const buat: PembuatPermainan = (k) => {
  const a = new Adegan();
  a.bingkai = { arah: [0, 0.34, 1], sasaran: [0, 1.6, 0], lebar: 8.2, tinggi: 7.4, atas: 0.1, bawah: 0.3 };
  const sungai = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), a.laut);
  sungai.rotation.x = -Math.PI / 2;
  sungai.position.y = -1.5;
  const latar: Bagian[] = [
    ['bola', '#8fdc7c', -9, -2.5, -15, 17, 9, 8], ['bola', '#7ccf70', 8, -2.5, -17, 19, 11, 8],
    ['bola', '#ffffff', -4.5, 6.6, -15, 3.6, 1.2, 1.5], ['bola', '#ffffff', -3.2, 7.1, -15, 2.4, 1.6, 1.5], ['bola', '#ffffff', 4.6, 8, -16, 3.6, 1.2, 1.5], ['bola', '#ffffff', 3.6, 8.5, -16, 2, 1.4, 1.5],
  ];
  const riak = jala([0, 1, 2, 3, 4].map((i): Bagian => ['bola', '#ffffff', (i % 3) * 1.5 - 1.5, 0, 1.6 + i * 0.7, 0.9, 0.03, 0.09]));
  riak.position.y = -1.48;
  a.scene.add(sungai, jala(latar), riak);

  const cimi = new Cimi();
  cimi.grup.scale.setScalar(1.05);
  a.scene.add(cimi.grup);
  let benda: THREE.Object3D | null = null;
  a.tiapBingkai.push((dt, t) => {
    cimi.perbarui(dt);
    riak.position.x = Math.sin(t * 0.7) * 0.4;
    if (benda) { benda.rotation.y = Math.sin(t * 0.9) * 0.55; benda.position.y = 1.9 + Math.sin(t * 1.8) * 0.08; }
  });

  const baki = el('div', { kelas: 'baki' });
  k.lapisan.append(baki);
  let grup = new THREE.Group();
  a.scene.add(grup);
  let baru: string[] = [];
  let soal: SoalJembatan;
  let celah: { isi: boolean; x: number; tanda: THREE.Mesh }[] = [];
  let keliru = 0;

  const tepi = () => (soal.kata.suku.length * LEBAR) / 2;

  function bersihkan() {
    grup.traverse((o) => {
      const m = o as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
      m.geometry?.dispose();
      m.material?.map?.dispose();
      m.material?.dispose();
    });
    grup.removeFromParent();
    grup = new THREE.Group();
    a.scene.add(grup);
  }

  function soalBaru() {
    bersihkan();
    soal = buatSoal(k.tingkat(), Math.random, baru);
    baru = [...baru, soal.kata.kata].slice(-6);
    keliru = 0;
    k.lapisan.classList.remove('terkunci');
    const t = tepi();
    a.bingkai.lebar = t * 2 + 3.4;
    a.tata(a.lebarLayar, a.tinggiLayar);
    const darat = (s: number): Bagian[] => [
      ['kotak', '#c8935a', s * (t + 3), -0.95, 0, 6, 1.7, 4], ['kotak', '#7ed36b', s * (t + 3), -0.08, 0, 6.05, 0.3, 4.1],
      ['bola', '#ff86b3', s * (t + 1.2), 0.15, 1.5, 0.3, 0.2, 0.3], ['bola', '#ffd23f', s * (t + 0.6), 0.15, 1.7, 0.26, 0.18, 0.26]];
    grup.add(jala([...darat(-1), ...darat(1)]));
    celah = soal.kata.suku.map((_, i) => {
      const x = -t + LEBAR * (i + 0.5);
      const tanda = new THREE.Mesh(new THREE.BoxGeometry(LEBAR - 0.2, 1.1, 1.5), new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.6, depthWrite: false }));
      tanda.position.set(x, -0.55, 0);
      grup.add(tanda);
      return { isi: false, x, tanda };
    });
    benda = buatBenda(soal.kata.kata);
    benda.scale.setScalar(1.45);
    grup.add(benda);
    cimi.grup.position.set(-t - 0.95, 0.07, 0.3);
    cimi.grup.rotation.y = 0.5;
    cimi.sikap = 'diam';
    baki.replaceChildren(...soal.batu.map(buatBatu));
    k.lapisan.dataset.soal = JSON.stringify(soal.kata.suku);
    void k.petunjuk('jembatan.mulai', `kata.${soal.kata.kata}`);
  }

  a.tiapBingkai.push((_, t) => {
    celah.forEach((c, i) => { (c.tanda.material as THREE.MeshBasicMaterial).opacity = 0.62 + Math.sin(t * 3 - i) * 0.2; });
  });

  function buatBatu(suku: string): HTMLElement {
    const b = el('button', { type: 'button', kelas: 'batu', 'data-suku': suku }, suku.toUpperCase());
    let awal: { id: number; x: number; y: number } | null = null;
    b.addEventListener('pointerdown', (e) => {
      if (awal || b.disabled) return;
      awal = { id: e.pointerId, x: e.clientX, y: e.clientY };
      b.setPointerCapture(e.pointerId);
      b.classList.add('diseret');
      b.classList.remove('bersinar');
      efek('ketuk');
      void ucap(`suku.${suku}`);
    });
    b.addEventListener('pointermove', (e) => {
      if (awal?.id === e.pointerId) b.style.transform = `translate(${e.clientX - awal.x}px, ${e.clientY - awal.y}px) scale(1.08)`;
    });
    const lepas = (e: PointerEvent) => {
      if (awal?.id !== e.pointerId) return;
      awal = null;
      b.classList.remove('diseret');
      const jatuh = e.type === 'pointerup' ? cariCelah(e.clientX, e.clientY) : -1;
      if (jatuh >= 0) taruh(b, suku, jatuh); else b.style.transform = '';
    };
    b.addEventListener('pointerup', lepas);
    b.addEventListener('pointercancel', lepas);
    return b;
  }

  /** Celah kosong terdekat; jangkauannya longgar untuk jari kecil. */
  function cariCelah(x: number, y: number): number {
    let [terbaik, jarak] = [-1, 110];
    celah.forEach((c, i) => {
      if (c.isi) return;
      const p = a.keLayar(new THREE.Vector3(c.x, -0.5, 0.8));
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < jarak) [terbaik, jarak] = [i, d];
    });
    return terbaik;
  }

  function taruh(b: HTMLButtonElement, suku: string, i: number) {
    const benar = soal.kata.suku[i];
    if (suku !== benar) {
      keliru++;
      b.style.transform = '';
      b.classList.add('goyang');
      b.addEventListener('animationend', () => b.classList.remove('goyang'), { once: true });
      efek('lagi');
      void ucap('jembatan.dengar', `suku.${benar}`);
      if (keliru >= 2) baki.querySelector(`[data-suku="${benar}"]:not(:disabled)`)?.classList.add('bersinar');
      return;
    }
    b.disabled = true;
    b.style.transform = '';
    const c = celah[i];
    c.isi = true;
    c.tanda.visible = false;
    const batu = batu3D(suku);
    batu.position.set(c.x, 0.8, 0);
    grup.add(batu);
    void a.pindah(batu, new THREE.Vector3(c.x, -0.55, 0), 0.3);
    efek('taruh');
    if (celah.every((s) => s.isi)) void menyeberang();
  }

  async function menyeberang() {
    const { kata } = soal;
    k.lapisan.classList.add('terkunci');
    await a.jeda(0.7);
    cimi.sikap = 'jalan';
    cimi.grup.rotation.y = Math.PI / 2;
    for (let i = 0; i < celah.length; i++) {
      await a.pindah(cimi.grup, new THREE.Vector3(celah[i].x, 0.07, 0.3), 0.55, 0.45);
      await a.tunggu(ucap(`suku.${kata.suku[i]}`));
    }
    await a.pindah(cimi.grup, new THREE.Vector3(tepi() + 0.9, 0.07, 0.3), 0.55, 0.45);
    cimi.grup.rotation.y = -0.4;
    cimi.sikap = 'senang';
    efek('benar');
    a.rayakan(new THREE.Vector3(0, 2.4, 0.5));
    await a.tunggu(ucap(`kata.${kata.kata}`, `inggris.${kata.kata}`, pujian()));
    await a.jeda(0.4);
    if (k.selesai(keliru === 0)) soalBaru();
  }

  return { adegan: a, mulai: soalBaru, akhiri: () => undefined };
};
