import * as THREE from 'three';
import { el, tombol } from '../../antarmuka/el';
import { IKON } from '../../antarmuka/ikon';
import { Adegan } from '../../dunia/adegan';
import { buatBenda } from '../../dunia/benda';
import { gabung, jala, type Bagian } from '../../dunia/bentuk';
import { Wawo } from '../../dunia/tokoh';
import { data, rekaman } from '../../inti/simpanan';
import { adaSuara, efek, ucap } from '../../inti/suara';
import { pujian, type PembuatPermainan } from '../jenis';
import { buatSoal, type SoalEs } from './soal';

const LETAK = [[-1.35, 1], [1.35, 1], [-1.35, 0], [1.35, 0]];
/** Tinggi dan kedalaman kedua undakan salju. */
const UNDAKAN = [{ y: 1.7, z: -0.4 }, { y: 4.3, z: -2.4 }];
const SISI = 2.1;

interface Bongkah { grup: THREE.Group; es: THREE.Mesh; benda: THREE.Mesh; kata: string; cair: boolean }

export const buat: PembuatPermainan = (k) => {
  const a = new Adegan();
  a.bingkai = { arah: [0, 0.24, 1], sasaran: [0, 3.3, 0], lebar: 6, tinggi: 8, atas: 0.22, bawah: 0.04 };
  const undak = (y: number, z: number): Bagian[] => [['kotak', '#e6d9f3', 0, y / 2 - 0.1, z - 1, 12, y, 4], ['kotak', '#ffffff', 0, y - 0.15, z - 1, 12.2, 0.4, 4.2]];
  a.scene.add(jala([
    ['tabung', '#fbf7ff', 0, -0.25, -2, 44, 0.5, 26], ...UNDAKAN.flatMap(({ y, z }) => undak(y, z)),
    ['bola', '#f0e6fa', -8, 0, -14, 14, 16, 6], ['bola', '#ffffff', 8, 0, -15, 16, 18, 6],
    ['kerucut', '#ffb9a3', -2.6, 0.7, 1.9, 0.6, 1.5, 0.6, 0, 0, 6], ['kerucut', '#a5ead2', -2.2, 0.45, 2.1, 0.45, 1, 0.45, 0, 0, -14], ['kerucut', '#cdb2f5', 2.5, 0.65, 2, 0.6, 1.4, 0.6, 0, 0, -6],
  ]));
  const wawo = new Wawo();
  wawo.grup.position.set(0, 0, 2.4);
  wawo.grup.scale.setScalar(0.8);
  a.scene.add(wawo.grup);

  let dengar: string[] = [];
  const kartu = tombol('kartu-soal inggris', 'Dengarkan katanya', undefined, () => { void ucap(...dengar); });
  k.lapisan.append(kartu);

  let soal: SoalEs;
  /** Kata di permintaan ini yang esnya belum cair. */
  let sisa: SoalEs['pilihan'] = [];
  let bongkah: Bongkah[] = [];
  let ke = 0;
  let keliru = 0;
  let keliruIni = 0;
  let sibuk = true;
  /** Kata Inggris tidak bisa diperdengarkan, jadi bongkah yang tepat langsung berdenyut. */
  let bisu = false;
  let baru: string[] = [];
  const geometriEs = gabung([['kotak', '#bdeee8', 0, SISI / 2, 0, SISI, SISI, SISI * 0.8]]);

  a.tiapBingkai.push((dt, t) => {
    wawo.perbarui(dt);
    bongkah.forEach((b, i) => {
      b.benda.rotation.y = Math.sin(t * 0.9 + i) * 0.4;
      const petunjuk = !b.cair && (bisu || keliruIni >= 2) && b.kata === sisa[0]?.kata;
      b.grup.scale.setScalar(petunjuk ? 1.04 + Math.sin(t * 6) * 0.07 : 1);
      const es = b.es.material as THREE.MeshLambertMaterial;
      es.emissive.setHex(petunjuk ? 0xd98a00 : 0);
      es.opacity = petunjuk ? 0.55 : 0.38;
    });
  });

  function soalBaru() {
    for (const b of bongkah) {
      b.grup.removeFromParent();
      b.benda.geometry.dispose();
      (b.benda.material as THREE.Material).dispose();
      (b.es.material as THREE.Material).dispose();
    }
    soal = buatSoal(k.tingkat(), Math.random, baru);
    baru = [...baru, ...soal.pilihan.map((p) => p.kata)].slice(-6);
    ke = keliru = keliruIni = 0;
    wawo.sikap = 'diam';
    bongkah = soal.pilihan.map(({ kata }, i) => {
      const [x, baris] = LETAK[i];
      const grup = new THREE.Group();
      grup.position.set(x, UNDAKAN[baris].y, UNDAKAN[baris].z);
      const benda = buatBenda(kata);
      benda.scale.setScalar(0.72);
      benda.position.y = 0.28;
      const es = new THREE.Mesh(geometriEs, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.38, depthWrite: false }));
      grup.add(benda, es);
      a.scene.add(grup);
      return { grup, es, benda, kata, cair: false };
    });
    minta();
  }

  function minta() {
    sisa = [...soal.minta[ke]];
    kartu.replaceChildren(el('span', { ikon: IKON.suara }), ...sisa.map((m) => el('b', {}, m.inggris)));
    const [m, lain] = sisa;
    dengar = lain ? [`inggris.${m.kata}`, 'es.dan', `inggris.${lain.kata}`]
      : soal.denganArti ? [`inggris.${m.kata}`, `kata.${m.kata}`, `inggris.${m.kata}`] : [`inggris.${m.kata}`, `inggris.${m.kata}`];
    void k.petunjuk(...(lain ? ['es.dua'] : ke ? [] : ['es.cari']), ...dengar);
    siapkan();
  }
  /** Menunggu ketukan untuk kata pertama yang tersisa. */
  function siapkan() {
    const [m] = sisa;
    keliruIni = 0;
    sibuk = false;
    k.lapisan.classList.remove('terkunci');
    const p = a.keLayar(bongkah.find((b) => b.kata === m.kata)!.grup.position.clone().add(new THREE.Vector3(0, SISI / 2, 0)));
    k.lapisan.dataset.soal = JSON.stringify([m.kata, Math.round(p.x), Math.round(p.y)]);
    bisu = !data.setelan.suara;
    if (!bisu && !adaSuara('en')) void a.tunggu(rekaman(`inggris.${m.kata}`)).then((r) => { if (sisa[0] === m) bisu = !r; });
  }

  a.saatKetuk = (x, y) => {
    if (sibuk) return;
    const kena = a.kena(x, y, bongkah.filter((b) => !b.cair).map((b) => b.es))?.object;
    const b = bongkah.find((c) => c.es === kena);
    if (!b) return;
    if (!sisa.some((m) => m.kata === b.kata)) {
      keliru++;
      keliruIni++;
      efek('lagi');
      void a.goyang(b.grup);
      // Benda yang terketuk ikut disebutkan namanya, jadi keliru pun menambah kata.
      void ucap('es.itu', `kata.${b.kata}`, `inggris.${b.kata}`, 'es.dengar', `inggris.${sisa[0].kata}`);
      return;
    }
    void cairkan(b);
  };

  async function cairkan(b: Bongkah) {
    sibuk = true;
    b.cair = true;
    k.lapisan.classList.add('terkunci');
    sisa = sisa.filter((m) => m.kata !== b.kata);
    const akhir = !sisa.length && ke === soal.minta.length - 1;
    efek(akhir ? 'benar' : 'petik');
    wawo.sikap = 'senang';
    a.rayakan(b.grup.position.clone().add(new THREE.Vector3(0, 1, 1)));
    void a.gerak(0.6, (p) => {
      b.es.scale.set(1 + p * 0.12, 1 - p * 0.97, 1 + p * 0.12);
      b.benda.scale.setScalar(0.72 + Math.sin(p * Math.PI) * 0.15 + p * 0.12);
      b.benda.position.y = 0.28 * (1 - p);
    }).then(() => { b.es.visible = false; });
    await a.tunggu(ucap(`inggris.${b.kata}`, `kata.${b.kata}`, ...(akhir ? [pujian()] : [])));
    await a.jeda(0.4);
    if (sisa.length) {
      wawo.sikap = 'diam';
      dengar = [`inggris.${sisa[0].kata}`, `inggris.${sisa[0].kata}`];
      siapkan();
      void k.petunjuk(...dengar);
      return;
    }
    ke++;
    if (!akhir) { wawo.sikap = 'diam'; minta(); return; }
    if (k.selesai(keliru === 0)) soalBaru();
  }

  return { adegan: a, mulai: soalBaru, akhiri: () => geometriEs.dispose() };
};
