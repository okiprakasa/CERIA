import * as THREE from 'three';
import { el, tombol } from '../../antarmuka/el';
import { IKON } from '../../antarmuka/ikon';
import { Adegan, halus } from '../../dunia/adegan';
import { bahan, bayangan, gabung, jala, type Bagian } from '../../dunia/bentuk';
import { Lila } from '../../dunia/tokoh';
import { data } from '../../inti/simpanan';
import { efek, ucap } from '../../inti/suara';
import { pujian, type PembuatPermainan } from '../jenis';
import { buatSoal, type Buah, type SoalBuah } from './soal';

const BENTUK: Record<Buah, Bagian[]> = {
  apel: [['bola', '#ef4b4b', 0, 0, 0, 0.8, 0.74, 0.8], ['tabung', '#7a4a28', 0, 0.42, 0, 0.06, 0.22, 0.06], ['bola', '#4fbf5f', 0.13, 0.46, 0, 0.26, 0.08, 0.15, 0, 0, 20]],
  jeruk: [['bola', '#ff9434', 0, 0, 0, 0.78, 0.76, 0.78], ['bola', '#3a9d52', 0, 0.38, 0, 0.24, 0.08, 0.24]],
  mangga: [['bola', '#ffc53a', 0, 0, 0, 0.68, 0.84, 0.64, 0, 0, 18], ['bola', '#ff8a4c', 0.12, 0.14, 0.02, 0.46, 0.5, 0.58], ['tabung', '#7a4a28', -0.12, 0.42, 0, 0.06, 0.18, 0.06]],
};
const KERANJANG = new THREE.Vector3(1.55, 0, 1.6);

export const buat: PembuatPermainan = (k) => {
  const a = new Adegan();
  a.bingkai = { arah: [0, 0.2, 1], sasaran: [0, 3.15, 0], lebar: 7, tinggi: 8.6, atas: 0.29, bawah: 0.14 };
  a.scene.add(jala([
    ['tabung', '#7ed36b', 0, -0.25, -4, 44, 0.5, 24], ['bola', '#6cc75f', -11, -1, -14, 18, 8, 6], ['bola', '#8fdc7c', 10, -1, -15, 20, 10, 6],
    ['tabung', '#a8703f', 0, 1.6, -0.7, 1.1, 3.4, 1.1], ['kerucut', '#a8703f', 0, 0.35, -0.7, 2, 1, 1.8],
    ['bola', '#48b562', 0, 4.9, -1.2, 6.8, 5.6, 2.6], ['bola', '#54c06c', -2.1, 3.9, -1.1, 3.4, 3, 2.3], ['bola', '#54c06c', 2.1, 3.9, -1.1, 3.4, 3, 2.3], ['bola', '#5cc974', 0, 6.4, -1.2, 4.6, 2.6, 2.2],
    ['kotak', '#ff9cc0', 0.2, 0.02, 1.7, 5.6, 0.05, 2.4], ['kotak', '#ffffff', 0.2, 0.035, 1.7, 5.6, 0.05, 0.3],
  ]), bayangan(0, -0.7, 5.6, 0.01));

  const lila = new Lila();
  lila.grup.position.set(-1.6, 0.05, 1.3);
  lila.grup.rotation.y = 0.35;
  lila.grup.scale.setScalar(1.1);
  a.tiapBingkai.push((dt) => lila.perbarui(dt));
  const keranjang = jala([['cawan', '#c08a52', 0, 0.4, 0, 2.1, 0.8, 1.9], ['donat', '#a06a36', 0, 0.8, 0, 2.2, 2, 1.3, 90], ['tabung', '#8a5a34', 0, 0.74, 0, 1.75, 0.08, 1.6]]);
  keranjang.position.copy(KERANJANG);
  const tumpukan = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.3, 1.6), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  tumpukan.position.copy(KERANJANG).setY(1.3);
  a.scene.add(lila.grup, keranjang, tumpukan, bayangan(KERANJANG.x, KERANJANG.z, 2.4, 0.07));

  const kartu = el('div', { kelas: 'kartu-soal' });
  const hitungan = el('div', { kelas: 'hitungan' }, '0');
  const kembali = tombol('bulat', 'Kembalikan satu buah', IKON.balik, () => kembalikan());
  const siap = tombol('bulat besar hijau', `Berikan kepada ${data.nama.lila}`, IKON.cek, () => { void periksa(); });
  k.lapisan.append(kartu, hitungan, el('div', { kelas: 'bawah' }, kembali, siap));
  a.saatTata = () => {
    const p = a.keLayar(KERANJANG.clone().setY(0.3).setZ(KERANJANG.z + 1));
    hitungan.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
  };

  let soal: SoalBuah;
  let pohon: { m: THREE.Mesh; asal: THREE.Vector3 }[] = [];
  let isi: { m: THREE.Mesh; asal: THREE.Vector3 }[] = [];
  let keliru = 0;
  let sibuk = false;

  const gambarBuah = (n: number, coret = 0, kolom = n > 10 ? 10 : 5) => el('span', { kelas: `deret kolom${kolom}` },
    ...Array.from({ length: n }, (_, i) => el('i', { kelas: `buah ${soal.buah}${i >= n - coret ? ' coret' : ''}` })));

  function tulisKartu(hasil?: number) {
    const { jenis, suku } = soal;
    const [x, y] = suku;
    const angka = (t: string | number) => el('b', {}, String(t));
    const rumus = jenis === 'kali' ? [angka(x), angka('×'), angka(y)] : suku.flatMap((n, i) => [...(i ? [angka(n > 0 ? '+' : '−')] : []), angka(Math.abs(n))]);
    // Tiga bilangan atau jumlah yang besar cukup ditemani satu buah; menghitungnya bagian dari soal.
    const gambar = jenis === 'kali' ? el('div', { kelas: 'lajur kelompok' }, ...Array.from({ length: x }, () => gambarBuah(y, 0, y <= 4 ? 2 : y <= 6 ? 3 : 5)))
      : suku.length > 2 || x > 10 && y > 0 || y > 10 ? el('i', { kelas: `buah besar ${soal.buah}` })
        : y > 0 ? el('div', { kelas: 'lajur' }, gambarBuah(x), gambarBuah(y)) : gambarBuah(x, -y);
    kartu.replaceChildren(el('div', { kelas: `lajur${suku.length > 2 ? ' rapat' : ''}` }, ...rumus, ...(hasil === undefined ? [] : [angka('='), angka(hasil)])), gambar);
  }
  const ucapanRumus = (): string[] => {
    const { jenis, suku, buah } = soal;
    return jenis === 'kali' ? [`angka.${suku[0]}`, 'buah.keranjang', `angka.${suku[1]}`, `buah.${buah}`]
      : suku.flatMap((n, i) => [...(i ? [n > 0 ? 'buah.tambah' : 'buah.kurangi'] : []), `angka.${Math.abs(n)}`]);
  };
  const ucapanSoal = () => ['buah.hitung', ...ucapanRumus()];

  function letakPohon(n: number): THREE.Vector3[] {
    const kolom = n <= 9 ? 3 : n <= 16 ? 4 : 5;
    const baris = Math.ceil(n / kolom);
    const [jx, jy] = [n <= 9 ? 1.65 : n <= 16 ? 1.4 : 1.14, baris > 4 ? 0.94 : 1.12];
    return Array.from({ length: n }, (_, i) => {
      const b = Math.floor(i / kolom);
      const diBaris = b === baris - 1 ? n - b * kolom : kolom;
      const x = ((i % kolom) - (diBaris - 1) / 2) * jx;
      return new THREE.Vector3(x + Math.sin(i * 7) * 0.08, 4.75 + ((baris - 1) / 2 - b) * jy + Math.cos(i * 5) * 0.08, 0.35);
    });
  }
  const letakKeranjang = (i: number) => {
    const [lapis, j] = [Math.floor(i / 7), i % 7];
    const s = (j / 6) * Math.PI * 2 + lapis;
    const r = j === 6 ? 0 : 0.62 - lapis * 0.06;
    return KERANJANG.clone().add(new THREE.Vector3(Math.cos(s) * r, 0.98 + lapis * 0.42 + (j === 6 ? 0.1 : 0), Math.sin(s) * r * 0.85));
  };
  const segarkan = () => {
    hitungan.textContent = String(isi.length);
    kembali.disabled = isi.length === 0;
    siap.disabled = isi.length === 0;
  };

  function soalBaru() {
    [...pohon, ...isi].forEach(({ m }) => m.removeFromParent());
    const lama = [...pohon, ...isi][0]?.m;
    lama?.geometry.dispose();
    (lama?.material as THREE.Material | undefined)?.dispose();
    soal = buatSoal(k.tingkat(), Math.random, soal?.jawab);
    const [g, b] = [gabung(BENTUK[soal.buah]), bahan()];
    isi = [];
    pohon = letakPohon(soal.dipohon).map((asal) => {
      const m = new THREE.Mesh(g, b);
      m.position.copy(asal);
      a.scene.add(m);
      return { m, asal };
    });
    keliru = 0;
    sibuk = false;
    k.lapisan.classList.remove('terkunci');
    lila.sikap = 'diam';
    k.lapisan.dataset.soal = String(soal.jawab);
    tulisKartu();
    segarkan();
    void k.petunjuk(...ucapanSoal());
  }

  /** Penerbangan baru membatalkan yang lama, supaya ketukan cepat tidak membuat buah tersasar. */
  const penerbangan = new WeakMap<THREE.Mesh, number>();
  function terbang(m: THREE.Mesh, ke: THREE.Vector3, skala: number) {
    const ini = (penerbangan.get(m) ?? 0) + 1;
    penerbangan.set(m, ini);
    const [dari, awal] = [m.position.clone(), m.scale.x];
    return a.gerak(0.5, (p) => {
      if (penerbangan.get(m) !== ini) return;
      m.position.lerpVectors(dari, ke, halus(p));
      m.position.y += Math.sin(p * Math.PI) * 0.6;
      m.scale.setScalar(awal + (skala - awal) * p);
    });
  }

  a.saatKetuk = (x, y) => {
    if (sibuk) return;
    // Hanya keranjang dan tumpukannya; buah yang sedang terbang tidak ikut terhitung.
    if (a.kena(x, y, [keranjang, tumpukan])) { kembalikan(); return; }
    let terbaik: (typeof pohon)[number] | null = null;
    let jarak = 46;
    for (const f of pohon) {
      const p = a.keLayar(f.asal);
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < jarak) [terbaik, jarak] = [f, d];
    }
    if (!terbaik) return;
    pohon.splice(pohon.indexOf(terbaik), 1);
    isi.push(terbaik);
    void terbang(terbaik.m, letakKeranjang(isi.length - 1), 0.72);
    efek('petik');
    void ucap(`angka.${Math.min(20, isi.length)}`);
    segarkan();
  };

  function kembalikan() {
    if (sibuk) return;
    const f = isi.pop();
    if (!f) return;
    pohon.push(f);
    void terbang(f.m, f.asal, 1);
    efek('ketuk');
    void ucap(`angka.${isi.length}`);
    segarkan();
  }

  async function periksa() {
    if (sibuk) return;
    if (isi.length !== soal.jawab) {
      keliru++;
      efek('lagi');
      void a.goyang(keranjang);
      const arah = isi.length < soal.jawab ? 'buah.belum' : 'buah.lebih';
      // Salah kedua kali: jawabannya ikut disebutkan supaya anak tidak buntu.
      void ucap(arah, ...(keliru >= 2 ? ['buah.minta', `angka.${soal.jawab}`, `buah.${soal.buah}`] : ucapanSoal()));
      return;
    }
    sibuk = true;
    k.lapisan.classList.add('terkunci');
    siap.disabled = kembali.disabled = true;
    lila.sikap = 'senang';
    efek('benar');
    a.rayakan(new THREE.Vector3(0, 2.6, 2));
    const { jenis, jawab } = soal;
    tulisKartu(jawab);
    const makan = isi.map(async ({ m }, i) => {
      await a.jeda(0.4 + i * 0.09);
      await terbang(m, new THREE.Vector3(-1.45, 1.9, 1.95), 0.6);
      m.visible = false;
    });
    await a.tunggu(ucap(...ucapanRumus(), jenis === 'kali' ? 'buah.semua' : 'buah.sama', `angka.${jawab}`, 'buah.kenyang', pujian()));
    await Promise.all(makan);
    await a.jeda(0.3);
    if (k.selesai(keliru === 0)) soalBaru();
  }

  return { adegan: a, mulai: soalBaru, akhiri: () => undefined };
};
