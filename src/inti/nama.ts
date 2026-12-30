/** Nama tokoh. Bawaannya di sini; pemain boleh menggantinya dan hasilnya hanya tersimpan di HP. */
export const NAMA_BAWAAN = { cimi: 'Cimi', lila: 'Lila', tito: 'Tito', wawo: 'Wawo', nuri: 'Nuri', baut: 'Baut', gugu: 'Gugu', uti: 'Uti' };
export type NamaTokoh = keyof typeof NAMA_BAWAAN;
export type DaftarNama = Record<NamaTokoh, string>;
export const TOKOH = Object.keys(NAMA_BAWAAN) as NamaTokoh[];
export const PANJANG_NAMA = 12;

/** Nama yang kosong atau bukan teks kembali ke nama bawaan. */
export function rapikanNama(x: unknown, t: NamaTokoh): string {
  const bersih = typeof x === 'string' ? x.replace(/[^\p{L}\p{M}\p{N}\s.'’-]/gu, '').replace(/\s+/g, ' ').trim() : '';
  return [...bersih].slice(0, PANJANG_NAMA).join('').trim() || NAMA_BAWAAN[t];
}

/** Mengisi "{cimi}" dan seterusnya di dalam teks. */
export const isiNama = (teks: string, nama: DaftarNama) => teks.replace(/\{(\w+)\}/g, (utuh, t: string) => nama[t as NamaTokoh] ?? utuh);
