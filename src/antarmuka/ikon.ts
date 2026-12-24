const garis = (d: string) => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

export const IKON = {
  rumah: garis('<path d="M7 23 24 8l17 15M12 20v20h24V20"/><path d="M21 40v-9h6v9"/>'),
  suara: garis('<path d="M8 19v10h7l10 8V11l-10 8z" fill="currentColor"/><path d="M32 18q4 6 0 12M38 12q8 12 0 24"/>'),
  main: garis('<path d="M16 10v28l22-14z" fill="currentColor"/>'),
  cek: garis('<path d="m9 25 10 10 20-22"/>'),
  balik: garis('<path d="M18 10 8 20l10 10"/><path d="M9 20h17a10 10 0 0 1 0 20h-6"/>'),
  orangtua: garis('<circle cx="17" cy="14" r="6"/><circle cx="34" cy="20" r="4.5"/><path d="M6 39v-4a11 11 0 0 1 22 0v4M33 32a8 8 0 0 1 9 7"/>'),
  maju: garis('<path d="M24 41V9M11 21 24 8l13 13"/>'),
  kiri: garis('<path d="M38 41V26a8 8 0 0 0-8-8H9M19 7 8 18l11 11"/>'),
  kanan: garis('<path d="M10 41V26a8 8 0 0 1 8-8h21M29 7l11 11-11 11"/>'),
  ulang: garis('<path d="M39 22a15 15 0 0 0-28-5M9 8v10h10M9 27a15 15 0 0 0 28 5M39 40V30H29"/>'),
  jembatan: garis('<path d="M4 17h40M4 38c0-24 40-24 40 0M16 17v6M32 17v6"/>'),
  buah: garis('<path d="M24 16c-9-6-17 1-15 12 2 9 9 14 15 10 6 4 13-1 15-10 2-11-6-18-15-12z" fill="currentColor"/><path d="M24 15c0-5 2-8 6-9"/>'),
  tito: garis('<path d="M6 32V22h7l5-9h13l5 9h6v10z"/><circle cx="15" cy="34" r="4" fill="currentColor"/><circle cx="33" cy="34" r="4" fill="currentColor"/>'),
  lentera: garis('<path d="M24 4v8M15 12h18M17 40h14"/><path d="M15 13c-7 8-5 20 2 26h14c7-6 9-18 2-26z" fill="currentColor"/>'),
  es: garis('<path d="M24 5v38M8 14l32 20M40 14 8 34"/>'),
  bintang: garis('<path d="m24 6 5.500 12 13 1.500-9.500 9 2.500 13L24 35l-11.500 6.500 2.500-13-9.500-9 13-1.500z" fill="currentColor"/>'),
  bulan: garis('<path d="M30 7a17 17 0 1 0 11 25A15 15 0 0 1 30 7z" fill="currentColor"/>'),
  bola: garis('<circle cx="24" cy="24" r="16" fill="currentColor"/>'),
  kotak: garis('<path d="M9 9h30v30H9z" fill="currentColor"/>'),
  warna: garis('<path d="M24 6c8 10 13 16 13 23a13 13 0 0 1-26 0c0-7 5-13 13-23z" fill="currentColor"/>'),
};
