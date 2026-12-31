import { rekamanUcapan, teksUcapan, UCAPAN, type Ucapan } from './ucapan';
import { data, type Rekaman } from './simpanan';

/** Suara: rekaman orang tua, lalu suara perangkat, lalu diam (gambar tetap menjelaskan). */
let ctx: AudioContext | null = null;
let jalurUtama: GainNode | null = null;
let jalurMusik: GainNode | null = null;
let giliran = 0;
let sumber: AudioBufferSourceNode | null = null;
let hentikanTunggu: (() => void) | null = null;
let ucapanAktif: SpeechSynthesisUtterance | null = null; // disimpan agar tidak dibuang peramban sebelum selesai

type SesiAudio = { audioSession?: { type: string } };
const modeAudio = (jenis: string) => {
  const s = (navigator as SesiAudio).audioSession;
  if (s) s.type = jenis;
};

/** Semua bunyi lewat satu jalur, supaya volumenya mengikuti pilihan orang tua. */
function keluar(): GainNode {
  if (jalurUtama!.gain.value !== data.setelan.volume) jalurUtama!.gain.value = data.setelan.volume;
  return jalurUtama!;
}

/** Wajib dipanggil dari ketukan pertama (aturan iOS). */
export function bukaSuara(): void {
  if (!ctx) {
    modeAudio('playback');
    ctx = new AudioContext();
    jalurUtama = ctx.createGain();
    jalurUtama.connect(ctx.destination);
    jalurMusik = ctx.createGain();
    jalurMusik.gain.value = 0.05;
    jalurMusik.connect(keluar());
    setInterval(jadwalkanMusik, 200);
    if ('speechSynthesis' in globalThis) {
      // iOS baru mengizinkan ucapan setelah speak() dipanggil langsung di dalam ketukan.
      const kosong = new SpeechSynthesisUtterance(' ');
      kosong.volume = 0;
      speechSynthesis.speak(kosong);
    }
    // Telepon atau layar kunci dapat menghentikan audio; ketukan berikutnya menyalakannya lagi.
    document.addEventListener('pointerup', () => { if (ctx!.state !== 'running') void ctx!.resume(); });
  }
  if (ctx.state !== 'running') void ctx.resume();
}

export function jedaSuara(jeda: boolean): void {
  if (jeda) { hentikanUcapan(); void ctx?.suspend(); } else void ctx?.resume();
}

function nada(hz: number, mulai: number, lama: number, keras = 0.16, jenis: OscillatorType = 'sine', tujuan?: AudioNode) {
  if (!ctx) return;
  const [o, g, t] = [ctx.createOscillator(), ctx.createGain(), mulai];
  o.type = jenis;
  o.frequency.value = hz;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(keras, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0008, t + lama);
  o.connect(g).connect(tujuan ?? keluar());
  o.start(t);
  o.stop(t + lama + 0.05);
}

const EFEK = {
  ketuk: [[520, 0, 0.12]], petik: [[660, 0, 0.12], [880, 0.06, 0.14]], taruh: [[300, 0, 0.18], [450, 0.07, 0.16]],
  lagi: [[392, 0, 0.22], [349, 0.14, 0.3]], jalan: [[230, 0, 0.16], [260, 0.08, 0.16]],
  benar: [[523, 0, 0.3], [659, 0.1, 0.3], [784, 0.2, 0.3], [1047, 0.3, 0.55]],
  hadiah: [[587, 0, 0.3], [740, 0.12, 0.3], [880, 0.24, 0.3], [1175, 0.36, 0.4], [1480, 0.5, 0.8]],
} as const;

export function efek(nama: keyof typeof EFEK): void {
  if (!ctx || !data.setelan.suara) return;
  for (const [hz, t, lama] of EFEK[nama]) nada(hz, ctx.currentTime + t, lama, 0.14, 'triangle');
}

// Lagu kecil orisinal, tangga nada pentatonik. 0 berarti diam.
const LAGU = [392, 0, 440, 523, 0, 440, 392, 0, 330, 0, 392, 440, 0, 392, 330, 0, 294, 0, 330, 392, 0, 330, 294, 0, 262, 0, 330, 294, 0, 0, 0, 0];
const DASAR = [131, 175, 147, 131];
let ketukan = 0;
let berikut = 0;
function jadwalkanMusik() {
  if (!ctx || ctx.state !== 'running' || !data.setelan.musik) { berikut = 0; return; }
  keluar();
  if (berikut < ctx.currentTime) berikut = ctx.currentTime + 0.1;
  while (berikut < ctx.currentTime + 0.6) {
    const i = ketukan % LAGU.length;
    if (LAGU[i]) nada(LAGU[i], berikut, 0.7, 0.5, 'sine', jalurMusik!);
    if (i % 8 === 0) nada(DASAR[i / 8], berikut, 2, 0.5, 'triangle', jalurMusik!);
    ketukan++;
    berikut += 0.32;
  }
}

const kode = (bahasa: string) => bahasa.toLowerCase().replace('_', '-').split('-')[0].replace(/^in$/, 'id');

/** Suara perangkat untuk satu bahasa; `null` berarti pasti tidak tersedia. */
function suaraPerangkat(bahasa: 'id' | 'en'): SpeechSynthesisVoice | undefined | null {
  const semua = globalThis.speechSynthesis?.getVoices() ?? [];
  if (!semua.length) return undefined;
  const cocok = semua.filter((v) => kode(v.lang) === bahasa);
  return cocok.find((v) => v.localService) ?? cocok[0] ?? null;
}
export const adaSuara = (bahasa: 'id' | 'en') => suaraPerangkat(bahasa) !== null && 'speechSynthesis' in globalThis;

/** Daftar suara dimuat belakangan di sebagian HP; ditunggu sebentar supaya logatnya tidak salah pilih. */
let daftarSiap: Promise<void> | null = null;
const tungguDaftar = () => (daftarSiap ??= new Promise((siap) => {
  if (!('speechSynthesis' in globalThis) || speechSynthesis.getVoices().length) { siap(); return; }
  speechSynthesis.addEventListener('voiceschanged', () => siap(), { once: true });
  setTimeout(siap, 1200);
}));

function bicara(u: Ucapan, tinggi = 1.15, paling = Infinity): Promise<void> {
  const suara = suaraPerangkat(u.bahasa);
  const lama = 500 + u.teks.length * 70;
  return new Promise((selesai) => {
    const habis = () => { clearTimeout(jam); hentikanTunggu = null; selesai(); };
    let jam = setTimeout(habis, lama);
    hentikanTunggu = habis;
    if (!adaSuara(u.bahasa)) return;
    clearTimeout(jam);
    jam = setTimeout(habis, Math.min(paling, 3000 + lama * 2));
    const s = new SpeechSynthesisUtterance(u.teks);
    s.lang = u.bahasa === 'id' ? 'id-ID' : 'en-US';
    if (suara) s.voice = suara;
    s.rate = u.teks.length < 5 ? 0.75 : 0.9;
    s.pitch = tinggi;
    s.volume = data.setelan.volume;
    s.onend = s.onerror = habis;
    ucapanAktif = s;
    speechSynthesis.speak(s);
  });
}

export async function putarRekaman(r: Rekaman): Promise<void> {
  if (!ctx) return;
  const ini = giliran;
  const buffer = await ctx.decodeAudioData(r.isi.slice(0));
  if (ini !== giliran) return;
  await new Promise<void>((selesai) => {
    const habis = () => { clearTimeout(jam); hentikanTunggu = null; selesai(); };
    const jam = setTimeout(habis, buffer.duration * 1000 + 1500);
    sumber = ctx!.createBufferSource();
    sumber.buffer = buffer;
    sumber.connect(keluar());
    sumber.onended = habis;
    hentikanTunggu = habis;
    sumber.start();
  });
}

/** Permainan yang menyalakan gambar saat ucapannya berbunyi. Kunci kosong berarti sudah diam. */
export const pendengar = new Set<(kunci: string) => void>();
const kabari = (kunci: string) => { for (const f of pendengar) f(kunci); };

export function hentikanUcapan(): void {
  giliran++;
  kabari('');
  if (ucapanAktif) speechSynthesis.cancel();
  ucapanAktif = null;
  try { sumber?.stop(); } catch { /* sudah berhenti */ }
  sumber = null;
  hentikanTunggu?.();
}

async function ucapSatu(kunci: string, ini: number, tinggi?: number, saatMulai?: () => void, paling?: number): Promise<void> {
  const { r } = await rekamanUcapan(kunci);
  if (!r) await tungguDaftar();
  if (ini !== giliran) return;
  const u = UCAPAN.get(kunci);
  const ucapan = u && { ...u, teks: teksUcapan(kunci) };
  saatMulai?.();
  if (r) await putarRekaman(r).catch(() => (ucapan ? bicara(ucapan, tinggi, paling) : undefined));
  else if (ucapan) await bicara(ucapan, tinggi, paling);
}

/** Lagu pembuka orisinal: tiap kata punya akor dan suara yang makin tinggi, ditutup dengan "Ceria!". */
const SALAM: [kunci: string, tinggi: number, akor: number[]][] = [
  ['ceria.salam', 1.2, [523, 659, 784]],
  ['ceria.c', 1, [262, 392, 523]], ['ceria.e', 1.1, [294, 440, 587]], ['ceria.r', 1.2, [330, 494, 659]], ['ceria.i', 1.3, [392, 587, 784]], ['ceria.a', 1.45, [440, 659, 880]],
  ['ceria.salam', 1.4, [523, 784, 1047]],
];
/** Memainkan lagu pembuka. `saat` menerima urutan huruf 0-4, atau -1 untuk seluruh kata. Berhenti bila `hentikanUcapan` dipanggil. */
export async function salam(saat: (huruf: number) => void): Promise<void> {
  hentikanUcapan();
  if (!ctx || !data.setelan.suara) return;
  const ini = giliran;
  jalurMusik?.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
  for (const [i, [kunci, tinggi, akor]] of SALAM.entries()) {
    await ucapSatu(kunci, ini, tinggi, () => {
      akor.forEach((hz, n) => nada(hz, ctx!.currentTime + n * 0.09, 0.7, 0.09, 'triangle'));
      saat(i > 0 && i < 6 ? i - 1 : -1);
    }, 2600);
    if (ini !== giliran) break;
  }
  if (ini === giliran) efek('hadiah');
  jalurMusik?.gain.setTargetAtTime(0.05, ctx.currentTime, 0.4);
}

/** Mengucapkan beberapa kunci berurutan. Panggilan baru menghentikan yang lama. */
export async function ucap(...kunci: string[]): Promise<void> {
  hentikanUcapan();
  if (!data.setelan.suara) return;
  const ini = giliran;
  jalurMusik?.gain.setTargetAtTime(0.018, ctx!.currentTime, 0.1);
  for (const k of kunci) {
    kabari(k);
    await ucapSatu(k, ini);
    if (ini !== giliran) return;
  }
  kabari('');
  jalurMusik?.gain.setTargetAtTime(0.05, ctx!.currentTime, 0.4);
}

export interface Perekam { berhenti(): Promise<Rekaman> }

/** Mulai merekam mikrofon. iPhone memakai mp4, Android memakai webm. */
export async function rekam(): Promise<Perekam> {
  hentikanUcapan();
  modeAudio('play-and-record');
  let aliran: MediaStream;
  try {
    aliran = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    modeAudio('playback');
    throw e;
  }
  const tipe = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported(t));
  const alat = new MediaRecorder(aliran, tipe ? { mimeType: tipe } : undefined);
  const potongan: Blob[] = [];
  alat.ondataavailable = (e) => potongan.push(e.data);
  alat.start();
  return {
    berhenti: () => new Promise((selesai) => {
      alat.onstop = async () => {
        aliran.getTracks().forEach((t) => t.stop());
        modeAudio('playback');
        selesai({ tipe: alat.mimeType, isi: await new Blob(potongan).arrayBuffer() });
      };
      alat.stop();
    }),
  };
}
