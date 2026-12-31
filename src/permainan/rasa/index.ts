import * as THREE from 'three';
import { el, tombol } from '../../antarmuka/el';
import { WAJAH } from '../../antarmuka/gambar';
import { buatBenda } from '../../dunia/benda';
import { Taman, type Aktor, type Rasa } from '../../dunia/taman';
import { efek, ucap } from '../../inti/suara';
import type { PembuatPermainan } from '../jenis';
import { buatSoal, type Peran, type Soal } from './soal';

/** Cerita per soal; di tingkat 4 satu cerita sudah berisi dua pertanyaan. */
const PER_SOAL = 2;

/** Tebak Rasa: mendengar kejadian, membaca gerak tubuh, lalu memilih wajah yang cocok. */
export const buat: PembuatPermainan = (k) => {
  const a = new Taman();
  a.bingkai = { arah: [0, 0.22, 1], sasaran: [0, 1.15, 0], lebar: 5.4, tinggi: 4.6, atas: 0.17, bawah: 0.27 };
  const uti = a.tambahAktor('uti', 1.75, -1.3, -0.35, 0.95);
  const balon = el('div', { kelas: 'balon-rasa' });
  const baki = el('div', { kelas: 'bawah wajah-wajah' });
  k.lapisan.append(balon, baki);

  let soal: Soal;
  let aktor: Aktor[] = [];
  let benda: THREE.Mesh | undefined;
  const lalu: string[] = [];
  let nomor = 0;
  let ke = 0;
  let giliran = 0;
  let keliru = 0;
  let sibuk = true;

  a.tiapBingkai.push(() => {
    const t = aktor[giliran];
    if (!t) return;
    const p = a.keLayar(t.grup.position.clone().setY(t.nama === 'wawo' ? 3.1 : 2.75));
    balon.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -100%)`;
  });

  function ceritaBaru() {
    aktor.forEach((t) => a.lepas(t));
    a.lepas(benda);
    soal = buatSoal(k.tingkat(), Math.random, lalu);
    lalu.push(soal.id);
    if (lalu.length > 3) lalu.shift();
    const berdua = soal.peran.length === 2;
    aktor = soal.peran.map((p, i) => a.tambahAktor(p.nama, berdua ? (i ? 1.2 : -1.2) : -0.6, 0.2, berdua ? (i ? -0.25 : 0.25) : 0.2));
    aktor.forEach((t, i) => { t.rasa = soal.peran[i].rasa; });
    uti.grup.position.set(berdua ? 0 : 1.75, 0.03, berdua ? -1.9 : -1.3);
    uti.rasa = 'diam';
    benda = buatBenda(soal.benda);
    benda.scale.setScalar(0.5);
    benda.position.set(berdua ? 0 : 1.05, 0.03, 1.1);
    benda.rotation.y = -0.3;
    a.scene.add(benda);
    giliran = 0;
    tanya(true);
  }

  function tanya(awal: boolean) {
    const p = soal.peran[giliran];
    nomor++;
    balon.replaceChildren(el('b', {}, '?'));
    baki.replaceChildren(...soal.pilihan.map((r) => {
      const b = tombol('wajah', r, undefined, () => jawab(r, b), el('span', { ikon: WAJAH[r] }), el('b', {}, r));
      b.dataset.rasa = r;
      return b;
    }));
    baki.classList.toggle('enam', soal.pilihan.length > 4);
    a.bingkai.bawah = soal.pilihan.length > 4 ? 0.37 : 0.27;
    a.tata(a.lebarLayar, a.tinggiLayar);
    k.lapisan.dataset.soal = JSON.stringify([nomor, p.rasa]);
    sibuk = false;
    k.lapisan.classList.remove('terkunci');
    void k.petunjuk(...(nomor === 1 ? ['rasa.mulai'] : []), ...(awal ? [`situasi.${soal.id}`] : []), `rasa.${p.nama}`);
  }

  function jawab(r: Rasa, b: HTMLButtonElement) {
    if (sibuk) return;
    const p = soal.peran[giliran];
    if (r === p.rasa || p.boleh.includes(r)) { void cocok(p, r); return; }
    keliru++;
    b.disabled = true; // tersisa pilihan yang belum dicoba
    efek('lagi');
    void ucap('rasa.itu', `wajah.${r}`, 'rasa.lihat');
  }

  /** Perasaannya diakui dulu, lalu Uti menemani sampai tokohnya tenang. */
  async function cocok(p: Peran, r: Rasa) {
    sibuk = true;
    k.lapisan.classList.add('terkunci');
    const t = aktor[giliran];
    const terakhir = giliran === soal.peran.length - 1 && (ke === PER_SOAL - 1 || soal.peran.length === 2);
    balon.replaceChildren(el('span', { ikon: WAJAH[r] }));
    efek(terakhir ? 'benar' : 'petik');
    if (soal.peran.length === 1) void a.pindah(uti.grup, new THREE.Vector3(0.95, 0.03, -0.35), 0.9);
    await a.tunggu(ucap(...(r === p.rasa ? [] : ['rasa.juga']), `balas.${r}`));
    t.rasa = 'senang';
    uti.rasa = 'senang';
    balon.replaceChildren(el('span', { ikon: WAJAH.senang }));
    a.rayakan(t.grup.position.clone().add(new THREE.Vector3(0, 1.8, 0.6)));
    await a.jeda(1.3);
    uti.rasa = 'diam';
    if (giliran < soal.peran.length - 1) { t.rasa = 'diam'; giliran++; tanya(false); return; }
    ke += soal.peran.length;
    if (ke < PER_SOAL) { ceritaBaru(); return; }
    if (k.selesai(keliru === 0)) soalBaru();
  }

  function soalBaru() {
    ke = keliru = 0;
    ceritaBaru();
  }
  return { adegan: a, mulai: soalBaru, akhiri: () => undefined };
};
