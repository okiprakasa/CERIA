import type { Acak } from '../inti/acak';
import { buatSoal as bagi } from './bagi/soal';
import { buatSoal as baik } from './baik/soal';
import { buatSoal as botol } from './botol/soal';
import { buatSoal as buah } from './buah/soal';
import { buatSoal as detektif } from './detektif/soal';
import { buatSoal as es } from './es/soal';
import { buatSoal as gerbang } from './gerbang/soal';
import { buatSoal as jembatan } from './jembatan/soal';
import { buatSoal as lentera } from './lentera/soal';
import { buatSoal as pasir } from './pasir/soal';
import { buatSoal as rasa } from './rasa/soal';
import { buatSoal as robot } from './robot/soal';
import { buatSoal as timbang } from './timbang/soal';
import { buatSoal as tito } from './tito/soal';

const j = JSON.stringify;
/** Ciri yang membuat dua soal berbeda bagi anak; urutan pilihan dan letak pengecoh tidak dihitung. */
export const CIRI: Record<string, (t: number, r: Acak) => string> = {
  jembatan: (t, r) => jembatan(t, r).kata.kata,
  buah: (t, r) => { const s = buah(t, r); return j([s.jenis, s.suku]); },
  tito: (t, r) => { const s = tito(t, r); return j([s.mulai, s.tujuan, [...s.rintangan].sort((a, b) => a.x - b.x || a.y - b.y), s.isi]); },
  lentera: (t, r) => { const s = lentera(t, r); return j([s.deret, s.kosong]); },
  es: (t, r) => es(t, r).minta[0][0].kata,
  robot: (t, r) => { const s = robot(t, r); return j(s.contoh); },
  gerbang: (t, r) => { const s = gerbang(t, r); return j([s.gerbang, s.lampu]); },
  detektif: (t, r) => { const s = detektif(t, r); return j([s.petunjuk.map((p) => p.jenis).sort(), s.jawab]); },
  pasir: (t, r) => pasir(t, r).tulisan,
  botol: (t, r) => botol(t, r).kata.map((k) => k.teks).join(' '),
  timbang: (t, r) => { const s = timbang(t, r); return j([s.awal, s.kanan, [...s.tepat].sort()]); },
  rasa: (t, r) => rasa(t, r).id,
  baik: (t, r) => baik(t, r).cerita.id,
  bagi: (t, r) => { const s = bagi(t, r); return j([[...s.awal].sort(), s.nampan, [...s.teman].sort()]); },
};
