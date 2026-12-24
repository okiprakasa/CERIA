# CERIA
**C**erdas, **E**ksploratif, **R**iang, **I**majinatif, **A**syik. Game 3D belajar untuk anak, dipasang sebagai PWA di Android dan iPhone. Tanpa akun, tanpa iklan, data hanya tersimpan di HP.

Versi 1: Pulau Hutan dengan tiga permainan (Jembatan Suku Kata, Pesta Buah Bobo, Tito Si Penurut), Pulau Salju dengan dua permainan (Lentera Pola, Es Kejutan), Sanggar Warna, sesi 30 menit, dan ruang orang tua. Tahap 1-5 selesai; tahap 6 (uji di HP asli) belum. Rancangan ada di [docs/RANCANGAN.md](docs/RANCANGAN.md).

```
npm install
npx playwright install chromium
npm run dev
npm run cek    # tipe, uji, build
npm run foto   # memainkan semua permainan dan menyimpan tangkapan layar
```

Penerbitan: **Settings > Pages > Source: GitHub Actions**, lalu setiap push ke `main` terbit otomatis.
