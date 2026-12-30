import * as THREE from 'three';
import type { NamaTokoh } from '../inti/nama';
import { bayangan, jala, type Bagian, type Bentuk } from './bentuk';

const H = '#2b2b38';
const O = '#ff9a3c';
const OT = '#e87a1e';
const K = '#fff1dc';
/** Mulut tersenyum, atau melengkung ke bawah untuk permainan tentang perasaan. */
const mulut = (w: string, y: number, z: number, l: number, t: number, murung: boolean): Bagian => ['lengkung', w, 0, murung ? y - t * 0.35 : y, z, l, t, l, 0, 0, murung ? 0 : 180];
const dua = (f: (s: 1 | -1) => Bagian): Bagian[] => [f(1), f(-1)];

/** Tokoh berdiri di y = 0 dan menghadap +z. */
export abstract class Tokoh {
  readonly grup = new THREE.Group();
  protected badan = new THREE.Group();
  sikap: 'diam' | 'jalan' | 'senang' | 'tidur' = 'diam';
  protected t = Math.random() * 9;
  constructor() { this.grup.add(this.badan); }
  protected engsel(bagian: Bagian[], x: number, y: number, z: number, induk: THREE.Object3D = this.badan): THREE.Mesh {
    const m = jala(bagian);
    m.position.set(x, y, z);
    induk.add(m);
    return m;
  }
  hadap(x: number, z: number) { this.grup.rotation.y = Math.atan2(x - this.grup.position.x, z - this.grup.position.z); }
  abstract perbarui(dt: number): void;
}

/** Cimi, kucing penemu: oranye, kacamata bulat, tas perkakas. */
export class Cimi extends Tokoh {
  private kepala: THREE.Mesh;
  private ekor: THREE.Mesh;
  private kaki: THREE.Mesh[];
  private tangan: THREE.Mesh[];
  private kelopak: THREE.Mesh;
  constructor(murung = false) {
    super();
    this.grup.add(bayangan(0, 0, 1));
    this.engsel([['bola', O, 0, 0.55, 0, 0.72, 0.8, 0.62], ['bola', K, 0, 0.5, 0.15, 0.46, 0.56, 0.4],
      ['kotak', '#2f8f83', 0.36, 0.42, 0.06, 0.2, 0.3, 0.36], ['kotak', '#ffd23f', 0.46, 0.44, 0.06, 0.05, 0.09, 0.14],
      ['kotak', '#2f8f83', 0.02, 0.62, 0.02, 0.09, 0.95, 0.66, 0, 0, 42], ['tabung', '#a9b4c2', 0.36, 0.66, 0.02, 0.06, 0.26, 0.06], ['donat', '#a9b4c2', 0.36, 0.83, 0.02, 0.18, 0.18, 0.4]], 0, 0, 0);
    this.kepala = this.engsel([['bola', O, 0, 0.36, 0, 1.12, 0.92, 0.94], ['bola', K, 0, 0.2, 0.32, 0.56, 0.38, 0.36],
      ...dua((s) => ['kerucut', O, s * 0.36, 0.84, 0, 0.36, 0.44, 0.26, 0, 0, s * -16]), ...dua((s) => ['kerucut', '#ffb3c4', s * 0.36, 0.82, 0.07, 0.2, 0.3, 0.18, 0, 0, s * -16]),
      ...dua((s) => ['bola', '#ffffff', s * 0.24, 0.4, 0.38, 0.32, 0.34, 0.16]), ...dua((s) => ['bola', H, s * 0.23, 0.39, 0.45, 0.17, 0.22, 0.1]), ...dua((s) => ['bola', '#ffffff', s * 0.23 + 0.04, 0.45, 0.5, 0.06, 0.07, 0.03]),
      ...dua((s) => ['donat', '#7b4dd6', s * 0.25, 0.4, 0.47, 0.48, 0.48, 0.42]), ['kotak', '#7b4dd6', 0, 0.42, 0.49, 0.1, 0.06, 0.06],
      ['bola', '#ff7f98', 0, 0.25, 0.51, 0.12, 0.08, 0.07], ...[-0.16, 0, 0.16].map((x): Bagian => ['kotak', OT, x, 0.76, 0.18, 0.07, 0.1, 0.26, 38]), ...(murung ? [mulut('#8c3f3a', 0.16, 0.5, 0.2, 0.14, true)] : [])], 0, 0.88, 0);
    this.kelopak = this.engsel(dua((s) => ['bola', OT, s * 0.24, 0.4, 0.42, 0.36, 0.36, 0.18]), 0, 0, 0, this.kepala);
    this.kelopak.visible = false;
    this.ekor = this.engsel([['tabung', O, 0, 0.22, -0.12, 0.15, 0.5, 0.15, -28], ['bola', K, 0, 0.48, -0.25, 0.2, 0.26, 0.2, -28]], 0, 0.35, -0.24);
    this.kaki = [1, -1].map((s) => this.engsel([['bola', O, 0, -0.08, 0, 0.24, 0.3, 0.26], ['bola', K, 0, -0.17, 0.07, 0.24, 0.16, 0.34]], s * 0.18, 0.25, 0));
    this.tangan = [1, -1].map((s) => this.engsel([['bola', O, 0, -0.16, 0, 0.18, 0.42, 0.18], ['bola', K, 0, -0.33, 0.02, 0.2, 0.18, 0.2]], s * 0.33, 0.78, 0.05));
  }
  perbarui(dt: number) {
    this.t += dt;
    const { t, sikap } = this;
    const jalan = sikap === 'jalan' ? Math.sin(t * 11) : 0;
    const senang = sikap === 'senang';
    const tidur = sikap === 'tidur';
    this.kaki.forEach((k, i) => { k.rotation.x = jalan * (i ? 0.8 : -0.8); });
    this.tangan.forEach((k, i) => {
      const s = i ? -1 : 1;
      k.rotation.x = jalan * -0.7 * s;
      k.rotation.z = senang ? s * (2.5 + Math.sin(t * 12) * 0.3) : s * 0.25;
    });
    this.badan.position.y = senang ? Math.abs(Math.sin(t * 7)) * 0.35 : Math.abs(jalan) * 0.06;
    this.badan.scale.y = 1 + Math.sin(t * (tidur ? 1.3 : 2.4)) * 0.018;
    this.badan.rotation.x = tidur ? 0.12 : 0;
    this.kepala.rotation.z = tidur ? 0.28 : Math.sin(t * 1.1) * 0.06;
    this.kepala.rotation.x = tidur ? 0.3 : 0;
    this.ekor.rotation.z = Math.sin(t * (tidur ? 0.8 : 3)) * 0.4;
    this.kelopak.visible = tidur || t % 3.4 < 0.13;
  }
}

/** Tito, mobil kayu buatan Cimi: lampu bulat jadi mata, kunci putar di punggung. */
export class Tito extends Tokoh {
  private roda: THREE.Mesh[];
  private kunci: THREE.Mesh;
  constructor() {
    super();
    const [Y, T] = ['#e3b071', '#bd8449'];
    this.grup.add(bayangan(0, 0, 1.15));
    this.engsel([['kotak', Y, 0, 0.36, 0, 0.72, 0.34, 1.05], ['kotak', T, 0, 0.28, 0, 0.76, 0.08, 1.09], ['kotak', '#35b8a6', 0, 0.68, -0.12, 0.58, 0.36, 0.52], ['kotak', '#ff7a59', 0, 0.88, -0.12, 0.7, 0.09, 0.64],
      ['kotak', '#d6f3ff', 0, 0.7, 0.13, 0.44, 0.22, 0.05], ...dua((s) => ['bola', '#ffffff', s * 0.2, 0.5, 0.5, 0.28, 0.3, 0.2]), ...dua((s) => ['bola', H, s * 0.19, 0.5, 0.59, 0.13, 0.16, 0.07]),
      ['lengkung', '#7a4a28', 0, 0.34, 0.53, 0.24, 0.18, 0.3, 0, 0, 180]], 0, 0, 0);
    this.roda = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, z]) => this.engsel([['tabung', '#ff7a59', 0, 0, 0, 0.36, 0.14, 0.36, 0, 0, 90], ['kotak', '#ffe9c4', 0, 0, 0, 0.17, 0.26, 0.07]], x * 0.38, 0.18, z * 0.32));
    this.kunci = this.engsel([['tabung', '#a9b4c2', 0, 0, 0.08, 0.07, 0.22, 0.07, 90], ...dua((s) => ['donat', '#ffd23f', s * 0.12, 0, -0.04, 0.26, 0.26, 0.5])], 0, 0.52, -0.62);
  }
  perbarui(dt: number) {
    this.t += dt;
    const jalan = this.sikap === 'jalan';
    if (jalan) this.roda.forEach((r) => { r.rotation.x += dt * 9; });
    this.kunci.rotation.z += dt * (jalan ? 7 : 0.8);
    this.badan.position.y = this.sikap === 'senang' ? Math.abs(Math.sin(this.t * 8)) * 0.3 : Math.sin(this.t * (jalan ? 24 : 3)) * 0.012;
    this.badan.rotation.z = this.sikap === 'senang' ? Math.sin(this.t * 8) * 0.12 : 0;
  }
}

/** Baut, robot kecil buatan Cimi di Pulau Penemu: badan bulat, wajah layar, puncak kepala yang membedakan tiap robot. */
export class Baut extends Tokoh {
  private kepala: THREE.Mesh;
  private tangan: THREE.Mesh[];
  private roda: THREE.Mesh;
  constructor(warna = '#35b8a6', puncak: Bentuk = 'bola', hias = '#ffd23f', murung = false) {
    super();
    const [P, A] = ['#fff6e6', '#8b98ab'];
    this.grup.add(bayangan(0, 0, 1));
    this.engsel([['bola', warna, 0, 0.62, 0, 0.82, 0.78, 0.74], ['bola', P, 0, 0.62, 0.2, 0.5, 0.48, 0.42], ['bintang', hias, 0, 0.62, 0.42, 0.24, 0.24, 0.08], ['tabung', A, 0, 0.96, 0, 0.3, 0.12, 0.3]], 0, 0, 0);
    this.kepala = this.engsel([['kotak', warna, 0, 0.32, 0, 0.96, 0.62, 0.72], ['kotak', '#26324d', 0, 0.32, 0.33, 0.76, 0.44, 0.12],
      ...dua((s) => ['bola', '#8ff3ff', s * 0.18, 0.36, 0.4, 0.15, 0.2, 0.06]), mulut('#8ff3ff', 0.24, 0.4, 0.2, 0.14, murung),
      ...dua((s) => ['tabung', A, s * 0.52, 0.32, 0, 0.26, 0.12, 0.26, 0, 0, 90]), ['tonjol', A, 0, 0.7, 0, 0.07, 0.2, 0.07], [puncak, hias, 0, 0.92, 0, 0.34, 0.34, 0.24]], 0, 0.98, 0);
    this.tangan = [1, -1].map((s) => this.engsel([['tonjol', A, 0, -0.14, 0, 0.12, 0.3, 0.12], ['bola', warna, 0, -0.32, 0, 0.24, 0.22, 0.24]], s * 0.42, 0.78, 0.04));
    this.roda = this.engsel([['tabung', '#3b4a6b', 0, 0, 0, 0.36, 0.42, 0.36, 0, 0, 90], ['kotak', hias, 0, 0, 0, 0.44, 0.1, 0.24]], 0, 0.18, 0);
  }
  perbarui(dt: number) {
    this.t += dt;
    const { t, sikap } = this;
    const senang = sikap === 'senang';
    if (sikap === 'jalan') this.roda.rotation.x += dt * 9;
    this.badan.position.y = senang ? Math.abs(Math.sin(t * 7)) * 0.28 : Math.sin(t * 2.6) * 0.015;
    this.kepala.rotation.z = Math.sin(t * (senang ? 7 : 1.1)) * (senang ? 0.12 : 0.05);
    this.tangan.forEach((k, i) => { k.rotation.z = (i ? -1 : 1) * (senang ? 2.4 + Math.sin(t * 11) * 0.3 : 0.35 + Math.sin(t * 1.7) * 0.06); });
  }
}

/** Wawo, walrus penjaga lentera: kulit ungu kakao, topi rajut kuning, syal belang. */
export class Wawo extends Tokoh {
  private kepala: THREE.Mesh;
  private sirip: THREE.Mesh[];
  private lentera: THREE.Mesh;
  constructor(murung = false) {
    super();
    const [B, P, S] = ['#9a7fa6', '#f6e3dc', '#f0705a'];
    this.grup.add(bayangan(0, 0, 1.7));
    this.engsel([['bola', B, 0, 0.72, 0, 1.4, 1.5, 1.25], ['bola', P, 0, 0.62, 0.22, 1, 1.12, 0.94], ['bola', B, 0, 0.26, -0.65, 0.8, 0.44, 0.9],
      ...dua((s) => ['bola', B, s * 0.3, 0.16, -1.05, 0.42, 0.16, 0.5, 0, s * 30]), ...dua((s) => ['bola', B, s * 0.42, 0.13, 0.5, 0.5, 0.22, 0.6, 0, s * 20]),
      ['donat', S, 0, 1.26, 0.02, 1.2, 1.15, 1.6, 90], ['kotak', S, 0.36, 0.98, 0.55, 0.24, 0.5, 0.1, -8], ['kotak', '#fff1dc', 0.36, 0.92, 0.58, 0.25, 0.1, 0.1, -8]], 0, 0, 0);
    this.kepala = this.engsel([['bola', B, 0, 0.42, 0, 1.16, 1, 1.02], ...dua((s) => ['bola', P, s * 0.19, 0.25, 0.44, 0.46, 0.4, 0.36]), ['bola', H, 0, 0.44, 0.56, 0.22, 0.15, 0.14],
      ...dua((s) => ['kerucut', '#ffffff', s * 0.16, 0.02, 0.52, 0.12, 0.26, 0.1, 180]), ...dua((s) => ['bola', B, s * 0.24, 0.17, 0.61, 0.05, 0.05, 0.04]), ...dua((s) => ['bola', B, s * 0.32, 0.27, 0.58, 0.05, 0.05, 0.04]),
      ...dua((s) => ['bola', '#ffffff', s * 0.29, 0.56, 0.4, 0.2, 0.23, 0.12]), ...dua((s) => ['bola', H, s * 0.28, 0.55, 0.46, 0.13, 0.16, 0.07]), ...dua((s) => ['bola', '#f2a3b0', s * 0.43, 0.36, 0.33, 0.2, 0.13, 0.12]),
      ['kubah', '#f2b632', 0, 0.66, -0.03, 1.08, 0.95, 1], ['donat', '#fff1dc', 0, 0.7, -0.03, 1.14, 1.08, 1.2, 82], ['bola', '#2f9c8f', 0, 1.18, -0.03, 0.32, 0.32, 0.32],
      // Mulutnya tertutup kumis, jadi sedihnya terlihat dari kelopak mata yang turun.
      ...(murung ? [...dua((s) => ['kotak', B, s * 0.3, 0.655, 0.46, 0.3, 0.13, 0.16, 0, 0, s * -24]), mulut('#7a3a4a', 0.1, 0.6, 0.18, 0.13, true)] : [])], 0, 1.3, 0.05);
    this.sirip = [1, -1].map((s) => this.engsel([['bola', B, 0, -0.32, 0, 0.3, 0.8, 0.42]], s * 0.62, 1.1, 0.12));
    this.lentera = this.engsel([['donat', '#8a5a34', 0, 0.05, 0, 0.2, 0.2, 0.4], ['tabung', '#8a5a34', 0, -0.08, 0, 0.3, 0.07, 0.3], ['bola', '#ffd873', 0, -0.27, 0, 0.36, 0.38, 0.36], ['tabung', '#8a5a34', 0, -0.47, 0, 0.26, 0.06, 0.26]], 0, -0.7, 0.16, this.sirip[1]);
  }
  perbarui(dt: number) {
    this.t += dt;
    const senang = this.sikap === 'senang';
    this.badan.position.y = senang ? Math.abs(Math.sin(this.t * 6)) * 0.2 : 0;
    this.badan.rotation.z = Math.sin(this.t * (senang ? 6 : 1.2)) * (senang ? 0.08 : 0.025);
    this.kepala.rotation.z = Math.sin(this.t * 0.9 + 1) * 0.06;
    this.sirip.forEach((k, i) => { k.rotation.z = (i ? -1 : 1) * (senang ? 2 + Math.sin(this.t * 11) * 0.3 : 0.5 + Math.sin(this.t * 1.7) * 0.06); });
    this.lentera.rotation.z = -this.sirip[1].rotation.z; // lentera selalu tegak
  }
}

/** Kakak beradik Lila (Pulau Hutan) dan Nuri (Pulau Salju): anak desa biasa yang terampil, bukan putri dan tanpa sihir. */
abstract class Saudari extends Tokoh {
  protected abstract kepala: THREE.Mesh;
  protected abstract tangan: THREE.Mesh[];
  protected lincah = 1;
  perbarui(dt: number) {
    this.t += dt;
    const senang = this.sikap === 'senang';
    this.badan.position.y = senang ? Math.abs(Math.sin(this.t * 7)) * 0.28 : 0;
    this.badan.rotation.z = Math.sin(this.t * 1.3 * this.lincah) * 0.03 * this.lincah;
    this.kepala.rotation.z = Math.sin(this.t * this.lincah) * 0.06;
    this.tangan.forEach((k, i) => { k.rotation.z = (i ? -1 : 1) * (senang ? 2.5 + Math.sin(this.t * 11) * 0.3 : 0.3 + Math.sin(this.t * 1.8 * this.lincah) * 0.06); });
  }
}
const wajah = (kulit: string, murung: boolean): Bagian[] => [['bola', kulit, 0, 0.4, 0, 0.92, 0.88, 0.84],
  ...dua((s) => ['bola', H, s * 0.18, 0.4, 0.4, 0.11, 0.15, 0.07]), ...dua((s) => ['bola', '#ffffff', s * 0.18 + 0.025, 0.44, 0.435, 0.04, 0.045, 0.02]),
  ...dua((s) => ['bola', '#e88f7e', s * 0.29, 0.27, 0.33, 0.15, 0.09, 0.08]), mulut('#8c3f3a', 0.26, 0.39, 0.2, 0.15, murung)];

/** Lila, sang kakak penyuka buah. */
export class Lila extends Saudari {
  protected kepala: THREE.Mesh;
  protected tangan: THREE.Mesh[];
  constructor(murung = false) {
    super();
    const [M, E, R, U] = ['#fffaf2', '#f2b632', '#26232f', '#5b3a78'];
    this.grup.add(bayangan(0, 0, 1.1));
    this.engsel([['cawan', M, 0, 0.72, 0, 0.98, 0.95, 0.84, 180], ['bola', M, 0, 1.12, 0, 0.72, 0.4, 0.62], ['tabung', U, 0, 0.29, 0, 1.0, 0.13, 0.86], ['tabung', U, 0, 0.98, 0, 0.8, 0.08, 0.69], ['donat', U, 0, 1.24, 0, 0.72, 0.68, 1.5, 90],
      ...[[0, 0.78], [-0.22, 0.72], [0.22, 0.72], [-0.14, 0.5], [0.14, 0.5]].map(([x, y]): Bagian => ['bola', E, x, y, 0.4 + (0.95 - y) * 0.09, 0.1, 0.14, 0.06]),
      ...dua((s) => ['bola', '#6e4a30', s * 0.2, 0.1, 0.06, 0.28, 0.22, 0.4])], 0, 0, 0);
    this.kepala = this.engsel([...wajah('#c98f64', murung), ['bola', R, 0, 0.5, -0.1, 1.06, 0.96, 0.9], ...dua((s) => ['bola', R, s * 0.42, 0.26, -0.02, 0.26, 0.6, 0.5]),
      ['kotak', R, 0, 0.67, 0.3, 0.72, 0.2, 0.26, -18], ...dua((s) => ['bola', '#3fae9c', s * 0.5, 0.36, 0.06, 0.2, 0.26, 0.26]), ['lengkung', '#3fae9c', 0, 0.42, 0.02, 1.24, 1.32, 0.9]], 0, 1.24, 0);
    this.tangan = [1, -1].map((s) => this.engsel([['bola', M, 0, -0.18, 0, 0.24, 0.52, 0.26], ['bola', E, 0, -0.44, 0.02, 0.25, 0.26, 0.25]], s * 0.36, 1.12, 0.04));
  }
}

/** Nuri, sang adik peluncur. */
export class Nuri extends Saudari {
  protected kepala: THREE.Mesh;
  protected tangan: THREE.Mesh[];
  protected lincah = 1.8;
  constructor(murung = false) {
    super();
    const [J, G, R] = ['#f58a3c', '#3f9c5a', '#f6f4fb'];
    this.grup.add(bayangan(0, 0, 1.1));
    this.engsel([['bola', J, 0, 0.94, 0, 0.92, 0.46, 0.8], ['bola', J, 0, 0.7, 0, 0.98, 0.46, 0.86], ['kotak', '#fff1dc', 0, 0.82, 0.38, 0.08, 0.5, 0.12], ['donat', '#fff1dc', 0, 1.14, 0, 0.7, 0.66, 1.6, 90],
      ...dua((s) => ['tabung', '#3b4a6b', s * 0.19, 0.4, 0, 0.28, 0.34, 0.3]), ...dua((s) => ['tabung', G, s * 0.19, 0.2, 0, 0.32, 0.28, 0.34]), ...dua((s) => ['bola', G, s * 0.19, 0.1, 0.1, 0.34, 0.22, 0.46])], 0, 0, 0);
    this.kepala = this.engsel([...wajah('#b87d54', murung), ['bola', R, 0, 0.54, -0.12, 1, 0.9, 0.82], ...[-0.27, 0, 0.27].map((x): Bagian => ['batu', R, x, 0.76 - Math.abs(x) * 0.25, 0.22, 0.34, 0.28, 0.32]),
      ...dua((s) => ['batu', R, s * 0.62, 0.72, -0.08, 0.52, 0.52, 0.5]), ...dua((s) => ['bola', '#ffd23f', s * 0.44, 0.66, -0.06, 0.18, 0.2, 0.2])], 0, 1.14, 0);
    this.tangan = [1, -1].map((s) => this.engsel([['bola', J, 0, -0.17, 0, 0.3, 0.46, 0.32], ['bola', G, 0, -0.42, 0.02, 0.23, 0.24, 0.24]], s * 0.4, 1.02, 0.04));
  }
}

/** Gugu, gurita kecil penjaga pantai di Pulau Laut: kulit koral, topi jerami berpita toska, dan tas jaring berisi botol. */
export class Gugu extends Tokoh {
  private kepala: THREE.Mesh;
  private kaki: THREE.Mesh[];
  private tangan: THREE.Mesh[];
  constructor(murung = false) {
    super();
    const [G, P, S] = ['#ff8a7a', '#ffd9c9', '#e8695f'];
    this.grup.add(bayangan(0, 0, 1.5));
    this.engsel([['bola', G, 0, 0.5, 0, 0.86, 0.66, 0.8], ['donat', '#2fb3a4', 0, 0.68, 0, 0.84, 0.8, 0.9, 90], ['bintang', '#ffd23f', 0, 0.6, 0.43, 0.24, 0.24, 0.1]], 0, 0, 0);
    this.kaki = [-65, -22, 22, 65, 130, -130].map((s) => {
      const m = this.engsel([['bola', G, 0, -0.14, 0.26, 0.3, 0.3, 0.72, 24], ['bola', G, 0, -0.26, 0.58, 0.24, 0.2, 0.36], ['bola', P, 0, -0.17, 0.72, 0.14, 0.12, 0.1]], 0, 0.36, 0);
      m.rotation.y = s * (Math.PI / 180);
      return m;
    });
    this.kepala = this.engsel([['bola', G, 0, 0.46, -0.02, 1.16, 1.12, 1.04], ...dua((s) => ['bola', '#ffffff', s * 0.23, 0.46, 0.42, 0.28, 0.34, 0.18]), ...dua((s) => ['bola', H, s * 0.22, 0.45, 0.5, 0.16, 0.21, 0.09]), ...dua((s) => ['bola', '#ffffff', s * 0.22 + 0.03, 0.5, 0.545, 0.05, 0.06, 0.03]),
      ...dua((s) => ['bola', S, s * 0.4, 0.27, 0.34, 0.18, 0.11, 0.1]), mulut('#8c3f3a', 0.27, 0.46, 0.24, 0.17, murung),
      ['bola', S, -0.4, 0.72, 0.24, 0.13, 0.13, 0.08], ['bola', S, 0.46, 0.62, 0.14, 0.1, 0.1, 0.1],
      ['tabung', '#f6d27a', 0, 0.88, -0.06, 1.5, 0.08, 1.42, -8], ['kubah', '#f6d27a', 0, 0.9, -0.08, 0.9, 0.86, 0.86, -8], ['tabung', '#2fb3a4', 0, 0.97, -0.08, 0.92, 0.12, 0.88, -8]], 0, 0.72, 0);
    this.tangan = [1, -1].map((s) => this.engsel([['bola', G, 0, -0.2, 0, 0.24, 0.52, 0.26], ['bola', G, 0, -0.45, 0.06, 0.22, 0.24, 0.24], ['bola', P, 0, -0.5, 0.15, 0.13, 0.13, 0.08]], s * 0.4, 0.66, 0.08));
  }
  perbarui(dt: number) {
    this.t += dt;
    const { t } = this;
    const senang = this.sikap === 'senang';
    this.badan.position.y = senang ? Math.abs(Math.sin(t * 7)) * 0.26 : 0;
    this.badan.scale.y = 1 + Math.sin(t * 2.1) * 0.02;
    this.kepala.rotation.z = Math.sin(t * (senang ? 6 : 1.1)) * 0.07;
    this.kaki.forEach((k, i) => { k.rotation.x = Math.sin(t * (senang ? 9 : 1.6) + i * 1.3) * (senang ? 0.2 : 0.07); });
    this.tangan.forEach((k, i) => { k.rotation.z = (i ? -1 : 1) * (senang ? 2.4 + Math.sin(t * 11) * 0.35 : 0.55 + Math.sin(t * 1.8 + i) * 0.1); });
  }
}

/** Uti, orang utan sepuh penjaga kebun di Pulau Kebaikan: bulu cokelat kemerahan, selendang ungu, bunga putih di telinga. */
export class Uti extends Saudari {
  protected kepala: THREE.Mesh;
  protected tangan: THREE.Mesh[];
  protected lincah = 0.7;
  constructor(murung = false) {
    super();
    const [B, T, P, S] = ['#c4683a', '#a34f2a', '#f0c8a4', '#a98be0'];
    this.grup.add(bayangan(0, 0, 1.4));
    this.engsel([['bola', B, 0, 0.72, 0, 1.2, 1.26, 1.06], ['bola', P, 0, 0.6, 0.24, 0.76, 0.8, 0.66], ...dua((s) => ['bola', T, s * 0.34, 0.13, 0.24, 0.46, 0.28, 0.6, 0, s * 18]),
      ['donat', S, 0, 1.14, 0.02, 1.04, 0.98, 2, 90], ['kerucut', S, 0, 0.9, -0.42, 0.9, 0.7, 0.3, 192], ...dua((s) => ['kotak', S, s * 0.13, 0.92, 0.5, 0.17, 0.44, 0.08, -10, 0, s * 14]), ['bola', '#ffd23f', 0, 1.1, 0.53, 0.16, 0.16, 0.1]], 0, 0, 0);
    this.kepala = this.engsel([['bola', B, 0, 0.46, -0.04, 1.12, 1.04, 0.98], ...dua((s) => ['bola', P, s * 0.19, 0.54, 0.29, 0.44, 0.46, 0.36]), ['bola', P, 0, 0.26, 0.34, 0.68, 0.46, 0.46],
      ...dua((s) => ['bola', T, s * 0.54, 0.5, 0, 0.2, 0.3, 0.22]), ...dua((s) => ['bola', H, s * 0.19, 0.54, 0.45, 0.13, 0.17, 0.08]), ...dua((s) => ['bola', '#ffffff', s * 0.19 + 0.03, 0.58, 0.485, 0.045, 0.05, 0.02]),
      ...dua((s) => ['bola', T, s * 0.06, 0.38, 0.56, 0.06, 0.05, 0.04]), ...dua((s) => ['bola', '#ee9f86', s * 0.29, 0.33, 0.45, 0.14, 0.09, 0.08]), mulut('#7a3a2c', 0.25, 0.55, 0.26, 0.17, murung),
      ...[-0.18, 0, 0.18].map((x): Bagian => ['kerucut', T, x, 1 - Math.abs(x) * 0.4, -0.04, 0.24, 0.32, 0.24, 0, 0, x * -90]),
      ...[0, 72, 144, 216, 288].map((p): Bagian => ['bola', '#ffffff', 0.47 + Math.cos(p * 0.01745) * 0.12, 0.8 + Math.sin(p * 0.01745) * 0.12, 0.22, 0.15, 0.15, 0.08]), ['bola', '#ffd23f', 0.47, 0.8, 0.27, 0.12, 0.12, 0.08]], 0, 1.16, 0.04);
    this.tangan = [1, -1].map((s) => this.engsel([['bola', B, 0, -0.3, 0, 0.3, 0.8, 0.32], ['bola', P, 0, -0.68, 0.04, 0.26, 0.26, 0.26]], s * 0.52, 1.08, 0.06));
  }
}

const BUAT: Record<NamaTokoh, (murung: boolean) => Tokoh> = {
  cimi: (m) => new Cimi(m), lila: (m) => new Lila(m), tito: () => new Tito(), wawo: (m) => new Wawo(m), nuri: (m) => new Nuri(m),
  baut: (m) => new Baut(undefined, undefined, undefined, m), gugu: (m) => new Gugu(m), uti: (m) => new Uti(m),
};
export const buatTokoh = (nama: NamaTokoh, murung = false) => BUAT[nama](murung);
