# CERIA
Game 3D belajar (PWA, GitHub Pages) untuk anak TK sampai awal SD yang baru bisa membaca suku kata. Berjalan di HP Android dan iPhone, posisi tegak.
Rancangan lengkap: `docs/RANCANGAN.md`. Baca hanya bagian yang sedang dikerjakan.

## Perintah
- `npm run dev` | `npm run cek` (tipe, uji, build; wajib lolos sebelum commit) | `npm run foto` (tangkapan layar ke `hasil/`)

## Struktur
- `src/inti/` logika tanpa three.js, punya uji: tingkat kesulitan, simpanan, sesi, suara
- `src/dunia/` adegan, kamera, tokoh, aset
- `src/permainan/<nama>/` satu folder per permainan, dimuat dengan `import()`
- `src/isi/*.json` kata, soal, peta. Isi tidak ditulis di dalam kode

## Aturan produk
- Setiap petunjuk punya suara DAN gambar. Teks di layar anak maksimal 3 kata.
- Tidak ada kalah, nyawa habis, skor merah, atau hitung mundur. Salah = tokoh memberi petunjuk, lalu coba lagi.
- Tombol minimal 64 px, satu jari, ketuk atau seret. Tanpa gestur dua jari.
- Tokoh, nama, musik, dan warna khas harus orisinal. Jangan meniru Disney, Pixar, atau tokoh terkenal lain.
- Tidak ada kekerasan, senjata, rokok, alkohol, horor, konten dewasa, iklan, tautan luar, atau belanja.
- Tidak ada akun, analitik, atau pengiriman data. Jangan menulis nama atau data anak di repositori ini.
- Teks antarmuka memakai bahasa Indonesia baku yang ramah; "kamu" untuk anak, "Anda" untuk orang tua.

## Aturan teknis
- three.js + TypeScript + Vite. HTML/CSS untuk tombol dan teks. Jangan menambah framework atau mesin fisika.
- Anggaran per adegan: 60 draw call, 60 ribu segitiga, piksel rasio maks 2. Muat awal maks 5 MB.
- Buang geometry, material, dan texture saat meninggalkan adegan. Hentikan render saat tab tersembunyi.
- Path selalu relatif (`base: './'`).
- Suara hanya setelah ketukan pertama (aturan iOS).

## Hemat token
- Kerjakan satu tahap rancangan per sesi, commit, lalu sarankan `/clear`.
- Jangan membaca `node_modules`, `dist`, `hasil`, `package-lock.json`, atau berkas `.glb`.
- Uji tampilan dengan `npm run foto`, lihat paling banyak 2 gambar per putaran.
- Subagen hanya `penguji` (akhir tahap) dan `guru` (saat `src/isi` berubah). Pekerjaan lain langsung.
