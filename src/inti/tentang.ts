import riwayat from '../isi/versi.json';

export const SUREL = 'okiprakasa@gmail.com';
export const VERSI_KINI = riwayat[0].versi;

/** Membuka email baru yang sudah terisi. Hanya tulisan orang tua dan nomor versi yang ikut. */
export const alamatSurel = (tulisan: string) =>
  `mailto:${SUREL}?subject=${encodeURIComponent(`Masukan CERIA ${VERSI_KINI}`)}&body=${encodeURIComponent(tulisan.trim().replace(/\r?\n/g, '\r\n'))}`;

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
/** 2026-12-30 menjadi 30 Desember 2026. */
export function tanggalPanjang(t: string): string {
  const [tahun, bulan, hari] = t.split('-').map(Number);
  return `${hari} ${BULAN[bulan - 1]} ${tahun}`;
}
