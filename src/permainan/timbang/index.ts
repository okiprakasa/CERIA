import * as THREE from 'three';
import { el, tombol } from '../../antarmuka/el';
import { IKON } from '../../antarmuka/ikon';
import { Adegan } from '../../dunia/adegan';
import { bayangan, jala } from '../../dunia/bentuk';
import { Gugu } from '../../dunia/tokoh';
import { efek, ucap } from '../../inti/suara';
import { pujian, type PembuatPermainan } from '../jenis';
import { buatSoal, MAKS, type SoalTimbang } from './soal';

const [LENGAN, POROS, TALI] = [1.78, 5.9, 3];
const BUTIR = 0.46;
const PUTIH = new THREE.Color('#fff4fb');
const EMAS = new THREE.Color('#ffc94d');
const EMASTUA = '#d6a24a';

/** Satu piring: mutiara berbaris lima-lima supaya jumlahnya mudah dilihat, atau kantong berangka. */
class Piring {
  readonly grup = new THREE.Group();
  readonly label = el('div', { kelas: 'hitungan' });
  private mutiara = new THREE.InstancedMesh(new THREE.SphereGeometry(BUTIR / 2, 12, 9), new THREE.MeshLambertMaterial(), MAKS + 2);
  private kantong = [-0.62, 0.62].map((x) => {
    const m = jala([['bola', x < 0 ? '#e58bb4' : '#ffc94d', 0, 0.55, 0, 1.1, 1.05, 0.95], ['cawan', x < 0 ? '#e58bb4' : '#ffc94d', 0, 1.2, 0, 0.62, 0.36, 0.55], ['donat', '#ffffff', 0, 1.06, 0, 0.5, 0.46, 0.9, 90]]);
    m.position.set(x, 0.1, 0.1);
    return m;
  });
  constructor(readonly sisi: -1 | 1, warna: string) {
    this.mutiara.frustumCulled = false;
    this.grup.add(jala([['cawan', warna, 0, 0, 0, 2.8, 0.3, 1.5], ['tabung', '#ffffff', 0, 0.14, 0, 2.84, 0.07, 1.54],
      ['tonjol', EMASTUA, -0.62, TALI / 2, -0.5, 0.06, TALI + 0.35, 0.06, 0, 0, -23], ['tonjol', EMASTUA, 0.62, TALI / 2, -0.5, 0.06, TALI + 0.35, 0.06, 0, 0, 23]]), this.mutiara, ...this.kantong);
  }
  /** `tetap` mutiara berwarna putih, selebihnya emas. */
  isi(n: number, tetap: number, tertutup: boolean) {
    const m = new THREE.Matrix4();
    this.mutiara.count = tertutup ? 0 : n;
    for (let i = 0; i < n; i++) {
      this.mutiara.setMatrixAt(i, m.makeTranslation(((i % 5) - 2) * BUTIR * 1.04, 0.38 + Math.floor(i / 5) * BUTIR * 0.98, 0.1));
      this.mutiara.setColorAt(i, i < tetap ? PUTIH : EMAS);
    }
    this.mutiara.instanceMatrix.needsUpdate = true;
    if (this.mutiara.instanceColor) this.mutiara.instanceColor.needsUpdate = true;
    this.kantong[0].visible = tertutup;
    this.kantong[1].visible = tertutup && n > tetap;
    this.kantong[0].position.x = this.kantong[1].visible ? -0.62 : 0;
  }
}

/** Timbangan Mutiara: kesamaan jumlah. Anak mengisi piring kiri; piring kanan tetap. */
export const buat: PembuatPermainan = (k) => {
  const a = new Adegan();
  a.bingkai = { arah: [0, 0.14, 1], sasaran: [0, 3.35, 0], lebar: 6.7, tinggi: 7.6, atas: 0.2, bawah: 0.17 };
  a.scene.add(jala([
    ['tabung', '#ffe7b3', 0, -0.25, -4, 46, 0.5, 24], ['kotak', '#6fd3e6', 0, 0.2, -16, 60, 1.6, 1], ['bola', '#a5dcc4', -9, 0, -17, 9, 5, 3], ['bola', '#8fd0b4', 10, 0, -17.5, 12, 7, 3],
    ['tabung', '#b0713a', 0, 0.15, -0.6, 2.2, 0.3, 1.4], ['tabung', EMASTUA, 0, POROS / 2, -0.7, 0.26, POROS, 0.26], ['bola', '#ffd23f', 0, POROS + 0.05, -0.55, 0.62, 0.62, 0.5],
    ['bintang', '#ff8fab', -2.8, 0.1, 1.5, 0.6, 0.6, 0.16, -80], ['bintang', '#ffb347', 2.7, 0.1, 1.2, 0.5, 0.5, 0.16, -80],
  ]), bayangan(0, -0.5, 3, 0.01));
  const lengan = jala([['kotak', EMASTUA, 0, 0, 0, LENGAN * 2 + 0.3, 0.2, 0.2], ['bola', '#ffd23f', -LENGAN, 0, 0, 0.3, 0.3, 0.3], ['bola', '#ffd23f', LENGAN, 0, 0, 0.3, 0.3, 0.3]]);
  lengan.position.set(0, POROS, -0.5);
  const gugu = new Gugu();
  gugu.grup.position.set(0, 0, 1);
  gugu.grup.scale.setScalar(0.9);
  const [kiri, kanan] = [new Piring(-1, '#35b8a6'), new Piring(1, '#ff9cc0')];
  a.scene.add(lengan, gugu.grup, kiri.grup, kanan.grup);

  const kartu = el('div', { kelas: 'kartu-soal' });
  const bawah = el('div', { kelas: 'bawah' });
  k.lapisan.append(kartu, kiri.label, kanan.label, bawah);
  const kurang = tombol('bulat besar', 'Ambil satu mutiara', IKON.kurang, () => ubah(-1));
  const tambah = tombol('bulat besar hijau', 'Tambah satu mutiara', IKON.tambah, () => ubah(1));

  let soal: SoalTimbang;
  let isi = 0;
  let sudut = 0;
  let keliru = 0;
  let langkah = 0;
  /** Kantong yang sudah ditaruh di piring kiri. */
  let dipakai: { n: number; b: HTMLButtonElement }[] = [];
  let sibuk = true;
  let nomor = 0;

  a.tiapBingkai.push((dt, t) => {
    gugu.perbarui(dt);
    const ke = soal ? THREE.MathUtils.clamp((isi - soal.tujuan) * 0.07, -0.24, 0.24) : 0;
    sudut += (ke - sudut) * Math.min(1, dt * 5);
    lengan.rotation.z = sudut + Math.sin(t * 1.3) * 0.006;
    for (const p of [kiri, kanan]) {
      // Ujung lengan naik turun; piring selalu menggantung tegak.
      p.grup.position.set(p.sisi * LENGAN * Math.cos(lengan.rotation.z), POROS + p.sisi * LENGAN * Math.sin(lengan.rotation.z) - TALI, 0);
      const l = a.keLayar(p.grup.position.clone().add(new THREE.Vector3(0, -0.42, 0.8)));
      p.label.style.transform = `translate(${l.x}px, ${l.y}px) translate(-50%, -50%)`;
    }
  });

  const bertahap = () => !soal.kantong.length;
  function segarkan() {
    // Isi kantong hanya ditulis angkanya, jadi tidak bisa dihitung satu per satu.
    kiri.isi(isi, bertahap() ? isi : soal.awal, !bertahap());
    kiri.label.textContent = [bertahap() ? isi : soal.awal, ...dipakai.map((d) => d.n)].join('+');
    kanan.isi(soal.tujuan, soal.kanan[0], !bertahap());
    kanan.label.textContent = soal.kanan.join('+');
    kurang.disabled = isi === 0;
    tambah.disabled = isi >= Math.min(MAKS, soal.tujuan + 5);
  }
  function tulisKartu(jawab?: number) {
    kartu.hidden = bertahap() && jawab === undefined;
    const b = (t: string | number, kelas?: string) => el('b', { kelas }, String(t));
    kartu.replaceChildren(el('div', { kelas: 'lajur' }, ...(bertahap() ? [b(isi)] : [b(soal.awal), ...soal.tepat.flatMap((n) => [b('+'), jawab === undefined ? b('?', 'tanya') : b(n)])]), b('='), ...soal.kanan.flatMap((n, i) => [...(i ? [b('+')] : []), b(n)])));
    kartu.classList.toggle('rapat', soal.kanan.length + soal.tepat.length > 2);
  }

  function soalBaru() {
    soal = buatSoal(k.tingkat(), Math.random, soal?.tujuan);
    isi = soal.awal;
    keliru = langkah = 0;
    dipakai = [];
    bawah.classList.toggle('empat', soal.kantong.length > 3);
    nomor++;
    sibuk = false;
    gugu.sikap = 'diam';
    k.lapisan.classList.remove('terkunci');
    for (const b of [kurang, tambah]) b.classList.remove('bersinar');
    bawah.replaceChildren(...(bertahap() ? [kurang, tambah] : soal.kantong.map((n) => {
      const b: HTMLButtonElement = tombol('kantong', `Kantong berisi ${n}`, undefined, () => { void taruh(n, b); }, el('b', {}, String(n)));
      b.dataset.isi = String(n);
      return b;
    })));
    segarkan();
    tulisKartu();
    k.lapisan.dataset.soal = JSON.stringify([nomor, soal.jawab, soal.tepat]);
    void k.petunjuk('timbang.mulai', ...(soal.kanan.length > 1 ? ['timbang.jumlah'] : []), bertahap() ? 'timbang.satu' : soal.tepat.length > 1 ? 'timbang.dua' : 'timbang.kantong');
  }

  /** T1: satu per satu. Selesai setelah seimbang sejenak, jadi mengetuk terus-menerus akan kelewatan. */
  function ubah(n: 1 | -1) {
    if (sibuk) return;
    const lalu = isi;
    isi += n;
    segarkan();
    const ini = ++langkah;
    if (isi === soal.tujuan) {
      efek('petik');
      void ucap(`angka.${isi}`);
      for (const b of [kurang, tambah]) b.classList.remove('bersinar');
      void a.jeda(0.9).then(() => { if (ini === langkah && !sibuk) void selesai(); });
      return;
    }
    const menjauh = Math.abs(isi - soal.tujuan) > Math.abs(lalu - soal.tujuan);
    if (!menjauh) { efek('petik'); void ucap(`angka.${isi}`); return; }
    keliru++;
    efek('lagi');
    void ucap(isi > soal.tujuan ? 'timbang.berat' : 'timbang.ringan', ...(keliru >= 2 ? ['timbang.saran'] : []));
    if (keliru >= 2) (isi > soal.tujuan ? kurang : tambah).classList.add('bersinar');
  }

  /** T2 ke atas: kantong dinilai setelah semuanya ditaruh. Kantong yang sudah ditaruh bisa diambil lagi. */
  async function taruh(n: number, b: HTMLButtonElement) {
    if (sibuk) return;
    const sudah = dipakai.findIndex((d) => d.b === b);
    if (sudah >= 0) dipakai.splice(sudah, 1); else dipakai.push({ n, b });
    b.classList.toggle('dipakai', sudah < 0);
    b.classList.remove('bersinar');
    isi = soal.awal + dipakai.reduce((j, d) => j + d.n, 0);
    segarkan();
    efek(sudah < 0 ? 'taruh' : 'petik');
    if (dipakai.length < soal.tepat.length) { void ucap(`angka.${isi}`); return; }
    sibuk = true;
    k.lapisan.classList.add('terkunci');
    if (isi === soal.tujuan) { await a.jeda(0.6); void selesai(); return; }
    keliru++;
    await a.jeda(0.5);
    efek('lagi');
    await a.tunggu(ucap(isi > soal.tujuan ? 'timbang.berat' : 'timbang.ringan'));
    await a.jeda(0.4);
    isi = soal.awal;
    for (const d of dipakai) d.b.classList.remove('dipakai');
    dipakai = [];
    segarkan();
    sibuk = false;
    k.lapisan.classList.remove('terkunci');
    if (keliru >= 2) {
      for (const t of soal.tepat) bawah.querySelector(`[data-isi="${t}"]`)?.classList.add('bersinar');
      void ucap('timbang.saran');
    }
  }

  const jumlah = (isi: number[]) => isi.flatMap((n, i) => [...(i ? ['buah.tambah'] : []), `angka.${n}`]);
  async function selesai() {
    sibuk = true;
    k.lapisan.classList.add('terkunci');
    gugu.sikap = 'senang';
    efek('benar');
    a.rayakan(new THREE.Vector3(0, 4.2, 1.5));
    tulisKartu(soal.jawab);
    await a.tunggu(ucap('timbang.seimbang', ...(bertahap() ? [] : [...jumlah([soal.awal, ...soal.tepat]), 'buah.sama', ...jumlah(soal.kanan)]), pujian()));
    await a.jeda(0.4);
    if (k.selesai(keliru === 0)) soalBaru();
  }

  return { adegan: a, mulai: soalBaru, akhiri: () => undefined };
};
