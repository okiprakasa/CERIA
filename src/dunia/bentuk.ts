import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export type Bentuk = 'bola' | 'kotak' | 'tabung' | 'cakram' | 'kerucut' | 'cawan' | 'kubah' | 'donat' | 'lengkung' | 'batu' | 'bintang' | 'sabit' | 'papan' | 'limas' | 'tonjol';
/** [bentuk, warna, x, y, z, lebar, tinggi, tebal, putar x, putar y, putar z (derajat)] */
export type Bagian = [Bentuk, string, number, number, number, number, number, number, number?, number?, number?];

function pipih(s: THREE.Shape): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.15, bevelSegments: 2, curveSegments: 16 });
  g.center();
  return g;
}
function bintang() {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const [r, a] = [i % 2 ? 0.24 : 0.48, (i / 10) * Math.PI * 2 + Math.PI / 2];
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return pipih(s);
}
function sabit() {
  const s = new THREE.Shape();
  s.absarc(0, 0, 0.45, Math.PI * 0.3, Math.PI * 1.7, false);
  s.absarc(0.24, 0, 0.365, Math.PI * 1.55, Math.PI * 0.45, true);
  s.closePath();
  return pipih(s);
}

const PEMBUAT: Record<Exclude<Bentuk, 'kotak'>, () => THREE.BufferGeometry> = {
  bola: () => new THREE.SphereGeometry(0.5, 16, 12),
  tabung: () => new THREE.CylinderGeometry(0.5, 0.5, 1, 18),
  cakram: () => new THREE.CylinderGeometry(0.5, 0.48, 1, 56),
  kerucut: () => new THREE.ConeGeometry(0.5, 1, 16),
  cawan: () => new THREE.CylinderGeometry(0.5, 0.36, 1, 18),
  kubah: () => new THREE.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
  donat: () => new THREE.TorusGeometry(0.4, 0.1, 8, 22),
  lengkung: () => new THREE.TorusGeometry(0.4, 0.1, 8, 14, Math.PI),
  batu: () => new THREE.IcosahedronGeometry(0.5, 1),
  bintang, sabit,
  papan: () => new THREE.BoxGeometry(1, 1, 1),
  limas: () => new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4),
  tonjol: () => new THREE.CylinderGeometry(0.5, 0.5, 1, 10, 1),
};

const D = Math.PI / 180;

/** Menggabungkan bagian menjadi satu geometry berwarna per titik, supaya hanya satu draw call. */
export function gabung(bagian: readonly Bagian[]): THREE.BufferGeometry {
  const potongan = bagian.map(([b, w, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0]) => {
    let g: THREE.BufferGeometry;
    if (b === 'kotak') g = new RoundedBoxGeometry(sx, sy, sz, 2, Math.min(sx, sy, sz) * 0.22);
    else {
      // Bagian kecil (mata, kancing, bunga) memakai lebih sedikit segitiga; bedanya tidak terlihat di HP.
      const besar = Math.max(sx, sy, sz);
      g = b === 'bola' && besar < 0.7 ? new THREE.SphereGeometry(0.5, besar < 0.3 ? 8 : 12, besar < 0.3 ? 6 : 8) : PEMBUAT[b]();
      g.scale(sx, sy, sz);
    }
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute('uv');
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx * D, ry * D, rz * D)).setPosition(x, y, z));
    const c = new THREE.Color(w);
    const n = g.attributes.position.count;
    const warna = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(warna, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(warna, 3));
    return g;
  });
  const hasil = mergeGeometries(potongan)!;
  potongan.forEach((p) => p.dispose());
  return hasil;
}

export const bahan = () => new THREE.MeshLambertMaterial({ vertexColors: true });
export const jala = (bagian: readonly Bagian[], b: THREE.Material = bahan()) => new THREE.Mesh(gabung(bagian), b);

/** Bayangan bulat lembut di tanah. */
export function bayangan(x: number, z: number, lebar: number, y = 0.02): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CircleGeometry(lebar / 2, 24), new THREE.MeshBasicMaterial({ color: 0x1d4030, transparent: true, opacity: 0.2, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  return m;
}
