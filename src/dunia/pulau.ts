import * as THREE from 'three';
import peta from '../isi/peta.json';
import type { Karya, NamaPermainan } from '../inti/data';
import { Adegan } from './adegan';
import { adaBenda, bendaBerwarna } from './benda';
import { bayangan, jala, type Bagian } from './bentuk';
import { Bobo, Cimi, Nuri, Lila, Tito, Wawo, type Tokoh } from './tokoh';

export type NamaPulau = 'hutan' | 'salju';
export const TEMPAT = peta.tempat as { id: NamaPermainan; label: string; x: number; z: number; pulau: NamaPulau }[];
/** Tempat pajangan karya di tepi depan pulau. */
const PAJANGAN = [[-1.5, 3.4], [1.5, 3.4], [0, 3.75], [-2.9, 2.7], [2.9, 2.7], [-3.8, 1.9], [3.8, 1.9], [0, 2.7]];

const pohon = (x: number, z: number, s: number, w: string): Bagian[] => [
  ['tabung', '#a8703f', x, 0.45 * s, z, 0.32 * s, 0.9 * s, 0.32 * s], ['bola', w, x, 1.3 * s, z, 1.5 * s, 1.4 * s, 1.5 * s], ['bola', w, x + 0.45 * s, 1 * s, z + 0.2 * s, 0.9 * s, 0.8 * s, 0.9 * s]];
const cemara = (x: number, z: number, s: number): Bagian[] => [
  ['tabung', '#8a5a34', x, 0.3 * s, z, 0.28 * s, 0.6 * s, 0.28 * s], ['kerucut', '#2f9457', x, 1 * s, z, 1.5 * s, 1.2 * s, 1.5 * s], ['kerucut', '#3fae5a', x, 1.65 * s, z, 1.1 * s, 1.1 * s, 1.1 * s]];

const cemaraSalju = (x: number, z: number, s: number): Bagian[] => [...cemara(x, z, s),
  ['kerucut', '#ffffff', x, 1.32 * s, z, 0.98 * s, 0.62 * s, 0.98 * s], ['kerucut', '#ffffff', x, 1.98 * s, z, 0.6 * s, 0.56 * s, 0.6 * s]];
const kristal = (x: number, z: number, s: number, w: string): Bagian[] => [
  ['kerucut', w, x, 0.6 * s, z, 0.5 * s, 1.3 * s, 0.5 * s, 0, 0, 6], ['kerucut', w, x + 0.3 * s, 0.38 * s, z + 0.08, 0.36 * s, 0.8 * s, 0.36 * s, 0, 0, -20], ['kerucut', w, x - 0.28 * s, 0.32 * s, z + 0.1, 0.32 * s, 0.68 * s, 0.32 * s, 0, 0, 24]];
const lampu = (x: number, z: number, w: string): Bagian[] => [
  ['tabung', '#8a5a34', x, 0.55, z, 0.09, 1.1, 0.09], ['tabung', '#8a5a34', x, 1.1, z, 0.32, 0.07, 0.32], ['bola', w, x, 1.32, z, 0.4, 0.42, 0.4], ['kerucut', '#8a5a34', x, 1.58, z, 0.42, 0.2, 0.42]];

const ALAM: Record<NamaPulau, () => Bagian[]> = {
  hutan: () => [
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
  ],
  salju: () => [
    ['cakram', '#d9c9ea', 0, -0.6, 0, 10.6, 1, 10.6], ['cakram', '#fbf7ff', 0, -0.13, 0, 9.4, 0.26, 9.4],
    ['bola', '#ffffff', -2.6, 0, -2.9, 3.4, 1.3, 2], ['bola', '#f3ebfb', 2.5, 0, -3, 3.2, 1.1, 1.8], ['bola', '#ffffff', 0, 0, -3.9, 2.6, 0.9, 1.2],
    // Lentera Pola: tali lampu di antara dua tiang
    ['tabung', '#8a5a34', -3.4, 0.7, 0.1, 0.12, 1.5, 0.12], ['tabung', '#8a5a34', -1.3, 0.7, 0.1, 0.12, 1.5, 0.12], ['kotak', '#8a5a34', -2.35, 1.42, 0.1, 2.3, 0.07, 0.07],
    ['bintang', '#ffcf3f', -3, 1.1, 0.1, 0.5, 0.5, 0.2], ['bola', '#ef5f5f', -2.35, 1.1, 0.1, 0.44, 0.44, 0.44], ['bintang', '#ffcf3f', -1.7, 1.1, 0.1, 0.5, 0.5, 0.2],
    // Es Kejutan: kolam beku dan bongkahan es
    ['cakram', '#a8e6e0', 2.3, 0.01, 0.6, 2.5, 0.06, 2], ['kotak', '#c5f1ec', 1.9, 0.38, 0.2, 0.7, 0.7, 0.7, 0, 15], ['kotak', '#c5f1ec', 2.8, 0.34, 0.35, 0.62, 0.62, 0.62, 0, -20], ['kotak', '#d8f7f3', 2.35, 0.95, 0.2, 0.55, 0.55, 0.55, 0, 35],
    ...cemaraSalju(-3.6, -1.7, 1), ...cemaraSalju(-2.5, -2.6, 1.2), ...cemaraSalju(-1.2, -3.4, 0.95), ...cemaraSalju(1.4, -3.3, 1.05), ...cemaraSalju(2.7, -2.4, 1.15), ...cemaraSalju(3.8, -1.3, 0.9), ...cemaraSalju(-4.1, -0.4, 0.75),
    ...kristal(-0.9, -2.2, 0.9, '#ffb9a3'), ...kristal(1, -2, 0.8, '#a5ead2'), ...kristal(4, 0.1, 0.6, '#cdb2f5'), ...kristal(-3.9, 1.1, 0.6, '#a5ead2'),
    // Papan luncur Nuri
    ['kotak', '#c08a52', 1.5, 0.16, 2.35, 0.36, 0.07, 1], ['kotak', '#f58a3c', 1.36, 0.06, 2.35, 0.06, 0.12, 1.1], ['kotak', '#f58a3c', 1.64, 0.06, 2.35, 0.06, 0.12, 1.1],
    ...lampu(-2.1, 2.7, '#ffcf66'), ...lampu(2.1, 2.7, '#ffcf66'), ...lampu(0.1, -3.1, '#ffcf66'),
  ],
};

const JAUH: Record<NamaPulau | 'laut' | 'kota', Bagian[]> = {
  laut: [['bola', '#7fd1c4', 0, 0, 0, 5, 1.6, 4], ['kerucut', '#ffb3a0', 0.8, 1.2, 0, 1, 1.8, 1], ['kerucut', '#ffd9a0', -0.9, 1, 0.4, 0.9, 1.4, 0.9]],
  kota: [['bola', '#c9d7a8', 0, 0, 0, 5, 1.6, 4], ['kotak', '#ffcf8a', -0.7, 1.2, 0, 0.9, 1.8, 0.9], ['kotak', '#ff9fae', 0.5, 1.5, 0, 0.9, 2.4, 0.9], ['kotak', '#a6c4ff', 1.5, 1, 0, 0.8, 1.4, 0.8]],
  salju: [['bola', '#fbf7ff', 0, 0, 0, 6, 1.6, 4], ...cemaraSalju(-1.5, 0, 0.9), ...cemaraSalju(1.5, -0.2, 1), ...kristal(0, 0.4, 1.3, '#ffb9a3').map((b): Bagian => { const c = [...b] as Bagian; c[3] += 0.6; return c; })],
  hutan: [['bola', '#7ed36b', 0, 0, 0, 6, 1.6, 4], ...pohon(-1.5, 0, 1, '#48b562'), ...pohon(0, -0.3, 1.3, '#ff8fab'), ...pohon(1.5, 0, 1, '#ffb04d')],
};

/** Pulau lain di kejauhan: satu terbuka di tengah, dua lagi samar dan tertutup awan. */
function jauh(a: Adegan, terbuka: NamaPulau) {
  const taruh = (isi: THREE.Object3D[], x: number, z: number) => {
    const g = new THREE.Group();
    g.add(...isi);
    g.position.set(x, -0.8, z);
    a.scene.add(g);
    return g;
  };
  const awan = ([['laut', -5.4], ['kota', 5.6]] as const).map(([nama, x], i) => {
    const pulau = jala(JAUH[nama]);
    const bahan = pulau.material as THREE.MeshLambertMaterial;
    bahan.transparent = true;
    bahan.opacity = 0.55;
    const kabut = jala([['bola', '#ffffff', -1.2, 0.9, 1.6, 2, 1.1, 1.2], ['bola', '#ffffff', 0, 1.2, 1.7, 2.4, 1.6, 1.4], ['bola', '#ffffff', 1.3, 0.85, 1.6, 2, 1, 1.2]]);
    a.tiapBingkai.push((_, t) => { kabut.position.x = Math.sin(t * 0.4 + i * 2) * 0.35; });
    return taruh([pulau, kabut], x, -10.5);
  });
  return { awan, tujuan: taruh([jala(JAUH[terbuka])], 0, -13) };
}

export class Pulau extends Adegan {
  readonly cimi = new Cimi();
  readonly tanah = new THREE.Group();
  readonly awan: THREE.Object3D[];
  /** Pulau di kejauhan yang bisa didatangi. */
  readonly tujuan: THREE.Object3D;
  /** Tokoh yang memperkenalkan diri saat diketuk. */
  readonly penyapa: { tokoh: Tokoh; kunci: string }[] = [];
  berputar = false;
  private cincin: THREE.Mesh[];

  constructor(karya: readonly Karya[], readonly nama: NamaPulau = 'hutan') {
    super();
    this.bingkai = { arah: [0, 0.66, 0.8], sasaran: [0, 0.3, -0.6], lebar: 12.6, tinggi: 13, atas: 0.08, bawah: 0.06 };
    const laut = new THREE.Mesh(new THREE.CircleGeometry(70, 48), this.laut);
    laut.rotation.x = -Math.PI / 2;
    laut.position.y = -0.85;
    const buih = new THREE.Mesh(new THREE.RingGeometry(5.15, 5.6, 56), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 }));
    buih.rotation.x = -Math.PI / 2;
    buih.position.y = -0.83;
    this.scene.add(laut, buih, this.tanah);
    ({ awan: this.awan, tujuan: this.tujuan } = jauh(this, nama === 'hutan' ? 'salju' : 'hutan'));

    this.tanah.add(jala(ALAM[nama]()));

    const warga = nama === 'hutan' ? [new Bobo(), new Tito()] : [new Wawo(), new Lila(), new Nuri()];
    if (nama === 'hutan') {
      const [bobo, tito] = warga;
      bobo.grup.position.set(-0.35, 0.02, -2.3);
      bobo.grup.scale.setScalar(0.62);
      tito.grup.position.set(2.3, 0.08, 1.37);
      tito.grup.rotation.y = 0.5;
      tito.grup.scale.setScalar(0.72);
    } else {
      warga[0].grup.position.set(0, 0.02, -0.9);
      warga[0].grup.scale.setScalar(0.8);
      warga[1].grup.position.set(-0.75, 0, 2.5);
      warga[1].grup.scale.setScalar(0.72);
      warga[2].grup.position.set(0.75, 0, 2.5);
      warga[2].grup.scale.setScalar(0.66);
      this.penyapa.push(...(['wawo', 'lila', 'nuri'] as const).map((n, i) => ({ tokoh: warga[i], kunci: `${n}.halo` })));
    }
    this.cimi.grup.position.set(0, 0, 1.2);
    this.tanah.add(...warga.map((w) => w.grup), this.cimi.grup);
    this.tiapBingkai.push((dt) => { for (const w of [...warga, this.cimi]) w.perbarui(dt); });

    this.cincin = TEMPAT.filter((t) => t.pulau === nama).map(({ x, z }) => {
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
