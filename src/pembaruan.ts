import { registerSW } from 'virtual:pwa-register';

/** Versi baru diunduh di latar, lalu dipasang di layar judul atau lewat tombol di ruang orang tua. Simpanan (IndexedDB) tidak disentuh. */
export type HasilPeriksa = 'ada' | 'terkini' | 'gagal';

/** Jarak pemeriksaan saat aplikasi dibuka lagi dari latar. */
const JEDA = 10 * 60_000;
const BATAS = 60_000;

let daftar: ServiceWorkerRegistration | undefined;
let diJudul = true;
let memasang = false;
let terakhir = Date.now();

/** Memasang versi yang sudah terunduh, lalu memuat ulang aplikasi. */
export function pasangPembaruan(): boolean {
  const baru = daftar?.waiting;
  if (!baru || memasang) return false;
  memasang = true;
  navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
  baru.postMessage({ type: 'SKIP_WAITING' });
  return true;
}

/** Permainan, perkenalan, dan ruang orang tua (termasuk rekaman yang sedang berjalan) tidak boleh terputus. */
const pasangBilaAman = () => { if (diJudul && !document.querySelector('.lembar')) pasangPembaruan(); };

async function periksa(): Promise<HasilPeriksa> {
  if (!daftar) return 'gagal';
  terakhir = Date.now();
  try { await daftar.update(); } catch { return daftar.waiting ? 'ada' : 'gagal'; }
  const sw = daftar.installing;
  if (sw) await new Promise<void>((ya) => {
    const lihat = () => { if (sw.state !== 'installing') ya(); };
    sw.addEventListener('statechange', lihat);
    lihat();
  });
  if (daftar.waiting) return 'ada';
  return sw?.state === 'redundant' ? 'gagal' : 'terkini';
}

/** Menanyakan versi baru ke situs CERIA dan menunggu sampai selesai diunduh. */
export const periksaPembaruan = (): Promise<HasilPeriksa> =>
  Promise.race([periksa(), new Promise<HasilPeriksa>((ya) => { setTimeout(ya, BATAS, 'gagal'); })]);

export function aturJudul(ya: boolean): void {
  diJudul = ya;
  pasangBilaAman();
}

export function mulaiPembaruan(): void {
  registerSW({ onNeedRefresh: pasangBilaAman, onRegisteredSW: (_, r) => { daftar = r; } });
  // Aplikasi yang terpasang di HP sering hanya dilanjutkan dari latar, tanpa pernah dimuat ulang.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - terakhir > JEDA) void periksa().then(pasangBilaAman);
  });
}
