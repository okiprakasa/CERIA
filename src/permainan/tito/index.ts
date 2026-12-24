import * as THREE from 'three';
import { el, tombol } from '../../antarmuka/el';
import { IKON } from '../../antarmuka/ikon';
import { Adegan } from '../../dunia/adegan';
import { jala, type Bagian } from '../../dunia/bentuk';
import { Tito } from '../../dunia/tokoh';
import { efek, ucap } from '../../inti/suara';
import { pujian, type PembuatPermainan } from '../jenis';
import { buatSoal, jalankan, KALI, type Kartu, type Letak, type SoalTito } from './soal';

const NAMA: Record<Kartu, string> = { maju: 'Maju', kiri: 'Belok kiri', kanan: 'Belok kanan', ulang: 'Ulang tiga kali' };

export const buat: PembuatPermainan = (k) => {
  const a = new Adegan();
  a.bingkai = { arah: [0, 1, 0.62], sasaran: [0, 0, 0], lebar: 5, tinggi: 5, atas: 0.1, bawah: 0.4 };
  const tanah = new THREE.Mesh(new THREE.CircleGeometry(40, 40), new THREE.MeshLambertMaterial({ color: 0x86d873 }));
  tanah.rotation.x = -Math.PI / 2;
  tanah.position.y = -0.2;
  const tito = new Tito();
  a.scene.add(tanah, tito.grup);
  a.tiapBingkai.push((dt) => tito.perbarui(dt));

  const barisan = el('div', { kelas: 'barisan' });
  const pilihan = el('div', { kelas: 'pilihan' });
  const jalan = tombol('jalan', 'Jalan', IKON.main, () => { void mulaiJalan(); });
  k.lapisan.append(el('div', { kelas: 'papan-kartu' }, barisan, pilihan));

  let soal: SoalTito;
  let susunan: (Kartu | null)[] = [];
  let peta: THREE.Mesh | null = null;
  let bintang: THREE.Mesh | null = null;
  let keliru = 0;
  let sibuk = false;
  /** Petak dan kartu yang disorot setelah dua kali meleset. */
  let sorot: { petak: number; kartu: Kartu } | null = null;
  a.tiapBingkai.push((_, t) => {
    if (bintang) { bintang.rotation.y = Math.sin(t * 1.8) * 0.5; bintang.position.y = 0.6 + Math.sin(t * 2.5) * 0.08; }
  });

  const titik = (x: number, y: number) => new THREE.Vector3(x - (soal.ukuran - 1) / 2, 0, y - (soal.ukuran - 1) / 2);
  const putaran = (arah: number) => Math.PI - (arah * Math.PI) / 2;
  const letakkan = (l: Letak) => {
    tito.grup.position.copy(titik(l.x, l.y));
    tito.grup.rotation.y = putaran(l.arah);
  };

  function soalBaru() {
    for (const m of [peta, bintang]) {
      m?.removeFromParent();
      m?.geometry.dispose();
      (m?.material as THREE.Material | undefined)?.dispose();
    }
    soal = buatSoal(k.tingkat(), Math.random);
    susunan = [...soal.isi];
    keliru = 0;
    sorot = null;
    const n = soal.ukuran;
    const isi: Bagian[] = [['kotak', '#d9a765', 0, -0.17, 0, n + 0.3, 0.2, n + 0.3]];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const p = titik(x, y);
      isi.push(['kotak', (x + y) % 2 ? '#fff3d6' : '#ffe0a3', p.x, -0.06, p.z, 0.95, 0.12, 0.95]);
    }
    soal.rintangan.forEach((r, i) => {
      const { x, z } = titik(r.x, r.y);
      if (i % 2) isi.push(['batu', '#a9b4c2', x, 0.22, z, 0.72, 0.6, 0.66], ['batu', '#8d99a8', x + 0.24, 0.12, z + 0.22, 0.32, 0.28, 0.32]);
      else isi.push(['tabung', '#8a5a34', x, 0.1, z, 0.18, 0.3, 0.18], ['kerucut', '#2f9457', x, 0.5, z, 0.8, 0.7, 0.8], ['kerucut', '#3fae5a', x, 0.86, z, 0.58, 0.6, 0.58]);
    });
    const [u, s] = [n / 2 + 0.55, n / 3];
    isi.push(...[[-s, -u], [s * 0.7, -u], [-s * 0.6, u], [s, u]].flatMap(([x, z], i): Bagian[] => [['bola', ['#ff86b3', '#ffffff', '#ffd23f', '#b892ff'][i], x, -0.05, z, 0.36, 0.2, 0.36], ['bola', '#ffd23f', x, 0.05, z, 0.14, 0.1, 0.14]]));
    peta = jala(isi);
    bintang = jala([['bintang', '#ffc928', 0, 0, 0, 0.8, 0.8, 0.24]]);
    bintang.position.copy(titik(soal.tujuan.x, soal.tujuan.y));
    a.scene.add(peta, bintang);
    a.bingkai.lebar = n + 1.1;
    a.bingkai.tinggi = n + 0.7;
    a.bingkai.bawah = soal.petak > 5 ? 0.38 : 0.3;
    a.tata(a.lebarLayar, a.tinggiLayar);
    letakkan(soal.mulai);
    tito.sikap = 'diam';
    k.lapisan.dataset.soal = JSON.stringify(soal.contoh);
    kunci(false);
    gambarKartu();
    void k.petunjuk('tito.mulai', ...(soal.isi.some(Boolean) ? ['tito.perbaiki'] : soal.kartu.includes('ulang') ? ['tito.ulang'] : []));
  }

  const muka = (j: Kartu) => el('span', { ikon: IKON[j] });
  function gambarKartu() {
    barisan.replaceChildren(...susunan.map((j, i) => {
      const b = el('button', { type: 'button', kelas: `kartu ${j ?? 'kosong'}`, 'aria-label': j ? `${NAMA[j]}, ketuk untuk membuang` : 'Petak kosong' }, j && muka(j), j === 'ulang' && el('b', {}, `${KALI}×`));
      b.addEventListener('click', () => {
        if (sibuk || !susunan[i]) return;
        susunan[i] = null;
        efek('ketuk');
        gambarKartu();
      });
      return b;
    }));
    pilihan.replaceChildren(...soal.kartu.map((j) => {
      const b = el('button', { type: 'button', kelas: `kartu ${j}`, 'aria-label': NAMA[j], 'data-kartu': j }, muka(j), j === 'ulang' && el('b', {}, `${KALI}×`));
      b.addEventListener('click', () => tambah(j));
      return b;
    }), jalan);
    jalan.disabled = sibuk || !susunan.some(Boolean);
    if (sorot) {
      barisan.children[sorot.petak]?.classList.add('bersinar');
      pilihan.querySelector(`[data-kartu="${sorot.kartu}"]`)?.classList.add('bersinar');
    }
  }
  function kunci(ya: boolean) {
    sibuk = ya;
    k.lapisan.classList.toggle('terkunci', ya);
  }

  function tambah(j: Kartu) {
    if (sibuk) return;
    // Kartu yang disorot langsung menggantikan kartu keliru di petaknya.
    const i = sorot?.kartu === j ? sorot.petak : susunan.indexOf(null);
    if (i < 0) { barisan.classList.add('goyang'); barisan.addEventListener('animationend', () => barisan.classList.remove('goyang'), { once: true }); return; }
    susunan[i] = j;
    if (i === sorot?.petak) sorot = null;
    efek('taruh');
    void ucap(`kartu.${j}`);
    gambarKartu();
  }

  async function mulaiJalan() {
    if (sibuk) return;
    kunci(true);
    jalan.disabled = true;
    letakkan(soal.mulai);
    const hasil = jalankan(soal, susunan);
    const kartu = [...barisan.children];
    let sudut = putaran(soal.mulai.arah);
    let lalu = soal.mulai;
    for (const l of hasil.langkah) {
      kartu.forEach((c, i) => c.classList.toggle('aktif', i === l.kartu));
      const j = susunan[l.kartu]!;
      efek('jalan');
      if (l.gagal) {
        // Maju sedikit, terbentur lembut, lalu mundur lagi.
        const dari = tito.grup.position.clone();
        const maju = new THREE.Vector3(Math.sin(sudut), 0, Math.cos(sudut)).multiplyScalar(0.28);
        await a.gerak(0.4, (p) => tito.grup.position.copy(dari).addScaledVector(maju, Math.sin(p * Math.PI)));
      } else if (j === 'maju') {
        tito.sikap = 'jalan';
        await a.pindah(tito.grup, titik(l.letak.x, l.letak.y), 0.5);
      } else if (j === 'ulang') await a.jeda(0.45);
      else {
        const [dari, ke] = [sudut, sudut + (j === 'kiri' ? 1 : -1) * (Math.PI / 2)];
        await a.gerak(0.4, (p) => { tito.grup.rotation.y = dari + (ke - dari) * p; });
        sudut = ke;
      }
      tito.sikap = 'diam';
      lalu = l.letak;
      await a.jeda(0.12);
    }
    kartu.forEach((c) => c.classList.remove('aktif'));
    if (hasil.sampai) {
      tito.sikap = 'senang';
      bintang!.visible = false;
      efek('benar');
      a.rayakan(titik(lalu.x, lalu.y).setY(0.8));
      await a.tunggu(ucap(pujian()));
      await a.jeda(0.6);
      if (k.selesai(keliru === 0)) soalBaru();
      return;
    }
    keliru++;
    efek('lagi');
    if (hasil.salahDi !== null) kartu[hasil.salahDi].classList.add('goyang');
    await Promise.all([a.jeda(1.2), a.tunggu(ucap(hasil.salahDi !== null ? 'tito.meleset' : 'tito.belum'))]);
    letakkan(soal.mulai);
    kunci(false);
    if (keliru >= 2) petunjuk();
    gambarKartu();
  }

  /** Setelah dua kali meleset: sorot petak pertama yang berbeda dari contoh dan kartu yang cocok. */
  function petunjuk() {
    const i = soal.contoh.findIndex((j, n) => susunan[n] !== j);
    if (i < 0) return;
    sorot = { petak: i, kartu: soal.contoh[i] };
    void ucap('tito.petunjuk');
  }

  return { adegan: a, mulai: soalBaru, akhiri: () => undefined };
};
