# CERIA
**C**erdas, **E**ksploratif, **R**iang, **I**majinatif, **A**syik. Game 3D belajar untuk anak, dipasang sebagai PWA di Android dan iPhone. Tanpa akun, tanpa iklan, data hanya tersimpan di HP.

Versi 1: Pulau Hutan dengan tiga permainan (Jembatan Suku Kata, Pesta Buah Lila, Tito Si Penurut), Pulau Salju dengan tiga permainan (Lentera Pola, Es Kejutan, Istana Balok), Pulau Penemu untuk 7-9 tahun dengan tiga permainan (Program Baut, Gerbang Lampu, Detektif Robot), Pulau Laut dengan tiga permainan (Tulis di Pasir, Botol Pesan, Timbangan Mutiara), Pulau Kebaikan dengan tiga permainan (Tebak Rasa, Pilihan Baik, Bagi Adil), Sanggar Warna, lagu pembuka CERIA, nama tokoh yang bisa diganti, sesi 45 menit, dan ruang orang tua dengan rekaman suara yang bisa diunduh. Tahap 1-5 selesai; tahap 6 (uji di HP asli) belum. Rancangan ada di [docs/RANCANGAN.md](docs/RANCANGAN.md).

```
npm install
npx playwright install chromium
npm run dev
npm run cek    # tipe, uji, build
npm run foto   # memainkan semua permainan dan menyimpan tangkapan layar
npm run foto -- salju android   # satu bagian dan satu ukuran saja
```

Penerbitan: **Settings > Pages > Source: GitHub Actions**, lalu setiap push ke `main` terbit otomatis.
