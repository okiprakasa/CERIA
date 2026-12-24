import * as THREE from 'three';
import { el, tombol } from '../../antarmuka/el';
import { IKON } from '../../antarmuka/ikon';
import { Adegan, halus, type Bingkai } from '../../dunia/adegan';
import { alasIstana, bagianBalok, gambarBalok } from '../../dunia/balok';
import { jala, type Bagian } from '../../dunia/bentuk';
import { Nuri } from '../../dunia/tokoh';
import { efek, ucap } from '../../inti/suara';
import { pujian, type PembuatPermainan } from '../jenis';
import { BAGIAN, buatSoal, kunci, melintang, putarBalok, siap, TEMA, type Balok, type Macam, type SoalIstana } from './soal';

/** Jangkauan dari titik lepas ke tengah tempat balok, dalam piksel. */
const JANGKAU = 64;
type Sorotan = Pick<Bingkai, 'sasaran' | 'lebar' | 'tinggi' | 'bawah'>;
const UTUH: Sorotan = { sasaran: [0, 6.6, 0], lebar: 19, tinggi: 22, bawah: 0.04 };
type Butir = Macam & { sisa: number; tombol: HTMLButtonElement; gambar: HTMLElement };

export const buat: PembuatPermainan = (k) => {
  const a = new Adegan();
  a.bingkai = { arah: [0, 0.62, 1], atas: 0.12, ...UTUH };
  // Istana utuh dilihat dari jauh, jadi kabutnya ikut mundur.
  Object.assign(a.scene.fog as THREE.Fog, { near: 75, far: 170 });
  a.kamera.far = 260;
  a.scene.add(jala([['tabung', '#efe6fa', 0, -1.3, -4, 130, 1, 110], ['bola', '#ffffff', -22, -2, -34, 40, 16, 14], ['bola', '#f7f1ff', 22, -2, -36, 44, 20, 14]] as Bagian[]));
  const model = new THREE.Group();
  const nuri = new Nuri();
  nuri.grup.position.set(-7, 0, 4.5);
  nuri.grup.scale.setScalar(1.3);
  nuri.grup.rotation.y = 0.4;
  model.add(nuri.grup);
  a.scene.add(model);
  a.saatGeser = (dx) => { model.rotation.y += dx * 0.009; };

  const baki = el('div', { kelas: 'baki-balok' });
  const lihat = tombol('bulat', 'Lihat contohnya', IKON.mata, () => { if (!sibuk) void contoh(); });
  const putar = tombol('bulat', 'Putar balok', IKON.putar, () => {
    if (sibuk) return;
    diputar = !diputar;
    putar.classList.remove('bersinar');
    efek('ketuk');
    gambarBaki();
  });
  const papan = el('div', { kelas: 'papan-balok' }, baki, el('div', { kelas: 'lajur' }, lihat, putar));
  k.lapisan.append(papan);

  let soal: SoalIstana;
  let warna: Record<string, string>;
  let pasang = new Set<number>();
  let tubuh: THREE.Mesh | null = null;
  let bayangan: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>[] = [];
  let butir: Butir[] = [];
  let terpilih: Butir | null = null;
  let diputar = false;
  let keliru = 0;
  let keliruIni = 0;
  let sibuk = true;

  a.tiapBingkai.push((dt, t) => {
    nuri.perbarui(dt);
    bayangan.forEach((m, i) => {
      m.visible = !sibuk && !pasang.has(i) && (soal.bayangan !== 'tidak' || keliruIni >= 2) && siap(soal.target, i, pasang);
      m.material.opacity = 0.5 + Math.sin(t * 4) * 0.16;
    });
  });

  const buang = (m: THREE.Mesh) => {
    m.removeFromParent();
    m.traverse((o) => { (o as THREE.Mesh).geometry.dispose(); ((o as THREE.Mesh).material as THREE.Material).dispose(); });
  };
  const terpasang = () => [...soal.sudah, ...soal.target.filter((_, i) => pasang.has(i))];

  /** Semua balok yang sudah terpasang digabung menjadi satu mesh. */
  function bangun(isi: readonly Balok[]) {
    if (tubuh) buang(tubuh);
    tubuh = jala([...alasIstana(warna), ...bagianBalok(isi, warna)]);
    model.add(tubuh);
  }

  const bagianIni = (): Sorotan => {
    const [x1, x2] = [Math.min(...soal.target.map((b) => b.x)), Math.max(...soal.target.map((b) => b.x + b.lx))];
    const [y1, y2] = [Math.min(...soal.target.map((b) => b.y)), Math.max(...soal.target.map((b) => b.y + b.t))];
    const [z1, z2] = [Math.min(...soal.target.map((b) => b.z)), Math.max(...soal.target.map((b) => b.z + b.lz))];
    return { sasaran: [(x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2], lebar: Math.max(9, x2 - x1 + 3), tinggi: Math.max(9, (y2 - y1) * 0.85 + (z2 - z1) * 0.55 + 3), bawah: papan.offsetHeight / a.tinggiLayar };
  };
  function bingkai(ke: Sorotan, lama: number) {
    const { sasaran: s, lebar, tinggi, bawah } = a.bingkai;
    const antara = (x: number, y: number, p: number) => x + (y - x) * p;
    const putaran = model.rotation.y % (Math.PI * 2);
    return a.gerak(lama, (q) => {
      const p = halus(q);
      a.bingkai.sasaran = s.map((v, i) => antara(v, ke.sasaran[i], p)) as [number, number, number];
      a.bingkai.lebar = antara(lebar, ke.lebar, p);
      a.bingkai.tinggi = antara(tinggi, ke.tinggi, p);
      a.bingkai.bawah = antara(bawah, ke.bawah, p);
      model.rotation.y = antara(putaran, 0, p);
      a.tata(a.lebarLayar, a.tinggiLayar);
    });
  }

  function kunciLayar(ya: boolean) {
    sibuk = ya;
    k.lapisan.classList.toggle('terkunci', ya);
  }

  async function soalBaru() {
    kunciLayar(true);
    soal = buatSoal(k.istana.ke(), k.tingkat(), Math.random);
    warna = TEMA[soal.tema];
    pasang = new Set();
    keliru = keliruIni = 0;
    terpilih = null;
    diputar = false;
    nuri.sikap = 'diam';
    putar.hidden = !soal.putar;
    bayangan.forEach(buang);
    bayangan = soal.target.map((b) => {
      const w = soal.bayangan === 'polos' ? Object.fromEntries(Object.keys(warna).map((n) => [n, '#fff3b8'])) : warna;
      const m = jala(bagianBalok([b], w), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, emissive: 0x554400, depthWrite: false })) as unknown as (typeof bayangan)[number];
      const g = new THREE.BoxGeometry(b.lx, b.t, b.lz);
      const tepi = new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: 0xf4742b }));
      g.dispose();
      tepi.position.set(b.x + b.lx / 2, b.y + b.t / 2, b.z + b.lz / 2);
      m.add(tepi);
      m.visible = false;
      model.add(m);
      return m;
    });
    butir = soal.baki.map((m) => {
      const gambar = el('span', {});
      const t = el('button', { type: 'button', kelas: 'butir', 'aria-label': `${m.contoh.jenis} ${m.contoh.warna} ${m.contoh.lx} kali ${m.contoh.lz}`, 'data-kunci': m.kunci }, gambar);
      const b: Butir = { ...m, sisa: Math.max(1, m.jumlah), tombol: t, gambar };
      seret(b);
      return b;
    });
    baki.replaceChildren(...butir.map((b) => b.tombol));
    gambarBaki();
    papan.classList.remove('turun');
    delete k.lapisan.dataset.soal;
    bangun(soal.sudah);
    void k.petunjuk('istana.lihat', 'istana.pasang', ...(soal.putar ? ['istana.kadang'] : []));
    await bingkai(bagianIni(), 0.7);
    await contoh();
    // Untuk uji: macam balok, perlu diputar, dan tengahnya di layar, menurut urutan pasang.
    k.lapisan.dataset.soal = JSON.stringify(soal.target.map((b) => { const p = tengah(b); return [kunci(b), soal.putar && melintang(b), Math.round(p.x), Math.round(p.y)]; }));
  }

  /** Memperlihatkan bagian yang sudah jadi sebentar; boleh diulang sesering yang anak mau. */
  async function contoh() {
    lihat.classList.remove('bersinar');
    kunciLayar(true);
    const m = jala(bagianBalok(soal.target.filter((_, i) => !pasang.has(i)), warna, [...soal.sudah, ...soal.target]));
    model.add(m);
    await a.gerak(0.3, (p) => { m.position.y = (1 - halus(p)) * 2; });
    const r = model.rotation.y;
    await a.gerak(2.6, (p) => { model.rotation.y = r + Math.sin(p * Math.PI * 2) * 0.45; });
    await a.gerak(0.3, (p) => m.scale.setScalar(1 - 0.98 * p));
    buang(m);
    kunciLayar(false);
  }

  function gambarBaki() {
    for (const b of butir) {
      b.gambar.innerHTML = gambarBalok(diputar && b.contoh.lx !== b.contoh.lz ? putarBalok(b.contoh) : b.contoh, warna);
      b.tombol.querySelector('b')?.remove();
      if (b.sisa > 1) b.tombol.append(el('b', {}, `${b.sisa}`));
      b.tombol.disabled = b.sisa < 1;
      b.tombol.classList.toggle('terpilih', b === terpilih);
    }
  }

  const tengah = (b: Balok) => a.keLayar(model.localToWorld(new THREE.Vector3(b.x + b.lx / 2, b.y + b.t / 2, b.z + b.lz / 2)));

  /** Balok bisa diseret, atau diketuk lalu tempatnya diketuk. */
  function seret(b: Butir) {
    let awal: { id: number; x: number; y: number; jauh: boolean } | null = null;
    b.tombol.addEventListener('pointerdown', (e) => {
      if (awal || sibuk) return;
      awal = { id: e.pointerId, x: e.clientX, y: e.clientY, jauh: false };
      b.tombol.setPointerCapture(e.pointerId);
      efek('ketuk');
    });
    b.tombol.addEventListener('pointermove', (e) => {
      if (awal?.id !== e.pointerId) return;
      const [dx, dy] = [e.clientX - awal.x, e.clientY - awal.y];
      if (!awal.jauh && Math.hypot(dx, dy) < 12) return;
      awal.jauh = true;
      b.tombol.classList.add('diseret');
      b.gambar.style.transform = `translate(${dx}px, ${dy}px) scale(1.15)`;
    });
    const lepas = (e: PointerEvent) => {
      if (awal?.id !== e.pointerId) return;
      const { jauh } = awal;
      awal = null;
      b.tombol.classList.remove('diseret');
      b.gambar.style.transform = '';
      if (e.type !== 'pointerup' || sibuk) return;
      if (jauh) taruh(b, e.clientX, e.clientY);
      else { terpilih = terpilih === b ? null : b; gambarBaki(); }
    };
    b.tombol.addEventListener('pointerup', lepas);
    b.tombol.addEventListener('pointercancel', lepas);
  }
  a.saatKetuk = (x, y) => { if (terpilih && !sibuk) taruh(terpilih, x, y); };

  const goyang = (e: HTMLElement) => {
    e.classList.add('goyang');
    e.addEventListener('animationend', () => e.classList.remove('goyang'), { once: true });
  };

  function taruh(b: Butir, x: number, y: number) {
    const dekat = soal.target.map((t, i) => { const p = tengah(t); return { t, i, d: Math.hypot(p.x - x, p.y - y) }; })
      .filter(({ i, d }) => !pasang.has(i) && d < JANGKAU).sort((m, n) => m.d - n.d);
    goyangBila: {
      // Jauh dari semua tempat: balok kembali ke baki tanpa dihitung keliru, dan contohnya ditawarkan lagi.
      if (!dekat.length) {
        lihat.classList.add('bersinar');
        void ucap('istana.jauh');
        break goyangBila;
      }
      const sama = dekat.filter(({ t }) => kunci(t) === b.kunci);
      if (!sama.length) {
        keliru++;
        keliruIni++;
        efek('lagi');
        void ucap('istana.salah');
        break goyangBila;
      }
      const pas = sama.filter(({ t }) => !soal.putar || t.lx === t.lz || melintang(t) === diputar);
      if (!pas.length) {
        efek('lagi');
        putar.classList.add('bersinar');
        void ucap('istana.putar');
        break goyangBila;
      }
      const boleh = pas.find(({ i }) => siap(soal.target, i, pasang));
      if (!boleh) { efek('lagi'); void ucap('istana.bawah'); break goyangBila; }
      void jatuhkan(b, boleh.i);
      return;
    }
    goyang(b.tombol);
  }

  async function jatuhkan(b: Butir, i: number) {
    pasang.add(i);
    keliruIni = 0;
    b.sisa--;
    if (b.sisa < 1 && terpilih === b) terpilih = null;
    gambarBaki();
    const usai = pasang.size === soal.target.length;
    if (usai) kunciLayar(true);
    const m = jala(bagianBalok([soal.target[i]], warna));
    m.position.y = 1.6;
    model.add(m);
    await a.gerak(0.22, (p) => { m.position.y = 1.6 * (1 - p * p); });
    efek('taruh');
    buang(m);
    bangun(terpasang());
    if (usai) await selesai();
  }

  async function selesai() {
    k.istana.maju();
    papan.classList.add('turun');
    const utuh = soal.bagian === BAGIAN.length - 1;
    nuri.sikap = 'senang';
    efek(utuh ? 'hadiah' : 'benar');
    const suara = ucap(utuh ? 'istana.jadi' : 'istana.bagian', pujian());
    await bingkai(UTUH, 0.8);
    a.rayakan(new THREE.Vector3(0, 11, 7));
    if (utuh) for (const x of [-5, 5]) void a.jeda(x > 0 ? 1.2 : 0.6).then(() => a.rayakan(new THREE.Vector3(x, 12, 7)));
    await a.gerak(utuh ? 5 : 1.8, (p) => { model.rotation.y = halus(p) * Math.PI * 2; });
    await a.tunggu(suara);
    if (k.selesai(keliru <= 1)) void soalBaru();
  }

  return { adegan: a, mulai: () => void soalBaru(), akhiri: () => undefined };
};
