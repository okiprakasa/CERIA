import peta from './isi/peta.json';
import { perluSetuju, persetujuan } from './antarmuka/hukum';
import { ajakanPasang, iphone, kunciOrangTua, ruangOrangTua, terpasang } from './antarmuka/orangtua';
import { el, tombol } from './antarmuka/el';
import { perkenalan } from './antarmuka/nama';
import { IKON } from './antarmuka/ikon';
import type { Panggung } from './dunia/panggung';
import { Pulau, PULAU, TEMPAT, type NamaPulau } from './dunia/pulau';
import { TINGKAT_MAKS, type NamaPermainan } from './inti/data';
import { isiNama } from './inti/nama';
import { fase, jamMalam, segarkan } from './inti/sesi';
import * as S from './inti/simpanan';
import { bukaSuara, efek, hentikanUcapan, jedaSuara, salam, ucap } from './inti/suara';
import { catat } from './inti/tingkat';
import type { PembuatPermainan, Permainan } from './permainan/jenis';

const MUAT: Record<NamaPermainan | 'sanggar', () => Promise<{ buat: PembuatPermainan }>> = {
  jembatan: () => import('./permainan/jembatan'),
  buah: () => import('./permainan/buah'),
  tito: () => import('./permainan/tito'),
  lentera: () => import('./permainan/lentera'),
  es: () => import('./permainan/es'),
  istana: () => import('./permainan/istana'),
  robot: () => import('./permainan/robot'),
  gerbang: () => import('./permainan/gerbang'),
  detektif: () => import('./permainan/detektif'),
  pasir: () => import('./permainan/pasir'),
  botol: () => import('./permainan/botol'),
  timbang: () => import('./permainan/timbang'),
  rasa: () => import('./permainan/rasa'),
  baik: () => import('./permainan/baik'),
  bagi: () => import('./permainan/bagi'),
  sanggar: () => import('./permainan/sanggar'),
};
const PER_HADIAH = 3;
const NAMA_PULAU: Record<NamaPulau, string> = { hutan: 'Pulau Hutan', salju: 'Pulau Salju', penemu: 'Pulau Penemu', laut: 'Pulau Laut', kebaikan: 'Pulau Kebaikan' };
const HURUF = [['C', 'Cerdas'], ['E', 'Eksploratif'], ['R', 'Riang'], ['I', 'Imajinatif'], ['A', 'Asyik']] as const;
/** Tuan rumah memperkenalkan diri pada kunjungan pertama. */
const SAPAAN: Partial<Record<NamaPulau, string>> = { salju: 'wawo.halo', penemu: 'baut.halo', laut: 'gugu.halo', kebaikan: 'uti.halo' };

/** Menunggu sampai aplikasi terlihat, supaya ucapan berikutnya tidak hilang. */
const terlihat = async () => { while (document.hidden) await new Promise((ya) => document.addEventListener('visibilitychange', ya, { once: true })); };

/** Alur aplikasi: judul, pulau, permainan, hadiah, tidur. Hanya di sini adegan berpindah. */
export class Aplikasi {
  private lapisan = el('main', { id: 'lapisan' });
  private atas = el('nav', { id: 'atas' });
  private tetes = el('div', { kelas: 'tetes' });
  private tirai = el('div', { id: 'tirai' });
  private layar: 'judul' | 'pulau' | 'main' | 'malam' = 'judul';
  private permainan: Permainan | null = null;
  private petunjukAkhir: string[] = [];
  private pindah = false;
  private senjaDisebut = false;
  private pulauKini: NamaPulau = 'hutan';
  private dikunjungi = new Set<NamaPulau>();

  constructor(private panggung: Panggung, private saatJudul: (diJudul: boolean) => void) {
    document.body.append(this.lapisan, this.atas, this.tirai);
  }

  async mulai() {
    await S.muat();
    this.sesuaikanJam();
    S.data.sesi = segarkan(S.data.sesi, S.data.setelan.lama);
    this.panggung.fase = fase(S.data.sesi);
    this.judul();
    let detik = 0;
    setInterval(() => {
      this.sesuaikanJam();
      if (document.hidden || this.layar === 'judul' || this.layar === 'malam' || document.querySelector('.lembar')) return;
      S.data.sesi.terpakai++;
      if (++detik % 10 === 0) void S.simpan();
      this.periksaWaktu();
    }, 1000);
    document.addEventListener('visibilitychange', () => {
      jedaSuara(document.hidden);
      if (document.hidden) { void S.simpan(); return; }
      this.sesuaikanJam();
      const lama = S.data.sesi;
      S.data.sesi = segarkan(lama, S.data.setelan.lama);
      if (S.data.sesi !== lama) {
        this.senjaDisebut = false;
        this.panggung.fase = fase(S.data.sesi);
        if (this.layar === 'malam') this.judul();
      }
    });
    if (iphone() && !terpasang()) await ajakanPasang();
    if (perluSetuju()) await persetujuan();
  }

  /** Bila dinyalakan orang tua, mode malam menyala dan padam sendiri menurut jam setempat. */
  private sesuaikanJam() {
    const gelap = S.data.setelan.malam && jamMalam();
    this.panggung.gelap = gelap;
    document.documentElement.classList.toggle('gelap', gelap);
    document.querySelector('meta[name="theme-color"]')!.setAttribute('content', gelap ? '#525977' : '#bfe9ff');
  }

  private periksaWaktu() {
    const f = fase(S.data.sesi);
    if (this.layar === 'main' && f === 'malam') return; // soal yang berjalan diselesaikan dulu
    this.panggung.fase = f;
    if (f === 'senja' && !this.senjaDisebut) { this.senjaDisebut = true; if (this.layar === 'pulau') void ucap('umum.senja'); }
    if (f === 'malam' && this.layar === 'pulau' && !this.pindah) this.malam();
  }

  private bersih() {
    hentikanUcapan();
    this.permainan?.akhiri();
    this.permainan = null;
    this.lapisan.replaceChildren();
    this.lapisan.className = '';
    delete this.lapisan.dataset.soal;
    delete this.lapisan.dataset.sapa;
    this.atas.replaceChildren();
  }
  private async ganti(isi: () => void | Promise<void>) {
    if (this.pindah) return;
    this.pindah = true;
    this.tirai.classList.add('tutup');
    await new Promise((r) => setTimeout(r, 380));
    try { await isi(); } finally {
      this.pindah = false;
      this.tirai.classList.remove('tutup');
    }
  }

  private petunjuk = (...kunci: string[]) => {
    this.petunjukAkhir = kunci;
    return ucap(...kunci);
  };
  private readonly ulangi = () => tombol('bulat', 'Dengarkan lagi', IKON.suara, () => { void ucap(...this.petunjukAkhir); });
  private readonly pintuOrangTua = () => tombol('bulat redup', 'Ruang orang tua', IKON.orangtua, () => { void this.orangTua(); });

  private judul() {
    this.bersih();
    this.layar = 'judul';
    this.saatJudul(true);
    const p = new Pulau(S.data);
    p.berputar = true;
    for (const { grup } of p.tujuan.slice(2)) grup.visible = false; // tempatnya dipakai tombol Main
    this.panggung.pasang(p);
    this.lapisan.append(el('h1', { 'aria-label': 'CERIA' }, ...HURUF.map(([h]) => el('span', {}, h))),
      tombol('mulai', 'Main', IKON.main, () => { void this.masuk(); }),
      tombol('bulat ganti-nama', 'Ganti nama tokoh', IKON.nama, () => { void this.gantiNama(); }));
  }

  /** Dari layar judul: lagu pembuka, berkenalan (sekali), lalu pulau. */
  private async masuk() {
    if (this.pindah) return;
    this.pindah = true;
    bukaSuara();
    void S.mintaTetap();
    this.saatJudul(false);
    try {
      if (fase(S.data.sesi) !== 'malam') {
        await this.salam();
        await terlihat();
        if (!S.data.kenal) await perkenalan(this.panggung.potret());
      }
    } finally { this.pindah = false; }
    void this.ganti(() => (fase(S.data.sesi) === 'malam' ? this.malam() : this.pulau(true)));
  }

  /** Huruf CERIA melompat bergantian bersama artinya. Tombol Lewati terlihat, dan ketukan di mana saja juga melewati. */
  private async salam() {
    this.lapisan.querySelectorAll('button').forEach((b) => b.remove());
    const huruf = [...this.lapisan.querySelectorAll('h1 span')];
    const arti = el('p', { kelas: 'arti' });
    const lewati = tombol('lewati', 'Lewati', undefined, hentikanUcapan, el('span', {}, 'Lewati', el('i', { ikon: IKON.lewati })));
    lewati.disabled = true; // ketukan beruntun pada Main tidak melewati lagunya
    setTimeout(() => { lewati.disabled = false; }, 700);
    this.lapisan.append(arti, lewati);
    await salam((i) => {
      huruf.forEach((h, n) => h.classList.toggle('lompat', i < 0 || n === i));
      arti.textContent = i < 0 ? '' : HURUF[i][1];
    });
  }

  private async gantiNama() {
    if (this.pindah || document.querySelector('.lembar')) return;
    bukaSuara();
    this.saatJudul(false);
    await perkenalan(this.panggung.potret(), false);
    this.saatJudul(true);
  }

  private pulau(sapa = false) {
    this.bersih();
    this.layar = 'pulau';
    this.panggung.fase = fase(S.data.sesi);
    if (this.panggung.fase === 'malam') { this.malam(); return; }
    const p = new Pulau(S.data, this.pulauKini);
    this.panggung.pasang(p);
    const papan = TEMPAT.filter((t) => t.pulau === p.nama).map((t) => {
      const label = isiNama(t.label, S.data.nama);
      const b = tombol(`tempat ${t.id}`, label, undefined, () => {
        if (this.pindah) return;
        this.pindah = true;
        efek('ketuk');
        void ucap(`tempat.${t.id}`);
        void p.jalanKe(t.id).then(() => { this.pindah = false; return this.main(t.id); });
      }, el('span', { ikon: IKON[t.id] }), el('b', {}, label));
      this.lapisan.append(b);
      return { b, id: t.id, tepi: Math.max(52, b.offsetWidth / 2 + 6) };
    });
    const berlayar = PULAU.filter((n) => n !== p.nama).map((ke) => ({ ke, b: tombol(`tujuan ${ke}`, `Ke ${NAMA_PULAU[ke]}`, undefined, () => {
      if (this.pindah) return;
      efek('jalan');
      void this.ganti(() => {
        this.pulauKini = ke;
        this.pulau();
        if (this.layar !== 'pulau') return;
        const sapaan = this.dikunjungi.has(ke) ? undefined : SAPAAN[ke];
        this.dikunjungi.add(ke);
        void this.petunjuk(`pulau.${ke}`, ...(sapaan ? [sapaan] : []), 'pulau.pilih');
      });
    }, el('b', {}, NAMA_PULAU[ke])) }));
    this.lapisan.append(...berlayar.map(({ b }) => b));
    p.tiapBingkai.push(() => {
      for (const [i, { b }] of berlayar.entries()) {
        // Nama pulau yang di depan ditaruh di bawahnya, supaya tidak menutupi pulau ini.
        const depan = p.tegak && i >= 2;
        const { position, scale } = p.tujuan[i].grup;
        const j = p.keLayar(position.clone().setY(depan ? -0.9 : -0.8 + 2.7 * scale.y));
        const x = Math.min(p.lebarLayar - 84, Math.max(84, j.x));
        const y = depan ? Math.min(p.tinggiLayar - 84, j.y) : Math.max(78, j.y);
        b.style.transform = `translate(${x}px, ${y}px) translate(-50%, ${depan ? '18%' : '-100%'})`;
      }
      for (const { b, id, tepi } of papan) {
        const l = p.keLayar(p.posisi(id, id === 'buah' ? 3 : ['istana', 'gerbang', 'timbang', 'baik'].includes(id) ? 2.5 : 1.9));
        const x = Math.min(p.lebarLayar - tepi, Math.max(tepi, l.x));
        b.style.transform = `translate(${x}px, ${l.y}px) translate(-50%, -100%)`;
      }
    });
    p.saatKetuk = (x, y) => {
      const jauh = p.tujuan.findIndex(({ grup }) => p.kena(x, y, [grup]));
      if (jauh >= 0) { berlayar[jauh].b.click(); return; }
      const s = p.penyapa.find(({ tokoh }) => p.kena(x, y, [tokoh.grup]));
      if (s) {
        efek('ketuk');
        void ucap(s.kunci);
        this.lapisan.dataset.sapa = s.kunci;
        s.tokoh.sikap = 'senang';
        void p.jeda(1.6).then(() => { s.tokoh.sikap = 'diam'; });
        return;
      }
      const dekat = papan.find(({ id }) => { const l = p.keLayar(p.posisi(id, 0.4)); return Math.hypot(l.x - x, l.y - y) < 48; });
      dekat?.b.click();
    };
    this.atas.append(this.ulangi(), this.tetes, this.pintuOrangTua());
    this.gambarTetes();
    void this.petunjuk(...(sapa ? ['sapa.halo'] : []), 'pulau.pilih');
  }

  private main(nama: NamaPermainan | 'sanggar'): Promise<void> {
    return this.ganti(async () => {
      let modul: { buat: PembuatPermainan };
      try { modul = await MUAT[nama](); } catch { this.pulau(); return; }
      this.bersih();
      this.layar = 'main';
      this.lapisan.className = `main-${nama}`;
      this.atas.append(tombol('bulat', 'Pulang ke pulau', IKON.rumah, () => { void this.ganti(() => this.pulau()); }), this.tetes, this.ulangi());
      this.gambarTetes();
      // Hitungan dimulai lagi begitu hadiah dibuka, supaya hadiah yang ditinggalkan tidak menutup permainan.
      if (nama === 'sanggar') { S.data.menujuHadiah = 0; void S.simpan(); }
      this.permainan = modul.buat({
        lapisan: this.lapisan,
        tingkat: () => (nama === 'sanggar' ? 1 : S.data.tingkat[nama].nilai),
        petunjuk: this.petunjuk,
        selesai: (langsung) => (nama === 'sanggar' ? false : this.soalSelesai(nama, langsung)),
        istana: { ke: () => S.data.istana, maju: () => { S.data.istana++; void S.simpan(); } },
        hadiah: {
          benda: peta.hadiah[S.data.hadiahKe % peta.hadiah.length],
          simpan: (k) => {
            S.data.karya = [...S.data.karya, k].slice(-60);
            S.data.hadiahKe++;
            void S.simpan();
            // Tampilkan karya baru di pulau; anak memilih sendiri tempat berikutnya.
            void this.ganti(() => this.pulau());
          },
        },
      });
      this.panggung.pasang(this.permainan.adegan);
      this.permainan.mulai();
    });
  }

  private soalSelesai(nama: NamaPermainan, langsung: boolean): boolean {
    const d = S.data;
    d.tingkat[nama] = catat(d.tingkat[nama], langsung, TINGKAT_MAKS[nama]);
    d.ringkasan[nama].soal++;
    if (langsung) d.ringkasan[nama].langsung++;
    d.menujuHadiah = Math.min(PER_HADIAH, d.menujuHadiah + 1);
    this.gambarTetes();
    void S.simpan();
    if (this.pindah) return false;
    if (fase(d.sesi) === 'malam') { void this.ganti(() => this.malam()); return false; }
    if (d.menujuHadiah >= PER_HADIAH) { void this.main('sanggar'); return false; }
    return true;
  }

  private gambarTetes() {
    this.tetes.setAttribute('aria-label', `${S.data.menujuHadiah} dari ${PER_HADIAH} menuju hadiah`);
    this.tetes.replaceChildren(...Array.from({ length: PER_HADIAH }, (_, i) => el('i', { kelas: i < S.data.menujuHadiah ? 'isi' : '', ikon: IKON.warna })));
  }

  private malam() {
    this.bersih();
    this.layar = 'malam';
    this.panggung.fase = 'malam';
    void S.simpan();
    const p = new Pulau(S.data, this.pulauKini);
    p.cimi.sikap = 'tidur';
    p.cimi.grup.scale.setScalar(1.5);
    this.panggung.pasang(p);
    this.lapisan.append(el('div', { kelas: 'zzz', 'aria-hidden': 'true' }, 'z', 'Z', 'z'));
    this.atas.append(this.ulangi(), this.pintuOrangTua());
    void this.petunjuk('malam.tidur');
  }

  private async orangTua() {
    if (this.pindah || document.querySelector('.lembar')) return;
    hentikanUcapan();
    if (!(await kunciOrangTua())) return;
    await ruangOrangTua(this.panggung.potret());
    this.senjaDisebut = false;
    // Menghapus semua data juga menarik persetujuan: kembali ke judul sampai orang tua setuju lagi.
    if (perluSetuju()) { await this.ganti(() => this.judul()); await persetujuan(); return; }
    await this.ganti(() => this.pulau());
  }
}
