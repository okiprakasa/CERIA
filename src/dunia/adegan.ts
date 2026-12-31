import * as THREE from 'three';
import type { Fase } from '../inti/sesi';

type Suasana = { langit: number; laut: number; atas: number; bawah: number; kubah: number; surya: number; terang: number };
const SUASANA: Record<Fase, Suasana> = {
  siang: { langit: 0xbfe9ff, laut: 0x5cc8ee, atas: 0xffffff, bawah: 0x9fd8a0, kubah: 2.1, surya: 0xfff1d6, terang: 2 },
  senja: { langit: 0xffc49b, laut: 0x9c9fdc, atas: 0xffe0cc, bawah: 0xc79a90, kubah: 1.8, surya: 0xff9d5c, terang: 1.9 },
  malam: { langit: 0x26336b, laut: 0x2b4a8c, atas: 0x9fb0ff, bawah: 0x3a4a80, kubah: 1.3, surya: 0xb8c6ff, terang: 0.7 },
};

/** Mode malam menurut jam setempat: lebih redup, tetapi benda dan warnanya tetap jelas. Tidur selalu paling gelap. */
const SUASANA_GELAP: Record<Fase, Suasana> = {
  siang: { langit: 0x5a78d8, laut: 0x4a86d0, atas: 0xdfe4ff, bawah: 0x6f9488, kubah: 1.7, surya: 0xffe3bd, terang: 1.3 },
  senja: { langit: 0x95627f, laut: 0x6a5f9c, atas: 0xffd9cc, bawah: 0x8f6f7c, kubah: 1.6, surya: 0xff9d5c, terang: 1.3 },
  malam: SUASANA.malam,
};

export interface Bingkai {
  /** Arah kamera dari sasaran. */
  arah: [number, number, number];
  sasaran: [number, number, number];
  /** Ukuran dunia yang harus muat di layar. */
  lebar: number;
  tinggi: number;
  /** Bagian layar yang tertutup tombol, 0-1. */
  atas: number;
  bawah: number;
}

type Gerak = { t: number; lama: number; tiap: (p: number) => void; habis: () => void };
export const halus = (p: number) => p * p * (3 - 2 * p);

/**
 * Satu adegan 3D. Semua gerakan memakai waktu adegan: setelah dibuang, janji yang
 * belum selesai tidak pernah berlanjut, jadi permainan tidak perlu memeriksa apa pun.
 */
export class Adegan {
  readonly scene = new THREE.Scene();
  readonly kamera = new THREE.PerspectiveCamera(36, 1, 0.5, 120);
  readonly laut = new THREE.MeshLambertMaterial();
  bingkai: Bingkai = { arah: [0, 0.62, 0.8], sasaran: [0, 0, 0], lebar: 10, tinggi: 10, atas: 0, bawah: 0 };
  saatKetuk?: (x: number, y: number) => void;
  saatGeser?: (dx: number) => void;
  saatTata?: () => void;
  readonly tiapBingkai: ((dt: number, t: number) => void)[] = [];
  waktu = 0;
  hidup = true;
  lebarLayar = 1;
  tinggiLayar = 1;
  private gerakan = new Set<Gerak>();
  private bergoyang = new WeakMap<THREE.Object3D, Promise<void>>();
  private kubah = new THREE.HemisphereLight();
  private surya = new THREE.DirectionalLight();
  private langit = new THREE.Color();

  constructor() {
    this.scene.background = this.langit;
    this.scene.fog = new THREE.Fog(0, 34, 75);
    this.surya.position.set(4, 9, 6);
    this.scene.add(this.kubah, this.surya);
  }

  suasana(fase: Fase, gelap: boolean, laju = 1) {
    const s = (gelap ? SUASANA_GELAP : SUASANA)[fase];
    const ke = (c: THREE.Color, w: number) => c.lerp(new THREE.Color(w), laju);
    ke(this.langit, s.langit);
    (this.scene.fog as THREE.Fog).color.copy(this.langit);
    ke(this.laut.color, s.laut);
    ke(this.kubah.color, s.atas);
    ke(this.kubah.groundColor, s.bawah);
    ke(this.surya.color, s.surya);
    this.kubah.intensity += (s.kubah - this.kubah.intensity) * laju;
    this.surya.intensity += (s.terang - this.surya.intensity) * laju;
  }

  tata(w: number, h: number) {
    this.lebarLayar = w;
    this.tinggiLayar = h;
    const { kamera: k, bingkai: b } = this;
    k.aspect = w / h;
    const tg = 2 * Math.tan((k.fov / 2) * (Math.PI / 180));
    const jarak = Math.max(b.lebar / (tg * k.aspect), b.tinggi / (tg * (1 - b.atas - b.bawah)));
    const sasaran = new THREE.Vector3(...b.sasaran);
    k.position.set(...b.arah).normalize().multiplyScalar(jarak).add(sasaran);
    k.lookAt(sasaran);
    k.setViewOffset(w, h, 0, ((b.bawah - b.atas) / 2) * h, w, h);
    k.updateMatrixWorld();
    this.saatTata?.();
  }

  perbarui(dt: number) {
    this.waktu += dt;
    for (const g of [...this.gerakan]) {
      g.t += dt;
      const p = Math.min(1, g.t / g.lama);
      g.tiap(p);
      if (p >= 1) { this.gerakan.delete(g); g.habis(); }
    }
    for (const f of this.tiapBingkai) f(dt, this.waktu);
  }

  /** Memanggil `tiap(0..1)` selama `lama` detik. */
  gerak(lama: number, tiap: (p: number) => void): Promise<void> {
    return new Promise((habis) => { this.gerakan.add({ t: 0, lama, tiap, habis }); });
  }
  jeda(detik: number) { return this.gerak(detik, () => undefined); }
  /** Menunggu janji luar, tetapi hanya berlanjut bila adegan masih ada. */
  tunggu<T>(p: Promise<T>): Promise<T> {
    return new Promise((ya) => { void p.then((v) => { if (this.hidup) ya(v); }); });
  }
  pindah(o: THREE.Object3D, ke: THREE.Vector3, lama: number, lompat = 0) {
    const dari = o.position.clone();
    return this.gerak(lama, (p) => {
      o.position.lerpVectors(dari, ke, halus(p));
      o.position.y += Math.sin(p * Math.PI) * lompat;
    });
  }
  /** Ketukan berulang tidak menumpuk goyangan, supaya bendanya selalu kembali tegak. */
  goyang(o: THREE.Object3D): Promise<void> {
    const lama = this.bergoyang.get(o);
    if (lama) return lama;
    const z = o.rotation.z;
    const g = this.gerak(0.5, (p) => { o.rotation.z = z + Math.sin(p * Math.PI * 5) * 0.16 * (1 - p); }).then(() => { this.bergoyang.delete(o); });
    this.bergoyang.set(o, g);
    return g;
  }

  /** Titik dunia ke piksel layar. */
  keLayar(v: THREE.Vector3): { x: number; y: number } {
    const p = v.clone().project(this.kamera);
    return { x: ((p.x + 1) / 2) * this.lebarLayar, y: ((1 - p.y) / 2) * this.tinggiLayar };
  }
  kena(x: number, y: number, benda: THREE.Object3D[]): THREE.Intersection | undefined {
    const r = new THREE.Raycaster();
    r.setFromCamera(new THREE.Vector2((x / this.lebarLayar) * 2 - 1, 1 - (y / this.tinggiLayar) * 2), this.kamera);
    return r.intersectObjects(benda, true)[0];
  }

  /** Semburan bintang kecil sebagai perayaan. */
  rayakan(di: THREE.Vector3) {
    const n = 26;
    const g = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.14), new THREE.MeshBasicMaterial(), n);
    const warna = [0xffd23f, 0xff86b3, 0x4fbf5f, 0x3d8bfd, 0xff9434];
    const arah = Array.from({ length: n }, (_, i) => {
      g.setColorAt(i, new THREE.Color(warna[i % warna.length]));
      return new THREE.Vector3((Math.random() - 0.5) * 5, 3 + Math.random() * 3, (Math.random() - 0.5) * 3);
    });
    const m = new THREE.Matrix4();
    g.frustumCulled = false;
    this.scene.add(g);
    void this.gerak(1.5, (p) => {
      const t = p * 1.5;
      arah.forEach((a, i) => {
        m.makeRotationFromEuler(new THREE.Euler(t * 5 + i, t * 4, i)).scale(new THREE.Vector3().setScalar(1.3 * (1 - p) + 0.001));
        g.setMatrixAt(i, m.setPosition(di.x + a.x * t, di.y + a.y * t - 4 * t * t, di.z + a.z * t));
      });
      g.instanceMatrix.needsUpdate = true;
    }).then(() => { g.removeFromParent(); g.geometry.dispose(); (g.material as THREE.Material).dispose(); g.dispose(); });
  }

  buang() {
    this.hidup = false;
    this.gerakan.clear();
    this.tiapBingkai.length = 0;
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      for (const b of m.material ? [m.material].flat() : []) {
        (b as THREE.MeshBasicMaterial).map?.dispose();
        b.dispose();
      }
      if (o instanceof THREE.InstancedMesh) o.dispose();
    });
    this.laut.dispose();
  }
}
