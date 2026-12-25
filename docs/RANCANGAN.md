# Rancangan CERIA

## Keputusan dari wawancara
| Hal | Keputusan |
|---|---|
| Pemain | Anak perempuan 5-7 tahun, sudah bisa membaca suku kata. Pulau Penemu untuk 7-9 tahun |
| Perangkat | HP Android dan iPhone |
| Bentuk | Pulau petualangan 3D |
| Materi | Membaca, berhitung, bahasa Inggris, logika, dasar pemrograman |
| Kesukaan | Menggambar, mewarnai, putri es, mobil bertokoh, kucing pahlawan, anak penemu |
| Suara | Suara perangkat, dapat diganti rekaman orang tua |
| Sesi | 60 menit |
| Data | Hanya di HP, tanpa login |
| Orang tua | Kunci orang tua |
| Versi 1 | 1 pulau, 3 permainan |

Kesukaannya diambil sebagai rasa, bukan ditiru tokohnya: penemu cilik, hewan penolong, kendaraan lucu, es dan salju.

## Tokoh (orisinal)
- **Cimi**, kucing oranye berkacamata penemu dan tas perkakas. Pemandu dan tokoh utama.
- **Wawo**, walrus bertopi rajut kuning dan bersyal belang. Penjaga lentera di Pulau Salju.
- **Lila**, kakak penyuka buah di Pulau Hutan: rambut hitam pendek berponi, gaun musim dingin putih berbintik emas dengan tepi ungu tua, sarung tangan kuning.
- **Nuri**, adik Lila di Pulau Salju yang suka meluncur: rambut putih keriting dikucir dua, jaket jingga, sepatu bot hijau. Keduanya anak desa biasa, bukan putri dan tanpa sihir. Ketuk Wawo atau Nuri untuk mendengar perkenalan mereka.
- **Tito**, mobil kayu kecil buatan Cimi. Menuruti perintah panah.
- **Baut**, robot kecil buatan Cimi di Pulau Penemu: badan bulat, wajah layar, satu roda. Lima saudaranya berbeda warna dan bentuk puncak kepala.

## Pulau Hutan (versi 1)
Kamera miring dari atas, pulau dapat diputar dengan satu jari. Tiga tempat bersinar pelan; ketuk untuk masuk. Pulau Salju dan Pulau Penemu terlihat jelas di kejauhan dan bisa didatangi; Laut masih samar dengan tanda awan.

### 1. Jembatan Suku Kata
Gambar 3D muncul (kucing). Anak menyeret batu bersuku kata ke celah jembatan: KU + CING. Batu berbunyi saat disentuh. Setelah benar, Cimi menyeberang dan kata Inggrisnya diucapkan ("cat").
- T1: 2 suku kata terbuka, 2 batu. T2: 3-4 batu dengan pengecoh. T3: suku kata tertutup dan ng/ny. T4: 3 suku kata.

### 2. Pesta Buah Lila
Lila meminta sejumlah buah; anak memetik dan menaruhnya di keranjang. Tiap buah dihitung dengan suara.
- T1: hitung 1-10. T2: hitung 11-20. T3: penjumlahan sampai 10 dengan benda. T4: pengurangan sampai 10. T5: jumlah sampai 20.

### 3. Tito Si Penurut
Anak menyusun kartu panah, lalu menekan JALAN. Tito menjalankannya satu per satu dan kartu yang aktif menyala. Jika meleset, Tito berhenti dan kartu itu bergoyang.
- T1: maju, 3x3. T2: belok. T3: rintangan. T4: kartu ULANG. T5: memperbaiki susunan yang salah.

## Pulau Salju
Musim dingin yang hangat: salju, kristal pastel, dan cahaya lentera. Dunia, tokoh, dan warnanya orisinal; tidak memakai putri es, manusia salju, atau istana sihir. Istana di pulau ini istana balok mainan yang disusun anak (permintaan pemilik, Desember 2026), dengan rancangan sendiri dan tanpa nama merek. Ketuk pulau di kejauhan atau papan namanya untuk berpindah. Setelah bermain, anak kembali ke pulau yang sama; saat aplikasi dibuka, mulai dari Pulau Hutan.

### 4. Lentera Pola (logika)
Deretan lentera berpola dengan yang hilang. Anak mengetuk lentera yang tepat. Bentuk dan warna selalu berpasangan supaya pola terbaca tanpa membedakan warna. Ulangan pertama selalu utuh.
- T1: pola dua bentuk, hilang di ujung. T2: pola tiga lentera. T3: hilang di tengah. T4: dua lentera hilang, pola sampai empat lentera.

### 5. Es Kejutan (bahasa Inggris)
Benda terkurung di bongkahan es. Anak mendengar kata Inggris, lalu mengetuk benda yang tepat dan esnya mencair. Benda yang keliru ikut disebutkan namanya.
- T1: 3 bongkah, arti Indonesia ikut diucapkan. T2: kata lebih banyak. T3: 4 bongkah, hanya bahasa Inggris. T4: semua kata.

### 6. Istana Balok (ruang dan bentuk)
Istana 65 balok disusun dalam 8 bagian: lantai, gerbang, dinding, menara depan, menara utama, puncak, menara belakang, taman. Satu bagian sama dengan satu soal. Bagian yang sudah jadi diperlihatkan sebentar, lalu anak menyeret balok dari baki ke tempatnya (atau ketuk balok, lalu ketuk tempatnya). Tombol mata mengulang contoh tanpa dihitung keliru. Kemajuan disimpan dan istananya tumbuh di Pulau Salju. Setelah utuh, istana berikutnya memakai warna lain (3 tema).
- T1: bayangan berwarna. T2: bayangan polos, dengan balok pengecoh. T3: tanpa bayangan. T4: balok harus diputar dulu.
- Satu kekeliruan per bagian masih dihitung lancar, karena satu bagian berisi 7-9 balok. Isi istana ada di `src/isi/istana.json`; uji memastikan tidak ada balok yang melayang atau bertabrakan.

## Pulau Penemu (7-9 tahun)
Logika dan dasar pemrograman yang lebih sulit. Selalu terbuka; tingkat pertama setiap permainan sudah di atas tingkat awal Tito.

### 7. Program Baut (pemrograman)
Baut harus menyalakan semua lampu di papan. Anak menyusun kartu di kotak utama dan kotak resep (fungsi). Petak kotak utama dibatasi sehingga resep memang dibutuhkan. Kartu yang berjalan menyala, termasuk kartu yang memanggil resep.
- T1: urutan 6-9 kartu. T2: resep. T3: resep dipakai berkali-kali. T4: ULANG resep. T5: memperbaiki satu kartu yang keliru. T6: JIKA petak ungu, belok kanan.

### 8. Gerbang Lampu (logika Boolean)
Anak mengatur sakelar, menebak hasilnya, lalu menekan tombol daya. Sinyal naik baris demi baris melewati gerbang DAN, ATAU, BEDA, dan pembalik (BUKAN). Ketuk gerbang untuk mendengar artinya. Semua sakelar nyala tidak pernah menjadi jawaban.
- T1: dua gerbang, tiga sakelar. T2: lebih banyak BUKAN, kadang dua lampu. T3: tiga gerbang, empat sakelar. T4: dua lampu dengan sakelar bersama. T5: gerbang BEDA.

### 9. Detektif Robot (penalaran)
Anak menempatkan robot ke rumahnya menurut petunjuk bergambar yang juga bisa didengar. Selalu tepat satu susunan yang cocok dan setiap petunjuk dibutuhkan. Saat diperiksa, petunjuk yang belum cocok ditandai.
- T1: 3 robot. T2: 4 robot. T3: 4 robot tanpa petunjuk pasti. T4: 5 robot. T5: 5 robot tanpa petunjuk pasti.

### Hadiah: Sanggar Warna
Tiap 3 soal selesai, anak mendapat satu benda 3D polos untuk diwarnai: pilih warna, ketuk bagian. Hasilnya dipajang di pulau. Tanpa penilaian. Bila ditinggalkan sebelum selesai, hadiah ditawarkan lagi setelah 3 soal berikutnya; permainan selalu tetap bisa dibuka.

## Kesulitan otomatis
3 benar pada percobaan pertama berturut-turut: naik. 2 soal berturut-turut butuh bantuan: turun. Lihat `src/inti/tingkat.ts`. Anak tidak melihat angka tingkat.

## Sesi 60 menit
Menit ke-55: langit menjadi senja. Menit ke-60: soal berjalan diselesaikan dulu, lalu Cimi tidur dan layar menunjukkan malam. Main lagi hanya lewat kunci orang tua. Waktu berjalan hanya saat aplikasi terlihat.

## Ruang orang tua
Kunci: tahan tombol 3 detik, lalu jawab perkalian dua angka dengan satu angka (acak). Tidak ada PIN yang bisa terlupa.
Isi: lama sesi, tambah waktu, ringkasan per permainan, tingkat, suara dan musik, rekam suara, cadangkan/pulihkan berkas, hapus data.

## Suara
Urutan: rekaman orang tua, lalu `speechSynthesis` (`id-ID` atau `en-US`), lalu gambar saja. Tiap ucapan punya kunci, misalnya `suku.ku`. Rekaman memakai `MediaRecorder`, disimpan di IndexedDB; pilih format dengan `isTypeSupported` karena iPhone dan Android berbeda. Efek bunyi dibuat dengan Web Audio.

## Simpanan
IndexedDB, dengan nomor versi. Minta `navigator.storage.persist()`. Di iPhone, minta orang tua memasang ke Layar Utama SEBELUM bermain dan merekam: simpanan aplikasi terpasang terpisah dari Safari.

## Aset 3D
Bentuk sederhana dibuat dengan kode. Hewan dan alam boleh dari Kenney, Quaternius, atau KayKit setelah lisensi CC0 paket itu diperiksa. Catat di `docs/ASET.md`.

## Tahap
Satu tahap = satu sesi Claude Code.
1. **Dunia**: pulau, kamera, Cimi, pindah adegan, suara, simpanan. Selesai bila tempat bisa dimasuki dan ditinggalkan di dua ukuran layar.
2. **Tito Si Penurut**, sekaligus pola permainan (`Permainan`: `mulai`, `akhiri`).
3. **Jembatan Suku Kata**, dengan 40 kata.
4. **Pesta Buah Lila**.
5. **Sanggar Warna, sesi 60 menit, ruang orang tua, rekaman**.
6. **Uji di HP asli**: iPhone dan Android, mode pesawat, 30 menit terus-menerus. Amati anak bermain tanpa dibantu; catat bagian yang membuatnya berhenti.

Pulau Salju dikerjakan lebih dulu atas permintaan pemilik (Desember 2026), begitu juga Istana Balok dan Pulau Penemu, jadi tahap 6 mencakup ketiga pulau.
