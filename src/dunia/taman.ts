import * as THREE from 'three';
import type { NamaTokoh } from '../inti/nama';
import { Adegan } from './adegan';
import { jala, type Bagian } from './bentuk';
import { buatTokoh, type Tokoh } from './tokoh';

export type Rasa = 'senang' | 'sedih' | 'takut' | 'marah' | 'malu' | 'bangga';
export const RASA: readonly Rasa[] = ['senang', 'sedih', 'takut', 'marah', 'malu', 'bangga'];

/** Tokoh yang memperlihatkan perasaan lewat raut muka dan gerak badan. */
export class Aktor {
  readonly grup = new THREE.Group();
  rasa: Rasa | 'diam' = 'diam';
  private isi = new THREE.Group();
  private raut: [senyum: Tokoh, murung: Tokoh];
  private t = Math.random() * 5;
  constructor(readonly nama: NamaTokoh) {
    this.raut = [buatTokoh(nama), buatTokoh(nama, true)];
    this.isi.add(...this.raut.map((r) => r.grup));
    this.grup.add(this.isi);
    this.perbarui(0);
  }
  perbarui(dt: number) {
    const { rasa, isi, raut: [senyum, murung] } = this;
    this.t += dt;
    const { t } = this;
    const berat = rasa === 'sedih' || rasa === 'takut' || rasa === 'marah';
    senyum.grup.visible = !berat;
    murung.grup.visible = berat;
    senyum.sikap = rasa === 'senang' ? 'senang' : 'diam';
    (berat ? murung : senyum).perbarui(dt);
    const laju = Math.min(1, dt * 6);
    isi.rotation.x += ((rasa === 'sedih' ? 0.2 : rasa === 'malu' ? 0.26 : rasa === 'takut' ? -0.1 : rasa === 'bangga' ? -0.16 : 0) - isi.rotation.x) * laju;
    isi.scale.y += ((rasa === 'sedih' ? 0.94 : rasa === 'takut' ? 0.88 : rasa === 'malu' ? 0.92 : rasa === 'bangga' ? 1.07 : 1) - isi.scale.y) * laju;
    // Malu: berpaling sambil bergoyang pelan. Bangga: dada membusung.
    isi.rotation.y += ((rasa === 'malu' ? 0.75 + Math.sin(t * 2) * 0.14 : 0) - isi.rotation.y) * laju;
    isi.position.x = rasa === 'takut' ? Math.sin(t * 34) * 0.035 : 0;
    isi.position.y = rasa === 'marah' ? Math.abs(Math.sin(t * 7)) * 0.08 : 0;
    isi.rotation.z = rasa === 'marah' ? Math.sin(t * 7) * 0.07 : 0;
  }
}

const pohon = (x: number, z: number, s: number, w: string): Bagian[] => [
  ['tabung', '#a8703f', x, 0.7 * s, z, 0.4 * s, 1.4 * s, 0.4 * s], ['bola', w, x, 2 * s, z, 2.2 * s, 2 * s, 2 * s], ['bola', w, x + 0.7 * s, 1.6 * s, z + 0.2, 1.3 * s, 1.2 * s, 1.3 * s]];

/** Kebun Uti: latar bersama untuk permainan di Pulau Kebaikan. */
export class Taman extends Adegan {
  private aktor: Aktor[] = [];
  constructor() {
    super();
    this.scene.add(jala([
      ['cakram', '#c3e48c', 0, -0.5, -2, 44, 1, 30], ['cakram', '#fff1d0', 0, -0.47, 0.4, 7.6, 1, 5],
      ['bola', '#a9d97a', -7, -0.6, -11, 13, 5, 6], ['bola', '#b7e08a', 7, -0.6, -12, 14, 6, 6],
      ...pohon(-3.6, -4.6, 1.15, '#ffb3cd'), ...pohon(3.7, -5, 1.25, '#58c26b'), ...pohon(-0.6, -7.4, 1.1, '#ffd98a'),
      ...Array.from({ length: 13 }, (_, i): Bagian => ['papan', '#ffffff', -4.5 + i * 0.75, 0.42, -3.3, 0.3, 0.95, 0.1]),
      ['papan', '#ffffff', 0, 0.62, -3.36, 9.4, 0.14, 0.08], ['papan', '#ffffff', 0, 0.26, -3.36, 9.4, 0.14, 0.08],
      ...[[-3.4, -1.6, '#ff86b3'], [3.3, -1.9, '#ffd23f'], [-2.9, 2.6, '#b892ff'], [2.9, 2.7, '#ff86b3'], [-1.9, -2.6, '#ffffff'], [1.6, -2.7, '#b892ff']].flatMap(([x, z, w]): Bagian[] => [
        ['bola', w as string, x as number, 0.16, z as number, 0.36, 0.24, 0.36], ['bola', '#fff6b0', x as number, 0.28, z as number, 0.15, 0.1, 0.15]]),
    ]));
    this.tiapBingkai.push((dt) => { for (const a of this.aktor) a.perbarui(dt); });
  }
  tambahAktor(nama: NamaTokoh, x: number, z: number, putar = 0, skala = 1): Aktor {
    const a = new Aktor(nama);
    a.grup.position.set(x, 0.03, z);
    a.grup.rotation.y = putar;
    a.grup.scale.setScalar(skala);
    this.aktor.push(a);
    this.scene.add(a.grup);
    return a;
  }
  /** Melepas benda dan membuang isinya; aktor juga berhenti digerakkan. */
  lepas(o: Aktor | THREE.Object3D | undefined) {
    if (!o) return;
    const grup = o instanceof Aktor ? o.grup : o;
    this.aktor = this.aktor.filter((a) => a !== o);
    grup.removeFromParent();
    grup.traverse((x) => { const m = x as THREE.Mesh<THREE.BufferGeometry, THREE.Material>; m.geometry?.dispose(); m.material?.dispose(); });
  }
}
