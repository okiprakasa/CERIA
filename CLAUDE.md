# CERIA
Game 3D belajar (PWA, GitHub Pages) untuk anak TK sampai awal SD yang baru bisa membaca suku kata. Berjalan di HP Android dan iPhone, posisi tegak.
Mulai setiap sesi dari `docs/PETA.md`: letak kode, cara menambah soal, dan bentuk datanya. Dengan itu, buka hanya berkas yang akan diubah.
Rancangan lengkap: `docs/RANCANGAN.md`. Baca hanya bagian yang sedang dikerjakan (`grep -n "^###"`, lalu baris itu saja).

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
- Rekaman suara orang tua tidak boleh hilang atau berhenti terpakai karena pembaruan. Aturannya di `docs/PETA.md`, bagian Rekaman.
- Teks antarmuka memakai bahasa Indonesia baku yang ramah; "kamu" untuk anak, "Anda" untuk orang tua.

## Aturan teknis
- three.js + TypeScript + Vite. HTML/CSS untuk tombol dan teks. Jangan menambah framework atau mesin fisika.
- Anggaran per adegan: 60 draw call, 60 ribu segitiga, piksel rasio maks 2. Muat awal maks 5 MB.
- Buang geometry, material, dan texture saat meninggalkan adegan. Hentikan render saat tab tersembunyi.
- Path selalu relatif (`base: './'`).
- Suara hanya setelah ketukan pertama (aturan iOS).

## Tampilan
- Memotret: `npm run foto`, hasilnya di `hasil/`. Utamakan ukuran `android`. Selama mengerjakan, potret bagian yang berubah saja, misalnya `npm run foto -- salju android`. Bagian: awal, tinggi, salju, istana, penemu, logika, laut, pantai, mutiara, kebaikan, empati, malam, gelap, lebar.
- Foto lengkap: `npm run build`, lalu `node scripts/foto.mjs android` dan `node scripts/foto.mjs iphone` bersamaan (75 detik, bukan 2,5 menit). Jangan menjalankan dua `npm run foto` bersamaan karena keduanya menulis `dist/`.
- Uji selalu hening, di semua sesi dan untuk semua subagen. Pakai `npm run foto`; jangan membuat skrip peramban sendiri, tambahkan bagian baru di `scripts/foto.mjs`. `--mute-audio` tidak membisukan `speechSynthesis`, jadi peramban lain (termasuk panel peramban) harus mengganti `speechSynthesis.speak` lebih dulu atau mematikan Suara dan Musik di Ruang orang tua sebelum menekan Main.
- Ukuran yang diperiksa hanya `android` (360x720) dan `iphone` (390x844). Mode malam mati secara bawaan; bila orang tua menyalakannya, berlaku pukul 18.00-06.00 (`jamMalam`, bagian foto `gelap`); foto lain memakai jam siang yang tetap. Di layar lebar (komputer, tablet) cukup pastikan peta pulau utuh lewat bagian `lebar`.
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

## Keamanan
- Rahasia hanya di server atau `.env`. Jangan menaruhnya di kode, frontend, log, uji, dokumen, atau commit, dan jangan menampilkannya di chat.
- Variabel berawalan `VITE_`, `NEXT_PUBLIC_`, `REACT_APP_`, `EXPO_PUBLIC_` terlihat oleh semua pengunjung.
- API berbayar hanya dipanggil dari server, dengan login, kuota, dan batas panjang masukan.
- Tabel atau koleksi baru: tutup dulu, baru buka seperlunya, lalu uji sebagai pengguna lain.
- Tidak ada data kantor atau data pribadi di repo, termasuk di data contoh.
- Di awal sesi, pastikan `git config core.hooksPath` berisi `.githooks`. Jangan memakai `--no-verify`.
- Sebelum tayang: build, lalu `node alat/cek-rahasia.mjs`. Jangan tayang bila ada RAHASIA atau BELUM LENGKAP.
- Bila sebuah fitur hanya bisa jalan dengan membuka rahasia di browser, berhenti dan tanya.
