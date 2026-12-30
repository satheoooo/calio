# Belajar menguji Calio

Panduan ini dapat diikuti dari terminal Linux mana pun pada desktop GNOME Shell 50. Tidak perlu editor atau agen AI tertentu. Jalankan perintah `make` sebagai pengguna biasa dari direktori proyek. Mulai dari monitor virtual sebelum memasang ke desktop sehari-hari.

## 1. Periksa kebutuhan dan kenali terminal

Calio menargetkan GNOME Shell **50**. Untuk `make dev`, gunakan sesi Wayland. Distribusi lain yang menyediakan versi dan dependensi tersebut dapat dicoba, tetapi pengujian yang tercatat sejauh ini memakai Ubuntu; lihat [kompatibilitas](../README.md#kompatibilitas).

Siapkan Git, Make, Bash, GJS, Python 3, Node.js, GLib, D-Bus, `gnome-extensions`, `zip` dan `unzip` melalui pengelola paket distribusi. Modul GI yang dipakai mencakup GTK 4, Libadwaita, Gio, GdkPixbuf, Soup 3, NetworkManager dan UPower. `make doctor` membantu menemukan kebutuhan yang belum tersedia; nama paket dapat berbeda antar-distribusi. Helper `mutter-devkit` dan `xterm` hanya diperlukan untuk fitur sesi interaktif yang dijelaskan di langkah 4.

|Tempat|Fungsi|
|---|---|
|Terminal utama|Terminal aplikasi desktop atau terminal editor pilihan Anda. Jalankan perintah make dari folder proyek di sini.|
|Terminal di jendela GNOME uji|Jalankan perintah gnome-extensions hanya untuk sesi percobaan setelah memastikan HOME sementara.|

    Terminal utama ── make smoke ── GNOME virtual ── gambar dan log di dist/
           │
           └───────── make dev ──── jendela GNOME uji
                                        └── terminal uji, HOME /tmp/calio.…

## 2. Buka proyek dan terminal

Di terminal utama, unduh sumber ke direktori pilihan Anda lalu masuk ke hasil clone.

```bash
git clone https://github.com/satheoooo/calio.git
cd calio
pwd
```

Jika sudah memiliki salinan proyek, cukup masuk ke direktori tersebut. Jalankan seluruh perintah berikut dari folder yang berisi `Makefile`. Nama folder mengikuti lokasi clone Anda; Linux membedakan huruf besar dan kecil.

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

Jika sukses, hasil unit menyebut jumlah uji lulus. Berikutnya jalankan pengujian Shell dengan monitor virtual. Tunggu sekitar satu menit. Tidak ada jendela kedua pada langkah ini. Uji membuat salinan sementara dan bus privat lalu menutup Shell uji sendiri.

```bash
make smoke
```

Cari `CALIO MOTION PASS`, `CALIO DASHBOARD PASS`, `CALIO INPUT PASS`, `CALIO BACKDROP PASS`, `CALIO TABS PASS`, `CALIO CLIPBOARD PASS`, `CALIO PASTE GTK4 PASS`, `CALIO PASTE MIME PASS`, `CALIO PASTE GTK3 PASS`, `CALIO NOTIFICATIONS PASS` dan `CALIO PASS`. Buka folder `dist/` untuk melihat hasil dari GNOME uji. Pemeriksaan latar menggunakan bidang polos untuk mendeteksi bekas kotak dan pola garis untuk mengukur blur.

![Calio saat tertutup](screens/idle.png)

![Beranda Calio](screens/home.png)

## 4. Buka jendela percobaan

Periksa hasil `make doctor`. Jika helper devkit belum tersedia, cari paket yang menyediakan `mutter-devkit` melalui pengelola paket distribusi dan sesuaikan versinya dengan Mutter/Shell. Pada Ubuntu, periksa paket berikut.

```bash
apt show mutter-dev-bin
```

Jika Anda ingin menambahkan helper sistem itu, pilih paket mutter-dev-bin lewat pengelola paket Ubuntu atau jalankan `sudo apt install mutter-dev-bin` sendiri. Langkah ini opsional. Pengujian virtual dapat dilakukan tanpanya.

Dari terminal utama, minta Calio membuat desktop GNOME kedua.

```bash
make dev
```

Hasil yang diharapkan setelah helper tersedia adalah satu jendela berisi desktop baru, wallpaper bawaan, bilah atas dan Calio. Jika Overview terbuka, klik ruang kerja di tengah. Sesi memakai HOME, konfigurasi, data, runtime dan cache sementara. Aplikasi masih bisa mengakses perangkat keras dan layanan sistem. Jangan simpan pekerjaan penting di dalamnya. Jika hanya muncul pesan helper, gunakan langkah 3.

**Terminal uji.** Calio aktif otomatis setelah monitor siap. Jika `xterm` terpasang, `make dev` membuka **Calio — terminal sesi uji** di dalam jendela GNOME kedua. Gunakan terminal itu untuk pemeriksaan berikut. Ptyxis dapat gagal karena bus privat ini tidak menyediakan scope systemd pengguna. Jika xterm tidak tersedia, Anda tetap dapat mencoba Calio lewat maskot. Periksa lokasi HOME sebelum mengaktifkan apa pun.

```bash
echo "$HOME"
```

Lanjutkan hanya jika hasil diawali `/tmp/calio.`. Jika hasilnya direktori home akun Anda, itu terminal utama. Jangan jalankan perintah aktivasi di sana saat menguji. Periksa status di **terminal uji**.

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

- [ ] **Panel** · Periksa notch hitam dan maskot di tengah, serta satu tanggal dan jam di kanan. Klik jam untuk membuka kalender GNOME. Arahkan penunjuk dekat wajah. Mata mengikutinya dan sesekali berkedip. Periksa saat diam serta saat gerakan dikurangi.
- [ ] **Navigasi** · Lewati pulau dengan cepat lalu diam sebentar di atasnya. Pindah ke isi. Keluar, sematkan lewat kepala atau pin, lepaskan, klik di luar dan tekan Escape. Uji gulir, Tab, Shift+Tab, panah dan tooltip.
- [ ] **Beranda** · Cocokkan waktu. Periksa kalender dan notifikasi. Coba kontrol lagu, lalu klik judul untuk membuka Musik. Klik CPU, RAM, suhu, baterai dan Fokus. Periksa susunan saat musik berhenti.
- [ ] **Musik** · Buka pemutar yang mendukung MPRIS di dalam sesi uji. Periksa Spotify, Firefox, Chromium atau VLC secara terpisah, lalu dua sekaligus. Jeda, lanjut, ganti lagu, uji seek, pilih pemutar dan tutup. Bandingkan dua sampul dengan warna berbeda. Tanpa sampul muncul piringan dan kaca kembali ke warna dasar. Periksa juga warna setelah berpindah tab.
- [ ] **Lirik dan Karaoke** · Tekan **Karaoke**. Periksa gradasi kaca setelah mengganti sampul dan keterbacaan lirik di layar sempit. Pilih **Aktifkan lirik** setelah membaca informasi pengiriman metadata ke LRCLIB. Periksa baris aktif saat jeda, lanjut dan pergantian lagu. Pada pemutar yang mendukungnya, klik satu baris untuk berpindah posisi. Gulir manual lalu tunggu hingga lirik kembali mengikuti lagu. Coba ikon daftar **Versi lain**, teks tanpa waktu, lagu instrumental, koneksi terputus dan lagu tanpa hasil. Gulir pada lirik panjang tidak boleh mengganti tab. Tekan ikon mata dicoret untuk mematikan lirik. Tekan **Kembali** atau pindah tab dan periksa lebar semula.
- [ ] **Artefak kaca** · Sematkan panel di atas video yang bergerak. Klik ruang kosong di dalam panel dan periksa apakah video tetap berjalan. Tutup panel dan periksa kembali klik di titik yang sama. Pindah tab dengan cepat, lalu arahkan penunjuk ke tiap ikon sampai petunjuk muncul. Pindahkan penunjuk keluar. Klik tanggal, amati grafik dan nyalakan timer. Periksa bekas persegi pada jendela terang dan gelap. Di sesi uji, ubah radius menjadi nol, pilih Performance, lalu pulihkan pengaturan awal. Pastikan teks di belakang panel kembali kabur.
- [ ] **Sistem** · Tunggu dua sampel. Bandingkan RAM dengan `free -h` serta penyimpanan dengan `df -h /`. Cocokkan ID CPU logis dengan `/proc/stat` dan tren CPU dengan Monitor Sistem. Jika ada lebih dari 16 CPU logis, panel menampilkan 12 yang tersibuk. Periksa tanda pisah saat belum ada hasil, serta menu tab tambahan pada lebar 320 px.
- [ ] **Jaringan** · Amati laju saat perangkat dipakai normal. Periksa Wi-Fi, kabel, VPN atau kondisi putus saat tersedia. Nama jaringan bersifat pribadi.
- [ ] **Baterai** · Cocokkan persentase dan kondisi saat mencolokkan atau melepas pengisi daya secara normal. Periksa profil daya dan peringatan. Periksa apakah kolom tanpa data hilang. Coba juga perangkat tanpa baterai bila tersedia.
- [ ] **Kalender** · Pindah Desember ke Januari, coba Februari 2024 dan tombol hari ini. Lihat agenda bila ada, lalu buka kalender GNOME.
- [ ] **Fokus** · Pilih durasi singkat, mulai, jeda, lanjut, pindah tab, lihat jam ringkas, atur ulang dan lewati. Coba bangun dari suspend hanya saat memang dijadwalkan. Periksa pemberitahuan akhir.
- [ ] **Tempel otomatis** · Letakkan kursor di tengah kalimat di aplikasi uji, lalu buka Calio. Cari item dan klik ikon salin. Pastikan panel tertutup dan teks muncul sekali di posisi kursor. Ulangi dengan URL, gambar di editor gambar dan berkas di folder kosong. Uji perubahan fokus dan aplikasi yang menolak tempel. Pastikan data tetap bisa disalin tanpa laporan sukses palsu.
- [ ] **Clipboard** · Gunakan data buatan saja. Salin gambar lebar lalu teks. Klik gambar dan pastikan proporsinya tetap. Tempel di aplikasi uji untuk memastikan teks masih tersalin. Tekan **Esc** untuk kembali, lalu coba ikon salin gambar. Periksa pencarian, filter dan **Berkas**. Sematkan satu item dan bersihkan sisanya. Matikan riwayat melalui **Widget → Clipboard**. Saat diaktifkan lagi, riwayat harus kosong.
- [ ] **Notifikasi** · Gunakan pesan percobaan di sesi uji. Periksa jumlah, tutup satu, hapus semua pesan yang bisa dihapus, hidupkan lalu matikan Jangan Ganggu. Periksa privasi sesudah mengunci dan membuka sesi uji jika didukung.
- [ ] **Pengaturan** · Pilih lima preset bergantian. Periksa blur atas, island dan latar, transparansi, warna, sudut, mode hemat serta kedua bahasa. Ubah urutan, sembunyikan satu tab, perkecil lebar sampai menu tambahan terlihat. Buka kembali preferensi untuk menguji penyimpanan di sesi yang sama.
- [ ] **Peringatan** · Periksa perubahan volume, kecerahan dan tangkapan layar hanya jika tersedia. Peringatan menunggu saat panel sedang dipakai. Jangan mengubah perangkat keras utama semata-mata untuk tes.
- [ ] **Visual** · Bandingkan latar terang dan gelap, aplikasi dimaksimalkan, layar penuh, resolusi kecil, skala 100%, 125% dan 200%, serta beberapa monitor bila tersedia.
- [ ] **Ketahanan** · Buka-tutup cepat, ganti tab berulang, nonaktifkan di sesi uji dan pastikan jam lama kembali. Uji otomatis mencakup 50 siklus dan tiga kali pemulihan panel.

![Tab Sistem](screens/system.png)

![Kalender setelah tanggal 16 dipilih](screens/calendar.png)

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
