import { expect, test } from 'vitest';
import kata from '../isi/kata.json';
import { acakBenih } from '../inti/acak';
import { buatSoal as jembatan } from './jembatan/soal';
import { buatSoal as buah, TEMPAT_BUAH } from './buah/soal';
import { buatSoal as es } from './es/soal';
import { buatSoal as lentera, PANJANG_MAKS } from './lentera/soal';
import { BAGIAN, BAKI_MAKS, berdiri, bertabrakan, buatSoal as istana, kunci, menopang, RANCANGAN, siap, TEMA } from './istana/soal';
import { buatSoal as robot, jalankan as jalankanRobot, terpendek as dasarRobot } from './robot/soal';
import { buatSoal as gerbang, menyala, saran } from './gerbang/soal';
import { buatSoal as detektif, cocok, penyelesaian } from './detektif/soal';
import isiUcapan from '../isi/ucapan.json';
import { buatSoal as pasir, Jejak, tulis, type Titik } from './pasir/soal';
import { beda, buatSoal as botol, jumlah } from './botol/soal';
import { buatSoal as timbang, MAKS } from './timbang/soal';
import kebaikan from '../isi/kebaikan.json';
import { GAMBAR } from '../antarmuka/gambar';
import { adaBenda } from '../dunia/benda';
import { RASA } from '../dunia/taman';
import { NAMA_BAWAAN } from '../inti/nama';
import { buatSoal as rasa } from './rasa/soal';
import { buatSoal as baik, CERITA, kunciAkibat } from './baik/soal';
import { buatSoal as bagi, NAMPAN_MAKS, periksa, PIRING_MAKS, saran as saranBagi } from './bagi/soal';
import { cariUcapan, kunciBilangan, UCAPAN } from '../inti/ucapan';
import { buatSoal as tito, jalankan, terpendek, type SoalTito } from './tito/soal';

const ulangi = (n: number, f: (benih: number) => void) => { for (let i = 0; i < n; i++) f(i); };

test('85 kata, suku kata menyusun katanya, panjangnya sesuai tingkat', () => {
  expect(kata).toHaveLength(85);
  expect(new Set(kata.map((k) => k.kata)).size).toBe(85);
  expect(new Set(kata.map((k) => k.inggris)).size).toBe(85);
  for (const k of kata) {
    expect(k.suku.join('')).toBe(k.kata);
    expect(k.suku).toHaveLength([2, 2, 3, 3, 4][k.tingkat - 1]);
    expect([k.kata, adaBenda(k.kata)]).toEqual([k.kata, true]);
  }
  for (const t of [1, 2, 3, 4, 5]) expect(kata.filter((k) => k.tingkat === t).length).toBeGreaterThanOrEqual(10);
});

test('jembatan: batu cukup, dua pengecoh, kata tidak langsung terulang', () => ulangi(200, (i) => {
  for (const t of [1, 2, 3, 4, 5]) {
    const s = jembatan(t, acakBenih(i), ['bola', 'sapi']);
    const sisa = [...s.batu];
    for (const k of s.kata.suku) { expect(sisa).toContain(k); sisa.splice(sisa.indexOf(k), 1); }
    expect(sisa).toHaveLength(2);
    expect(sisa.some((b) => s.kata.suku.includes(b))).toBe(false);
    expect(s.kata.tingkat).toBe(t);
    expect(['bola', 'sapi']).not.toContain(s.kata.kata);
  }
}));

test('buah: rentang jawaban, rumus benar, dan buah di pohon cukup', () => ulangi(300, (i) => {
  const rentang = [[1, 10], [11, 20], [1, 18], [1, 20], [4, 20]];
  rentang.forEach(([bawah, atas], j) => {
    const s = buah(j + 1, acakBenih(i), 12);
    expect(s.jawab).not.toBe(12);
    expect(s.jawab).toBeGreaterThanOrEqual(bawah);
    expect(s.jawab).toBeLessThanOrEqual(atas);
    expect(s.dipohon).toBeGreaterThan(s.jawab);
    expect(s.dipohon).toBeLessThanOrEqual(TEMPAT_BUAH);
    expect(s.suku).toHaveLength(j === 3 ? 3 : 2);
    if (s.jenis === 'kali') { expect(s.suku[0] * s.suku[1]).toBe(s.jawab); return; }
    let jumlah = 0;
    for (const n of s.suku) { expect(n).not.toBe(0); jumlah += n; expect(jumlah).toBeGreaterThanOrEqual(0); expect(jumlah).toBeLessThanOrEqual(20); }
    expect(jumlah).toBe(s.jawab);
  });
}));

test('tito: setiap soal dapat diselesaikan dengan petak yang tersedia', () => ulangi(150, (i) => {
  for (const t of [1, 2, 3, 4, 5, 6]) {
    const s = tito(t, acakBenih(i));
    expect(s.contoh.length).toBeLessThanOrEqual(s.petak);
    expect(s.isi).toHaveLength(s.petak);
    expect(s.petak).toBeLessThanOrEqual(10);
    expect(s.contoh.every((k) => s.kartu.includes(k))).toBe(true);
    expect(jalankan(s, s.contoh).sampai).toBe(true);
    expect(jalankan(s, s.isi).sampai).toBe(false);
    if (t === 3 || t >= 5) expect(terpendek(s, ['maju', 'kiri', 'kanan'])!.length).toBeGreaterThan(s.petak);
    if (t === 3 || t >= 5) expect(s.contoh).toContain('ulang');
  }
}));

test('tito: menabrak tepi menunjuk kartu yang salah, petak kosong dilewati, ulang tiga kali', () => {
  const s: SoalTito = { ukuran: 4, mulai: { x: 0, y: 3, arah: 0 }, tujuan: { x: 0, y: 0 }, rintangan: [], kartu: [], petak: 4, isi: [], contoh: [] };
  expect(jalankan(s, ['kiri', 'maju'])).toMatchObject({ sampai: false, salahDi: 1 });
  expect(jalankan(s, ['maju', null, 'maju'])).toMatchObject({ sampai: false, salahDi: null });
  expect(jalankan(s, ['ulang', null, 'maju']).sampai).toBe(true);
  expect(jalankan({ ...s, rintangan: [{ x: 0, y: 1 }] }, ['ulang', 'maju'])).toMatchObject({ sampai: false, salahDi: 1 });
});

test('lentera: awal pola utuh, jawabannya selalu tersedia, jumlah hilang sesuai tingkat', () => ulangi(300, (i) => {
  for (const t of [1, 2, 3, 4, 5]) {
    const s = lentera(t, acakBenih(i));
    const p = s.pola.length;
    expect(s.deret.length).toBeLessThanOrEqual(PANJANG_MAKS);
    if (t <= 3) {
      expect(s.deret.length).toBeGreaterThan(p * 2);
      s.deret.forEach((l, j) => expect(l).toBe(s.pola[j % p]));
      expect(Math.min(...s.kosong)).toBeGreaterThanOrEqual(p);
    }
    if (t === 5) { expect([...s.deret].reverse()).toEqual(s.deret); expect(Math.min(...s.kosong)).toBeGreaterThanOrEqual(s.deret.length / 2); }
    expect(new Set(s.kosong).size).toBe(t <= 2 ? 1 : 2);
    expect(s.kosong).toEqual([...s.kosong].sort((a, b) => a - b));
    if (t === 1) expect(s.kosong).toEqual([s.deret.length - 1]);
    if (t === 2) expect(s.kosong[0]).toBeLessThan(s.deret.length - 1);
    expect(new Set(s.pilihan).size).toBe(t === 1 ? 3 : 4);
    for (const l of s.pola) expect(s.pilihan).toContain(l);
    for (const l of s.pilihan) expect(UCAPAN.has(`lentera.${l}`)).toBe(true);
  }
}));

test('es: kata berbeda, yang diminta ada di pilihan, kosakata sesuai tingkat', () => ulangi(200, (i) => {
  for (const t of [1, 2, 3, 4]) {
    const s = es(t, acakBenih(i), ['bola', 'buku']);
    expect(new Set(s.pilihan.map((k) => k.inggris)).size).toBe(4);
    expect(new Set(s.minta.flat()).size).toBe(3);
    expect(s.minta.map((m) => m.length)).toEqual(t === 4 ? [2, 1] : [1, 1, 1]);
    for (const k of s.minta.flat()) expect(s.pilihan).toContain(k);
    for (const k of s.pilihan) { expect(k.tingkat).toBeLessThanOrEqual(t + 1); expect(['bola', 'buku']).not.toContain(k.kata); }
    expect(s.denganArti).toBe(t === 1);
  }
}));

test('istana: balok tidak bertabrakan, selalu ditopang, dan urutannya bisa dipasang', () => {
  for (const rancangan of RANCANGAN) {
  expect(rancangan).toHaveLength(BAGIAN);
  const semua = rancangan.flat();
  semua.forEach((b, i) => {
    expect(semua.slice(0, i).filter((c) => bertabrakan(b, c))).toEqual([]);
    expect(b.y === 0 || semua.slice(0, i).some((c) => menopang(c, b))).toBe(true);
    for (const t of TEMA) expect(t[b.warna]).toMatch(/^#[0-9a-f]{6}$/);
  });
  for (const target of rancangan) {
    const pasang = new Set<number>();
    target.forEach((_, i) => { expect(siap(target, i, pasang)).toBe(true); pasang.add(i); });
  }
  }
  expect(berdiri(0).balok).toEqual([]);
  expect(berdiri(BAGIAN)).toEqual({ balok: RANCANGAN[0].flat(), tema: 0 });
  expect(berdiri(BAGIAN + 1)).toEqual({ balok: RANCANGAN[1][0], tema: 1 });
  expect(berdiri(BAGIAN * 2)).toEqual({ balok: RANCANGAN[1].flat(), tema: 1 });
});
test('istana: baki cukup untuk semua balok, pengecoh sesuai tingkat', () => ulangi(60, (i) => {
  for (const t of [1, 2, 3, 4]) {
    const s = istana(i, t, acakBenih(i));
    for (const m of s.baki) expect(s.target.filter((b) => kunci(b) === m.kunci)).toHaveLength(m.jumlah);
    expect(s.baki.reduce((n, m) => n + m.jumlah, 0)).toBe(s.target.length);
    if (t < 4) expect(s.baki.filter((m) => !m.jumlah)).toHaveLength([2, 2, 3][t - 1]);
    else expect(s.baki).toHaveLength(BAKI_MAKS);
    expect(s.baki.length).toBeLessThanOrEqual(BAKI_MAKS);
  }
}));

test('robot: contoh menyelesaikan soal, isi awal tidak, dan resep memang dibutuhkan', () => ulangi(150, (i) => {
  for (const t of [1, 2, 3, 4, 5, 6]) {
    const s = robot(t, acakBenih(i));
    expect(jalankanRobot(s, s.contoh).sampai).toBe(true);
    expect(jalankanRobot(s, s.isi).sampai).toBe(false);
    for (const k of ['utama', 'resep'] as const) {
      expect(s.contoh[k].length).toBeLessThanOrEqual(s.isi[k].length);
      expect(s.isi[k].length).toBeLessThanOrEqual(4);
      expect(s.contoh[k].every((c) => s.kartu.includes(c))).toBe(true);
    }
    expect(dasarRobot(s, s.isi.utama.length)).toBeNull();
    if (t >= 5) expect(jalankanRobot({ ...s, ungu: [] }, s.contoh).sampai).toBe(false);
  }
}));
test('robot: menabrak menunjuk kartu di kotak yang benar, resep tidak memanggil dirinya', () => {
  const s = { ukuran: 3, mulai: { x: 0, y: 2, arah: 0 }, lampu: [{ x: 0, y: 0 }], rintangan: [], ungu: [] };
  expect(jalankanRobot(s, { utama: ['resep', 'nyala'], resep: ['maju', 'maju'] }).sampai).toBe(true);
  expect(jalankanRobot(s, { utama: ['ulang', 'resep'], resep: ['maju'] })).toMatchObject({ sampai: false, salah: { kotak: 'resep', kartu: 0 } });
  expect(jalankanRobot(s, { utama: ['resep'], resep: ['resep', 'maju'] }).langkah).toHaveLength(2);
});

test('gerbang: ada jawaban, tetapi bukan semua nyala atau semua mati; saran selalu menuju jawaban', () => ulangi(200, (i) => {
  for (const t of [1, 2, 3, 4, 5]) {
    const s = gerbang(t, acakBenih(i));
    const n = s.sakelar.length;
    expect(s.jawab.length).toBeGreaterThan(0);
    for (const v of [true, false]) expect(menyala(s, Array(n).fill(v))).toBe(false);
    const kini: boolean[] = Array(n).fill(false);
    for (let j = 0; j < n && !menyala(s, kini); j++) { const k = saran(s, kini); kini[k] = !kini[k]; }
    expect(menyala(s, kini)).toBe(true);
    expect(gerbang(t, acakBenih(i), s.jawab[0]).jawab[0]).not.toEqual(s.jawab[0]);
  }
}));
test('gerbang: rangkaian di setiap tingkat cukup beragam', () => {
  for (const t of [1, 2, 3, 4, 5]) expect(new Set(Array.from({ length: 400 }, (_, i) => JSON.stringify(gerbang(t, acakBenih(i)).gerbang))).size).toBeGreaterThanOrEqual(20);
});

test('detektif: tepat satu susunan cocok dan setiap petunjuk dibutuhkan', () => ulangi(60, (i) => {
  for (const t of [1, 2, 3, 4, 5]) {
    const s = detektif(t, acakBenih(i));
    expect(penyelesaian(s.robot, s.petunjuk)).toEqual([s.jawab]);
    expect(s.petunjuk.every((p) => cocok(p, s.jawab))).toBe(true);
    for (const p of s.petunjuk) expect(penyelesaian(s.robot, s.petunjuk.filter((q) => q !== p)).length).toBeGreaterThan(1);
    expect(s.petunjuk.length).toBeLessThanOrEqual(6);
  }
}));

/** Jari yang mengikuti titik-titik dengan sedikit goyangan. */
const gores = (titik: readonly Titik[], longgar: number, goyang = 0) => {
  const j = new Jejak(titik, longgar);
  const p = titik.map((t, i) => ({ x: t.x + Math.sin(i) * goyang, y: t.y + Math.cos(i) * goyang }));
  j.mulai(p[0]);
  let keluar = 0;
  for (let i = 4; i < p.length + 4; i += 4) if (j.geser(p[i - 4], p[Math.min(i, p.length - 1)]) === 'keluar') keluar++;
  return { selesai: j.selesai, keluar };
};
test('pasir: semua huruf dan angka bisa ditulis dengan jari yang kurang rapi', () => {
  for (const t of [...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789']) {
    expect(UCAPAN.has(/\d/.test(t) ? `angka.${t}` : `huruf.${t.toLowerCase()}`)).toBe(true);
    for (const g of tulis(t).goresan) for (const longgar of [0.2, 0.45]) expect([t, gores(g, longgar, longgar * 0.5)]).toEqual([t, { selesai: true, keluar: 0 }]);
  }
});
test('pasir: arah terbalik, lompatan, dan coretan asal tidak menyelesaikan goresan', () => {
  for (const t of ['l', 'c', 'o', 's', 'z', '8', 'w']) {
    const g = tulis(t).goresan[0];
    const terbalik = new Jejak(g, 0.35);
    // Lingkaran penuh berawal dan berakhir di titik yang sama, jadi hanya bentuk terbuka yang diperiksa terbalik.
    if (!'o8'.includes(t)) expect(terbalik.mulai(g[g.length - 1])).toBe(false);
    // Mengetuk ujungnya saja, atau berputar kecil di titik mulai, tidak cukup.
    const lompat = new Jejak(g, 0.35);
    lompat.mulai(g[0]);
    lompat.geser(g[0], { x: g[0].x + 0.1, y: g[0].y });
    lompat.mulai(g[g.length - 1]);
    expect(lompat.selesai).toBe(false);
  }
  const l = tulis('l').goresan[0];
  const j = new Jejak(l, 0.3);
  expect(j.mulai({ x: 0, y: 1.8 })).toBe(true);
  expect(j.geser({ x: 0, y: 1.8 }, { x: 1.5, y: 1.2 })).toBe('keluar');
  expect(j.geser({ x: 1.5, y: 1.2 }, { x: 1.5, y: 0 })).toBe('luar');
  expect(j.selesai).toBe(false);
  // Mengangkat jari lalu melanjutkan dari tempat terakhir.
  expect(j.mulai(l[j.di])).toBe(true);
  expect(j.geser(l[j.di], { x: 0, y: 0 })).toBe('jalan');
  expect(j.selesai).toBe(true);
});
test('pasir: jenis tulisan sesuai tingkat dan tidak langsung terulang', () => ulangi(200, (i) => {
  for (const t of [1, 2, 3, 4]) {
    const s = pasir(t, acakBenih(i), ['bola', 'l']);
    expect(['bola', 'l']).not.toContain(s.tulisan);
    expect(s.tulisan).toMatch([/^[a-z0-9]$/, /^([A-Z]|[1-9][0-9])$/, /^[a-z]{4}$/, /^[a-z]{5}$/][t - 1]);
    if (t >= 3) expect(s.gambar).toBe(s.tulisan);
    if (s.gambar) expect(s.gambar).toContain(s.tulisan.toLowerCase());
    expect(new Set(s.milik).size).toBe(s.tulisan.length);
  }
}));
test('bilangan 0-99 punya suara', () => {
  for (let n = 0; n < 100; n++) for (const k of kunciBilangan(n)) expect([k, UCAPAN.has(k)]).toEqual([k, true]);
  expect(kunciBilangan(20).map((k) => UCAPAN.get(k)!.teks)).toEqual(['dua puluh']);
  expect(kunciBilangan(47).map((k) => UCAPAN.get(k)!.teks)).toEqual(['empat puluh', 'tujuh']);
});

test('botol: pengecoh berbeda tepat satu sifat, setiap kata menentukan, semua kata punya suara', () => ulangi(300, (i) => {
  for (const t of [1, 2, 3, 4]) {
    const p = botol(t, acakBenih(i), 'ikan');
    expect(p.kata).toHaveLength(3);
    expect(new Set(p.pilihan.map((m) => JSON.stringify(m))).size).toBe(t === 4 ? 5 : 4);
    if (t === 4) expect(new Set(p.pilihan.map((m) => m.warna)).size).toBe(1);
    expect(p.pilihan[p.benar].benda).not.toBe('ikan');
    for (const k of p.kata) { expect(UCAPAN.has(k.kunci)).toBe(true); expect(p.pilihan[p.benar][k.sifat]).toBe(k.teks); }
    const salah = p.pilihan.map((_, j) => j).filter((j) => j !== p.benar);
    expect(new Set(salah.map((j) => beda(p, j))).size).toBe(p.kata.length);
    for (const j of salah) expect(p.kata.filter((k) => p.pilihan[j][k.sifat] !== k.teks)).toHaveLength(1);
    for (const m of p.pilihan) expect(jumlah(m)).toBeGreaterThan(0);
  }
}));

test('timbang: jawaban menyeimbangkan, kantong berbeda, dan hanya satu cara yang tepat', () => ulangi(400, (i) => {
  for (const t of [1, 2, 3, 4, 5]) {
    const s = timbang(t, acakBenih(i), 7);
    expect(s.tujuan).not.toBe(7);
    expect(s.awal + s.jawab).toBe(s.tujuan);
    expect(s.kanan.reduce((a, b) => a + b)).toBe(s.tujuan);
    expect(s.kanan).toHaveLength(t === 4 ? 2 : 1);
    expect(s.jawab).not.toBe(0);
    expect(s.tujuan).toBeLessThanOrEqual([12, 10, MAKS, MAKS, MAKS][t - 1]);
    if (t > 1) { expect(s.jawab).toBeGreaterThan(0); expect(s.tepat.reduce((a, b) => a + b)).toBe(s.jawab); }
    expect(new Set(s.kantong).size).toBe([0, 3, 3, 3, 4][t - 1]);
    expect(s.kantong.every((n) => n >= 1 && n <= 10)).toBe(true);
    if (t === 5) {
      const pasangan = s.kantong.flatMap((a, x) => s.kantong.slice(x + 1).map((b) => a + b));
      expect(pasangan.filter((n) => n === s.jawab)).toHaveLength(1);
      expect(s.kantong).not.toContain(s.jawab);
    } else if (t > 1) expect(s.kantong).toContain(s.jawab);
  }
}));

test('kebaikan: isi lengkap, setiap pilihan punya gambar, suara, dan akibat', () => {
  const benda = [...kebaikan.situasi, ...kebaikan.berdua, ...CERITA].flatMap((x) => (x.benda ? [x.benda] : []));
  for (const isi of [[...kebaikan.situasi, ...kebaikan.berdua], CERITA]) expect(new Set(isi.map((x) => x.id)).size).toBe(isi.length);
  // Gambar yang sama untuk dua pilihan dalam satu cerita membingungkan.
  for (const c of CERITA) expect([c.id, new Set([c.baik, ...c.lain].map((p) => GAMBAR[p])).size]).toEqual([c.id, 3]);
  for (const b of benda) expect([b, adaBenda(b)]).toEqual([b, true]);
  for (const p of Object.keys(kebaikan.pilihan)) expect([p, p in GAMBAR]).toEqual([p, true]);
  for (const t of Object.values(kebaikan.pilihan)) expect(t.split(' ').length).toBeLessThanOrEqual(3);
  for (const c of CERITA) {
    expect(new Set(c.lain).size).toBe(2);
    expect(c.lain).not.toContain(c.baik);
    expect(c.tokoh in NAMA_BAWAAN).toBe(true);
    for (const p of [c.baik, ...c.lain]) for (const k of [`pilihan.${p}`, kunciAkibat(c, p)]) expect([c.id, k, UCAPAN.has(k)]).toEqual([c.id, k, true]);
    expect(c.baik in c.akibat).toBe(true);
    expect(Object.keys(c.akibat).every((p) => p === c.baik || c.lain.includes(p))).toBe(true);
  }
  for (const u of UCAPAN.values()) for (const [, n] of u.teks.matchAll(/\{(\w*)\}/g)) expect([u.teks, n in NAMA_BAWAAN]).toEqual([u.teks, true]);
});

test('rasa: jawaban ada di pilihan, setiap perasaan muncul, tidak langsung terulang', () => {
  for (const t of [1, 2, 3, 4]) {
    const muncul = new Set<string>();
    ulangi(200, (i) => {
      const lalu = t === 4 ? ['lomba', 'izin', 'kuda'] : ['kado', 'jatuh', 'guntur'];
      const s = rasa(t, acakBenih(i), lalu);
      expect(lalu).not.toContain(s.id);
      expect(s.pilihan).toHaveLength([3, 4, 6, 6][t - 1]);
      expect(s.peran).toHaveLength(t === 4 ? 2 : 1);
      for (const p of s.peran) {
        expect(s.pilihan).toContain(p.rasa);
        expect(p.boleh).not.toContain(p.rasa);
        for (const b of p.boleh) expect(RASA).toContain(b);
        expect(s.pilihan.some((r) => r !== p.rasa && !p.boleh.includes(r))).toBe(true);
        for (const k of [`rasa.${p.nama}`, `wajah.${p.rasa}`, `balas.${p.rasa}`]) expect([k, UCAPAN.has(k)]).toEqual([k, true]);
        muncul.add(p.rasa);
      }
    });
    if (t < 4) expect(muncul.size).toBe([3, 4, 6][t - 1]);
  }
});

test('baik: cerita sesuai tingkat dan tidak langsung terulang', () => ulangi(200, (i) => {
  for (const t of [1, 2, 3, 4]) {
    const lalu = CERITA.filter((c) => c.tingkat === t).slice(0, 3).map((c) => c.id);
    const s = baik(t, acakBenih(i), lalu);
    expect(s.cerita.tingkat).toBe(t);
    expect(lalu).not.toContain(s.cerita.id);
    expect([...s.pilihan].sort()).toEqual([s.cerita.baik, ...s.cerita.lain].sort());
  }
}));

test('bagi: selalu ada pembagian yang adil, dan saran menuju ke sana', () => ulangi(300, (i) => {
  for (const t of [1, 2, 3, 4, 5]) {
    const s = bagi(t, acakBenih(i), 3);
    const n = s.teman.length;
    expect(new Set(s.teman).size).toBe(t >= 4 ? 4 : 3);
    expect(s.tujuan).not.toBe(3);
    expect(s.tujuan).toBeLessThanOrEqual(PIRING_MAKS);
    expect(s.nampan).toBeLessThanOrEqual(NAMPAN_MAKS);
    expect(s.sisa).toBeLessThan(n);
    if (t !== 4) expect(s.sisa > 0).toBe(t === 3 || t === 5);
    expect(new Set(s.awal).size > 1).toBe(t === 2 || t === 5);
    expect(periksa(s, s.awal, s.nampan).jenis).not.toBe('adil');
    for (const nama of s.teman) expect(UCAPAN.has(`bagi.${nama}`)).toBe(true);
    // Semua kue diberikan ke teman pertama sebisanya, lalu saran diikuti sampai adil.
    const piring = [...s.awal];
    let nampan = s.nampan;
    while (nampan && piring[0] < PIRING_MAKS) { piring[0]++; nampan--; }
    for (let j = 0, l; (l = saranBagi(s, piring)); j++) {
      expect(j).toBeLessThan(40);
      if (l.tambah > 0) expect(nampan).toBeGreaterThan(0); else expect(piring[l.ke]).toBeGreaterThan(s.awal[l.ke]);
      piring[l.ke] += l.tambah;
      nampan -= l.tambah;
    }
    expect(periksa(s, piring, nampan)).toEqual({ jenis: 'adil' });
  }
}));
test('bagi: sisa yang dibagikan tidak merata diminta kembali', () => {
  const s = { teman: ['lila', 'nuri', 'baut'] as never, awal: [0, 0, 0], nampan: 7, tujuan: 2, sisa: 1 };
  expect(periksa(s, [3, 2, 2], 0)).toEqual({ jenis: 'kurang' });
  expect(periksa(s, [1, 1, 1], 4)).toEqual({ jenis: 'masih' });
  expect(periksa(s, [2, 2, 1], 2)).toEqual({ jenis: 'beda', siapa: 2 });
  expect(saranBagi(s, [1, 0, 0])).toEqual({ ke: 1, tambah: 1 }); // yang paling sedikit, bukan yang pertama
});

test('setiap kunci ucapan yang disebut di kode memang ada', () => {
  const kode = Object.values(import.meta.glob('../**/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>).join('\n');
  const awalan = [...new Set(Object.keys({ ...isiUcapan.salam, ...isiUcapan.petunjuk }).map((k) => k.split('.')[0]))].join('|');
  for (const [, k] of kode.matchAll(new RegExp(`'((?:${awalan})\\.[a-z0-9]+)'`, 'g'))) expect([k, UCAPAN.has(k)]).toEqual([k, true]);
});
test('pencarian ucapan menemukan kalimat dari semua kelompok', () => {
  expect(cariUcapan('  HALO cimi!')).toContain('sapa.halo'); // nama tokoh, bukan "{cimi}"
  expect(cariUcapan('sore sudah')).toEqual(['umum.senja']);
  expect(UCAPAN.get(cariUcapan('hebat')[0])?.teks).toBe('Hebat!');
  for (const kosong of ['', '  ', '?!', 'zzzz']) expect(cariUcapan(kosong)).toEqual([]);
});
