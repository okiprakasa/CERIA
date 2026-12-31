# Peta CERIA
Baca ini dulu di setiap sesi, lalu buka hanya berkas yang akan diubah. Perbarui bila letak, bentuk data, atau aturan di bawah berubah. Aturan kerja ada di `CLAUDE.md`, alasan dan isi tiap tingkat ada di `docs/RANCANGAN.md`.

## Mau mengubah apa, buka berkas mana
| Tujuan | Berkas |
|---|---|
| Kata Jembatan dan Es | `src/isi/kata.json`, model 3D di `src/dunia/benda-kata.ts` |
| Cerita dan perasaan | `src/isi/kebaikan.json`, ikon pilihan di `src/antarmuka/gambar.ts` |
| Kalimat yang diucapkan | `src/isi/ucapan.json` (baca Rekaman dulu) |
| Isi satu tingkat | `src/permainan/<nama>/soal.ts` |
| Layar dan alur satu permainan | `src/permainan/<nama>/index.ts`, kelas CSS-nya di `src/gaya.css` |
| Banyak tingkat | `TINGKAT_MAKS` di `src/inti/data.ts` dan `ISI_TINGKAT` di `src/antarmuka/orangtua.ts` |
| Naik turun tingkat | `src/inti/tingkat.ts` |
| Simpanan, cadangan, rekaman | `src/inti/simpanan.ts`, `src/inti/ucapan.ts`, `src/inti/suara.ts` |
| Ruang orang tua | `src/antarmuka/orangtua.ts`; halaman baru: tambah di `HALAMAN` |
| Kebijakan privasi, ketentuan, penafian, lisensi | `src/isi/hukum.json`; tampilan dan layar persetujuan di `src/antarmuka/hukum.ts` |
| Pulau dan letak tempat | `src/isi/peta.json`, `src/dunia/pulau.ts` |
| Tokoh; pose dan taman Pulau Kebaikan | `src/dunia/tokoh.ts`; `src/dunia/taman.ts` |
| Bentuk dasar model (`Bagian`) | `src/dunia/bentuk.ts`, benda hadiah di `src/dunia/benda-dasar.ts` |
| Pindah layar, sesi, hadiah | `src/aplikasi.ts` |

`soal.ts` hanya logika (tanpa three.js, ada ujinya): `buatSoal(tingkat, acak, ...)`. `index.ts` menggambar dan memakai `Konteks` dari `src/permainan/jenis.ts`.

## Permainan
| Pulau | Permainan (tingkat) |
|---|---|
| Hutan | jembatan 5, buah 5, tito 6 |
| Salju | lentera 5, es 4, istana 4 |
| Penemu | robot 6, gerbang 5, detektif 5 |
| Laut | pasir 4, botol 4, timbang 5 |
| Kebaikan | rasa 4, baik 4, bagi 5 |

Ditambah `sanggar` (hadiah mewarnai, tanpa tingkat).

## Bentuk data
- `kata.json`: `{ kata, suku[], inggris, tingkat }`. Tiap kata wajib punya model bernama sama di `benda-kata.ts`.
- `kebaikan.json`
  - `situasi`: `{ id, tokoh, rasa, boleh?, benda, teks }`; `berdua`: `tokoh` berisi dua `{ nama, rasa, boleh? }`.
  - `cerita`: `{ id, tingkat, tokoh, rasa, teks, baik, lain[2], akibat{} }`. `baik` dan `lain` adalah kunci di `pilihan` (teks paling banyak 3 kata, wajib punya ikon). `akibat` berisi satu kalimat untuk tiap pilihan.
  - Nama tokoh selalu ditulis `{cimi}`, `{nuri}`, dan seterusnya karena bisa diganti pemain.
- `laut.json`: daftar kata botol. `ringkas` = benda yang cukup ringan untuk ditampilkan berjumlah atau berhias.
- `goresan.json`: goresan huruf untuk Tulis di Pasir. `istana.json`: `bagian` dan `bagian2` (dua rancangan), `tema`.
- `hukum.json`: naikkan `versi` hanya bila isinya berubah secara berarti; orang tua diminta setuju lagi. Perbaikan ejaan tidak menaikkannya. Fitur yang mengubah cara data ditangani wajib memperbarui berkas ini.
- `versi.json`: entri teratas = versi kini, harus sama dengan `package.json`.

## Rekaman
Orang tua sudah merekam suaranya sendiri. Rekaman tersimpan di IndexedDB `ceria` menurut kunci ucapan, bersama kalimatnya.
- Kunci dan kalimat di `src/inti/ucapan-lama.json` tidak boleh diganti, dihapus, atau diubah. Perlu kalimat lain? Tambahkan kunci baru.
- Kata, cerita, atau situasi yang tidak dipakai lagi tetap dibiarkan di berkas isinya.
- Nama basis data, versinya (1), dan nama penyimpanannya tidak diubah. `pulihkan` menggabungkan, tidak mengosongkan.
- Setiap rilis: `node alat/bekukan-ucapan.mjs` mengunci ucapan yang baru. Uji di `src/inti/rekaman.test.ts`.

## Menambah tingkat, soal, atau permainan
1. Ubah `soal.ts` atau berkas isi. Tingkat baru: `TINGKAT_MAKS` dan `ISI_TINGKAT`.
2. Ucapan baru masuk ke `ucapan.json`. Setiap petunjuk juga butuh gambar.
3. Aturan soal dijaga `src/permainan/soal.test.ts`. Ragamnya dijaga `src/permainan/ragam.test.ts`: `ragam.ts` menentukan kapan dua soal dianggap berbeda.
4. `scripts/foto.mjs` memainkan soal lewat `#lapisan[data-soal]`. Bila isi `data-soal` berubah, sesuaikan fungsi permainan itu di sana.
5. Permainan baru: folder di `src/permainan/`, `NamaPermainan` di `data.ts`, tempat di `peta.json`, pemuat di `aplikasi.ts`, `CIRI` di `ragam.ts`.

Jebakan: anggaran segitiga paling ketat di `saljuistana` (57 ribu dari 60 ribu) dan rakit `botol`. Tiga soal selesai membuka hadiah, jadi `menujuHadiah` memengaruhi alur foto.

## Memeriksa
- Selama mengerjakan: `npx tsc --noEmit` dan `npx vitest run src/permainan/soal.test.ts -t <nama>`; lalu `npm run foto -- <bagian> android`.
- Sebelum commit: `npm run cek`. Sebelum rilis juga foto lengkap dan `node alat/cek-rahasia.mjs`.
- Pembaruan aplikasi: `src/pembaruan.ts`. Versi baru dipasang sendiri hanya di layar judul tanpa lembar terbuka; di tempat lain lewat tombol di ruang orang tua.
- Rilis: `versi.json`, `package.json`, `bekukan-ucapan`, commit, push ke `main` (GitHub Pages menayangkan sendiri).

| Bagian foto | Permainan |
|---|---|
| awal, tinggi | jembatan, buah, tito (tingkat 1; tertinggi) |
| salju / istana | lentera, es / istana |
| penemu / logika | robot / gerbang, detektif |
| laut / pantai / mutiara | pasir, botol, timbang (tingkat 1 / tertinggi / botol 3, timbang 4 dan 5) |
| kebaikan / empati | rasa, baik, bagi (tingkat 1 / tertinggi) |
| malam / gelap / lebar | senja, tidur, ruang orang tua / mode malam menurut jam dan volume / layar komputer dan tablet |
