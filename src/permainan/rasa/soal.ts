import isi from '../../isi/kebaikan.json';
import { RASA, type Rasa } from '../../dunia/taman';
import { kocok, pilih, type Acak } from '../../inti/acak';
import type { NamaTokoh } from '../../inti/nama';

/** `boleh`: perasaan lain yang juga wajar untuk kejadian itu dan ikut diterima. */
export interface Peran { nama: NamaTokoh; rasa: Rasa; boleh: Rasa[] }
export interface Soal { id: string; benda: string; peran: Peran[]; pilihan: Rasa[] }

const PILIHAN: Record<number, Rasa[]> = { 1: ['senang', 'sedih', 'takut'], 2: ['senang', 'sedih', 'takut', 'marah'], 3: [...RASA], 4: [...RASA] };
const peran = (nama: string, rasa: string, boleh: string[] = []): Peran => ({ nama: nama as NamaTokoh, rasa: rasa as Rasa, boleh: boleh as Rasa[] });

/** Tingkat 1-3: satu tokoh, pilihan perasaan bertambah. Tingkat 4: satu kejadian, dua perasaan yang berbeda. */
export function buatSoal(tingkat: number, r: Acak, lalu: readonly string[] = []): Soal {
  const pilihan = kocok(r, PILIHAN[tingkat]);
  if (tingkat === 4) {
    const s = pilih(r, isi.berdua.filter((b) => !lalu.includes(b.id)));
    return { id: s.id, benda: s.benda, peran: kocok(r, s.tokoh.map((t) => peran(t.nama, t.rasa, t.boleh))), pilihan };
  }
  // Perasaannya diundi lebih dulu, supaya menebak satu wajah terus-menerus tidak menguntungkan.
  const ada = isi.situasi.filter((s) => !lalu.includes(s.id));
  const rasa = pilih(r, pilihan.filter((p) => ada.some((s) => s.rasa === p)));
  const s = pilih(r, ada.filter((x) => x.rasa === rasa));
  return { id: s.id, benda: s.benda, peran: [peran(s.tokoh, s.rasa, s.boleh)], pilihan };
}
