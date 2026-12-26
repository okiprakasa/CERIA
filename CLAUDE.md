# CERIA
Game 3D belajar (PWA, GitHub Pages) untuk anak TK sampai awal SD yang baru bisa membaca suku kata. Berjalan di HP Android dan iPhone, posisi tegak.
Rancangan lengkap: `docs/RANCANGAN.md`. Baca hanya bagian yang sedang dikerjakan.

## Perintah
- `npm run dev` | `npm run cek` (tipe, uji, build; wajib lolos sebelum commit) | `npm run foto` (mainkan dan potret, lihat Tampilan)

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

## Tampilan
- Memotret: `npm run foto`, hasilnya di `hasil/`. Utamakan ukuran `android`. Selama mengerjakan, potret bagian yang berubah saja, misalnya `npm run foto -- salju android`. Bagian: awal, tinggi, salju, istana, penemu, logika, laut, pantai, mutiara, malam.
- Foto lengkap: `npm run build`, lalu `node scripts/foto.mjs android` dan `node scripts/foto.mjs iphone` bersamaan (75 detik, bukan 2,5 menit). Jangan menjalankan dua `npm run foto` bersamaan karena keduanya menulis `dist/`.
- Ukuran yang diperiksa hanya `android` (360x720) dan `iphone` (390x844). Tidak ada mode gelap atau tampilan desktop.
- Acuan: `src/gaya.css` dan `docs/RANCANGAN.md`. Tombol minimal 64 px, teks anak maksimal 3 kata, tokoh harus orisinal.
- Anggaran 60 draw call dan 60 ribu segitiga tidak boleh terlewati; `npm run foto` gagal bila terlewati.

## Hemat token
- Kerjakan satu tahap rancangan per sesi, commit, lalu sarankan `/clear`.
- Jangan membaca `node_modules`, `dist`, `hasil`, `package-lock.json`, atau berkas `.glb`.
- Lihat paling banyak 2 gambar per putaran; subagen paling banyak 6.
- Subagen: `guru` (saat `src/isi` berubah), `penata-tampilan` (saat tata letak layar berubah), `penguji` (akhir tahap, paling terakhir). Pekerjaan lain langsung.
- Panggil tiap subagen sekali per tahap, setelah bagiannya selesai. Sebutkan berkas, layar, dan bagian foto yang berubah supaya tidak membaca semuanya.
- `penata-tampilan`: sebutkan cara kerja `periksa` dan pakai model sonnet. Untuk `rombak`, pakai model bawaannya.
- `npm run cek` dan foto lengkap yang sudah lolos di `penguji` tidak diulang bila kode tidak berubah lagi.
