import * as THREE from 'three';
import { el, tombol } from '../../antarmuka/el';
import { IKON } from '../../antarmuka/ikon';
import { Adegan } from '../../dunia/adegan';
import { jala, type Bagian } from '../../dunia/bentuk';
import { Gugu } from '../../dunia/tokoh';
import { data } from '../../inti/simpanan';
import { efek, ucap } from '../../inti/suara';
import { pujian, type PembuatPermainan } from '../jenis';
import { buatMakhluk } from './makhluk';
import { beda, buatSoal, kunciKata, type Pesan } from './soal';

const LETAK: Record<number, [number, number][]> = {
  4: [[-1.55, -3.7], [1.55, -3.7], [-1.55, 0.2], [1.55, 0.2]],
  5: [[-1.55, -5.2], [1.55, -5.2], [0, -2.5], [-1.55, 0.2], [1.55, 0.2]],
};
const PER_SOAL = 2;
const RAKIT: Bagian[] = [...[-0.96, -0.48, 0, 0.48, 0.96].map((z, i): Bagian => ['kotak', i % 2 ? '#d9a566' : '#c99352', 0, 0, z, 2.7, 0.24, 0.45]),
  ['kotak', '#fff1dc', -0.95, 0.1, 0, 0.16, 0.12, 2.36], ['kotak', '#fff1dc', 0.95, 0.1, 0, 0.16, 0.12, 2.36]];

interface Rakit { grup: THREE.Group; isi: THREE.Group; kena: THREE.Object3D[]; cahaya: THREE.Mesh }

/** Botol Pesan: membaca pesan 3-4 kata, lalu mengetuk rakit yang cocok. */
export const buat: PembuatPermainan = (k) => {
  const a = new Adegan();
  a.bingkai = { arah: [0, 0.72, 1], sasaran: [0, 0.6, -0.1], lebar: 6.4, tinggi: 8, atas: 0.24, bawah: 0.03 };
  const laut = new THREE.Mesh(new THREE.CircleGeometry(60, 40), a.laut);
  laut.rotation.x = -Math.PI / 2;
  laut.position.y = -0.1;
  a.scene.add(laut, jala([
    ['cakram', '#ffe7b3', 0, -0.3, 6, 13, 0.7, 6.4], ['cakram', '#ffffff', 0, -0.36, 5.9, 13.7, 0.62, 7.1],
    ['bola', '#ffe7b3', -7, -0.4, -10, 7, 2, 4], ['bola', '#8fd0b4', -7, 0.4, -10.4, 4, 2.4, 2.4], ['bola', '#ffe7b3', 7.5, -0.4, -12, 8, 2, 4], ['bola', '#a5dcc4', 7.5, 0.4, -12.4, 5, 3, 3],
    ['bintang', '#ff8fab', -2.5, 0.1, 4.1, 0.5, 0.5, 0.14, -80],
  ]));
  const gugu = new Gugu();
  gugu.grup.position.set(-0.75, 0.05, 3.9);
  gugu.grup.rotation.y = 0.2;
  gugu.grup.scale.setScalar(0.85);
  const botol = jala([['bola', '#a8e2f2', 0, 0.55, 0, 1.15, 1.1, 0.8], ['tabung', '#a8e2f2', 0, 1.12, 0, 0.42, 0.3, 0.42], ['donat', '#ffffff', 0, 1.24, 0, 0.56, 0.54, 0.8, 90], ['tabung', '#b98752', 0, 1.34, 0, 0.36, 0.26, 0.36],
    // Gulungan pesan berpita merah di dalam botol bulat
    ['tabung', '#fff6dc', 0, 0.55, 0.3, 0.3, 0.72, 0.3, 0, 0, 62], ['tabung', '#ef5f5f', 0, 0.55, 0.3, 0.33, 0.13, 0.33, 0, 0, 62]]);
  botol.position.set(0.95, 0.05, 4);
  botol.rotation.z = -0.15;
  a.scene.add(gugu.grup, botol);

  const kertas = tombol('pesan', 'Bacakan pesannya', undefined, () => { void bacakan(true); });
  k.lapisan.append(kertas);

  let pesan: Pesan;
  let rakit: Rakit[] = [];
  let ke = 0;
  let keliru = 0;
  let keliruIni = 0;
  let sibuk = true;
  let nomor = 0;
  let bacaan = 0;

  a.tiapBingkai.push((dt, t) => {
    gugu.perbarui(dt);
    rakit.forEach((r, i) => {
      r.grup.position.y = 0.12 + Math.sin(t * 1.5 + i * 1.7) * 0.05;
      r.isi.rotation.y = Math.sin(t * 0.8 + i) * 0.22;
      const saran = !sibuk && keliruIni >= 2 && i === pesan.benar;
      r.cahaya.visible = saran;
      r.grup.scale.setScalar(saran ? 1.03 + Math.sin(t * 6) * 0.05 : 1);
    });
  });

  function buang(o: THREE.Object3D) {
    o.removeFromParent();
    o.traverse((x) => { const m = x as THREE.Mesh<THREE.BufferGeometry, THREE.Material>; m.geometry?.dispose(); m.material?.dispose(); });
  }

  function pesanBaru() {
    const lalu = pesan?.pilihan[pesan.benar].benda;
    rakit.forEach((r) => buang(r.grup));
    pesan = buatSoal(k.tingkat(), Math.random, lalu);
    keliruIni = 0;
    nomor++;
    bacaan++;
    gugu.sikap = 'diam';
    const letak = LETAK[pesan.pilihan.length];
    const lima = letak.length === 5;
    Object.assign(a.bingkai, { sasaran: [0, 0.6, lima ? -0.7 : -0.1], tinggi: lima ? 9.4 : 8 });
    a.tata(a.lebarLayar, a.tinggiLayar);
    rakit = pesan.pilihan.map((m, i) => {
      const grup = new THREE.Group();
      grup.position.set(letak[i][0], 0.12, letak[i][1]);
      const isi = buatMakhluk(m);
      isi.position.y = 0.14;
      const papan = jala(RAKIT);
      const cahaya = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.9, 40), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.9, depthWrite: false }));
      cahaya.rotation.x = -Math.PI / 2;
      cahaya.position.y = -0.1;
      cahaya.visible = false;
      grup.add(papan, isi, cahaya);
      a.scene.add(grup);
      void a.gerak(0.5, (p) => isi.scale.setScalar(0.3 + 0.7 * p));
      return { grup, isi, kena: [papan, isi], cahaya };
    });
    a.scene.updateMatrixWorld(); // rakit baru langsung bisa diketuk, sebelum bingkai berikutnya digambar
    kertas.replaceChildren(el('i', { ikon: IKON.suara }), ...pesan.kata.map(({ teks }) => el('b', {}, teks)));
    const p = a.keLayar(new THREE.Vector3(letak[pesan.benar][0], 0.25, letak[pesan.benar][1]));
    const q = a.keLayar(new THREE.Vector3(...letak[(pesan.benar + 1) % letak.length].flatMap((v, i) => (i ? [0.25, v] : [v])) as [number, number, number]));
    // Letak jawaban, lalu letak satu rakit yang keliru.
    k.lapisan.dataset.soal = JSON.stringify([nomor, Math.round(p.x), Math.round(p.y), pesan.kata.map((x) => x.teks).join(' '), Math.round(q.x), Math.round(q.y)]);
    sibuk = false;
    k.lapisan.classList.remove('terkunci');
    // Pesannya sendiri tidak langsung dibacakan, supaya anak membaca lebih dulu.
    void k.petunjuk(...(ke ? [] : ['botol.mulai']), 'botol.dengar');
  }

  /** Membacakan kata demi kata; kata yang berbunyi ikut menyala. */
  async function bacakan(diminta: boolean) {
    if (sibuk && diminta) return;
    const ini = ++bacaan;
    // Di tingkat pertama mendengarkan adalah bagian dari belajar; setelah itu dihitung bantuan.
    if (diminta && k.tingkat() > 1) keliru++;
    const kata = [...kertas.querySelectorAll('b')];
    const padam = () => kata.forEach((b) => b.classList.remove('dibaca'));
    for (const [i, { kunci }] of pesan.kata.entries()) {
      padam();
      kata[i].classList.add('dibaca');
      await a.tunggu(ucap(kunci));
      if (!data.setelan.suara) await a.jeda(0.6);
      if (ini !== bacaan) { kata[i].classList.remove('dibaca'); return; }
    }
    padam();
  }

  a.saatKetuk = (x, y) => {
    if (sibuk) return;
    const kena = a.kena(x, y, rakit.flatMap((r) => r.kena))?.object;
    const i = rakit.findIndex((r) => r.kena[0] === kena || r.isi.children.includes(kena!));
    if (i < 0) return;
    bacaan++;
    kertas.querySelector('.dibaca')?.classList.remove('dibaca');
    if (i === pesan.benar) { void cocok(i); return; }
    keliru++;
    keliruIni++;
    efek('lagi');
    void a.goyang(rakit[i].isi);
    // Pilihan yang keliru disebutkan, lalu kata yang membedakannya bersinar di kertas.
    const sifat = beda(pesan, i);
    const j = pesan.kata.findIndex((q) => q.sifat === sifat);
    const kata = kertas.querySelectorAll('b');
    kata.forEach((b, n) => b.classList.toggle('bersinar', n === j));
    void ucap('botol.itu', ...pesan.kata.map((q) => kunciKata(q.sifat, pesan.pilihan[i][q.sifat]!)), 'botol.baca');
  };

  async function cocok(i: number) {
    sibuk = true;
    k.lapisan.classList.add('terkunci');
    const akhir = ke === PER_SOAL - 1;
    efek(akhir ? 'benar' : 'petik');
    gugu.sikap = 'senang';
    kertas.querySelector('.bersinar')?.classList.remove('bersinar');
    const { grup, isi } = rakit[i];
    a.rayakan(grup.position.clone().add(new THREE.Vector3(0, 1.4, 0.6)));
    void a.gerak(1.2, (p) => { isi.position.y = 0.14 + Math.abs(Math.sin(p * Math.PI * 3)) * 0.45 * (1 - p); });
    await bacakan(false);
    await a.tunggu(ucap(pujian()));
    await a.jeda(0.3);
    ke++;
    if (!akhir) { pesanBaru(); return; }
    if (k.selesai(keliru === 0)) soalBaru();
  }

  function soalBaru() {
    ke = keliru = 0;
    pesanBaru();
  }
  return { adegan: a, mulai: soalBaru, akhiri: () => { bacaan++; } };
};
