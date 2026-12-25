import peta from './isi/peta.json';
import { ajakanPasang, iphone, kunciOrangTua, ruangOrangTua, terpasang } from './antarmuka/orangtua';
import { el, tombol } from './antarmuka/el';
import { IKON } from './antarmuka/ikon';
import type { Panggung } from './dunia/panggung';
import { Pulau, PULAU, TEMPAT, type NamaPulau } from './dunia/pulau';
import { TINGKAT_MAKS, type NamaPermainan } from './inti/data';
import { fase, segarkan } from './inti/sesi';
import * as S from './inti/simpanan';
import { bukaSuara, efek, hentikanUcapan, jedaSuara, ucap } from './inti/suara';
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
  sanggar: () => import('./permainan/sanggar'),
};
const PER_HADIAH = 3;
const NAMA_PULAU: Record<NamaPulau, string> = { hutan: 'Pulau Hutan', salju: 'Pulau Salju', penemu: 'Pulau Penemu', laut: 'Pulau Laut' };
/** Tuan rumah memperkenalkan diri pada kunjungan pertama. */
const SAPAAN: Partial<Record<NamaPulau, string>> = { salju: 'wawo.halo', penemu: 'baut.halo', laut: 'gugu.halo' };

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
    S.data.sesi = segarkan(S.data.sesi, S.data.setelan.lama);
    this.panggung.fase = fase(S.data.sesi);
    this.judul();
    let detik = 0;
    setInterval(() => {
      if (document.hidden || this.layar === 'judul' || this.layar === 'malam' || document.querySelector('.lembar')) return;
      S.data.sesi.terpakai++;
      if (++detik % 10 === 0) void S.simpan();
      this.periksaWaktu();
    }, 1000);
    document.addEventListener('visibilitychange', () => {
      jedaSuara(document.hidden);
      if (document.hidden) { void S.simpan(); return; }
      const lama = S.data.sesi;
      S.data.sesi = segarkan(lama, S.data.setelan.lama);
      if (S.data.sesi !== lama) {
        this.senjaDisebut = false;
        this.panggung.fase = fase(S.data.sesi);
        if (this.layar === 'malam') this.judul();
      }
    });
    if (iphone() && !terpasang()) await ajakanPasang();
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
    p.tujuan[2].grup.visible = false; // tempatnya dipakai tombol Main
    this.panggung.pasang(p);
    this.lapisan.append(el('h1', {}, 'CERIA'), tombol('mulai', 'Main', IKON.main, () => {
      bukaSuara();
      void S.mintaTetap();
      this.saatJudul(false);
      void this.ganti(() => (fase(S.data.sesi) === 'malam' ? this.malam() : this.pulau(true)));
    }));
  }

  private pulau(sapa = false) {
    this.bersih();
    this.layar = 'pulau';
    this.panggung.fase = fase(S.data.sesi);
    if (this.panggung.fase === 'malam') { this.malam(); return; }
    const p = new Pulau(S.data, this.pulauKini);
    this.panggung.pasang(p);
    const papan = TEMPAT.filter((t) => t.pulau === p.nama).map((t) => {
      const b = tombol(`tempat ${t.id}`, t.label, undefined, () => {
        if (this.pindah) return;
        this.pindah = true;
        efek('ketuk');
        void ucap(`tempat.${t.id}`);
        void p.jalanKe(t.id).then(() => { this.pindah = false; return this.main(t.id); });
      }, el('span', { ikon: IKON[t.id] }), el('b', {}, t.label));
      this.lapisan.append(b);
      return { b, id: t.id };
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
        const depan = i === 2;
        const j = p.keLayar(p.tujuan[i].grup.position.clone().setY(depan ? -0.9 : 1.9));
        const x = Math.min(p.lebarLayar - 84, Math.max(84, j.x));
        b.style.transform = `translate(${x}px, ${j.y}px) translate(-50%, ${depan ? '18%' : '-100%'})`;
      }
      for (const { b, id } of papan) {
        const l = p.keLayar(p.posisi(id, id === 'buah' ? 3 : id === 'istana' || id === 'gerbang' || id === 'timbang' ? 2.5 : 1.9));
        const x = Math.min(p.lebarLayar - 52, Math.max(52, l.x));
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
    await ruangOrangTua();
    this.senjaDisebut = false;
    await this.ganti(() => this.pulau());
  }
}
