import * as THREE from 'three';
import { bayangan, jala, type Bagian } from './bentuk';

const H = '#2b2b38';
const O = '#ff9a3c';
const OT = '#e87a1e';
const K = '#fff1dc';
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

/** Cimi, anak kucing penemu: oranye, kacamata bulat, tas perkakas. */
export class Cimi extends Tokoh {
  private kepala: THREE.Mesh;
  private ekor: THREE.Mesh;
  private kaki: THREE.Mesh[];
  private tangan: THREE.Mesh[];
  private kelopak: THREE.Mesh;
  constructor() {
    super();
    this.grup.add(bayangan(0, 0, 1));
    this.engsel([['bola', O, 0, 0.55, 0, 0.72, 0.8, 0.62], ['bola', K, 0, 0.5, 0.15, 0.46, 0.56, 0.4],
      ['kotak', '#2f8f83', 0.36, 0.42, 0.06, 0.2, 0.3, 0.36], ['kotak', '#ffd23f', 0.46, 0.44, 0.06, 0.05, 0.09, 0.14],
      ['kotak', '#2f8f83', 0.02, 0.62, 0.02, 0.09, 0.95, 0.66, 0, 0, 42], ['tabung', '#a9b4c2', 0.36, 0.66, 0.02, 0.06, 0.26, 0.06], ['donat', '#a9b4c2', 0.36, 0.83, 0.02, 0.18, 0.18, 0.4]], 0, 0, 0);
    this.kepala = this.engsel([['bola', O, 0, 0.36, 0, 1.12, 0.92, 0.94], ['bola', K, 0, 0.2, 0.32, 0.56, 0.38, 0.36],
      ...dua((s) => ['kerucut', O, s * 0.36, 0.84, 0, 0.36, 0.44, 0.26, 0, 0, s * -16]), ...dua((s) => ['kerucut', '#ffb3c4', s * 0.36, 0.82, 0.07, 0.2, 0.3, 0.18, 0, 0, s * -16]),
      ...dua((s) => ['bola', '#ffffff', s * 0.24, 0.4, 0.38, 0.32, 0.34, 0.16]), ...dua((s) => ['bola', H, s * 0.23, 0.39, 0.45, 0.17, 0.22, 0.1]), ...dua((s) => ['bola', '#ffffff', s * 0.23 + 0.04, 0.45, 0.5, 0.06, 0.07, 0.03]),
      ...dua((s) => ['donat', '#7b4dd6', s * 0.25, 0.4, 0.47, 0.48, 0.48, 0.42]), ['kotak', '#7b4dd6', 0, 0.42, 0.49, 0.1, 0.06, 0.06],
      ['bola', '#ff7f98', 0, 0.25, 0.51, 0.12, 0.08, 0.07], ...[-0.16, 0, 0.16].map((x): Bagian => ['kotak', OT, x, 0.76, 0.18, 0.07, 0.1, 0.26, 38])], 0, 0.88, 0);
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

/** Bobo, beruang madu yang selalu lapar. */
export class Bobo extends Tokoh {
  private kepala: THREE.Mesh;
  private tangan: THREE.Mesh[];
  constructor() {
    super();
    const [B, M] = ['#4a3a3c', '#e9b77a'];
    this.grup.add(bayangan(0, 0, 1.8));
    this.engsel([['bola', B, 0, 0.85, 0, 1.5, 1.6, 1.3], ['lengkung', '#ffcf66', 0, 1.24, 0.5, 0.85, 0.7, 2.6, -22, 0, 180],
      ...dua((s) => ['bola', B, s * 0.45, 0.2, 0.35, 0.5, 0.42, 0.75]), ...dua((s) => ['bola', M, s * 0.45, 0.2, 0.68, 0.32, 0.28, 0.14])], 0, 0, 0);
    this.kepala = this.engsel([['bola', B, 0, 0.45, 0, 1.2, 1.05, 1.05], ['bola', M, 0, 0.33, 0.38, 0.74, 0.58, 0.5], ['bola', H, 0, 0.45, 0.62, 0.24, 0.17, 0.14],
      ['lengkung', H, 0, 0.29, 0.58, 0.26, 0.2, 0.3, 0, 0, 180], ...dua((s) => ['bola', B, s * 0.48, 0.88, 0, 0.38, 0.38, 0.24]), ...dua((s) => ['bola', M, s * 0.48, 0.88, 0.09, 0.22, 0.22, 0.12]),
      ...dua((s) => ['bola', '#ffffff', s * 0.27, 0.62, 0.43, 0.2, 0.22, 0.12]), ...dua((s) => ['bola', H, s * 0.26, 0.61, 0.49, 0.12, 0.15, 0.07])], 0, 1.45, 0.05);
    this.tangan = [1, -1].map((s) => this.engsel([['bola', B, 0, -0.32, 0, 0.4, 0.9, 0.42]], s * 0.68, 1.25, 0.1));
  }
  perbarui(dt: number) {
    this.t += dt;
    const senang = this.sikap === 'senang';
    this.badan.position.y = senang ? Math.abs(Math.sin(this.t * 6)) * 0.22 : 0;
    this.badan.scale.set(1 + Math.sin(this.t * 2) * 0.012, 1 + Math.sin(this.t * 2) * 0.018, 1);
    this.kepala.rotation.z = Math.sin(this.t * (senang ? 6 : 0.9)) * 0.08;
    this.tangan.forEach((k, i) => { k.rotation.z = (i ? -1 : 1) * (senang ? 2.3 + Math.sin(this.t * 11) * 0.3 : 0.35 + Math.sin(this.t * 1.7) * 0.05); });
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

/** Wawo, anak walrus penjaga lentera: kulit ungu kakao, topi rajut kuning, syal belang. */
export class Wawo extends Tokoh {
  private kepala: THREE.Mesh;
  private sirip: THREE.Mesh[];
  private lentera: THREE.Mesh;
  constructor() {
    super();
    const [B, P, S] = ['#9a7fa6', '#f6e3dc', '#f0705a'];
    this.grup.add(bayangan(0, 0, 1.7));
    this.engsel([['bola', B, 0, 0.72, 0, 1.4, 1.5, 1.25], ['bola', P, 0, 0.62, 0.22, 1, 1.12, 0.94], ['bola', B, 0, 0.26, -0.65, 0.8, 0.44, 0.9],
      ...dua((s) => ['bola', B, s * 0.3, 0.16, -1.05, 0.42, 0.16, 0.5, 0, s * 30]), ...dua((s) => ['bola', B, s * 0.42, 0.13, 0.5, 0.5, 0.22, 0.6, 0, s * 20]),
      ['donat', S, 0, 1.26, 0.02, 1.2, 1.15, 1.6, 90], ['kotak', S, 0.36, 0.98, 0.55, 0.24, 0.5, 0.1, -8], ['kotak', '#fff1dc', 0.36, 0.92, 0.58, 0.25, 0.1, 0.1, -8]], 0, 0, 0);
    this.kepala = this.engsel([['bola', B, 0, 0.42, 0, 1.16, 1, 1.02], ...dua((s) => ['bola', P, s * 0.19, 0.25, 0.44, 0.46, 0.4, 0.36]), ['bola', H, 0, 0.44, 0.56, 0.22, 0.15, 0.14],
      ...dua((s) => ['kerucut', '#ffffff', s * 0.16, 0.02, 0.52, 0.12, 0.26, 0.1, 180]), ...dua((s) => ['bola', B, s * 0.24, 0.17, 0.61, 0.05, 0.05, 0.04]), ...dua((s) => ['bola', B, s * 0.32, 0.27, 0.58, 0.05, 0.05, 0.04]),
      ...dua((s) => ['bola', '#ffffff', s * 0.29, 0.56, 0.4, 0.2, 0.23, 0.12]), ...dua((s) => ['bola', H, s * 0.28, 0.55, 0.46, 0.13, 0.16, 0.07]), ...dua((s) => ['bola', '#f2a3b0', s * 0.43, 0.36, 0.33, 0.2, 0.13, 0.12]),
      ['kubah', '#f2b632', 0, 0.66, -0.03, 1.08, 0.95, 1], ['donat', '#fff1dc', 0, 0.7, -0.03, 1.14, 1.08, 1.2, 82], ['bola', '#2f9c8f', 0, 1.18, -0.03, 0.32, 0.32, 0.32]], 0, 1.3, 0.05);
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
