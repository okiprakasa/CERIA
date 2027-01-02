# Rancangan CERIA

## Keputusan dari wawancara
| Hal | Keputusan |
|---|---|
| Pemain | Anak perempuan 5-7 tahun, sudah bisa membaca suku kata. Pulau Penemu untuk 7-9 tahun |
| Perangkat | HP Android dan iPhone |
| Bentuk | Pulau petualangan 3D |
| Materi | Membaca, menulis, berhitung, bahasa Inggris, logika, dasar pemrograman, budi pekerti |
| Kesukaan | Menggambar, mewarnai, putri es, mobil bertokoh, kucing pahlawan, anak penemu |
| Suara | Suara perangkat, dapat diganti rekaman orang tua |
| Sesi | 45 menit per hari, dapat diubah orang tua (15-120 menit) |
| Data | Hanya di HP, tanpa login |
| Orang tua | Kunci orang tua |
| Versi 1 | 1 pulau, 3 permainan |

Kesukaannya diambil sebagai rasa, bukan ditiru tokohnya: penemu cilik, hewan penolong, kendaraan lucu, es dan salju.

## Tokoh (orisinal)
Nama di bawah ini hanya bawaan. Pemain boleh menggantinya (paling banyak 12 huruf) di layar nama tokoh, yang muncul sekali setelah lagu pembuka dan bisa dibuka lagi dari tombol pensil di layar judul atau dari ruang orang tua. Di `src/isi`, nama ditulis sebagai `{cimi}`, `{lila}`, dan seterusnya.
- **Cimi**, kucing oranye berkacamata penemu dan tas perkakas. Pemandu dan tokoh utama.
- **Wawo**, walrus bertopi rajut kuning dan bersyal belang. Penjaga lentera di Pulau Salju.
- **Lila**, kakak penyuka buah di Pulau Hutan.
- **Nuri**, adik Lila di Pulau Salju yang suka meluncur. Keduanya anak desa biasa, bukan putri dan tanpa sihir. Ketuk Wawo atau Nuri untuk mendengar perkenalan mereka.
- **Gugu**, gurita kecil penjaga pantai di Pulau Laut: kulit koral, topi jerami berpita toska, dan kalung bintang laut.
- **Uti**, orang utan sepuh di Pulau Kebaikan: selendang ungu dan bunga putih di kepala. Pendengar yang sabar; ia menemani, bukan menghakimi.
- **Tito**, mobil kayu kecil buatan Cimi. Menuruti perintah panah.
- **Baut**, robot kecil buatan Cimi di Pulau Penemu: badan bulat, wajah layar, satu roda. Enam saudaranya berbeda warna dan bentuk puncak kepala.

## Pulau Hutan (versi 1)
Kamera miring dari atas, pulau dapat diputar dengan satu jari. Tiga tempat bersinar pelan; ketuk untuk masuk. Empat pulau lain selalu terlihat dan bisa didatangi: dua di kejauhan, dua di depan. Di layar lebar (komputer, tablet mendatar) dua yang di depan pindah ke kiri dan kanan.

### 1. Jembatan Suku Kata
Gambar 3D muncul (kucing). Anak menyeret batu bersuku kata ke celah jembatan: KU + CING. Batu berbunyi saat disentuh. Setelah benar, Cimi menyeberang dan kata Inggrisnya diucapkan ("cat").
- T1: 2 suku kata terbuka. T2: suku kata tertutup, ng, ny. T3: 3 suku kata. T4: 3 suku kata yang sulit. T5: 4 suku kata. Selalu ada 2 batu pengecoh yang mirip. 85 kata.

### 2. Pesta Buah Lila
Lila menyebut soal hitungan; anak menghitung jawabannya, lalu memetik dan menaruhnya di keranjang. Tiap buah dihitung dengan suara.
- T1: tambah dan kurang sampai 10. T2: penjumlahan 11-20. T3: pengurangan dari 11-20. T4: tiga bilangan. T5: kelompok sama banyak (perkalian awal, 3 x 6).

### 3. Tito Si Penurut
Anak menyusun kartu panah, lalu menekan JALAN. Tito menjalankannya satu per satu dan kartu yang aktif menyala. Jika meleset, Tito berhenti dan kartu itu bergoyang.
- T1: belok. T2: rintangan. T3: kartu ULANG. T4: memperbaiki susunan yang salah. T5: papan 5x5 dengan ULANG. T6: memperbaiki susunan ber-ULANG.

## Pulau Salju
Musim dingin yang hangat: salju, kristal pastel, dan cahaya lentera. Dunia, tokoh, dan warnanya orisinal; tidak memakai putri es, manusia salju, atau istana sihir. Istana di pulau ini istana balok mainan yang disusun anak (permintaan pemilik, Desember 2026), dengan rancangan sendiri dan tanpa nama merek. Ketuk pulau di kejauhan atau papan namanya untuk berpindah. Setelah bermain, anak kembali ke pulau yang sama; saat aplikasi dibuka, mulai dari Pulau Hutan.

### 4. Lentera Pola (logika)
Deretan lentera berpola dengan yang hilang. Anak mengetuk lentera yang tepat. Bentuk dan warna selalu berpasangan supaya pola terbaca tanpa membedakan warna. Ulangan pertama selalu utuh.
- T1: pola tiga lentera. T2: hilang di tengah. T3: dua lentera hilang. T4: pola yang bertambah. T5: pola cermin.

### 5. Es Kejutan (bahasa Inggris)
Benda terkurung di bongkahan es. Anak mendengar kata Inggris, lalu mengetuk benda yang tepat dan esnya mencair. Benda yang keliru ikut disebutkan namanya.
- Selalu 4 bongkah. T1: arti Indonesia ikut diucapkan. T2: hanya bahasa Inggris. T3: lebih banyak kata. T4: semua kata, dua kata sekaligus.

### 6. Istana Balok (ruang dan bentuk)
Istana disusun dalam 8 bagian: lantai, gerbang, dinding, menara depan, menara utama, puncak, menara belakang, taman. Satu bagian sama dengan satu soal. Bagian yang sudah jadi diperlihatkan sebentar, lalu anak menyeret balok dari baki ke tempatnya (atau ketuk balok, lalu ketuk tempatnya). Tombol mata mengulang contoh tanpa dihitung keliru. Kemajuan disimpan dan istananya tumbuh di Pulau Salju. Setelah utuh, istana berikutnya memakai rancangan lain (2 rancangan bergantian) dan warna lain (6 tema).
- T1: bayangan polos dan 2 balok pengecoh. T2: tanpa bayangan. T3: balok harus diputar dulu, 3 pengecoh. T4: baki penuh, 8 jenis balok.
- Satu kekeliruan per bagian masih dihitung lancar, karena satu bagian berisi 7-9 balok. Isi istana ada di `src/isi/istana.json`; uji memastikan tidak ada balok yang melayang atau bertabrakan.

## Pulau Penemu (7-9 tahun)
Logika dan dasar pemrograman yang lebih sulit. Selalu terbuka; tingkat pertama setiap permainan sudah di atas tingkat awal Tito.

### 7. Program Baut (pemrograman)
Baut harus menyalakan semua lampu di papan. Anak menyusun kartu di kotak utama dan kotak resep (fungsi). Petak kotak utama dibatasi sehingga resep memang dibutuhkan. Kartu yang berjalan menyala, termasuk kartu yang memanggil resep.
- T1: resep. T2: resep dipakai berkali-kali. T3: ULANG resep. T4: memperbaiki satu kartu yang keliru. T5: JIKA petak ungu, belok kanan. T6: memperbaiki program ber-JIKA. Papan selalu 5x5.

### 8. Gerbang Lampu (logika Boolean)
Anak mengatur sakelar, menebak hasilnya, lalu menekan tombol daya. Sinyal naik baris demi baris melewati gerbang DAN, ATAU, BEDA, dan pembalik (BUKAN). Ketuk gerbang untuk mendengar artinya. Semua sakelar nyala tidak pernah menjadi jawaban.
- T1: tiga sakelar. T2: empat sakelar. T3: empat sakelar, dua lampu. T4: gerbang BEDA. T5: gerbang BEDA, dua lampu.

### 9. Detektif Robot (penalaran)
Anak menempatkan robot ke rumahnya menurut petunjuk bergambar yang juga bisa didengar. Selalu tepat satu susunan yang cocok dan setiap petunjuk dibutuhkan. Saat diperiksa, petunjuk yang belum cocok ditandai.
- T1: 4 robot. T2: 4 robot tanpa petunjuk pasti. T3: 5 robot. T4: 5 robot tanpa petunjuk pasti. T5: 5 robot, hanya letak antarteman dan rumah ujung. Paling banyak 6 petunjuk; robotnya dipilih dari 6.

## Pulau Laut
Pantai cerah dengan laguna, palem, dan karang. Mengisi bekal masuk SD yang belum ada di pulau lain: menulis, membaca frasa, dan kesamaan jumlah.

### 10. Tulis di Pasir (menulis)
Anak menelusuri huruf di bingkai pasir dengan satu jari, mulai dari titik hijau berpanah. Titik putih memperlihatkan arahnya. Garis hanya maju mengikuti urutan goresan, jadi arah terbalik dan jalan pintas tidak dihitung; jari boleh diangkat lalu dilanjutkan. Setelah selesai, benda yang namanya berawalan atau memuat huruf itu muncul dari pasir; huruf yang jarang dipakai (misalnya q dan x) dan angka memunculkan kerang.
- T1: huruf kecil dan angka 0-9. T2: huruf besar dan bilangan 10-99. T3: kata 4 huruf. T4: kata 5 huruf.
- Keluar alur baru dihitung butuh bantuan bila lebih sering daripada banyaknya goresan. Bentuk huruf ada di `src/isi/goresan.json`.

### 11. Botol Pesan (membaca frasa)
Pesan 3 kata dari dalam botol; anak membacanya, lalu mengetuk rakit yang cocok. Setiap pengecoh berbeda tepat satu kata, jadi semua kata perlu dibaca. Bila keliru, pilihan itu disebutkan dan kata yang membedakannya bersinar. Ketuk kertas untuk mendengar pesannya; mulai T2 ini dihitung bantuan. Satu soal berisi dua pesan.
- T1: benda, warna, dan ukuran. T2: jumlah, benda, dan warna. T3: benda dan hiasannya ("bebek bertopi hijau"). T4: jumlah, benda, dan hiasannya, 5 rakit.

### 12. Timbangan Mutiara (kesamaan jumlah)
Kedua piring harus sama banyak. Timbangannya miring sesuai selisihnya.
- T1: menambah atau mengambil satu per satu sampai 12. T2: memilih kantong pelengkap sampai 10. T3: sampai 20. T4: dua penjumlahan yang sama besar (12 + ? = 10 + 8). T5: dua kantong sekaligus.
- T1 selesai setelah seimbang sejenak, jadi mengetuk terus-menerus akan kelewatan.

## Pulau Kebaikan
Taman bunga dengan pohon hati. Mengisi budi pekerti (permintaan pemilik, Desember 2026): mengenali perasaan, memilih sikap, dan berbagi. Aturannya: tidak ada anak yang disebut nakal, sedih, takut, dan marah boleh dirasakan, dan pilihan yang kurang tepat hanya memperlihatkan akibatnya, lalu dicoba lagi. Ceritanya berlaku untuk semua keluarga dan tidak memakai ajaran agama tertentu. Isi ada di `src/isi/kebaikan.json`.

### 13. Tebak Rasa (empati)
Anak mendengar kejadian yang dialami seorang tokoh, melihat gerak tubuhnya, lalu memilih wajah yang cocok. Perasaannya diakui dulu, kemudian Uti menemani sampai ia tenang. Perasaan lain yang juga masuk akal diterima. Satu soal berisi dua pertanyaan.
- T1: senang, sedih, dan takut. T2: ditambah marah. T3: ditambah malu dan bangga. T4: satu kejadian, perasaan dua orang yang berbeda.

### 14. Pilihan Baik (sikap dan akibat)
Cerita pendek, lalu 3 kartu bergambar yang menyala saat dibacakan. Setiap pilihan memperlihatkan akibatnya bagi tokoh lain. Satu soal berisi dua cerita.
- T1: kata santun dan menolong. T2: peduli, antre, dan menghargai. T3: jujur dan mengendalikan diri. T4: pilihan yang sulit, termasuk memberi tahu orang dewasa bila ada bahaya.

### 15. Bagi Adil (berbagi)
Anak membagikan kue sampai semua teman mendapat sama banyak, lalu menekan Periksa. Teman yang mendapat paling sedikit terlihat sedih; setelah dua kali keliru, langkah berikutnya bersinar.
- T1: tiga teman. T2: sebagian sudah punya kue. T3: ada sisa, yang diberikan kepada Uti. T4: empat teman. T5: empat teman, belum sama, dan bersisa.

### Hadiah: Sanggar Warna
Tiap 3 soal selesai, anak mendapat satu benda 3D polos untuk diwarnai: pilih warna, ketuk bagian. Hasilnya dipajang di pulau. Tanpa penilaian. Bila ditinggalkan sebelum selesai, hadiah ditawarkan lagi setelah 3 soal berikutnya; permainan selalu tetap bisa dibuka.

## Kesulitan otomatis
3 benar pada percobaan pertama berturut-turut: naik. 2 soal berturut-turut butuh bantuan: turun. Lihat `src/inti/tingkat.ts`. Sejak versi 1.7 semua tingkat dinaikkan 1-2 tahun; kemajuan lama tetap memakai nomor tingkat yang sama. Anak tidak melihat angka tingkat.

## Sesi 45 menit
Menit ke-40: langit menjadi senja. Menit ke-45: soal berjalan diselesaikan dulu, lalu Cimi tidur dan layar menunjukkan malam. Main lagi hanya lewat kunci orang tua. Waktu berjalan hanya saat aplikasi terlihat.

## Mode malam dan volume
Layar selalu terang secara bawaan. Orang tua dapat menyalakan mode malam otomatis di halaman Suara dan tampilan (`setelan.malam`). Bila dinyalakan, mode malam berlaku pukul 18.00-06.00 waktu setempat dan berganti walau aplikasi sedang terbuka: langit dan cahaya 3D meredup, seluruh layar menjadi hangat. Ini terpisah dari sesi: anak tetap bisa bermain, senja tetap menandai 5 menit terakhir, dan hanya layar tidur yang memakai malam paling gelap.
Semua bunyi (musik, efek, rekaman, suara perangkat) memakai volume Pelan 0,3, Sedang 0,5 (bawaan), atau Keras 1 terhadap volume HP. Web tidak dapat membaca desibel, jadi tingkat aman bagi pendengaran hanya boleh diklaim setelah diukur di HP.

## Ruang orang tua
Kunci: tahan tombol 3 detik, lalu jawab perkalian dua angka dengan satu angka (acak). Tidak ada PIN yang bisa terlupa.
Susunan: satu menu yang muat tanpa digulir di 360x720 (waktu bermain di atas, lalu delapan pintu), dan satu halaman untuk tiap urusan dengan tombol kembali. Kemajuan dan dokumen hukum memakai lipatan.
Isi: lama sesi, tambah waktu, nama tokoh, ringkasan per permainan, tingkat, suara dan musik, mode malam, rekam suara (dengan pencarian kalimat di semua kelompok, unduh satu rekaman atau semuanya sebagai ZIP), cadangkan/pulihkan berkas (termasuk semua rekaman suara), hapus data, bagikan tautan, masukan dan saran, versi dan riwayatnya.

Masukan dibuka di aplikasi email orang tua dan dikirim dari sana; CERIA sendiri tidak mengirim apa pun. Alamat email, tombol bagikan, dan riwayat versi hanya ada di balik kunci orang tua. Setiap rilis: tambah entri teratas di `src/isi/versi.json` dan samakan `version` di `package.json`.

## Persetujuan dan dokumen hukum
Sebelum anak bermain, orang tua membaca ringkasan, menekan Saya setuju, lalu membuka kunci. Versi yang disetujui tersimpan di `setuju`; menghapus semua data menariknya. Dasarnya: UU 27/2022 Pasal 25 (persetujuan orang tua untuk data anak), PP 17/2025 Pasal 2, 9, 20, dan 23 (usia minimum, persetujuan sebelum bermain, jalur laporan), serta UU 8/1999 Pasal 18 (penafian tidak boleh mengalihkan semua tanggung jawab, perubahan sepihak tidak mengikat). Dokumen ini bukan pengganti pemeriksaan ahli hukum.

## Suara
Urutan: rekaman orang tua, lalu `speechSynthesis` (`id-ID` atau `en-US`), lalu gambar saja. Tiap ucapan punya kunci, misalnya `suku.ku`. Kunci dan kalimat yang sudah terbit tidak diubah lagi (`src/inti/ucapan-lama.json`), supaya rekaman orang tua tetap terpakai setelah pembaruan. Memulihkan cadangan menambah atau mengganti rekaman, tidak menghapus yang lain. Rekaman memakai `MediaRecorder`, disimpan di IndexedDB; pilih format dengan `isTypeSupported` karena iPhone dan Android berbeda. Efek bunyi dibuat dengan Web Audio.

Rekaman menyimpan kalimatnya. Bila nama tokoh di dalam kalimat itu sudah diganti, suara perangkat dipakai sampai direkam ulang.

Rekaman dapat diunduh satu per satu atau sekaligus sebagai `rekaman-ceria.zip` (satu folder per kelompok, nama berkas dari kalimatnya). Di iPhone lewat lembar Bagikan. ZIP ini untuk disimpan dan didengarkan; memindahkan semuanya ke HP lain tetap lewat berkas cadangan.

Lagu pembuka: setelah tombol Main ditekan (aturan iOS), "Ceria!", lalu Cerdas, Eksploratif, Riang, Imajinatif, Asyik dengan nada yang makin tinggi sementara hurufnya melompat. Tombol "Lewati" terlihat di bawah; ketukan di mana saja juga melewati. Orang tua dapat merekamnya sendiri di kelompok "Pembuka CERIA". Layar nama tokoh memberi tahu orang tua bahwa suara dapat diganti.

## Simpanan
IndexedDB, dengan nomor versi. Minta `navigator.storage.persist()`. Di iPhone, minta orang tua memasang ke Layar Utama SEBELUM bermain dan merekam: simpanan aplikasi terpasang terpisah dari Safari.

## Aset 3D
Bentuk sederhana dibuat dengan kode. Hewan dan alam boleh dari Kenney, Quaternius, atau KayKit setelah lisensi CC0 paket itu diperiksa. Catat di `docs/ASET.md`.

## Tahap
Satu tahap = satu sesi Claude Code.
1. **Dunia**: pulau, kamera, Cimi, pindah adegan, suara, simpanan. Selesai bila tempat bisa dimasuki dan ditinggalkan di dua ukuran layar.
2. **Tito Si Penurut**, sekaligus pola permainan (`Permainan`: `mulai`, `akhiri`).
3. **Jembatan Suku Kata**.
4. **Pesta Buah Lila**.
5. **Sanggar Warna, sesi 45 menit, ruang orang tua, rekaman**.
6. **Uji di HP asli**: iPhone dan Android, mode pesawat, 30 menit terus-menerus. Amati anak bermain tanpa dibantu; catat bagian yang membuatnya berhenti.

Pulau Salju dikerjakan lebih dulu atas permintaan pemilik (Desember 2026), begitu juga Istana Balok, Pulau Penemu, Pulau Laut, dan Pulau Kebaikan, jadi tahap 6 mencakup kelima pulau.
