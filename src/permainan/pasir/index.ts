import * as THREE from 'three';
import { Adegan } from '../../dunia/adegan';
import { buatBenda } from '../../dunia/benda';
import { bayangan, jala } from '../../dunia/bentuk';
import { Gugu } from '../../dunia/tokoh';
import { efek, ucap } from '../../inti/suara';
import { kunciBilangan } from '../../inti/ucapan';
import { pujian, type PembuatPermainan } from '../jenis';
import { buatSoal, Jejak, type SoalPasir, type Titik } from './soal';

const SVG = 'http://www.w3.org/2000/svg';
const svg = (nama: string, sifat: Record<string, string | number>, induk: Element) => {
  const e = document.createElementNS(SVG, nama);
  for (const [k, v] of Object.entries(sifat)) e.setAttribute(k, String(v));
  induk.append(e);
  return e;
};
/** Bingkai pasir di dunia: pusat dan ukurannya. */
const PAPAN = { y: 5.9, lebar: 6, tinggi: 5.4 };
const HADIAH = new THREE.Vector3(1.55, 0.25, 0.9);

/** Tulis di Pasir: menelusuri huruf dengan satu jari. Alurnya SVG di atas bingkai pasir 3D. */
export const buat: PembuatPermainan = (k) => {
  const a = new Adegan();
  a.bingkai = { arah: [0, 0.1, 1], sasaran: [0, 4.2, 0], lebar: 6.7, tinggi: 8.6, atas: 0.13, bawah: 0.02 };
  a.scene.add(jala([
    ['tabung', '#ffe7b3', 0, -0.25, -4, 46, 0.5, 24], ['kotak', '#6fd3e6', 0, 0.2, -16, 60, 1.6, 1], ['bola', '#a5dcc4', -9, 0, -17, 9, 5, 3], ['bola', '#8fd0b4', 10, 0, -17.5, 12, 7, 3],
    ['kotak', '#c08a52', 0, PAPAN.y, -0.3, PAPAN.lebar + 0.5, PAPAN.tinggi + 0.5, 0.5], ['kotak', '#ffe2a6', 0, PAPAN.y, -0.1, PAPAN.lebar, PAPAN.tinggi, 0.36],
    ['tabung', '#a06a36', -2.5, 1.6, -0.5, 0.26, 3.4, 0.26], ['tabung', '#a06a36', 2.5, 1.6, -0.5, 0.26, 3.4, 0.26],
    ['bola', '#f3cd8c', HADIAH.x, 0, HADIAH.z, 2.3, 0.6, 1.5],
    ['bintang', '#ff8fab', -2.9, 0.1, 1.9, 0.6, 0.6, 0.16, -80], ['bintang', '#ffb347', 2.9, 0.1, 2.1, 0.5, 0.5, 0.16, -80],
  ]), bayangan(0, -0.4, 5.4, 0.01));
  const gugu = new Gugu();
  gugu.grup.position.set(-1.35, 0, 0.9);
  gugu.grup.rotation.y = 0.25;
  gugu.grup.scale.setScalar(1.15);
  a.scene.add(gugu.grup);

  const papan = document.createElementNS(SVG, 'svg');
  papan.setAttribute('class', 'papan-pasir');
  papan.setAttribute('role', 'img');
  k.lapisan.append(papan);

  let soal: SoalPasir;
  let ke = 0;
  let jejak: Jejak;
  let keluar = 0; // di goresan ini
  let keliru = 0;
  let sibuk = true;
  let nomor = 0;
  let baru: string[] = [];
  let benda: THREE.Mesh | null = null;
  /** Ukuran satu satuan huruf dalam piksel, dan letak titik (0, 0) di papan. */
  let skala = 1;
  let asal = { x: 0, y: 0 };
  let garis: SVGElement | null = null;
  let awal: SVGElement | null = null;
  let contoh: SVGElement | null = null;
  let mulaiContoh = -1;
  let jari: { id: number; di: Titik } | null = null;

  const kePapan = (t: Titik) => ({ x: asal.x + t.x * skala, y: asal.y - t.y * skala });
  const titikTitik = (t: readonly Titik[]) => t.map((p) => { const q = kePapan(p); return `${q.x.toFixed(1)},${q.y.toFixed(1)}`; }).join(' ');
  const dariPapan = (e: PointerEvent): Titik => {
    const r = papan.getBoundingClientRect();
    return { x: (e.clientX - r.left - asal.x) / skala, y: (asal.y - (e.clientY - r.top)) / skala };
  };

  function tata() {
    if (!soal) return;
    const kiriAtas = a.keLayar(new THREE.Vector3(-PAPAN.lebar / 2, PAPAN.y + PAPAN.tinggi / 2, 0.08));
    const kananBawah = a.keLayar(new THREE.Vector3(PAPAN.lebar / 2, PAPAN.y - PAPAN.tinggi / 2, 0.08));
    const [w, h] = [kananBawah.x - kiriAtas.x, kananBawah.y - kiriAtas.y];
    Object.assign(papan.style, { left: `${kiriAtas.x}px`, top: `${kiriAtas.y}px`, width: `${w}px`, height: `${h}px` });
    papan.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const semua = soal.goresan.flat();
    const [x, y] = [semua.map((t) => t.x), semua.map((t) => t.y)];
    const [x0, x1, y0, y1] = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)];
    skala = Math.min((w - 64) / Math.max(0.4, x1 - x0), (h - 72) / Math.max(1, y1 - y0), 150);
    asal = { x: w / 2 - ((x0 + x1) / 2) * skala, y: h / 2 + ((y0 + y1) / 2) * skala };
    gambar();
    const r = papan.getBoundingClientRect();
    k.lapisan.dataset.soal = JSON.stringify([nomor, soal.goresan.map((g) => g.filter((_, i) => i % 3 === 0 || i === g.length - 1).map((t) => { const p = kePapan(t); return [Math.round(r.left + p.x), Math.round(r.top + p.y)]; }))]);
  }

  function gambar() {
    papan.replaceChildren();
    papan.setAttribute('aria-label', soal.tulisan);
    for (const y of [0, 1]) { const p = kePapan({ x: 0, y }); svg('line', { x1: 10, x2: '97%', y1: p.y, y2: p.y, class: 'garis-tulis' }, papan); }
    const tebal = Math.min(46, Math.max(24, skala * 0.34));
    soal.goresan.forEach((g, i) => svg('polyline', { points: titikTitik(g), class: `alur${i === ke ? ' kini' : ''}`, 'stroke-width': tebal }, papan));
    soal.goresan.slice(0, ke).forEach((g) => svg('polyline', { points: titikTitik(g), class: 'jejak', 'stroke-width': tebal * 0.72 }, papan));
    garis = contoh = null;
    if (ke >= soal.goresan.length) return;
    const g = soal.goresan[ke];
    svg('polyline', { points: titikTitik(g), class: 'putus' }, papan);
    garis = svg('polyline', { points: '', class: 'jejak', 'stroke-width': tebal * 0.72 }, papan);
    awal = svg('g', { class: 'awal' }, papan);
    svg('circle', { r: 17 }, awal);
    svg('path', { d: 'M-5 -7 L6 0 L-5 7' }, awal);
    letakkanAwal();
    contoh = svg('circle', { r: 15, class: 'contoh', visibility: 'hidden' }, papan);
    gambarJejak();
  }
  /** Titik hijau dengan panah selalu menandai tempat jari harus mulai atau melanjutkan. */
  function letakkanAwal() {
    const { titik, di } = jejak;
    const [p, q] = [kePapan(titik[Math.min(di, titik.length - 2)]), kePapan(titik[Math.min(di + 5, titik.length - 1)])];
    awal?.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(q.y - p.y, q.x - p.x) * (180 / Math.PI)})`);
  }
  const gambarJejak = () => { if (jejak.di > 0) garis?.setAttribute('points', titikTitik(jejak.titik.slice(0, jejak.di + 1))); };
  /** Titik putih berjalan di sepanjang alur, dari tempat anak terakhir menulis. */
  const tunjukkan = () => { mulaiContoh = a.waktu + 0.2; };

  a.tiapBingkai.push((dt, t) => {
    gugu.perbarui(dt);
    if (benda) benda.rotation.y = Math.sin(t * 0.9) * 0.4;
    if (!contoh || mulaiContoh < 0) return;
    const sisa = jejak.titik.length - jejak.di;
    const lama = 0.5 + sisa * 0.022;
    const p = (t - mulaiContoh) / lama;
    const tampak = p >= 0 && p <= 1.15 && !jari;
    contoh.setAttribute('visibility', tampak ? 'visible' : 'hidden');
    if (p > 1.15) mulaiContoh = -1;
    if (!tampak) return;
    const c = kePapan(jejak.titik[Math.min(jejak.titik.length - 1, jejak.di + Math.floor(Math.min(1, p) * sisa))]);
    contoh.setAttribute('cx', String(c.x));
    contoh.setAttribute('cy', String(c.y));
  });

  const longgar = () => Math.min(0.48, Math.max(k.tingkat() === 1 ? 0.32 : 0.26, 27 / skala));
  const goresanBaru = () => { jejak = new Jejak(soal.goresan[ke], longgar()); keluar = 0; };

  function taruhBenda() {
    if (benda) return;
    benda = buatBenda(soal.gambar ?? 'kerang');
    benda.position.copy(HADIAH);
    a.scene.add(benda);
    const m = benda;
    void a.gerak(0.5, (p) => { m.scale.setScalar(0.2 + 0.72 * p); m.position.y = HADIAH.y - 1.2 * (1 - p); });
  }
  /** Nama tulisan didahului jenisnya, supaya tidak terdengar seperti bagian dari perintah. */
  const sebut = () => (soal.jenis === 'kata' ? bunyi(soal.tulisan) : ['pasir.ini', `pasir.${soal.jenis}`, ...bunyi(soal.tulisan)]);
  const bunyi = (t: string) => (/\d/.test(t) ? kunciBilangan(Number(t)) : [t.length > 1 ? `kata.${t}` : `huruf.${t.toLowerCase()}`]);

  function soalBaru() {
    if (benda) {
      benda.removeFromParent();
      benda.geometry.dispose();
      (benda.material as THREE.Material).dispose();
      benda = null;
    }
    soal = buatSoal(k.tingkat(), Math.random, baru);
    baru = [...baru, soal.tulisan].slice(-6);
    ke = keliru = 0;
    nomor++;
    jari = null;
    sibuk = false;
    gugu.sikap = 'diam';
    papan.classList.remove('hanyut');
    k.lapisan.classList.remove('terkunci');
    // Goresan harus ada sebelum papan ditata karena ukurannya menentukan kelonggaran.
    skala = 100;
    goresanBaru();
    tata();
    goresanBaru();
    if (soal.jenis === 'kata') taruhBenda();
    tunjukkan();
    void k.petunjuk(...sebut(), 'pasir.mulai');
  }

  papan.addEventListener('pointerdown', (e) => {
    if (sibuk) return;
    const di = dariPapan(e);
    // Telapak yang menempel tidak menghalangi: jari yang mulai di tempat yang benar mengambil alih.
    if (jari && (jejak.diJalur || !jejak.dekat(di))) return;
    papan.setPointerCapture(e.pointerId);
    jari = { id: e.pointerId, di };
    if (jejak.mulai(di)) { efek('ketuk'); gambarJejak(); periksa(); } else papan.querySelector('.awal')?.classList.add('panggil');
  });
  papan.addEventListener('pointermove', (e) => {
    if (sibuk || jari?.id !== e.pointerId) return;
    const di = dariPapan(e);
    const hasil = jejak.geser(jari.di, di);
    jari.di = di;
    gambarJejak();
    if (hasil === 'keluar') {
      keliru++;
      keluar++;
      efek('lagi');
      if (keluar === 2) void ucap('pasir.lihat');
    }
    periksa();
  });
  const lepas = (e: PointerEvent) => {
    if (jari?.id !== e.pointerId) return;
    jari = null;
    jejak.diJalur = false;
    papan.querySelector('.panggil')?.classList.remove('panggil');
    // Jari diangkat sebelum selesai bukan kekeliruan; arahnya diperlihatkan lagi dari tempat terakhir.
    if (!sibuk && !jejak.selesai) { letakkanAwal(); tunjukkan(); }
  };
  papan.addEventListener('pointerup', lepas);
  papan.addEventListener('pointercancel', lepas);

  function periksa() {
    if (!jejak.selesai || sibuk) return;
    const huruf = soal.milik[ke];
    ke++;
    if (ke === soal.goresan.length) { void selesai(); return; }
    efek('taruh');
    // Satu sentuhan untuk satu goresan, supaya garis berikutnya tidak ikut tertarik.
    const id = jari?.id;
    if (id !== undefined && papan.hasPointerCapture(id)) papan.releasePointerCapture(id);
    jari = null;
    goresanBaru();
    gambar();
    tunjukkan();
    if (soal.milik[ke] !== huruf) void ucap(...bunyi(soal.tulisan[huruf]));
  }

  async function selesai() {
    sibuk = true;
    jari = null;
    k.lapisan.classList.add('terkunci');
    gambar();
    taruhBenda();
    gugu.sikap = 'senang';
    efek('benar');
    a.rayakan(new THREE.Vector3(HADIAH.x, 1.8, 1.5));
    const { gambar: g, tulisan } = soal;
    await a.tunggu(ucap(
      ...sebut(),
      ...(g && g !== tulisan ? ['pasir.seperti', `kata.${g}`] : []), pujian()));
    papan.classList.add('hanyut');
    await a.jeda(0.7);
    // Sedikit keluar alur itu wajar; baru dihitung butuh bantuan bila berulang di hampir setiap goresan.
    if (k.selesai(keliru <= soal.goresan.length)) soalBaru();
  }

  a.saatTata = tata;
  return { adegan: a, mulai: soalBaru, akhiri: () => undefined };
};
