import * as THREE from 'three';
import { el, tombol } from '../../antarmuka/el';
import { IKON } from '../../antarmuka/ikon';
import { Adegan } from '../../dunia/adegan';
import { jala, type Bagian } from '../../dunia/bentuk';
import { Baut } from '../../dunia/tokoh';
import { efek, ucap } from '../../inti/suara';
import { pujian, type PembuatPermainan } from '../jenis';
import type { Letak } from '../tito/soal';
import { buatSoal, jalankan, KALI, type Kartu, type Kotak, type Program, type SoalRobot, type Titik } from './soal';

const NAMA: Record<Kartu, string> = {
  maju: 'Maju', kiri: 'Belok kiri', kanan: 'Belok kanan', nyala: 'Nyalakan lampu', resep: 'Jalankan resep', ulang: 'Ulang tiga kali', jika: 'Jika ungu, belok kanan',
};
const JELAS: Partial<Record<number, string>> = { 2: 'robot.resep', 3: 'robot.resep', 4: 'robot.ulang', 5: 'robot.perbaiki', 6: 'robot.jika' };
const [PADAM, NYALA] = [0x7f8fae, 0xffd23f];

export const buat: PembuatPermainan = (k) => {
  const a = new Adegan();
  a.bingkai = { arah: [0, 1, 0.62], sasaran: [0, 0, 0], lebar: 6, tinggi: 6, atas: 0.1, bawah: 0.4 };
  const tanah = new THREE.Mesh(new THREE.CircleGeometry(40, 40), new THREE.MeshLambertMaterial({ color: 0x9fdcc3 }));
  tanah.rotation.x = -Math.PI / 2;
  tanah.position.y = -0.2;
  const baut = new Baut();
  baut.grup.scale.setScalar(0.8);
  a.scene.add(tanah, baut.grup);
  a.tiapBingkai.push((dt) => baut.perbarui(dt));

  const baris: Record<Kotak, HTMLElement> = { utama: el('div', { kelas: 'barisan' }), resep: el('div', { kelas: 'barisan resep' }) };
  const pilihan = el('div', { kelas: 'pilihan' });
  const jalan = tombol('jalan', 'Jalan', IKON.main, () => { void mulaiJalan(); });
  k.lapisan.append(el('div', { kelas: 'papan-kartu program' }, baris.utama, baris.resep, pilihan));

  let soal: SoalRobot;
  let program: Program = { utama: [], resep: [] };
  /** Kotak yang menerima kartu berikutnya. */
  let aktif: Kotak = 'utama';
  let papan: THREE.Mesh | null = null;
  let lampu: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>[] = [];
  let keliru = 0;
  let sibuk = false;
  let sorot: { kotak: Kotak; petak: number; kartu: Kartu } | null = null;

  const titik = ({ x, y }: Titik) => new THREE.Vector3(x - (soal.ukuran - 1) / 2, 0, y - (soal.ukuran - 1) / 2);
  const putaran = (arah: number) => Math.PI - (arah * Math.PI) / 2;
  const letakkan = (l: Letak) => {
    baut.grup.position.copy(titik(l));
    baut.grup.rotation.y = putaran(l.arah);
  };
  const terangi = (i: number, ya: boolean) => {
    lampu[i].material.color.setHex(ya ? NYALA : PADAM);
    lampu[i].material.emissive.setHex(ya ? 0x9a6a00 : 0);
  };

  function soalBaru() {
    for (const m of [papan, ...lampu]) { m?.removeFromParent(); m?.geometry.dispose(); (m?.material as THREE.Material | undefined)?.dispose(); }
    const tingkat = k.tingkat();
    soal = buatSoal(tingkat, Math.random);
    program = { utama: [...soal.isi.utama], resep: [...soal.isi.resep] };
    aktif = 'utama';
    keliru = 0;
    sorot = null;
    const n = soal.ukuran;
    const ungu = (x: number, y: number) => soal.ungu.some((t) => t.x === x && t.y === y);
    const isi: Bagian[] = [['kotak', '#7f8fb5', 0, -0.17, 0, n + 0.3, 0.2, n + 0.3]];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const p = titik({ x, y });
      isi.push(['papan', ungu(x, y) ? '#a77bf0' : (x + y) % 2 ? '#ffffff' : '#e4ebfb', p.x, -0.06, p.z, 0.94, 0.12, 0.94]);
      // Tanda panah kecil: petak ungu dikenali tanpa membedakan warna.
      if (ungu(x, y)) isi.push(['donat', '#ffffff', p.x, 0.01, p.z, 0.8, 0.8, 0.4, 90]);
    }
    soal.rintangan.forEach((r, i) => {
      const { x, z } = titik(r);
      if (i % 2) isi.push(['kotak', '#c08a52', x, 0.25, z, 0.66, 0.6, 0.66], ['papan', '#8a5a34', x, 0.25, z, 0.7, 0.1, 0.7]);
      else isi.push(['tabung', '#f0a35e', x, 0.24, z, 0.62, 0.56, 0.62], ['tabung', '#fff6e6', x, 0.24, z, 0.66, 0.14, 0.66]);
    });
    papan = jala(isi);
    lampu = soal.lampu.map((l) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.14, 24), new THREE.MeshLambertMaterial());
      m.position.copy(titik(l)).setY(0.06);
      return m;
    });
    lampu.forEach((_, i) => terangi(i, false));
    a.scene.add(papan, ...lampu);
    letakkan(soal.mulai);
    baut.sikap = 'diam';
    k.lapisan.dataset.soal = JSON.stringify(soal.contoh);
    kunci(false);
    gambarKartu();
    a.bingkai.lebar = n + 0.9;
    a.bingkai.tinggi = n + 0.6;
    ukur();
    const jelas = JELAS[tingkat];
    void k.petunjuk('robot.mulai', ...(jelas ? [jelas] : []));
  }
  /** Papan kartu berbeda tinggi di tiap tingkat; adegan mengisi sisanya. */
  function ukur() {
    a.bingkai.bawah = Math.min(0.62, (pilihan.parentElement!.offsetHeight + 8) / a.tinggiLayar);
    a.tata(a.lebarLayar, a.tinggiLayar);
  }

  const muka = (j: Kartu) => [el('span', { ikon: IKON[j] }), j === 'ulang' && el('b', {}, `${KALI}×`)];
  function gambarKartu() {
    for (const kotak of ['utama', 'resep'] as const) {
      const b = baris[kotak];
      const petak = program[kotak].map((j, i) => {
        const t = el('button', { type: 'button', kelas: `kartu ${j ?? 'kosong'}`, 'aria-label': j ? `${NAMA[j]}, ketuk untuk membuang` : 'Petak kosong' }, ...(j ? muka(j) : []));
        t.addEventListener('click', () => {
          if (sibuk) return;
          program[kotak][i] = null;
          aktif = kotak;
          efek('ketuk');
          gambarKartu();
        });
        return t;
      });
      b.hidden = !petak.length;
      b.classList.toggle('dipilih', aktif === kotak && soal.isi.resep.length > 0);
      const tanda = soal.isi.resep.length ? tombol(`tanda ${kotak}`, kotak === 'utama' ? 'Isi kotak utama' : 'Isi kotak resep', kotak === 'utama' ? IKON.main : IKON.resep, () => {
        if (sibuk) return;
        aktif = kotak;
        efek('ketuk');
        gambarKartu();
      }) : null;
      b.replaceChildren(...(tanda ? [tanda] : []), ...petak);
    }
    pilihan.replaceChildren(...soal.kartu.map((j) => {
      const t = el('button', { type: 'button', kelas: `kartu ${j}`, 'aria-label': NAMA[j], 'data-kartu': j, disabled: j === 'resep' && aktif === 'resep' && sorot?.kartu !== 'resep' }, ...muka(j));
      t.addEventListener('click', () => tambah(j));
      return t;
    }), jalan);
    jalan.disabled = sibuk || !program.utama.some(Boolean);
    if (sorot) {
      petakDi(sorot.kotak, sorot.petak)?.classList.add('bersinar');
      pilihan.querySelector(`[data-kartu="${sorot.kartu}"]`)?.classList.add('bersinar');
    }
  }
  const petakDi = (kotak: Kotak, i: number) => baris[kotak].querySelectorAll('.kartu')[i];
  function kunci(ya: boolean) {
    sibuk = ya;
    k.lapisan.classList.toggle('terkunci', ya);
  }

  function tambah(j: Kartu) {
    if (sibuk) return;
    // Kartu yang disorot langsung masuk ke petaknya, menggantikan kartu yang keliru.
    if (sorot?.kartu === j) {
      program[sorot.kotak][sorot.petak] = j;
      // Setelah sering meleset, petunjuk berlanjut ke kartu berikutnya.
      sorot = keliru >= 4 ? cariSorot() : null;
    } else {
      const i = program[aktif].indexOf(null);
      if (i < 0) {
        const b = baris[aktif];
        efek('lagi');
        void ucap('robot.penuh');
        b.classList.add('goyang');
        b.addEventListener('animationend', () => b.classList.remove('goyang'), { once: true });
        return;
      }
      program[aktif][i] = j;
    }
    efek('taruh');
    void ucap(`kartu.${j}`);
    gambarKartu();
  }

  function cariSorot(): typeof sorot {
    for (const kotak of ['resep', 'utama'] as const) {
      const petak = soal.contoh[kotak].findIndex((j, i) => program[kotak][i] !== j);
      if (petak >= 0) return { kotak, petak, kartu: soal.contoh[kotak][petak] };
    }
    return null;
  }

  async function mulaiJalan() {
    if (sibuk) return;
    kunci(true);
    jalan.disabled = true;
    letakkan(soal.mulai);
    const hasil = jalankan(soal, program);
    const semua = () => k.lapisan.querySelectorAll('.barisan .kartu');
    let sudut = putaran(soal.mulai.arah);
    let lalu = soal.mulai;
    for (const [n, l] of hasil.langkah.entries()) {
      // Program panjang berjalan makin cepat supaya anak tidak lama menunggu.
      const laju = Math.max(0.4, 1 - n * 0.03);
      semua().forEach((c) => c.classList.remove('aktif'));
      petakDi(l.kotak, l.kartu)?.classList.add('aktif');
      // Kartu resep tetap menyala selama isinya berjalan.
      if (l.kotak === 'resep') {
        const pemanggil = hasil.langkah.slice(0, n).filter((p) => p.kotak === 'utama').pop();
        if (pemanggil) petakDi('utama', pemanggil.kartu)?.classList.add('aktif');
      }
      if (l.gagal) {
        efek('jalan');
        const dari = baut.grup.position.clone();
        const maju = new THREE.Vector3(Math.sin(sudut), 0, Math.cos(sudut)).multiplyScalar(0.28);
        await a.gerak(0.4, (p) => baut.grup.position.copy(dari).addScaledVector(maju, Math.sin(p * Math.PI)));
      } else if (l.aksi === 'nyala') {
        efek(l.lampu === null ? 'ketuk' : 'petik');
        await a.gerak(0.3 * laju, (p) => { baut.grup.position.y = Math.sin(p * Math.PI) * 0.4; });
        if (l.lampu !== null) terangi(l.lampu, true);
      } else if (l.letak.x !== lalu.x || l.letak.y !== lalu.y) {
        efek('jalan');
        baut.sikap = 'jalan';
        await a.pindah(baut.grup, titik(l.letak), 0.42 * laju);
        baut.sikap = 'diam';
      } else if (l.letak.arah !== lalu.arah) {
        efek('jalan');
        const [dari, ke] = [sudut, sudut + ((l.letak.arah - lalu.arah + 4) % 4 === 3 ? 1 : -1) * (Math.PI / 2)];
        await a.gerak(0.32 * laju, (p) => { baut.grup.rotation.y = dari + (ke - dari) * p; });
        sudut = ke;
      } else await a.jeda(0.36 * laju);
      lalu = l.letak;
      await a.jeda(0.1 * laju);
    }
    semua().forEach((c) => c.classList.remove('aktif'));
    if (hasil.sampai) {
      baut.sikap = 'senang';
      efek('benar');
      a.rayakan(titik(lalu).setY(0.8));
      await a.tunggu(ucap(pujian()));
      await a.jeda(0.6);
      if (k.selesai(keliru === 0)) soalBaru();
      return;
    }
    keliru++;
    efek('lagi');
    if (hasil.salah) petakDi(hasil.salah.kotak, hasil.salah.kartu)?.classList.add('goyang');
    await Promise.all([a.jeda(1.2), a.tunggu(ucap(hasil.salah ? 'robot.meleset' : 'robot.belum'))]);
    letakkan(soal.mulai);
    lampu.forEach((_, i) => terangi(i, false));
    kunci(false);
    sorot = keliru >= 2 ? cariSorot() : null;
    if (sorot) void ucap('tito.petunjuk');
    gambarKartu();
  }

  return { adegan: a, mulai: soalBaru, akhiri: () => undefined };
};
