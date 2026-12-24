import * as THREE from 'three';
import peta from '../isi/peta.json';
import type { Karya, NamaPermainan } from '../inti/data';
import { Adegan } from './adegan';
import { adaBenda, bendaBerwarna } from './benda';
import { bayangan, jala, type Bagian } from './bentuk';
import { Bobo, Cimi, Tito } from './tokoh';

export const TEMPAT = peta.tempat as { id: NamaPermainan; label: string; x: number; z: number }[];
/** Tempat pajangan karya di tepi depan pulau. */
const PAJANGAN = [[-1.5, 3.4], [1.5, 3.4], [0, 3.75], [-2.9, 2.7], [2.9, 2.7], [-3.8, 1.9], [3.8, 1.9], [0, 2.7]];

const pohon = (x: number, z: number, s: number, w: string): Bagian[] => [
  ['tabung', '#a8703f', x, 0.45 * s, z, 0.32 * s, 0.9 * s, 0.32 * s], ['bola', w, x, 1.3 * s, z, 1.5 * s, 1.4 * s, 1.5 * s], ['bola', w, x + 0.45 * s, 1 * s, z + 0.2 * s, 0.9 * s, 0.8 * s, 0.9 * s]];
const cemara = (x: number, z: number, s: number): Bagian[] => [
  ['tabung', '#8a5a34', x, 0.3 * s, z, 0.28 * s, 0.6 * s, 0.28 * s], ['kerucut', '#2f9457', x, 1 * s, z, 1.5 * s, 1.2 * s, 1.5 * s], ['kerucut', '#3fae5a', x, 1.65 * s, z, 1.1 * s, 1.1 * s, 1.1 * s]];

/** Tiga pulau berikutnya, samar di kejauhan dan tertutup awan. */
function jauh(a: Adegan) {
  const isi: [number, number, Bagian[]][] = [
    [-5.4, -10.5, [['bola', '#7fd1c4', 0, 0, 0, 5, 1.6, 4], ['kerucut', '#ffb3a0', 0.8, 1.2, 0, 1, 1.8, 1], ['kerucut', '#ffd9a0', -0.9, 1, 0.4, 0.9, 1.4, 0.9]]],
    [0, -15.5, [['bola', '#e8f6ff', 0, 0, 0, 6, 1.6, 4], ['kerucut', '#bfe3ff', 0, 1.8, 0, 1.6, 3, 1.6], ['kerucut', '#d6eeff', -1.4, 1.2, 0, 1.1, 2, 1.1], ['kerucut', '#d6eeff', 1.4, 1.2, 0, 1.1, 2, 1.1]]],
    [5.6, -10.5, [['bola', '#c9d7a8', 0, 0, 0, 5, 1.6, 4], ['kotak', '#ffcf8a', -0.7, 1.2, 0, 0.9, 1.8, 0.9], ['kotak', '#ff9fae', 0.5, 1.5, 0, 0.9, 2.4, 0.9], ['kotak', '#a6c4ff', 1.5, 1, 0, 0.8, 1.4, 0.8]]],
  ];
  return isi.map(([x, z, b], i) => {
    const g = new THREE.Group();
    const pulau = jala(b);
    const bahan = pulau.material as THREE.MeshLambertMaterial;
    bahan.transparent = true;
    bahan.opacity = 0.55;
    const awan = jala([['bola', '#ffffff', -1.2, 0.9, 1.6, 2, 1.1, 1.2], ['bola', '#ffffff', 0, 1.2, 1.7, 2.4, 1.6, 1.4], ['bola', '#ffffff', 1.3, 0.85, 1.6, 2, 1, 1.2]]);
    g.add(pulau, awan);
    g.position.set(x, -0.8, z);
    a.tiapBingkai.push((_, t) => { awan.position.x = Math.sin(t * 0.4 + i * 2) * 0.35; });
    a.scene.add(g);
    return g;
  });
}

export class Pulau extends Adegan {
  readonly cimi = new Cimi();
  readonly tanah = new THREE.Group();
  readonly awan: THREE.Object3D[];
  berputar = false;
  private cincin: THREE.Mesh[];

  constructor(karya: readonly Karya[]) {
    super();
    this.bingkai = { arah: [0, 0.66, 0.8], sasaran: [0, 0.3, -0.6], lebar: 12.6, tinggi: 13, atas: 0.08, bawah: 0.06 };
    const laut = new THREE.Mesh(new THREE.CircleGeometry(70, 48), this.laut);
    laut.rotation.x = -Math.PI / 2;
    laut.position.y = -0.85;
    const buih = new THREE.Mesh(new THREE.RingGeometry(5.15, 5.6, 56), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 }));
    buih.rotation.x = -Math.PI / 2;
    buih.position.y = -0.83;
    this.scene.add(laut, buih, this.tanah);
    this.awan = jauh(this);

    const alam: Bagian[] = [
      ['cakram', '#ffe2a0', 0, -0.6, 0, 10.6, 1, 10.6], ['cakram', '#7ed36b', 0, -0.13, 0, 9.4, 0.26, 9.4],
      // Jembatan: sungai kecil dan papan
      ['kotak', '#5cc8ee', -2.6, -0.02, 0.7, 0.9, 0.08, 2.1], ['kotak', '#c08a52', -3.3, 0.14, 0.7, 0.5, 0.2, 0.9], ['kotak', '#aeb9c7', -2.6, 0.16, 0.7, 0.42, 0.24, 0.8], ['kotak', '#c08a52', -1.9, 0.14, 0.7, 0.5, 0.2, 0.9],
      // Pesta buah: tikar dan pohon berbuah
      ['kotak', '#ff9cc0', 0.6, 0.02, -1.9, 1.7, 0.06, 1.1], ...pohon(1.5, -3, 1.1, '#48b562'),
      ...[[1.1, 1.2, -2.3], [1.7, 1.7, -2.3], [2, 1.1, -2.4], [1.3, 1.9, -2.5]].map(([x, y, z]): Bagian => ['bola', '#ef4b4b', x, y, z, 0.26, 0.26, 0.26]),
      ['cawan', '#c08a52', 1, 0.22, -1.8, 0.6, 0.36, 0.6], ['bola', '#ff9434', 0.9, 0.42, -1.75, 0.26, 0.26, 0.26], ['bola', '#ef4b4b', 1.1, 0.42, -1.85, 0.26, 0.26, 0.26],
      // Lintasan Tito
      ...[0, 1, 2, 3, 4, 5].map((i): Bagian => ['kotak', i % 2 ? '#fff1d0' : '#f7c873', 2.3 + (i % 3) * 0.62, 0.02, 0.75 + Math.floor(i / 3) * 0.62, 0.58, 0.08, 0.58]), ['bintang', '#ffd23f', 3.54, 0.5, 0.75, 0.6, 0.6, 0.2],
      ...pohon(-3.6, -1.6, 0.95, '#58c26b'), ...pohon(-2.4, -3.1, 1.15, '#ff8fab'), ...pohon(-0.9, -3.8, 0.9, '#58c26b'), ...pohon(3.3, -1.9, 1, '#ffb04d'), ...pohon(-1.5, -1.9, 0.7, '#ffb04d'),
      ...cemara(-3.2, -2.5, 0.9), ...cemara(2.7, -2.9, 1), ...cemara(-4.1, -0.5, 0.8), ...cemara(4, -0.7, 0.85), ...cemara(0.2, -4.2, 0.9),
      ...[[-1.2, -0.9], [1.3, -0.4], [-0.9, 2.1], [2, 2.4], [-2.2, 2.6], [0.7, 2.9], [-3.3, 1.9], [3.9, 0.2]].flatMap(([x, z], i): Bagian[] => [
        ['bola', ['#ff86b3', '#ffffff', '#ffd23f', '#b892ff'][i % 4], x, 0.12, z, 0.24, 0.14, 0.24], ['bola', '#ffd23f', x, 0.19, z, 0.1, 0.08, 0.1]]),
    ];
    this.tanah.add(jala(alam));

    const bobo = new Bobo();
    bobo.grup.position.set(-0.35, 0.02, -2.3);
    bobo.grup.scale.setScalar(0.62);
    const tito = new Tito();
    tito.grup.position.set(2.3, 0.08, 1.37);
    tito.grup.rotation.y = 0.5;
    tito.grup.scale.setScalar(0.72);
    this.cimi.grup.position.set(0, 0, 1.2);
    this.tanah.add(bobo.grup, tito.grup, this.cimi.grup);
    this.tiapBingkai.push((dt) => { bobo.perbarui(dt); tito.perbarui(dt); this.cimi.perbarui(dt); });

    this.cincin = TEMPAT.map(({ x, z }) => {
      const c = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.38, 40), new THREE.MeshBasicMaterial({ color: 0xfff6b0, transparent: true, depthWrite: false }));
      c.rotation.x = -Math.PI / 2;
      c.position.set(x, 0.07, z);
      this.tanah.add(c);
      return c;
    });

    karya.filter((k) => adaBenda(k.benda)).slice(-PAJANGAN.length).forEach((k, i) => {
      const [x, z] = PAJANGAN[i];
      const m = bendaBerwarna(k.benda, k.warna);
      m.scale.setScalar(0.42);
      m.position.set(x, 0.12, z);
      m.rotation.y = x * -0.12;
      this.tanah.add(m, bayangan(x, z, 1.05, 0.015));
      this.tiapBingkai.push((_, t) => { m.rotation.y = x * -0.12 + Math.sin(t * 0.8 + i) * 0.25; });
    });

    this.tiapBingkai.push((dt, t) => {
      this.cincin.forEach((c, i) => {
        const p = (Math.sin(t * 2 + i * 2) + 1) / 2;
        c.scale.setScalar(0.95 + p * 0.12);
        (c.material as THREE.MeshBasicMaterial).opacity = 0.35 + p * 0.55;
      });
      buih.scale.setScalar(1 + Math.sin(t * 1.1) * 0.025);
      if (this.berputar) this.tanah.rotation.y += dt * 0.12;
    });
    this.saatGeser = (dx) => { this.tanah.rotation.y += dx * 0.008; };
  }

  posisi(id: NamaPermainan, tinggi = 0): THREE.Vector3 {
    const t = TEMPAT.find((p) => p.id === id)!;
    return this.tanah.localToWorld(new THREE.Vector3(t.x, tinggi, t.z));
  }
  async jalanKe(id: NamaPermainan) {
    const t = TEMPAT.find((p) => p.id === id)!;
    const { cimi } = this;
    const ke = new THREE.Vector3(t.x, 0, t.z).lerp(cimi.grup.position, 0.3);
    cimi.hadap(t.x, t.z);
    cimi.sikap = 'jalan';
    await this.pindah(cimi.grup, ke, 0.8);
    cimi.sikap = 'senang';
    await this.jeda(0.35);
  }
}
