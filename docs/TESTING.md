# Belajar menguji Calio

Tidak perlu masuk sebagai administrator. Mulai dari monitor virtual agar desktop sehari-hari tetap seperti biasa.

## 1. Kenali tiga tempat mengetik

|Tempat|Fungsi|
|---|---|
|Chat agen Antigravity|Tulis pertanyaan atau ceritakan masalah. Chat tidak menjalankan perintah terminal dengan sendirinya.|
|Terminal utama di Antigravity|Jalankan perintah make dari folder proyek.|
|Terminal di jendela GNOME uji|Jalankan perintah gnome-extensions hanya untuk sesi percobaan setelah memastikan HOME sementara.|

    Terminal utama ── make smoke ── GNOME virtual ── gambar dan log di dist/
           │
           └───────── make dev ──── jendela GNOME uji
                                        └── terminal uji, HOME /tmp/calio.…

## 2. Buka proyek dan terminal

1. Tekan tombol Super, ketik Antigravity lalu buka aplikasinya.
2. Pilih File → Open Folder. Tekan Ctrl+L, ketik `~/dev/Calio` dan pilih Open. Di mesin ini C besar. Jika direktori Anda benar-benar bernama `~/dev/calio`, pakai ejaan yang tertera di pengelola berkas.
3. Pilih Terminal → New Terminal. Panel teks di bawah editor adalah terminal utama.
4. Pindah ke proyek lalu lihat alamat aktif.

```bash
cd ~/dev/Calio
pwd
```

Contoh keluaran di komputer ini adalah `/home/satheo/dev/Calio`. Jika muncul “No such file”, periksa kapitalisasi.

## 3. Jalankan pemeriksaan

Perintah berikut membaca versi dan ketersediaan alat. Tidak ada paket yang dipasang.

```bash
make doctor
```

Tanda ✓ berarti tersedia. Tanda × berarti ada kebutuhan yang belum terpenuhi. Tanda ⚠ menunjukkan keterbatasan. Berikut contoh keluaran yang mungkin terlihat.

```text
GNOME Shell 50.1
gjs 1.88.0
✓ UUID calio@satheoooo dan GNOME 50
⚠ --devkit ada, helper belum ditemukan. Gunakan make smoke.
```

Uji perhitungan dahulu lalu validasi kode dan berkas. Pengujian GSettings memakai memori.

```bash
make test
make check
```

Jika sukses, hasil unit menyebut jumlah uji lulus. Berikutnya jalankan pengujian Shell dengan monitor virtual. Tunggu sekitar setengah menit. Tidak ada jendela kedua pada langkah ini. Uji membuat salinan sementara dan bus privat lalu menutup Shell uji sendiri.

```bash
make smoke
```

Cari `CALIO INPUT PASS`, `CALIO NOTIFICATIONS PASS` dan `CALIO PASS`. Untuk melihat hasilnya, buka folder dist lewat panel berkas di kiri. Gambar di bawah diambil dari GNOME uji, bukan desain perkiraan.

![Calio saat tertutup](screens/idle.png)

![Beranda Calio](screens/home.png)

## 4. Buka jendela percobaan

Pada komputer yang diperiksa, program pendamping devkit belum terpasang. Periksa deskripsi paket Ubuntu terlebih dahulu.

```bash
apt show mutter-dev-bin
```

Jika Anda ingin menambahkan helper sistem itu, pilih paket mutter-dev-bin lewat pengelola paket Ubuntu atau, setelah meninjau persetujuan perubahan, jalankan `sudo apt install mutter-dev-bin` sendiri. Langkah ini opsional dan tidak dijalankan selama pengembangan. Pengujian virtual dapat dilakukan tanpanya.

Dari terminal utama, minta Calio membuat desktop GNOME kedua.

```bash
make dev
```

Hasil yang diharapkan setelah helper tersedia adalah satu jendela berisi desktop baru, wallpaper bawaan, bilah atas dan Calio. Jika Overview terbuka, klik ruang kerja di tengah. Sesi memakai HOME, konfigurasi, data, runtime dan cache sementara. Aplikasi masih bisa mengakses perangkat keras dan layanan sistem. Jangan simpan pekerjaan penting di dalamnya. Jika hanya muncul pesan helper, gunakan langkah 3.

**Aktivasi di terminal uji.** Klik bagian dalam jendela uji. Buka Activities, cari Terminal atau Ptyxis lalu buka di sana. Alternatifnya gunakan Alt+F2 di dalam jendela uji dan ketik `ptyxis --new-window`. Periksa lokasi HOME sebelum mengaktifkan apa pun.

```bash
echo "$HOME"
```

Lanjutkan hanya jika hasil diawali `/tmp/calio.`. Jika terbaca `/home/satheo`, itu terminal utama. Jangan jalankan perintah aktivasi di sana saat menguji. Periksa status di **terminal uji**.

```bash
gnome-extensions info calio@satheoooo
```

Jika belum aktif, perintah ini mengaktifkan salinan uji. Baris kedua membuka preferensi.

```bash
gnome-extensions enable calio@satheoooo
gnome-extensions prefs calio@satheoooo
```

Untuk X11, gunakan mesin virtual atau akun uji terpisah dengan sesi GNOME 50 Wayland. Jangan menjalankan Shell pengganti pada desktop utama.

## 5. Daftar periksa manual

- [ ] **Panel** · Periksa satu jam, tanggal lokal dan posisi tengah. Arahkan penunjuk dekat wajah. Mata mengikutinya dan sesekali berkedip. Periksa saat diam serta saat gerakan dikurangi.
- [ ] **Navigasi** · Lewati pulau dengan cepat lalu diam sebentar di atasnya. Pindah ke isi. Keluar, sematkan lewat kepala atau pin, lepaskan, klik di luar dan tekan Escape. Uji gulir, Tab, Shift+Tab, panah dan tooltip.
- [ ] **Beranda** · Cocokkan waktu. Klik ringkasan Sistem, Fokus dan lagu aktif bila ada.
- [ ] **Musik** · Buka pemutar yang mendukung MPRIS di dalam sesi uji. Periksa Spotify, Firefox, Chromium atau VLC secara terpisah, lalu dua sekaligus. Jeda, lanjut, ganti lagu, uji seek, pilih pemutar dan tutup. Tanpa sampul akan muncul ikon. Tanpa sumber posisi, kontrol seek tidak boleh menawarkan angka palsu.
- [ ] **Sistem** · Tunggu dua sampel. Bandingkan RAM dengan `free -h` serta penyimpanan dengan `df -h /`. Bandingkan tren CPU dengan Monitor Sistem. Tidak perlu menghabiskan RAM. Pastikan suhu hilang tidak dibaca sebagai nol.
- [ ] **Jaringan** · Amati laju saat perangkat dipakai normal. Periksa Wi-Fi, kabel, VPN atau kondisi putus saat tersedia. Nama jaringan bersifat pribadi.
- [ ] **Baterai** · Cocokkan persentase dan kondisi saat mencolokkan atau melepas pengisi daya secara normal. Periksa ekspresi, profil daya dan peringatan. Coba juga perangkat tanpa baterai bila tersedia.
- [ ] **Kalender** · Pindah Desember ke Januari, coba Februari 2024 dan tombol hari ini. Lihat agenda bila ada, lalu buka kalender GNOME.
- [ ] **Fokus** · Pilih durasi singkat, mulai, jeda, lanjut, pindah tab, lihat jam ringkas, atur ulang dan lewati. Coba bangun dari suspend hanya saat memang dijadwalkan. Periksa pemberitahuan akhir.
- [ ] **Notifikasi** · Gunakan pesan percobaan di sesi uji. Periksa jumlah, tutup satu, hapus semua pesan yang bisa dihapus, hidupkan lalu matikan Jangan Ganggu. Periksa privasi sesudah mengunci dan membuka sesi uji jika didukung.
- [ ] **Pengaturan** · Pilih lima preset bergantian. Periksa blur atas, island dan latar, transparansi, warna, sudut, mode hemat serta kedua bahasa. Ubah urutan, sembunyikan satu tab, perkecil lebar sampai menu tambahan terlihat. Buka kembali preferensi untuk menguji penyimpanan di sesi yang sama.
- [ ] **Peringatan** · Periksa perubahan volume, kecerahan dan tangkapan layar hanya jika tersedia. Peringatan menunggu saat panel sedang dipakai. Jangan mengubah perangkat keras utama semata-mata untuk tes.
- [ ] **Visual** · Bandingkan latar terang dan gelap, aplikasi dimaksimalkan, layar penuh, resolusi kecil, skala 100%, 125% dan 200%, serta beberapa monitor bila tersedia.
- [ ] **Ketahanan** · Buka-tutup cepat, ganti tab berulang, nonaktifkan di sesi uji dan pastikan jam lama kembali. Uji otomatis mencakup 50 siklus dan tiga kali pemulihan panel.

![Tab Sistem](screens/system.png)

![Timer Fokus](screens/focus.png)

## 6. Melaporkan galat dan melihat perubahan

Di terminal utama kedua, tampilkan catatan pengujian terakhir.

```bash
make logs
```

Catat waktu, tab, urutan klik, hasil yang diharapkan, yang terjadi dan beberapa baris galat di sekitarnya. Jangan kirim seluruh log tanpa meninjau informasi pribadi. Baca [pemecahan masalah](TROUBLESHOOTING.md).

Tutup jendela percobaan, atau tekan Ctrl+C di terminal utama yang menjalankan make dev. Simpan kode di editor. Jalankan kembali `make test check`, lalu `make dev` atau `make smoke`. Mematikan lalu menyalakan ekstensi saja bisa mempertahankan modul JavaScript lama.

## 7. Ukur, kemas dan pasang hanya bila siap

Perintah berikut mengukur satu sesi Shell virtual selama sekitar satu menit. Kurangi pekerjaan berat selama pengukuran. Baca docs/BENCHMARK.md. Kolom Δ menunjukkan perubahan dari kondisi awal.

```bash
make benchmark
```

Buat arsip tanpa memasang ke desktop. Lihat isinya sesudah selesai.

```bash
make package
unzip -l dist/calio@satheoooo.shell-extension.zip
```

**Pilihan untuk desktop utama.** Hanya sesudah Anda memutuskan untuk memasang, jalankan dari terminal utama. Salinan lama dengan UUID yang sama akan dicadangkan.

```bash
make install
```

Simpan pekerjaan. Jika Shell belum mengenali ekstensi atau masih menjalankan JS versi lama, keluar lalu masuk kembali secara manual ketika Anda siap. Aktifkan pada desktop utama dengan perintah berikut hanya setelah pemasangan.

```bash
gnome-extensions enable calio@satheoooo
```

Untuk kembali ke panel bawaan, nonaktifkan Calio. Untuk mengeluarkan berkas dari direktori ekstensi, jalankan baris kedua. Preferensi disimpan.

```bash
gnome-extensions disable calio@satheoooo
make uninstall
```

Bila memang ingin menghapus pengaturan Calio juga, perintah terpisahnya adalah `bash scripts/uninstall.sh --reset`. Ini tidak diperlukan untuk memulihkan jam.
