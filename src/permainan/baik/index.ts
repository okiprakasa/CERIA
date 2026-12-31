import * as THREE from 'three';
import { el, tombol } from '../../antarmuka/el';
import { GAMBAR } from '../../antarmuka/gambar';
import { buatBenda } from '../../dunia/benda';
import { Taman, type Aktor } from '../../dunia/taman';
import { efek, pendengar, ucap } from '../../inti/suara';
import { teksUcapan } from '../../inti/ucapan';
import { pujian, type PembuatPermainan } from '../jenis';
import { buatSoal, kunciAkibat, tentangKata, type Soal } from './soal';

const PER_SOAL = 2;

/** Pilihan Baik: cerita pendek, tiga pilihan, dan setiap pilihan memperlihatkan akibatnya. */
export const buat: PembuatPermainan = (k) => {
  const a = new Taman();
  a.bingkai = { arah: [0, 0.22, 1], sasaran: [0, 1.1, 0], lebar: 5.4, tinggi: 4.6, atas: 0.13, bawah: 0.3 };
  const cimi = a.tambahAktor('cimi', -1.25, 0.2, 0.45);
  const baki = el('div', { kelas: 'bawah sikap-sikap' });
  k.lapisan.append(baki);

  let soal: Soal;
  let aktor: Aktor | undefined;
  let benda: THREE.Mesh | undefined;
  const lalu: string[] = [];
  let nomor = 0;
  let ke = 0;
  let keliru = 0;
  let sibuk = true;

  // Kartu yang sedang dibacakan ikut menyala, juga saat petunjuk diulang.
  const nyalakan = (kunci: string) => { for (const b of baki.querySelectorAll<HTMLElement>('.sikap')) b.classList.toggle('dibaca', `pilihan.${b.dataset.sikap}` === kunci); };
  pendengar.add(nyalakan);

  function ceritaBaru() {
    a.lepas(aktor);
    a.lepas(benda);
    soal = buatSoal(k.tingkat(), Math.random, lalu);
    const { cerita: c, pilihan } = soal;
    lalu.push(c.id);
    if (lalu.length > 3) lalu.shift();
    aktor = a.tambahAktor(c.tokoh, 1.25, 0.1, -0.45, c.tokoh === 'wawo' ? 0.85 : 1);
    aktor.rasa = c.rasa ?? 'diam';
    cimi.rasa = 'diam';
    benda = undefined;
    if (c.benda) {
      benda = buatBenda(c.benda);
      benda.scale.setScalar(0.52);
      benda.position.set(0, c.rebah ? 0.75 : 0.03, 0.95);
      benda.rotation.set(0, -0.35, c.rebah ? Math.PI : 0);
      a.scene.add(benda);
    }
    nomor++;
    baki.replaceChildren(...pilihan.map((p) => {
      const teks = teksUcapan(`pilihan.${p}`);
      const b = tombol('sikap', teks, undefined, () => jawab(p, b), el('span', { ikon: GAMBAR[p] }), el('b', {}, teks));
      b.dataset.sikap = p;
      return b;
    }));
    k.lapisan.dataset.soal = JSON.stringify([nomor, c.baik]);
    sibuk = false;
    k.lapisan.classList.remove('terkunci');
    void k.petunjuk(...(nomor === 1 ? ['baik.mulai'] : []), `cerita.${c.id}`, tentangKata(c) ? 'baik.kata' : 'baik.tanya', ...pilihan.map((p) => `pilihan.${p}`));
  }

  function jawab(p: string, b: HTMLButtonElement) {
    if (sibuk) return;
    const { cerita: c } = soal;
    if (p === c.baik) { void cocok(b); return; }
    keliru++;
    b.disabled = true;
    efek('lagi');
    if (p in c.akibat) aktor!.rasa = 'sedih';
    void a.goyang(cimi.grup);
    void ucap(kunciAkibat(c, p), 'umum.coba');
  }

  async function cocok(b: HTMLButtonElement) {
    sibuk = true;
    k.lapisan.classList.add('terkunci');
    const { cerita: c } = soal;
    const akhir = ke === PER_SOAL - 1;
    b.classList.add('terpilih');
    efek(akhir ? 'benar' : 'petik');
    aktor!.rasa = cimi.rasa = 'senang';
    a.rayakan(new THREE.Vector3(0, 2, 0.6));
    if (benda) {
      const m = benda;
      if (c.rebah) void a.gerak(0.6, (t) => { m.rotation.z = Math.PI * (1 - t); m.position.y = 0.75 * (1 - t) + 0.03 + Math.sin(t * Math.PI) * 0.6; });
      else if (c.ke === 'hilang') void a.gerak(0.6, (t) => { m.scale.setScalar(0.52 * (1 - t) + 0.001); m.position.y = 0.03 + t; });
      else if (c.ke) void a.pindah(m, new THREE.Vector3(c.ke === 'cimi' ? -0.75 : 0.75, 0.03, 1.05), 0.8, 0.9);
    }
    await a.tunggu(ucap(kunciAkibat(c, c.baik), pujian()));
    await a.jeda(0.4);
    ke++;
    if (!akhir) { ceritaBaru(); return; }
    if (k.selesai(keliru === 0)) soalBaru();
  }

  function soalBaru() {
    ke = keliru = 0;
    ceritaBaru();
  }
  return { adegan: a, mulai: soalBaru, akhiri: () => { pendengar.delete(nyalakan); } };
};
