// Memainkan aplikasi hasil build di ukuran iPhone dan Android: setiap permainan, hadiah, tidur, dan ruang orang tua.
// Tiap bagian memakai peramban bersih dan berjalan bersamaan (paling banyak 3). Pilih bagian dan ukuran: node scripts/foto.mjs salju malam android
// Tangkapan layar masuk ke hasil/. Gagal bila ada galat halaman, alur macet, atau anggaran gambar terlampaui.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, statSync } from 'node:fs';
import { chromium } from 'playwright';
import { preview } from 'vite';

const BAGIAN = ['awal', 'tinggi', 'salju', 'istana', 'penemu', 'logika', 'laut', 'pantai', 'mutiara', 'kebaikan', 'empati', 'malam', 'gelap', 'lebar'];
const UKURAN = [['iphone', 390, 844], ['android', 360, 720]];
const pilihan = process.argv.slice(2);
const asing = pilihan.filter((p) => !BAGIAN.includes(p) && !UKURAN.some(([n]) => n === p));
if (asing.length) {
  console.error(`Tidak dikenal: ${asing.join(', ')}. Bagian: ${BAGIAN.join(', ')}. Ukuran: ${UKURAN.map(([n]) => n).join(', ')}.`);
  process.exit(1);
}
/** Yang disebut saja; semuanya bila tidak ada yang disebut. */
const saring = (daftar, nama) => { const p = daftar.filter((d) => pilihan.includes(nama(d))); return p.length ? p : daftar; };

mkdirSync('hasil', { recursive: true });
/** Peramban yang membawa kue `versi-baru` menerima sw.js yang berbeda, seolah versi baru baru saja terbit. */
const versiBaru = {
  name: 'versi-baru',
  configurePreviewServer: (s) => {
    s.middlewares.use((q, r, lanjut) => {
      if (/\/sw\.js/.test(q.url) && q.headers.cookie?.includes('putus')) return void r.destroy();
      if (!/\/sw\.js(\?|$)/.test(q.url) || !q.headers.cookie?.includes('versi-baru')) return lanjut();
      r.setHeader('Content-Type', 'text/javascript');
      r.end(`${readFileSync('dist/sw.js', 'utf8')}\n// versi baru`);
    });
  },
};
const server = await preview({ preview: { port: 4173 }, plugins: [versiBaru] });
const alamat = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: [...(process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--enable-unsafe-swiftshader']), '--mute-audio', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
});
const galat = [];
const BATAS = 55_000;
const tahap = {};
const gambar = [];
const pastikan = (ya, pesan) => { if (!ya) throw new Error(pesan); };

async function alur(bagian, nama, width, height) {
  const hal = await browser.newPage({ viewport: { width, height }, hasTouch: true, reducedMotion: 'reduce' });
  hal.setDefaultTimeout(12_000);
  // Uji selalu hening: speechSynthesis memakai suara sistem yang tidak ikut dibisukan --mute-audio, jadi hanya lamanya yang ditiru.
  // Jam dibuat tetap supaya foto sama kapan pun dijalankan; bagian `gelap` memakai mode malam.
  await hal.addInitScript((pukul) => { window.pukul = pukul; Date.prototype.getHours = () => window.pukul; }, bagian === 'gelap' ? 20 : 10);
  await hal.addInitScript(() => {
    let kini, jam;
    const usai = (jenis) => { clearTimeout(jam); const u = kini; kini = undefined; u?.dispatchEvent(new Event(jenis)); };
    SpeechSynthesis.prototype.speak = (u) => { usai('end'); kini = u; window.volumeUcapan = Math.round(u.volume * 100) / 100; jam = setTimeout(usai, 150 + (u.text.length * 60) / u.rate, 'end'); };
    SpeechSynthesis.prototype.cancel = () => usai('error');
  });
  hal.on('pageerror', (e) => galat.push(`${nama}: ${e.message}`));
  hal.on('console', (p) => p.type() === 'error' && galat.push(`${nama}: ${p.text()}`));
  const catatan = (n) => { tahap[[bagian, nama, width, height].join()] = n; };
  const foto = async (n) => {
    catatan(n);
    const [panggil, segitiga] = (await hal.getAttribute('#dunia', 'data-gambar')).split('/').map(Number);
    if (panggil > 60 || segitiga > 60_000) galat.push(`${nama} ${n}: ${panggil} draw call, ${segitiga} segitiga melewati anggaran`);
    gambar.push({ n: `${nama}-${n}`, panggil, segitiga });
    await hal.screenshot({ path: `hasil/${nama}-${n}.png` });
  };
  const soal = () => hal.getAttribute('#lapisan', 'data-soal');
  /** Dari judul ke pulau: lagu pembuka dilewati, nama tokoh dibiarkan. */
  const mulai = async () => {
    await hal.click('.mulai');
    const tiba = hal.locator('.lewati, .lanjut, .tempat, .zzz').first();
    await tiba.waitFor();
    if (await hal.locator('.lewati').count()) await hal.locator('.lewati').click({ timeout: 2000 }).catch(() => undefined);
    await hal.locator('.lanjut, .tempat, .zzz').first().waitFor();
    if (await hal.locator('.lanjut').count()) await hal.click('.lanjut');
  };
  /** Mengubah simpanan lalu memuat ulang. */
  const tulis = async (ubah) => {
    await hal.evaluate((u) => new Promise((ya, tidak) => {
      const b = indexedDB.open('ceria', 1);
      b.onerror = tidak;
      b.onsuccess = () => {
        const g = b.result.transaction('data', 'readwrite').objectStore('data');
        const p = g.get('utama');
        p.onsuccess = () => {
          const d = p.result ?? { versi: 3, kenal: true };
          for (const [k, v] of Object.entries(u)) d[k] = Array.isArray(v) || typeof v !== 'object' ? v : { ...d[k], ...v };
          g.put(d, 'utama').onsuccess = () => { b.result.close(); ya(); };
        };
      };
    }), ubah);
    await hal.reload();
  };
  const atur = async (ubah) => { await tulis(ubah); await mulai(); };
  /** Kunci orang tua: tahan dengan sentuhan, lalu perkalian. Android mengirim contextmenu di tengahnya dan itu tidak boleh membatalkan. */
  const bukaKunci = async () => {
    const tahan = await hal.locator('.tahan').boundingBox();
    const cdp = await hal.context().newCDPSession(hal);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: tahan.x + 50, y: tahan.y + 30 }] });
    await hal.waitForTimeout(600);
    await hal.locator('.tahan').dispatchEvent('contextmenu');
    await hal.waitForSelector('.lembar form', { timeout: 5000 });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    const [a, b] = (await hal.locator('.lembar h2').last().textContent()).match(/\d+/g).map(Number);
    await hal.fill('.lembar form input', String(a * b));
    await hal.click('.lembar form button');
  };
  /** Berpindah halaman di ruang orang tua, selalu lewat menu. */
  const ke = async (halaman) => {
    if (await hal.locator('[aria-label="Kembali ke menu"]').count()) await hal.click('[aria-label="Kembali ke menu"]');
    await hal.click(`[data-halaman="${halaman}"]`);
    await hal.waitForSelector('[aria-label="Kembali ke menu"]');
  };
  const hari = await hal.evaluate(() => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); });
  const seret = async (dari, x, y) => {
    const k = await hal.locator(dari).first().boundingBox();
    await hal.mouse.move(k.x + k.width / 2, k.y + k.height / 2);
    await hal.mouse.down();
    await hal.mouse.move(x, y, { steps: 5 });
    await hal.mouse.up();
  };
  // Rangkaian ucapan penjumlahan dapat lebih dari 10 detik.
  const berubah = (lama) => hal.waitForFunction((l) => document.querySelector('#lapisan').dataset.soal !== l, lama, { timeout: 22_000 });
  const pulang = async () => { await hal.click('[aria-label="Pulang ke pulau"]'); await hal.waitForSelector('.tempat'); };

  async function jembatan() {
    const lama = await soal();
    const suku = JSON.parse(lama);
    for (let i = 0; i < suku.length; i++) {
      const celah = width / 2 + (i - (suku.length - 1) / 2) * (width / (suku.length * 1.75 + 3.4)) * 1.75;
      await seret(`.batu[data-suku="${suku[i]}"]:not(:disabled)`, celah, height * 0.6);
      pastikan(await hal.locator('.batu:disabled').count() === i + 1, `batu ${suku[i]} tidak masuk ke celah ${i}`);
    }
    return lama;
  }
  async function buah() {
    const lama = await soal();
    const n = Number(lama);
    for (let y = height * 0.2; y < height * 0.62; y += 22) for (let x = 30; x < width - 20; x += 26) {
      const lalu = Number(await hal.textContent('.hitungan'));
      if (lalu >= n) break;
      await hal.mouse.click(x, y);
      pastikan(Number(await hal.textContent('.hitungan')) >= lalu, 'ketukan cepat di pohon malah mengembalikan buah');
    }
    pastikan(Number(await hal.textContent('.hitungan')) === n, `hanya memetik ${await hal.textContent('.hitungan')} dari ${n} buah`);
    await hal.waitForTimeout(900); // buah selesai terbang ke keranjang
    return lama;
  }
  async function tito() {
    const lama = await soal();
    for (let k; (k = hal.locator('.barisan .kartu:not(.kosong)')) && await k.count();) await k.first().click();
    for (const j of JSON.parse(lama)) await hal.click(`.pilihan [data-kartu="${j}"]`);
    return lama;
  }

  async function lentera() {
    const lama = await soal();
    for (const j of JSON.parse(lama).slice(1)) {
      // Ketukan ganda pada jawaban benar tidak boleh dihitung keliru.
      await hal.locator(`[data-lentera="${j}"]`).dblclick();
      pastikan(await hal.locator('.lampu.goyang').count() === 0, 'ketukan ganda pada lentera yang benar dihitung keliru');
      await hal.waitForTimeout(700);
    }
    return lama;
  }
  const es = async () => {
    const lama = await soal();
    const [, x, y] = JSON.parse(lama);
    await hal.mouse.click(x, y);
    return lama;
  };

  await hal.goto(alamat);
  await hal.waitForSelector('.mulai');
  pastikan(!await hal.evaluate(() => /native code/.test(speechSynthesis.speak)), 'uji masih memakai suara sistem');
  await hal.waitForTimeout(1200);

  if (bagian !== 'awal') { await tulis({ setuju: 1e6 }); await hal.waitForSelector('.mulai'); await hal.waitForTimeout(600); }

  if (bagian === 'awal') {
  // Anak belum bisa bermain sebelum orang tua setuju; batal di kunci tidak melewatinya.
  await hal.waitForSelector('.persetujuan');
  await foto('persetujuan');
  await hal.click('text="Baca privasi dan ketentuan"');
  await hal.click('text="Kebijakan privasi"');
  await foto('hukum');
  await hal.click('[aria-label="Kembali"]');
  await hal.click('text="Saya setuju"');
  await hal.click('text="Batal"');
  pastikan(await hal.locator('.persetujuan').count() === 1, 'persetujuan orang tua bisa dilewati');
  await hal.click('text="Saya setuju"');
  await bukaKunci();
  await hal.waitForSelector('.persetujuan', { state: 'detached' });
  await hal.reload();
  await hal.waitForSelector('.mulai');
  await hal.waitForTimeout(1200);
  pastikan(await hal.locator('.persetujuan').count() === 0, 'persetujuan diminta lagi padahal sudah diberikan');
  await foto('judul');
  const main = await hal.locator('.mulai').boundingBox();
  for (let i = 0; i < 4; i++) { await hal.mouse.click(main.x + 58, main.y + 58); await hal.waitForTimeout(120); } // ketukan beruntun tidak melewati apa pun
  await hal.waitForFunction(() => document.querySelector('.arti')?.textContent === 'Eksploratif');
  await hal.waitForFunction(() => { const s = document.querySelector('.lewati:enabled span'); return s && getComputedStyle(s).opacity === '1'; });
  await foto('salam');
  await hal.waitForSelector('.lanjut', { timeout: 30_000 }); // lagu pembuka selesai sendiri
  await foto('nama');
  await hal.fill('[data-tokoh="tito"]', 'WWWWW WWWWWW');
  await hal.fill('[data-tokoh="lila"]', '');
  await hal.click('.lanjut');
  await hal.waitForSelector('.tempat');
  await hal.waitForTimeout(700);
  await foto('pulau');

  pastikan(await hal.textContent('.tempat.tito') === 'WWWWW WWWWWW', 'nama tokoh pilihan tidak dipakai di pulau: ' + await hal.textContent('.tempat.tito'));

  const labelTito = await hal.locator('.tempat.tito').boundingBox();
  pastikan(labelTito.x >= 0 && labelTito.x + labelTito.width <= width, 'label nama yang lebar keluar layar');

  // Tiga soal pertama: satu di setiap permainan, lalu hadiah.
  await hal.click('.tempat.jembatan');
  await hal.waitForSelector('.batu');
  await hal.waitForTimeout(600);
  await foto('jembatan');
  await berubah(await jembatan());
  await pulang();
  await hal.click('.tempat.buah');
  await hal.waitForSelector('.kartu-soal');
  await hal.waitForTimeout(600);
  const l1 = await buah();
  await foto('buah');
  await hal.click('[aria-label="Berikan kepada Lila"]');
  await berubah(l1);
  await pulang();
  await hal.click('.tempat.tito');
  await hal.waitForSelector('.pilihan');
  await tito();
  await hal.click('.jalan');
  await hal.waitForSelector('.palet');
  await hal.waitForTimeout(600);
  for (let i = 0; i < 9; i++) {
    await hal.locator('.cat').nth(i).click();
    await hal.mouse.click(width * (0.32 + (i % 3) * 0.18), height * (0.28 + Math.floor(i / 3) * 0.09));
  }
  await foto('sanggar');
  await hal.click('[aria-label="Selesai mewarnai"]');
  await hal.waitForSelector('.tempat');
  await hal.waitForTimeout(900);
  await foto('pajangan');

  }

  if (bagian === 'tinggi') {
  // Tingkat tertinggi.
  const t = (nilai) => ({ nilai, lancar: 0, bantuan: 0 });
  await atur({ tingkat: { jembatan: t(5), buah: t(5), tito: t(5) } });
  await hal.click('.tempat.jembatan');
  await hal.waitForSelector('.batu');
  await hal.waitForTimeout(600);
  const salah = await hal.evaluate(() => { const s = JSON.parse(document.querySelector('#lapisan').dataset.soal); return s[1]; });
  const n = JSON.parse(await soal()).length;
  const kiri = width / 2 - ((n - 1) / 2) * (width / (n * 1.75 + 3.4)) * 1.75;
  for (let i = 0; i < 2; i++) { await seret(`.batu[data-suku="${salah}"]`, kiri, height * 0.6); await hal.waitForTimeout(600); }
  pastikan(await hal.locator('.batu.bersinar').count() === 1, 'petunjuk batu tidak muncul setelah dua kali keliru');
  await foto('jembatan5');
  await berubah(await jembatan());
  await pulang();
  await hal.click('.tempat.buah');
  await hal.waitForSelector('.kartu-soal');
  await hal.waitForTimeout(600);
  const l2 = await buah();
  await foto('buah5');
  await hal.click('[aria-label="Berikan kepada Lila"]');
  await berubah(l2);
  await pulang();
  await atur({ tingkat: { buah: t(4), tito: t(5) } });
  await hal.click('.tempat.buah');
  await hal.waitForSelector('.kartu-soal');
  await hal.waitForTimeout(600);
  await foto('buah4');
  await pulang();
  await hal.click('.tempat.tito');
  await hal.waitForSelector('.pilihan');
  await hal.waitForTimeout(600);
  for (let i = 0; i < 2; i++) {
    if (!i) await hal.click('.pilihan [data-kartu="kiri"]');
    await hal.click('.jalan');
    await hal.waitForSelector('.terkunci');
    await hal.waitForSelector('.terkunci', { state: 'detached' });
  }
  pastikan(await hal.locator('.pilihan .bersinar').count() === 1, 'petunjuk kartu tidak muncul setelah dua kali meleset');
  await tito();
  await foto('tito5');

  }

  if (bagian === 'salju') {
  await mulai();
  await hal.waitForSelector('.tujuan.salju');
  await hal.waitForTimeout(700);
  await hal.click('.tujuan.salju');
  await hal.waitForSelector('.tempat.lentera');
  await hal.waitForTimeout(700);
  const disapa = new Set();
  // Wawo dan Nuri berdiri di depan; di luar itu ketukan bisa membuka tempat bermain.
  for (let y = height * 0.56; y < height * 0.62 && disapa.size < 2; y += 12) for (const x of [0.42, 0.55]) {
    await hal.mouse.click(width * x, y);
    const s = await hal.getAttribute('#lapisan', 'data-sapa');
    if (s) disapa.add(s);
  }
  pastikan(disapa.size === 2, `tokoh yang menjawab ketukan hanya: ${[...disapa]}`);
  await hal.waitForTimeout(250);
  await foto('salju');
  await hal.click('.tempat.lentera');
  await hal.waitForSelector('.lampu');
  await hal.waitForTimeout(600);
  await berubah(await lentera());
  await pulang();
  pastikan(await hal.locator('.tempat.es').count() === 1, 'pulang dari permainan tidak kembali ke Pulau Salju');
  await hal.click('.tempat.es');
  await hal.waitForSelector('.kartu-soal');
  await hal.waitForTimeout(600);
  await foto('es');
  for (let i = 0; i < 3; i++) await berubah(await es());
  await pulang();
  // Pajangan penuh adalah keadaan terberat bagi kedua pulau.
  await atur({ karya: ['mobil', 'bunga', 'kucing', 'payung', 'ikan', 'kereta', 'kelinci', 'boneka'].map((benda) => ({ benda, warna: [] })) });
  await hal.waitForSelector('.tujuan.salju');
  await hal.waitForTimeout(700);
  await foto('hutanpenuh');
  await hal.click('.tujuan.salju');
  await hal.waitForSelector('.tempat.es');
  await hal.waitForTimeout(700);
  await foto('saljupenuh');
  const t = (nilai) => ({ nilai, lancar: 0, bantuan: 0 });
  // Tanpa suara, bongkah yang tepat langsung bersinar.
  await atur({ setelan: { suara: false }, tingkat: { lentera: t(5), es: t(4) } });
  await hal.click('.tujuan.salju');
  await hal.click('.tempat.es');
  await hal.waitForSelector('.kartu-soal');
  await hal.waitForTimeout(600);
  await foto('esbisu');
  await atur({ setelan: { suara: true } });
  await hal.click('.tujuan.salju');
  await hal.click('.tempat.lentera');
  await hal.waitForSelector('.lampu');
  await hal.waitForTimeout(600);
  const benar = JSON.parse(await soal())[1];
  for (let i = 0; i < 2; i++) await hal.locator(`.lampu:not([data-lentera="${benar}"])`).first().click();
  pastikan(await hal.locator(`.bersinar[data-lentera="${benar}"]`).count() === 1, 'petunjuk lentera tidak muncul setelah dua kali keliru');
  await foto('lentera5');
  await hal.waitForTimeout(600); // goyangan selesai
  await lentera();
  await hal.waitForSelector('.palet'); // soal ketiga: hadiah
  await pulang();
  // Hadiah yang ditinggalkan tidak boleh menutup permainan.
  await hal.click('.tempat.es');
  await hal.waitForSelector('.kartu-soal');
  await hal.waitForTimeout(600);
  await berubah(await es());
  await pulang();
  await hal.click('.tempat.lentera');
  await hal.waitForSelector('.lampu');
  await pulang();
  await hal.click('.tujuan.hutan');
  await hal.waitForSelector('.tempat.jembatan');
  }

  if (bagian === 'istana') {
  const t = (nilai) => ({ nilai, lancar: 0, bantuan: 0 });
  const buka = async () => {
    await hal.click('.tujuan.salju');
    await hal.click('.tempat.istana');
    await hal.waitForFunction(() => document.querySelector('#lapisan').dataset.soal && document.querySelector('.butir') && !document.querySelector('.terkunci'));
  };
  const susun = async (cara, batas = 99) => {
    const lama = await soal();
    let diputar = false;
    for (const [kunci, melintang, x, y] of JSON.parse(lama).slice(0, batas)) {
      if (melintang !== diputar && kunci.split('-')[2] !== kunci.split('-')[3]) { await hal.click('[aria-label="Putar balok"]'); diputar = melintang; }
      const b = `.butir[data-kunci="${kunci}"]`;
      const ada = () => hal.locator('.papan-balok').evaluate((_, k) => { const e = document.querySelector(k); return e.disabled ? 0 : Number(e.querySelector('b')?.textContent ?? 1); }, b);
      const lalu = await ada();
      if (cara === 'seret') await seret(b, x, y); else { if (!await hal.locator(`${b}.terpilih`).count()) await hal.click(b); await hal.mouse.click(x, y); }
      pastikan(await ada() === lalu - 1, `balok ${kunci} tidak terpasang di ${x},${y}`);
    }
    return lama;
  };
  await mulai();
  await buka();
  await foto('istana');
  // Balok yang bukan milik tempatnya dikembalikan ke baki.
  const [salah] = JSON.parse(await soal()).filter(([n], _, [[p]]) => n !== p);
  const [, , x0, y0] = JSON.parse(await soal())[0];
  await seret(`.butir[data-kunci="${salah[0]}"]`, x0, y0);
  await susun('seret');
  await hal.waitForFunction(() => !document.querySelector('#lapisan').dataset.soal, null, { timeout: 22_000 });
  await atur({ istana: 5, tingkat: { istana: t(2) } });
  await buka();
  await susun('ketuk', 4);
  await foto('istana2');
  // Bagian terakhir rancangan kedua, tanpa bayangan dan harus diputar: istana utuh.
  await atur({ istana: 15, menujuHadiah: 0, tingkat: { istana: t(4) } });
  await buka();
  await susun('seret');
  await hal.waitForTimeout(1300);
  await foto('istanautuh');
  await hal.waitForFunction(() => !document.querySelector('#lapisan').dataset.soal, null, { timeout: 22_000 });
  await atur({ istana: 8, karya: ['mobil', 'bunga', 'kucing', 'payung', 'ikan', 'kereta', 'kelinci', 'boneka'].map((benda) => ({ benda, warna: [] })) });
  await hal.click('.tujuan.salju');
  await hal.waitForSelector('.tempat.istana');
  await hal.waitForTimeout(900);
  await foto('saljuistana');
  }

  if (bagian === 'penemu' || bagian === 'logika') {
  const t = (nilai) => ({ nilai, lancar: 0, bantuan: 0 });
  const siap = () => hal.waitForSelector('.terkunci', { state: 'detached' });
  async function robot() {
    const lama = await soal();
    const contoh = JSON.parse(lama);
    // Kartu yang disorot selalu masuk ke petaknya sendiri; dipakai dulu supaya urutan berikutnya tidak bergeser.
    const sorot = hal.locator('.pilihan .bersinar');
    if (await sorot.count()) await sorot.click();
    for (const kotak of ['resep', 'utama']) {
      const baris = kotak === 'resep' ? '.barisan.resep' : '.barisan:not(.resep)';
      if (!contoh[kotak].length) continue;
      for (let k; (k = hal.locator(`${baris} .kartu:not(.kosong)`)) && await k.count();) await k.first().click();
      if (contoh.resep.length) await hal.click(`${baris} .tanda`);
      for (const j of contoh[kotak]) await hal.click(`.pilihan [data-kartu="${j}"]`);
    }
    return lama;
  }
  async function gerbang() {
    const lama = await soal();
    for (const [i, ya] of JSON.parse(lama).entries()) if (String(ya) !== await hal.locator('.sakelar').nth(i).getAttribute('aria-pressed')) await hal.locator('.sakelar').nth(i).click();
    return lama;
  }
  const rumah = async (i) => { const k = await hal.locator('.nomor').nth(i).boundingBox(); return [k.x + 17, k.y - 30]; };
  async function detektif() {
    const lama = await soal();
    const jawab = JSON.parse(lama);
    // Mengetuk rumah yang terisi mengembalikan robotnya ke baki.
    if (!await hal.locator('[data-robot]').count()) for (const i of jawab.keys()) await hal.mouse.click(...await rumah(i));
    pastikan(await hal.locator('[data-robot]').count() === jawab.length, 'robot tidak kembali ke baki');
    for (const [i, n] of jawab.entries()) { await hal.click(`[data-robot="${n}"]`); await hal.mouse.click(...await rumah(i)); }
    return lama;
  }
  const masuk = async (nama, tunggu) => { await hal.click(`.tempat.${nama}`); await hal.waitForSelector(tunggu); await hal.waitForTimeout(500); };
  if (bagian === 'penemu') {
  await mulai();
  await hal.click('.tujuan.penemu');
  await hal.waitForSelector('.tempat.robot');
  await hal.waitForTimeout(800);
  await foto('penemu');
  await masuk('robot', '.jalan');
  await foto('robot1');
  await robot();
  await hal.click('.jalan');
  await berubah(await soal());
  await pulang();
  await atur({ menujuHadiah: 0, tingkat: { robot: t(6) } });
  await hal.click('.tujuan.penemu');
  await masuk('robot', '.jalan');
  for (let i = 0; i < 2; i++) {
    if (!i) await hal.click('.pilihan [data-kartu="kiri"]');
    await hal.click('.jalan');
    await hal.waitForSelector('.terkunci');
    await siap();
  }
  pastikan(await hal.locator('.pilihan .bersinar').count() === 1, 'petunjuk kartu tidak muncul setelah dua kali meleset');
  await robot();
  await foto('robot6');
  await hal.click('.jalan');
  await berubah(await soal());
  } else {
  await atur({ menujuHadiah: 1, tingkat: { gerbang: t(5), detektif: t(5) } });
  await hal.click('.tujuan.penemu');
  await masuk('gerbang', '.sakelar');
  for (let i = 0; i < 2; i++) { await hal.click('[aria-label="Nyalakan rangkaian"]'); await hal.waitForSelector('.terkunci'); await siap(); }
  pastikan(await hal.locator('.sakelar.bersinar').count() === 1, 'saran sakelar tidak muncul setelah dua kali keliru');
  const l = await gerbang();
  await hal.click('[aria-label="Nyalakan rangkaian"]');
  await hal.waitForTimeout(2600);
  await foto('gerbang5');
  await berubah(l);
  await pulang();
  await masuk('detektif', '.petunjuk');
  // Susunan terbalik pasti keliru; petunjuk yang tidak cocok ditandai.
  for (const [i, n] of JSON.parse(await soal()).reverse().entries()) { await hal.click(`[data-robot="${n}"]`); await hal.mouse.click(...await rumah(i)); }
  await hal.click('[aria-label="Periksa"]');
  await hal.waitForSelector('.petunjuk.belum');
  await siap();
  await foto('detektif5');
  await detektif();
  await hal.click('[aria-label="Periksa"]');
  await hal.waitForSelector('.palet'); // soal ketiga: hadiah
  await pulang();
  pastikan(await hal.locator('.tempat.detektif').count() === 1, 'pulang dari permainan tidak kembali ke Pulau Penemu');
  await hal.click('.tujuan.hutan');
  await hal.waitForSelector('.tempat.jembatan');
  }
  }

  if (bagian === 'laut' || bagian === 'pantai' || bagian === 'mutiara') {
  const t = (nilai) => ({ nilai, lancar: 0, bantuan: 0 });
  const masuk = async (nama, tunggu) => { await hal.click(`.tempat.${nama}`); await hal.waitForSelector(tunggu); await hal.waitForTimeout(700); };
  async function pasir(batas = 99) {
    const lama = await soal();
    for (const g of JSON.parse(lama)[1].slice(0, batas)) {
      await hal.mouse.move(...g[0]);
      await hal.mouse.down();
      for (const p of g.slice(1)) await hal.mouse.move(...p);
      await hal.mouse.up();
    }
    return lama;
  }
  const botol = async () => { const lama = await soal(); const [, x, y] = JSON.parse(lama); await hal.mouse.click(x, y); return lama; };
  async function timbang() {
    const lama = await soal();
    const [, n, tepat] = JSON.parse(lama);
    for (const k of tepat) await hal.click(`.kantong[data-isi="${k}"]`);
    if (!tepat.length) for (let i = 0; i < Math.abs(n); i++) await hal.click(`[aria-label="${n > 0 ? 'Tambah' : 'Ambil'} satu mutiara"]`);
    return lama;
  }
  if (bagian === 'laut') {
  await mulai();
  await hal.click('.tujuan.laut');
  await hal.waitForSelector('.tempat.pasir');
  await hal.waitForTimeout(700);
  for (let y = height * 0.56; y < height * 0.63 && !await hal.getAttribute('#lapisan', 'data-sapa'); y += 10) await hal.mouse.click(width * 0.57, y);
  pastikan(await hal.getAttribute('#lapisan', 'data-sapa') === 'gugu.halo', 'Gugu tidak menjawab ketukan');
  await foto('laut');
  await masuk('pasir', '.papan-pasir .awal');
  await foto('pasir1');
  await berubah(await pasir());
  await pulang();
  await masuk('botol', '.pesan b');
  await foto('botol1');
  for (let i = 0; i < 2; i++) await berubah(await botol());
  await pulang();
  await masuk('timbang', '.kantong, .bulat.besar');
  await foto('timbang1');
  await timbang();
  await hal.waitForSelector('.palet'); // soal ketiga: hadiah
  await pulang();
  pastikan(await hal.locator('.tempat.pasir').count() === 1, 'pulang dari permainan tidak kembali ke Pulau Laut');
  await atur({ karya: ['mobil', 'bunga', 'kucing', 'payung', 'perahu', 'kereta', 'kerang', 'boneka'].map((benda) => ({ benda, warna: [] })) });
  await hal.click('.tujuan.laut');
  await hal.waitForSelector('.tempat.pasir');
  await hal.waitForTimeout(700);
  await foto('lautpenuh');
  } else if (bagian === 'pantai') {
  await atur({ menujuHadiah: 0, tingkat: { pasir: t(4), botol: t(4), timbang: t(5) } });
  await hal.click('.tujuan.laut');
  await masuk('pasir', '.papan-pasir .awal');
  // Mencoret jauh dari alur tidak menghasilkan apa-apa.
  const [x, y] = JSON.parse(await soal())[1][0][0];
  await hal.mouse.move(x, y + 90); await hal.mouse.down(); await hal.mouse.move(x + 60, y + 95, { steps: 4 }); await hal.mouse.up();
  pastikan(await hal.locator('.papan-pasir .jejak[points]:not([points=""])').count() === 0, 'coretan di luar alur ikut tergambar');
  // Telapak yang menempel tidak menghalangi jari, dan titik hijau pindah ke tempat jari terangkat.
  const cdp = await hal.context().newCDPSession(hal);
  const sentuh = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  const papan = await hal.locator('.papan-pasir').boundingBox();
  const telapak = { x: papan.x + papan.width - 12, y: papan.y + papan.height - 12, id: 1 };
  const [g] = JSON.parse(await soal())[1];
  const separuh = g.slice(0, Math.ceil(g.length / 2)).map(([x, y]) => ({ x, y, id: 2 }));
  const letak = () => hal.getAttribute('.papan-pasir .awal', 'transform');
  const semula = await letak();
  await sentuh('touchStart', telapak);
  await sentuh('touchStart', telapak, separuh[0]);
  for (const p of separuh) await sentuh('touchMove', telapak, p);
  await sentuh('touchEnd', telapak);
  await sentuh('touchEnd');
  pastikan(await letak() !== semula, 'telapak menghalangi jari, atau titik hijau tidak pindah ke tempat terakhir');
  const kata = await pasir(3);
  await foto('pasir4');
  pastikan(await soal() === kata, 'soal berganti sebelum kata selesai ditulis');
  await pulang();
  await masuk('pasir', '.papan-pasir .awal');
  await berubah(await pasir());
  await pulang();
  await masuk('botol', '.pesan b');
  await hal.click('.pesan');
  await hal.waitForSelector('.pesan .dibaca');
  // Rakit yang keliru: kata pembedanya bersinar.
  const [, , , , bx, by] = JSON.parse(await soal());
  for (let i = 0; i < 2; i++) await hal.mouse.click(bx, by);
  pastikan(await hal.locator('.pesan .bersinar').count() === 1, 'kata pembeda tidak bersinar setelah keliru');
  await foto('botol4');
  for (let i = 0; i < 2; i++) await berubah(await botol());
  await pulang();
  } else {
  await atur({ menujuHadiah: 0, tingkat: { botol: t(3), timbang: t(5) } });
  await hal.click('.tujuan.laut');
  await masuk('botol', '.pesan b');
  await foto('botol3');
  await pulang();
  await masuk('timbang', '.kantong');
  const [n1, n2] = JSON.parse(await soal())[2];
  const pengecoh = hal.locator(`.kantong:not([data-isi="${n1}"]):not([data-isi="${n2}"])`);
  for (let i = 0; i < 2; i++) { await pengecoh.nth(0).click(); await pengecoh.nth(1).click(); await hal.waitForSelector('.terkunci'); await hal.waitForSelector('.terkunci', { state: 'detached' }); }
  pastikan(await hal.locator(`.bersinar[data-isi="${n1}"], .bersinar[data-isi="${n2}"]`).count() === 2, 'kantong yang tepat tidak bersinar setelah dua kali keliru');
  const l = await timbang();
  await hal.waitForTimeout(1500);
  await foto('timbang5');
  await berubah(l);
  await pulang();
  await atur({ menujuHadiah: 0, tingkat: { timbang: t(4) } });
  await hal.click('.tujuan.laut');
  await masuk('timbang', '.kantong');
  await foto('timbang4');
  }
  }

  if (bagian === 'kebaikan' || bagian === 'empati') {
  const t = (nilai) => ({ nilai, lancar: 0, bantuan: 0 });
  const masuk = async (nama, tunggu) => { await hal.click(`.tempat.${nama}`); await hal.waitForSelector(tunggu); await hal.waitForTimeout(700); };
  const pilih = async (atribut) => { const lama = await soal(); await hal.click(`[data-${atribut}="${JSON.parse(lama)[1]}"]`); return lama; };
  async function bagi() {
    const lama = await soal();
    const [, tujuan, awal] = JSON.parse(lama);
    for (const [i, n] of awal.entries()) for (let j = n; j < tujuan; j++) await hal.click(`[data-beri="${i}"]`);
    pastikan((await hal.locator('.bagian-kue b').allTextContents()).every((x) => x === String(tujuan)), 'jumlah kue di piring tidak sesuai ketukan');
    await hal.click('[aria-label="Periksa"]');
    return lama;
  }
  if (bagian === 'kebaikan') {
  await mulai();
  await hal.waitForSelector('.tujuan.kebaikan');
  await hal.waitForTimeout(700);
  await foto('hutanlima');
  await hal.click('.tujuan.kebaikan');
  await hal.waitForSelector('.tempat.rasa');
  await hal.waitForTimeout(700);
  for (let y = height * 0.54; y < height * 0.63 && !await hal.getAttribute('#lapisan', 'data-sapa'); y += 10) await hal.mouse.click(width * 0.57, y);
  pastikan(await hal.getAttribute('#lapisan', 'data-sapa') === 'uti.halo', 'Uti tidak menjawab ketukan');
  await foto('kebaikan');
  await masuk('rasa', '.wajah');
  await foto('rasa1');
  for (let i = 0; i < 2; i++) await berubah(await pilih('rasa'));
  await pulang();
  await masuk('baik', '.sikap');
  await foto('baik1');
  for (let i = 0; i < 2; i++) await berubah(await pilih('sikap'));
  await pulang();
  await masuk('bagi', '[data-beri]');
  await bagi();
  await hal.waitForTimeout(500);
  await foto('bagi1');
  await hal.waitForSelector('.palet', { timeout: 22_000 }); // soal ketiga: hadiah
  await pulang();
  pastikan(await hal.locator('.tempat.rasa').count() === 1, 'pulang dari permainan tidak kembali ke Pulau Kebaikan');
  await atur({ karya: ['mobil', 'bunga', 'kucing', 'payung', 'perahu', 'kereta', 'kerang', 'boneka'].map((benda) => ({ benda, warna: [] })) });
  await hal.click('.tujuan.kebaikan');
  await hal.waitForSelector('.tempat.rasa');
  await hal.waitForTimeout(700);
  await foto('kebaikanpenuh');
  } else {
  await atur({ menujuHadiah: 0, tingkat: { rasa: t(4), baik: t(4), bagi: t(5) } });
  await hal.click('.tujuan.kebaikan');
  await masuk('rasa', '.wajah');
  await foto('rasa4');
  for (let i = 0; i < 2; i++) await berubah(await pilih('rasa'));
  await pulang();
  await masuk('baik', '.sikap');
  const baik = JSON.parse(await soal())[1];
  const keliru = hal.locator(`.sikap:not([data-sikap="${baik}"])`).first();
  await keliru.click();
  pastikan(await keliru.isDisabled(), 'pilihan yang sudah dicoba masih bisa diketuk');
  await hal.waitForTimeout(500);
  await foto('baik4');
  await berubah(await pilih('sikap'));
  await pulang();
  await masuk('bagi', '[data-beri]');
  // Kue terlalu banyak di satu piring: teman yang kurang disebut, lalu langkah berikutnya bersinar.
  await hal.click('[data-beri="0"]');
  for (let i = 0; i < 2; i++) await hal.click('[aria-label="Periksa"]');
  pastikan(await hal.locator('.bagian-kue .bersinar').count() === 1, 'saran membagi tidak muncul setelah dua kali keliru');
  await hal.waitForTimeout(500);
  await foto('bagi5');
  await hal.click('[data-ambil="0"]');
  await berubah(await bagi());
  }
  }

  if (bagian === 'lebar') {
  // Komputer dan tablet: keempat pulau tujuan harus terlihat dan bisa diketuk.
  await mulai();
  for (const [w, h] of [[1280, 720], [768, 1024], [1024, 768]]) {
    await hal.setViewportSize({ width: w, height: h });
    await hal.waitForTimeout(500);
    const kotak = await hal.$$eval('.tujuan, .tempat, #atas button', (t) => t.map((e) => { const k = e.getBoundingClientRect(); return { n: e.ariaLabel, x: k.x, y: k.y, r: k.right, b: k.bottom }; }));
    pastikan(await hal.locator('.tujuan').count() === 4, 'pulau tujuan tidak berjumlah empat');
    for (const [i, a] of kotak.entries()) {
      pastikan(a.x >= 0 && a.y >= 0 && a.r <= w && a.b <= h, `${a.n} keluar layar ${w}x${h}`);
      for (const c of kotak.slice(i + 1)) pastikan(a.r <= c.x || c.r <= a.x || a.b <= c.y || c.b <= a.y, `${a.n} menutupi ${c.n} di ${w}x${h}`);
    }
    await foto(`lebar${w}`);
  }
  // Pembaruan dari versi 1.7: simpanan tanpa `setuju`, dengan kemajuan dan rekaman. Tidak satu pun boleh hilang.
  catatan('pembaruan');
  await hal.setViewportSize({ width, height });
  const isiSimpanan = (tulisRekaman) => hal.evaluate((tulis) => new Promise((ya, tidak) => {
    const b = indexedDB.open('ceria');
    b.onerror = tidak;
    b.onsuccess = () => {
      const t = b.result.transaction(['data', 'rekaman'], 'readwrite');
      const [d, r] = [t.objectStore('data').get('utama'), t.objectStore('rekaman')];
      if (tulis) {
        r.put({ tipe: 'audio/mp4', isi: new Uint8Array([7, 8, 9]).buffer, teks: 'Hutan' }, 'pulau.hutan');
        d.onsuccess = () => { delete d.result.setuju; t.objectStore('data').put(d.result, 'utama'); };
      }
      const s = r.get('pulau.hutan');
      t.oncomplete = () => { const { setuju, sesi, ...lain } = d.result; b.result.close(); ya(JSON.stringify({ versi: b.result.version, setuju, lain, suara: [...new Uint8Array(s.result.isi)], teks: s.result.teks })); };
    };
  }), tulisRekaman);
  await tulis({ kenal: true, tingkat: { buah: { nilai: 4, lancar: 1, bantuan: 0 } }, ringkasan: { buah: { soal: 40, langsung: 31 } }, karya: [{ benda: 'mobil', warna: ['#ff0000'] }], nama: { cimi: 'Momo' } });
  await hal.waitForSelector('.mulai');
  const sebelum = JSON.parse(await isiSimpanan(true));
  await hal.reload();
  await hal.click('text="Saya setuju"');
  await bukaKunci();
  await hal.waitForSelector('.persetujuan', { state: 'detached' });
  await mulai();
  const sesudah = JSON.parse(await isiSimpanan(false));
  pastikan(sesudah.setuju > 0 && sesudah.lain.ringkasan.buah.soal === 40 && sesudah.lain.tingkat.buah.nilai === 4 && sesudah.lain.karya.length === 1 && sesudah.lain.nama.cimi === 'Momo', 'kemajuan hilang setelah pembaruan');
  // Menghapus data lewat layar nama tokoh juga harus meminta persetujuan lagi.
  await hal.reload();
  await hal.click('[aria-label="Ganti nama tokoh"]');
  await hal.waitForTimeout(800);
  await hal.click('text="Rekam suara Anda"');
  await bukaKunci();
  await ke('data');
  await hal.click('text="Hapus semua data"');
  await hal.click('.bahaya');
  await hal.waitForSelector('text="Semua data sudah dihapus."');
  await hal.click('[aria-label="Tutup dan kembali bermain"]');
  await hal.waitForSelector('.persetujuan');
  // Tombol Periksa pembaruan: sudah terbaru, tanpa jaringan, lalu versi baru terpasang tanpa kehilangan data.
  catatan('periksa pembaruan');
  await tulis({ setuju: 1e6, kenal: true, ringkasan: { buah: { soal: 40, langsung: 31 } } });
  await hal.evaluate(() => navigator.serviceWorker.ready);
  await isiSimpanan(true).then(() => tulis({ setuju: 1e6 }));
  await mulai();
  const keVersi = async () => { await hal.click('[aria-label="Ruang orang tua"]'); await bukaKunci(); await ke('versi'); };
  await keVersi();
  await hal.click('text="Periksa pembaruan"');
  await hal.waitForSelector('text=sudah versi terbaru');
  await foto('versi');
  await hal.context().addCookies([{ name: 'putus', value: '1', url: alamat }]);
  await hal.click('text="Periksa pembaruan"');
  await hal.waitForSelector('text=Belum dapat memeriksa');
  await hal.context().clearCookies();
  await hal.context().addCookies([{ name: 'versi-baru', value: '1', url: alamat }]);
  await hal.click('text="Periksa pembaruan"');
  await hal.waitForSelector('text="Pasang sekarang"');
  pastikan(await hal.locator('.lembar.penuh').count() === 1, 'versi baru terpasang sendiri saat orang tua masih di ruangnya');
  await Promise.all([hal.waitForEvent('load'), hal.click('text="Pasang sekarang"')]);
  await hal.waitForSelector('.mulai');
  pastikan(await hal.evaluate(async () => !(await navigator.serviceWorker.getRegistration()).waiting), 'versi baru belum terpasang');
  const terpasang = JSON.parse(await isiSimpanan(false));
  pastikan(terpasang.lain.ringkasan.buah.soal === 40 && terpasang.suara.join() === '7,8,9', 'data hilang setelah memasang pembaruan');
  // Dibuka lagi dari latar di layar judul: versi berikutnya dicari dan dipasang sendiri.
  await hal.context().clearCookies();
  await Promise.all([hal.waitForEvent('load'), hal.evaluate(() => {
    const kini = Date.now();
    Date.now = () => kini + 11 * 60_000;
    document.dispatchEvent(new Event('visibilitychange'));
  })]);
  await hal.waitForSelector('.mulai');
  await tulis({ setuju: 0 });
  await hal.waitForSelector('.persetujuan');
  // Layar pendek (HP mendatar): tombol setuju tetap bisa dicapai.
  await hal.setViewportSize({ width: 720, height: 320 });
  await hal.click('text="Saya setuju"');
  await hal.waitForSelector('.tahan');
  pastikan(sesudah.versi === sebelum.versi && sesudah.suara.join() === '7,8,9' && sesudah.teks === 'Hutan', 'rekaman hilang setelah pembaruan');
  }

  if (bagian === 'gelap') {
  const gelap = () => hal.evaluate(() => document.documentElement.classList.contains('gelap'));
  pastikan(!(await gelap()), 'layar tidak terang pukul 20 padahal mode malam belum dinyalakan');
  await foto('terangjudul');
  // Orang tua menyalakannya, dan pilihannya tetap setelah dimuat ulang.
  await mulai();
  await hal.waitForSelector('.tempat');
  await hal.click('[aria-label="Ruang orang tua"]');
  await bukaKunci();
  await ke('suara');
  await hal.check('.baris:has-text("Mode malam") input');
  await hal.waitForFunction(() => document.documentElement.classList.contains('gelap'));
  await hal.click('[aria-label="Tutup dan kembali bermain"]');
  await atur({});
  pastikan(await gelap(), 'pilihan mode malam tidak tersimpan');
  await hal.waitForSelector('.tempat');
  await hal.waitForTimeout(900);
  pastikan(await hal.evaluate(() => window.volumeUcapan) === 0.5, 'volume bawaan ucapan bukan 0.5');
  await foto('gelappulau');
  // Berganti sendiri saat aplikasi tetap terbuka.
  await hal.evaluate(() => { window.pukul = 6; });
  await hal.waitForFunction(() => !document.documentElement.classList.contains('gelap'));
  await hal.evaluate(() => { window.pukul = 18; });
  await hal.waitForFunction(() => document.documentElement.classList.contains('gelap'));
  await hal.click('.tempat.buah');
  await hal.waitForSelector('.kartu-soal');
  await hal.waitForTimeout(900);
  await foto('gelapbuah');
  await atur({ sesi: { tanggal: hari, batas: 1800, terpakai: 1600 } });
  await hal.waitForSelector('.tempat');
  await hal.waitForTimeout(900);
  await foto('gelapsenja');
  await hal.click('[aria-label="Ruang orang tua"]');
  await bukaKunci();
  await ke('suara');
  await hal.selectOption('.baris:has-text("Volume") select', { label: 'Pelan' });
  await foto('gelapsuara');
  await hal.click('[aria-label="Tutup dan kembali bermain"]');
  await atur({});
  await hal.waitForSelector('.tempat');
  await hal.waitForFunction(() => window.volumeUcapan === 0.3);
  }

  if (bagian === 'malam') {
  // Senja, lalu malam, lalu kunci orang tua.
  await atur({ sesi: { tanggal: hari, batas: 1800, terpakai: 1600 } });
  await hal.waitForSelector('.tempat');
  await hal.waitForTimeout(900);
  await foto('senja');
  await atur({ sesi: { terpakai: 1797 } });
  await hal.waitForSelector('.zzz');
  await hal.waitForTimeout(900);
  await foto('malam');
  await hal.click('[aria-label="Ruang orang tua"]');
  await bukaKunci();
  await hal.waitForSelector('.lembar.penuh');
  await foto('orangtua');
  const lebih = await hal.locator('.lembar .isi').evaluate((e) => e.scrollHeight - e.clientHeight);
  pastikan(lebih <= 0, `menu orang tua harus digulir ${lebih} px`);
  await ke('kemajuan');
  await hal.click('text="Pulau Salju"');
  pastikan(await hal.locator('.lipat[open]').evaluate((e) => e.scrollHeight <= e.clientHeight + 1), 'isi lipatan terpotong');
  await foto('kemajuan');
  for (const h of ['nama', 'suara', 'hukum']) await ke(h);
  await ke('bagikan');
  // Bagian pemasangan selalu ada: langkah manual, lalu tombol bila peramban mengizinkan.
  await hal.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = async () => { window.dipasang = true; }; dispatchEvent(e); });
  await hal.click('text="Pasang di HP ini"');
  pastikan(await hal.evaluate(() => window.dipasang === true), 'tombol pasang tidak memanggil peramban');
  await hal.waitForSelector('text=Tambahkan ke layar utama');
  catatan('rekam');
  await ke('rekam');
  const rekam = hal.locator('.rekaman li').first();
  await rekam.getByText('Rekam', { exact: true }).click();
  await rekam.getByText('Berhenti').click({ delay: 400 });
  await rekam.getByText('Suara Anda').waitFor();
  catatan('mikrofon saat ditinggalkan');
  const lain = hal.locator('.rekaman li').nth(1);
  await lain.getByText('Rekam', { exact: true }).click();
  await lain.getByText('Berhenti').waitFor();
  await hal.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
  await lain.getByText('Rekam', { exact: true }).waitFor();
  pastikan(await lain.getByText('Suara perangkat').count() === 1, 'rekaman yang ditinggalkan malah tersimpan');
  catatan('unduh rekaman');
  const ambil = async (aksi) => { const [d] = await Promise.all([hal.waitForEvent('download'), aksi()]); return [d.suggestedFilename(), await d.path()]; };
  const [namaSatu, satu] = await ambil(() => rekam.getByText('Unduh', { exact: true }).click());
  pastikan(/^[a-z0-9-]+\.(m4a|webm)$/.test(namaSatu) && statSync(satu).size > 200, `rekaman yang diunduh keliru: ${namaSatu}, ${statSync(satu).size} bita`);
  catatan('cari');
  await hal.fill('.cari', 'SENJA sore');
  await hal.waitForSelector('text=Tidak ditemukan');
  await hal.fill('.cari', 'sudah SORE');
  await hal.waitForSelector('text="1 ditemukan."');
  pastikan((await rekam.locator('b').textContent()).startsWith('Hari sudah sore.'), 'hasil pencarian kalimat keliru');
  await rekam.getByText('Rekam', { exact: true }).click();
  await rekam.getByText('Berhenti').click({ delay: 400 });
  await rekam.getByText('Suara Anda').waitFor();
  await foto('cari');
  const [namaZip, isiZip] = await ambil(() => hal.click('text="Unduh semua (2 rekaman)"'));
  const daftarZip = execFileSync('unzip', ['-t', isiZip], { encoding: 'utf8' }); // gagal bila ZIP rusak
  pastikan(namaZip === 'rekaman-ceria.zip' && daftarZip.match(/ OK$/gm)?.length === 2, `isi ZIP keliru: ${daftarZip}`);
  // iPhone menolak lembar Bagikan bila ZIP terlalu lama disiapkan: satu ketukan lagi menyimpan ZIP yang sama.
  await hal.evaluate(() => {
    window.dibagikan = [];
    Object.defineProperty(navigator, 'userAgent', { value: 'iPhone', configurable: true });
    navigator.canShare = () => true;
    navigator.share = async ({ files: [f] }) => { window.dibagikan.push(f.name); if (window.dibagikan.length === 1) throw new DOMException('', 'NotAllowedError'); };
  });
  await hal.click('text="Unduh semua (2 rekaman)"');
  await hal.click('text="Simpan ZIP sekarang"');
  await hal.waitForSelector('text="Unduh semua (2 rekaman)"');
  pastikan((await hal.evaluate(() => window.dibagikan.join())) === 'rekaman-ceria.zip,rekaman-ceria.zip', 'ZIP tidak dibagikan pada ketukan kedua');
  await hal.evaluate(() => { delete navigator.userAgent; delete navigator.canShare; delete navigator.share; });
  await hal.fill('.cari', '');
  await hal.waitForSelector('[aria-label="Kelompok ucapan"]');
  catatan('cadangan');
  await ke('data');
  await foto('data');
  const [unduh] = await Promise.all([hal.waitForEvent('download'), hal.click('text="Cadangkan"')]);
  const berkas = await unduh.path();
  await hal.click('text="Hapus semua data"');
  await hal.click('.bahaya');
  await hal.waitForSelector('text="Semua data sudah dihapus."');
  await hal.waitForSelector('text=rekaman suara (belum ada)');
  await hal.setInputFiles('input[type=file]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') });
  await hal.waitForSelector('text=bukan cadangan CERIA');
  await hal.setInputFiles('input[type=file]', berkas);
  await hal.waitForSelector('text="Data dan 2 rekaman suara sudah dipulihkan."');
  await hal.waitForSelector('text=2 rekaman suara.');
  await ke('rekam');
  await rekam.getByText('Suara Anda').waitFor();
  catatan('masukan');
  await ke('masukan');
  await hal.evaluate(() => {
    window.surel = [];
    HTMLAnchorElement.prototype.click = function () { window.surel.push(this.href); };
    navigator.share = async (d) => { window.tautan = d.url; };
  });
  await hal.selectOption('[aria-label="Jenis pesan"]', 'Laporan');
  await hal.fill('.lembar textarea', 'Tambah lagu & warna');
  await hal.click('text="Kirim lewat email"');
  pastikan(/subject=Laporan.*Tambah%20lagu%20%26%20warna/.test(await hal.evaluate(() => window.surel.join())), 'isi masukan tidak masuk ke email');
  await foto('masukan');
  await ke('bagikan');
  await hal.click('text="Bagikan"');
  pastikan((await hal.evaluate(() => window.tautan)) === alamat, 'tautan yang dibagikan keliru');
  await ke('versi');
  await hal.click('[aria-label="Kembali ke menu"]');
  await hal.click('text="Tambah 10 menit"');
  await hal.click('[aria-label="Tutup dan kembali bermain"]');
  await hal.waitForSelector('.tempat');
  // Menghapus semua data juga menarik persetujuan.
  catatan('tarik persetujuan');
  await hal.click('[aria-label="Ruang orang tua"]');
  await bukaKunci();
  await ke('data');
  await hal.click('text="Hapus semua data"');
  await hal.click('.bahaya');
  await hal.waitForSelector('text="Semua data sudah dihapus."');
  await hal.click('[aria-label="Tutup dan kembali bermain"]');
  await hal.waitForSelector('.persetujuan');
  await tulis({ setuju: 1e6 });
  await mulai();

  // Mode pesawat: aplikasi tetap terbuka dari simpanan peramban.
  catatan('tanpa jaringan');
  await hal.evaluate(() => navigator.serviceWorker.ready);
  await hal.context().setOffline(true);
  await hal.reload();
  await mulai();
  await hal.click('.tempat.tito');
  await hal.waitForSelector('.pilihan');
  }
  await hal.close();
}

const antre = saring(BAGIAN, (b) => b).flatMap((b) => saring(UKURAN, ([n]) => n).map((u) => [b, ...u]));
await Promise.all(Array.from({ length: 3 }, async () => {
  for (let u; (u = antre.shift());) await Promise.race([alur(...u), new Promise((_, x) => setTimeout(x, BATAS, new Error(`melewati ${BATAS / 1000} detik, tahap terakhir: ${tahap[u.join()]}`)))]).catch((e) => galat.push(`${u[1]} ${u[0]}: ${e.message}`));
}));
await browser.close();
await server.close();
if (gambar.length) {
  const berat = (k) => gambar.reduce((a, b) => (b[k] > a[k] ? b : a));
  const [p, s] = [berat('panggil'), berat('segitiga')];
  console.log(`${gambar.length} gambar. Terberat: ${p.panggil} draw call (${p.n}), ${s.segitiga} segitiga (${s.n})`);
}
console.log(galat.length ? galat.join('\n') : 'Tanpa galat. Gambar di hasil/');
process.exit(galat.length ? 1 : 0);
