type Anak = Node | string | null | undefined | false;
type Sifat = { ikon?: string; kelas?: string; saat?: Partial<Record<keyof HTMLElementEventMap, (e: never) => void>>; [k: string]: unknown };

/** Pembuat elemen kecil. Teks selalu menjadi teks; hanya `ikon` (tetapan di kode) yang berupa SVG. */
export function el<K extends keyof HTMLElementTagNameMap>(nama: K, sifat: Sifat = {}, ...anak: Anak[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(nama);
  const { ikon, kelas, saat, ...lain } = sifat;
  if (kelas) e.className = kelas;
  if (ikon) e.innerHTML = ikon;
  for (const [k, f] of Object.entries(saat ?? {})) e.addEventListener(k, f as unknown as EventListener);
  for (const [k, v] of Object.entries(lain)) if (v !== undefined && v !== false) e.setAttribute(k, v === true ? '' : String(v));
  e.append(...anak.filter((a): a is Node | string => a !== null && a !== undefined && a !== false));
  return e;
}

export const tombol = (kelas: string, label: string, ikon: string | undefined, klik: () => void, ...anak: Anak[]) =>
  el('button', { type: 'button', kelas, 'aria-label': label, ikon, saat: { click: klik } }, ...anak);
