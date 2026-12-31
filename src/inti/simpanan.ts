import { dataAwal, rapikan, type Data } from './data';

/** `teks` adalah kalimat saat direkam, supaya rekaman dengan nama tokoh yang sudah diganti tidak diputar. */
export interface Rekaman { tipe: string; isi: ArrayBuffer; teks?: string }

/** IndexedDB, dengan cadangan di memori bila peramban menolaknya (misalnya mode samaran). */
let db: IDBDatabase | null = null;
const sementara = new Map<string, Rekaman>();
export let data: Data = dataAwal();

const janji = <T>(p: IDBRequest<T>) => new Promise<T>((ya, tidak) => {
  p.onsuccess = () => ya(p.result);
  p.onerror = () => tidak(p.error);
});
const gudang = (nama: 'data' | 'rekaman', cara: IDBTransactionMode) => db!.transaction(nama, cara).objectStore(nama);

export async function muat(): Promise<void> {
  try {
    const buka = indexedDB.open('ceria', 1);
    buka.onupgradeneeded = () => { buka.result.createObjectStore('data'); buka.result.createObjectStore('rekaman'); };
    db = await janji(buka);
    data = rapikan(await janji(gudang('data', 'readonly').get('utama')));
  } catch {
    db = null;
  }
}

export async function simpan(): Promise<void> {
  if (db) await janji(gudang('data', 'readwrite').put(data, 'utama')).catch(() => undefined);
}

export const mintaTetap = () => navigator.storage?.persist?.().catch(() => false);

export async function rekaman(kunci: string): Promise<Rekaman | undefined> {
  return db ? janji(gudang('rekaman', 'readonly').get(kunci)).catch(() => undefined) : sementara.get(kunci);
}
export async function daftarRekaman(): Promise<string[]> {
  return db ? ((await janji(gudang('rekaman', 'readonly').getAllKeys())) as string[]) : [...sementara.keys()];
}
export async function simpanRekaman(kunci: string, r: Rekaman): Promise<void> {
  if (db) await janji(gudang('rekaman', 'readwrite').put(r, kunci)); else sementara.set(kunci, r);
}
export async function hapusRekaman(kunci: string): Promise<void> {
  if (db) await janji(gudang('rekaman', 'readwrite').delete(kunci)); else sementara.delete(kunci);
}

export async function hapusSemua(): Promise<void> {
  data = dataAwal();
  sementara.clear();
  if (db) await janji(gudang('rekaman', 'readwrite').clear());
  await simpan();
}

const keTeks = (b: ArrayBuffer) => {
  const u = new Uint8Array(b);
  let s = '';
  for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
  return btoa(s);
};

export async function cadangkan(): Promise<string> {
  const suara: Record<string, { tipe: string; isi: string; teks?: string }> = {};
  for (const k of await daftarRekaman()) {
    const r = await rekaman(k);
    if (r) suara[k] = { tipe: r.tipe, isi: keTeks(r.isi), teks: r.teks };
  }
  return JSON.stringify({ aplikasi: 'CERIA', data, rekaman: suara });
}

/** Bentuk kunci ucapan. Kunci dari versi lain tetap diterima, supaya rekamannya tidak hilang. */
const KUNCI = /^[a-z]+(\.[a-z0-9 ]{1,40}){1,2}$/;

/**
 * Berkas diperiksa seluruhnya sebelum ada yang ditimpa. Mengembalikan jumlah rekaman yang dipulihkan.
 * Semuanya ditulis dalam satu transaksi: bila gagal di tengah, misalnya memori penuh, tidak ada yang berubah.
 * Rekaman di HP yang tidak ada di berkas dibiarkan; yang kuncinya sama memakai isi berkas.
 */
export async function pulihkan(teks: string): Promise<number> {
  const b = JSON.parse(teks);
  if (b?.aplikasi !== 'CERIA' || typeof b.data !== 'object' || b.data === null) throw new Error('Bukan berkas cadangan CERIA');
  const suara = Object.entries((b.rekaman ?? {}) as Record<string, { tipe?: unknown; isi?: unknown; teks?: unknown }>)
    .filter(([k, r]) => KUNCI.test(k) && typeof r?.tipe === 'string' && typeof r.isi === 'string')
    .map(([k, r]) => [k, { tipe: r.tipe as string, isi: Uint8Array.from(atob(r.isi as string), (c) => c.charCodeAt(0)).buffer, teks: typeof r.teks === 'string' ? r.teks : undefined }] as const);
  const baru = rapikan(b.data);
  if (db) {
    const t = db.transaction(['data', 'rekaman'], 'readwrite');
    await new Promise<void>((ya, tidak) => {
      t.oncomplete = () => ya();
      t.onabort = t.onerror = () => tidak(t.error);
      for (const [k, r] of suara) t.objectStore('rekaman').put(r, k);
      t.objectStore('data').put(baru, 'utama');
    });
  } else for (const [k, r] of suara) sementara.set(k, r);
  data = baru;
  return suara.length;
}
