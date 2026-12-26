import * as THREE from 'three';
import { TOKOH, type NamaTokoh } from '../inti/nama';
import { Baut, Cimi, Gugu, Lila, Nuri, Tito, Wawo, type Tokoh } from './tokoh';

const BUAT: Record<NamaTokoh, () => Tokoh> = {
  cimi: () => new Cimi(), lila: () => new Lila(), tito: () => new Tito(), wawo: () => new Wawo(), nuri: () => new Nuri(), baut: () => new Baut(), gugu: () => new Gugu(),
};

/** Memotret setiap tokoh sebagai gambar kecil. Ukuran kanvas dikembalikan oleh pemanggil. */
export function potretTokoh(render: THREE.WebGLRenderer): Record<NamaTokoh, string> {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#d9f1ff');
  const surya = new THREE.DirectionalLight(0xfff1d6, 2);
  surya.position.set(4, 9, 6);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcfe6d0, 2.1), surya);
  const kamera = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
  const rasio = render.getPixelRatio();
  render.setPixelRatio(1);
  render.setSize(160, 160, false);
  const hasil = TOKOH.map((t) => {
    const tokoh = BUAT[t]();
    tokoh.grup.rotation.y = 0.25;
    scene.add(tokoh.grup);
    const kotak = new THREE.Box3().setFromObject(tokoh.grup);
    const [tengah, ukuran] = [kotak.getCenter(new THREE.Vector3()), kotak.getSize(new THREE.Vector3())];
    const jarak = Math.max(ukuran.x, ukuran.y) * 2.55 + ukuran.z / 2;
    kamera.position.set(tengah.x, tengah.y + jarak * 0.12, tengah.z + jarak);
    kamera.lookAt(tengah);
    render.render(scene, kamera);
    const gambar = render.domElement.toDataURL('image/png');
    tokoh.grup.removeFromParent();
    tokoh.grup.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      for (const b of m.material ? [m.material].flat() : []) b.dispose();
    });
    return [t, gambar] as const;
  });
  render.setPixelRatio(rasio);
  return Object.fromEntries(hasil) as Record<NamaTokoh, string>;
}
