import * as THREE from 'three';
import warna from '../../isi/warna.json';
import { bendaBerwarna } from '../../dunia/benda';
import { gabung, type Bagian } from '../../dunia/bentuk';
import { jumlah, type Makhluk } from './soal';

const kode = (nama: string) => warna.find((w) => w.nama === nama)!.kode;
const campur = (w: string, ke: string, banyak: number) => `#${new THREE.Color(w).lerp(new THREE.Color(ke), banyak).getHexString()}`;
/** Warna tiap daerah benda, menurut urutannya di `benda.ts`: `c` warna utama, `t` lebih muda. */
const DAERAH: Record<string, (c: string, t: string) => string[]> = {
  ikan: (c, t) => [c, t, '#ffffff'], penyu: (c, t) => [c, '#ffe9c4', t, t], bebek: (c, t) => [c, '#f2a33c', t],
  kerang: (c) => [c, '#ffffff'], kepiting: (c, t) => [c, '#ffffff', t], perahu: (c) => [c, '#ffffff', '#7a4a28'],
  gurita: (c, t) => [c, t, '#ffffff'], paus: (c) => [c, '#ffffff'],
};
/** Puncak kepala tempat hiasan dipasang. */
const KEPALA: Record<string, [number, number, number]> = { ikan: [0.35, 1.58, 0], penyu: [0, 1.08, 1], bebek: [0, 1.86, 0.35], kepiting: [0, 1.6, 0.2], paus: [0.3, 1.42, 0] };
const HIASAN: Record<string, (w: string) => Bagian[]> = {
  bertopi: (w) => [['tabung', w, 0, 0.04, 0, 1.3, 0.1, 1.3], ['tabung', w, 0, 0.32, 0, 0.8, 0.55, 0.8], ['tabung', '#ffffff', 0, 0.15, 0, 0.84, 0.13, 0.84]],
  berpita: (w) => [['kerucut', w, 0.38, 0.24, 0, 0.74, 0.74, 0.4, 0, 0, 90], ['kerucut', w, -0.38, 0.24, 0, 0.74, 0.74, 0.4, 0, 0, -90], ['bola', w, 0, 0.24, 0.04, 0.32, 0.34, 0.36]],
  bermahkota: (w) => [['tabung', w, 0, 0.16, 0, 0.86, 0.32, 0.86], ...[0, 1, 2, 3, 4].map((i): Bagian => ['kerucut', w, Math.sin(i * 1.257) * 0.33, 0.48, Math.cos(i * 1.257) * 0.33, 0.3, 0.42, 0.3]), ['bola', '#ffffff', 0, 0.18, 0.42, 0.2, 0.2, 0.12]],
  berpayung: (w) => [['tabung', '#8a5a34', 0, 0.4, 0, 0.1, 0.9, 0.1], ['kubah', w, 0, 0.72, 0, 1.7, 1, 1.7], ['bola', '#ffffff', 0, 1.22, 0, 0.16, 0.16, 0.16]],
};
const SUSUN: Record<number, [number, number][]> = {
  1: [[0, 0]], 2: [[-0.55, 0], [0.55, 0]], 3: [[-0.6, 0.4], [0.6, 0.4], [0, -0.55]], 4: [[-0.6, 0.45], [0.6, 0.45], [-0.6, -0.6], [0.6, -0.6]],
};

/** Satu pilihan jawaban, berdiri di y = 0. Tubuh berhias dibuat pucat supaya kata warna jelas milik hiasannya. */
export function buatMakhluk(m: Makhluk): THREE.Group {
  const utama = m.hiasan ? '#efe6da' : kode(m.warna!);
  const tubuh = bendaBerwarna(m.benda, DAERAH[m.benda](utama, campur(utama, m.hiasan ? '#b9aa98' : '#ffffff', m.hiasan ? 0.4 : 0.45)));
  const grup = new THREE.Group();
  const n = jumlah(m);
  const skala = m.jumlah ? (m.hiasan ? 0.5 : 0.58) : m.ukuran === 'kecil' ? 0.44 : m.ukuran === 'besar' ? 0.98 : m.hiasan ? 0.74 : 0.86;
  for (const [x, z] of SUSUN[n]) {
    const t = new THREE.Mesh(tubuh.geometry, tubuh.material);
    t.position.set(x, 0, z);
    t.scale.setScalar(skala);
    grup.add(t);
  }
  if (m.hiasan) {
    const hiasan = gabung(HIASAN[m.hiasan](kode(m.warna!)));
    for (const [x, z] of SUSUN[n]) {
      const h = new THREE.Mesh(hiasan, tubuh.material);
      h.position.set(...KEPALA[m.benda]).multiplyScalar(skala).add(new THREE.Vector3(x, 0, z));
      h.scale.setScalar(skala);
      grup.add(h);
    }
  }
  return grup;
}
