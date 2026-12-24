import * as THREE from 'three';
import warna from '../../isi/warna.json';
import { el, tombol } from '../../antarmuka/el';
import { IKON } from '../../antarmuka/ikon';
import { Adegan } from '../../dunia/adegan';
import { bendaPolos } from '../../dunia/benda';
import { bayangan, jala } from '../../dunia/bentuk';
import { Cimi } from '../../dunia/tokoh';
import { efek, ucap } from '../../inti/suara';
import type { PembuatPermainan } from '../jenis';

/** Sanggar Warna: hadiah tanpa penilaian. Pilih warna, ketuk bagian. Geser untuk memutar. */
export const buat: PembuatPermainan = (k) => {
  const a = new Adegan();
  a.bingkai = { arah: [0, 0.35, 1], sasaran: [0, 0.95, 0], lebar: 4.1, tinggi: 3.7, atas: 0.1, bawah: 0.36 };
  a.scene.add(jala([
    ['tabung', '#f3c98b', 0, -0.62, -2, 30, 0.4, 16], ['kotak', '#ffe9f0', 0, 4, -6, 30, 12, 0.4],
    ['cakram', '#ffffff', 0, -0.12, 0, 3, 0.2, 3], ['cakram', '#ff9cc0', 0, -0.3, 0, 3.3, 0.24, 3.3],
    ...['#ef4b4b', '#ffd23f', '#4fbf5f', '#3d8bfd', '#9160e8'].map((w, i): ['bola', string, number, number, number, number, number, number] => ['bola', w, -4 + i * 2, 4.4 + (i % 2) * 0.5, -5.7, 0.9, 0.9, 0.2]),
  ]));
  const cimi = new Cimi();
  cimi.grup.position.set(-1.7, -0.42, -2.2);
  cimi.grup.rotation.y = 0.5;
  a.tiapBingkai.push((dt) => cimi.perbarui(dt));
  const { grup, daerah } = bendaPolos(k.hadiah.benda);
  a.scene.add(grup, cimi.grup, bayangan(0, 0, 2, 0));
  a.saatGeser = (dx) => { grup.rotation.y += dx * 0.012; };

  let pilih = warna[0];
  const terisi = new Set<number>();
  const palet = el('div', { kelas: 'palet' });
  const siap = tombol('bulat besar hijau', 'Selesai mewarnai', IKON.cek, () => { void pajang(); });
  siap.disabled = true;
  k.lapisan.append(palet, el('div', { kelas: 'bawah' }, siap));
  for (const w of warna) {
    const b = tombol('cat', w.nama, undefined, () => {
      pilih = w;
      for (const c of palet.children) c.setAttribute('aria-pressed', String(c === b));
      efek('ketuk');
      void ucap(`warna.${w.nama}`);
    });
    b.style.setProperty('--cat', w.kode);
    b.setAttribute('aria-pressed', String(w === pilih));
    palet.append(b);
  }

  let selesai = false;
  a.saatKetuk = (x, y) => {
    if (selesai) return;
    const kena = a.kena(x, y, [grup])?.object;
    const i = daerah.findIndex((d) => d === kena);
    if (i < 0) return;
    daerah[i].material.color.set(pilih.kode);
    terisi.add(i);
    siap.disabled = false;
    efek('petik');
    void a.gerak(0.25, (p) => grup.scale.setScalar(1 + Math.sin(p * Math.PI) * 0.06));
  };

  async function pajang() {
    if (selesai) return;
    selesai = true;
    siap.disabled = true;
    cimi.sikap = 'senang';
    efek('hadiah');
    a.rayakan(new THREE.Vector3(0, 1.8, 0.8));
    const awal = grup.rotation.y;
    void a.gerak(1.6, (p) => { grup.rotation.y = awal + p * Math.PI * 2; });
    await a.tunggu(ucap('warna.selesai'));
    await a.jeda(0.5);
    k.hadiah.simpan({ benda: k.hadiah.benda, warna: daerah.map((d) => `#${d.material.color.getHexString()}`) });
  }

  return {
    adegan: a,
    mulai: () => { efek('hadiah'); void k.petunjuk('warna.mulai'); },
    akhiri: () => undefined,
  };
};
