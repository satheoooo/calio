# Rencana Calio untuk Linux dan macOS

**Mulai dari panel macOS yang bisa dibuka dan ditutup dari menu bar.** Untuk Linux, terus rilis ekstensi GNOME dari `extension/`. Kerjakan keduanya di repo Calio supaya perubahan perilaku, desain, dan dokumentasi bisa ditinjau bersama.

## Posisi awal

| Target | Status | Hasil yang dituju |
| --- | --- | --- |
| Linux · GNOME Shell 50 | Ekstensi GJS sudah tersedia | ZIP dengan UUID `calio@satheoooo` dan preferensi pengguna yang sudah ada |
| macOS | Rencana aplikasi desktop | Aplikasi menu bar, panel di bagian atas layar, dan paket DMG |
| Linux · desktop lain | Tahap lanjutan sesuai kebutuhan | Aplikasi desktop dengan jendela ringkas saat panel di tepi layar tidak didukung |

## Pembagian kode

- **`extension/`** tetap menjadi titik masuk GNOME. Pertahankan perintah di [panduan pengembangan](DEVELOPMENT.md) dan format ZIP saat menambah aplikasi lain.
- **`apps/desktop/`** menjadi lokasi proyek Tauri 2 dengan React dan TypeScript. Gunakan Rust untuk integrasi OS. Mulai dengan ikon menu bar dan satu jendela. Gunakan AppKit bila pengaturan jendela bawaan belum memenuhi perilaku panel.
- **`extension/core/`** sudah memuat JavaScript yang dapat dipakai dari aplikasi desktop. Mulai dengan `Timer`, `monthGrid`, `expression` dan `coverColor` di [model.js](../extension/core/model.js), pengolah [lirik](../extension/core/lyrics.js) serta [riwayat salinan](../extension/core/clips.js). Impor langsung saat dibutuhkan. Jika modul dipindah ke `packages/`, perbarui [validator ZIP](../scripts/validate.py) dan jalur impor di paket GNOME pada perubahan yang sama.
- **Antarmuka dan layanan OS** punya implementasi masing-masing. Gunakan [panduan desain](DESIGN.md) untuk ukuran, warna, ekspresi, dan tata letak. Render ulang maskot Cairo untuk desktop. Ikon SVG di `extension/assets/icons/` bisa dipakai bersama.

## Urutan pengerjaan

### 1. Prototipe macOS di perangkat Mac

- [ ] Siapkan [alat pengembangan Tauri](https://v2.tauri.app/start/prerequisites/) dan buat proyek di `apps/desktop/`. Tambahkan perintah menjalankan proyek ke README saat proyek tersedia.
- [ ] Tampilkan maskot di [menu bar](https://v2.tauri.app/learn/system-tray/). Klik untuk membuka Beranda berisi tanggal dan timer fokus. Tambahkan tombol sematkan, tutup dengan Esc atau klik di luar, dan sediakan menu keluar.
- [ ] Tempatkan panel di tengah atas layar aktif. Perhitungkan [area aman layar Mac](https://developer.apple.com/documentation/appkit/nsscreen/safeareainsets), perpindahan monitor, Spaces, dan aplikasi layar penuh. Sediakan latar solid saat efek kaca dimatikan.
- [ ] Buka dan tutup berulang, pindahkan monitor, lalu coba tidur dan bangunkan Mac. Pastikan panel tidak menyisakan area penangkap klik dan timer menghitung sisa waktu dari tenggat.

**Batas tahap pertama** — pengguna bisa menyelesaikan satu sesi fokus, menutup panel, lalu keluar dari aplikasi. Catat versi macOS, arsitektur Mac dan perilaku monitor yang sudah dicoba.

### 2. Musik dan data desktop

- [ ] Mulai dengan satu pemutar macOS yang menyediakan kontrol resmi. Tampilkan judul, artis, posisi, durasi dan sampul sesuai data yang tersedia. Tampilkan tombol hanya jika pemutar mendukung tindakannya. Catat hasil untuk Spotify dan Apple Music secara terpisah.
- [ ] Pakai warna sampul dan lirik bertanda waktu dari logika bersama. Pencarian daring memerlukan persetujuan pengguna. Uji lagu tanpa sampul, seek mundur, pergantian lagu, dan putusnya koneksi.
- [ ] Tambahkan CPU, RAM dan baterai satu per satu. Sembunyikan data yang tidak disediakan perangkat. Terapkan batas riwayat Clipboard di RAM, jeda perekaman dan pembersihan saat layar terkunci sebelum mengaktifkan fitur itu.

### 3. Linux dan rilis

- [ ] Di GNOME, periksa ekstensi dengan `make doctor`, `make test check package`, lalu `make smoke`. Untuk perubahan panel, buka `make dev` dan coba pergantian bahan saat mode hemat aktif dan mati. Periksa pemulihan jam ketika ekstensi dinonaktifkan.
- [ ] Jika menargetkan desktop Linux lain, mulai di KDE Plasma dengan pemutar MPRIS dan jendela biasa. Uji dukungan tray dan posisi panel pada compositor sasaran. Klien [Wayland](https://wayland.freedesktop.org/docs/book/Protocol.html) memiliki batasan dalam menentukan posisi global jendelanya.
- [ ] Untuk macOS, bangun [DMG](https://v2.tauri.app/distribute/dmg/) di Mac, siapkan [penandatanganan dan notarisasi](https://v2.tauri.app/distribute/sign/macos/), lalu coba instalasi dari unduhan pada akun baru.
- [ ] Gunakan tag per versi dan OS, misalnya `v0.1.1-linux` atau `v0.2.0-macos`. Cantumkan versi OS yang diuji, arsitektur, berkas unduhan, langkah pemasangan, dan batasan yang diketahui di GitHub Releases.
