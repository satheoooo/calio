<div align="center">

<img src="docs/assets/calio.svg" width="96" height="96" alt="Maskot Calio">

<h1>Calio</h1>

<p><strong>Your Little Desktop Companion.</strong></p>

<p>Teman kecil di panel GNOME untuk memantau laptop, mengendalikan musik,<br>dan menjaga fokus sepanjang hari.</p>

<p>
  <img src="https://img.shields.io/badge/GNOME-50-93C5FD?style=flat-square" alt="GNOME Shell 50">
  <img src="https://img.shields.io/badge/GJS-native-A7F3D0?style=flat-square" alt="Dibangun dengan GJS">
  <img src="https://img.shields.io/badge/status-prarilis-FDBA9A?style=flat-square" alt="Status prarilis">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0--or--later-C4B5FD?style=flat-square" alt="Lisensi GPL-3.0-or-later"></a>
</p>

<p>
  <a href="#fitur">Fitur</a> ·
  <a href="#mulai-mencoba">Mulai mencoba</a> ·
  <a href="#instalasi">Instalasi</a> ·
  <a href="#dokumentasi">Dokumentasi</a> ·
  <a href="https://github.com/satheoooo/calio/issues">Laporkan masalah</a>
</p>

<img src="docs/screens/home.png" width="520" alt="Beranda Calio dengan maskot, sapaan, tanggal dan ringkasan sistem">

</div>

## Tentang Calio

Calio adalah ekstensi GNOME Shell yang tinggal di tengah bilah atas. Saat ringkas, notch hitam menampilkan maskot vektor putih, sampul dan judul lagu di kiri, serta indikator musik memanjang di kanan. Tanggal dan jam berada di kanan bersama indikator GNOME. Arahkan penunjuk ke maskot untuk membuka sembilan tampilan berukuran penuh dengan navigasi ikon di bagian atas.

Dibangun dengan GJS, St, Clutter dan Cairo, Calio memakai data lokal serta integrasi desktop melalui D-Bus. Bahasa Indonesia menjadi pilihan awal, dengan dukungan bahasa Inggris dan format tanggal sistem.

> **Prarilis 0.1.0.** Target saat ini GNOME Shell 50. Pengujian otomatis telah berjalan di sesi GNOME virtual. Kompatibilitas perangkat dan kestabilan penggunaan harian masih dalam tahap verifikasi.

## Fitur

- **Maskot yang ekspresif.** Mata mengikuti penunjuk, berkedip, dan bereaksi terhadap musik, fokus, daya serta kondisi sistem.
- **Interaksi ringkas.** Hover untuk membuka, pin untuk mempertahankan tampilan, serta navigasi melalui gulir dan papan ketik.
- **Tampilan yang bisa disesuaikan.** Lima preset material, aksen pastel, transparansi, blur native bila tersedia, dan pengaturan urutan tab.
- **Pemantauan sesuai kebutuhan.** Pembacaan sistem asinkron, riwayat grafik terbatas, pembaruan berbasis sinyal, serta mode hemat sumber daya.

| Tampilan | Fungsi |
| --- | --- |
| **Beranda** | Sapaan, waktu lokal dan pintasan ke sistem, musik, fokus serta agenda |
| **Musik** | Kontrol MPRIS, pilihan pemutar, sampul, posisi, seek dan opsi lirik sinkron atau teks |
| **Sistem** | Model prosesor, penggunaan per CPU logis, grafik CPU dan RAM, swap, penyimpanan root, suhu, GPU AMD dan waktu aktif |
| **Jaringan** | Wi-Fi atau Ethernet, sinyal, VPN, laju dan total data per arah sejak pemantauan |
| **Baterai** | Persentase, pengisian, estimasi waktu, kesehatan dan profil daya bila tersedia |
| **Kalender** | Navigasi bulan, agenda dalam rentang yang dimuat GNOME dan akses kalender asli |
| **Fokus** | Sesi 25/5/15 menit, durasi khusus, jeda, lanjut, reset dan lewati |
| **Notifikasi** | Pesan GNOME, jumlah, tindakan hapus dan Jangan Ganggu |
| **Pengaturan** | Kontrol cepat serta preferensi GTK4 dan Libadwaita dengan penyimpanan GSettings |

## Galeri

<p align="center">
  <img src="docs/screens/idle.png" width="960" alt="Notch Calio di tengah panel dengan maskot dan indikator musik, tanggal dan jam di sisi kanan">
</p>

<table>
  <tr>
    <th align="center">Pemantauan sistem</th>
    <th align="center">Timer fokus</th>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/screens/system.png" alt="Tab Sistem menampilkan CPU, RAM, swap, penyimpanan, suhu dan GPU"></td>
    <td width="50%" valign="top"><img src="docs/screens/focus.png" alt="Timer Fokus dengan cincin progres, maskot dan kontrol sesi"></td>
  </tr>
</table>

Tangkapan layar berasal dari GNOME Shell pada sesi pengujian virtual. Hasil dapat berbeda mengikuti tema, skala dan kemampuan perangkat.

## Kompatibilitas

| Komponen | Dukungan |
| --- | --- |
| Sistem operasi | **Linux** dengan GNOME Shell **50** |
| Distribusi terverifikasi | Ubuntu 26.04.1 LTS, GNOME Shell 50.1 |
| Distribusi lain | Belum diverifikasi. Distro harus menyediakan GNOME Shell 50 dan dependensi integrasi yang dipakai Calio |
| Sesi pengembangan dan pengujian | Wayland |
| Lingkungan yang diuji | GJS 1.88.0, GTK 4.22 dan Libadwaita 1.9 |
| Bahasa antarmuka | Indonesia, Inggris dan format lokal sistem |

Integrasi jaringan memakai NetworkManager, informasi daya memakai UPower, dan musik memakai pemutar MPRIS pada bus sesi yang sama. Sensor suhu, GPU, agenda serta kemampuan seek mengikuti dukungan perangkat dan layanan yang tersedia.

Calio adalah ekstensi GNOME Shell. Calio tidak berjalan langsung di Windows atau macOS, dan distro Linux selain Ubuntu 26.04.1 belum diverifikasi.

Alat pengembangan mencakup Git, Make, Bash, GJS, Python 3, GLib, D-Bus, `gnome-extensions`, `zip`, `unzip` dan Node.js untuk memeriksa sintaks. Modul GI yang dibutuhkan meliputi GTK 4, Libadwaita, Gio, GdkPixbuf, Soup 3, NetworkManager dan UPower. Siapkan melalui pengelola paket distribusi, lalu jalankan `make doctor` untuk memeriksa kebutuhan di komputer Anda. Editor dan agen AI tidak diperlukan.

## Mulai mencoba

Di terminal Linux biasa, ambil sumber ke direktori pilihan Anda, periksa lingkungan, lalu jalankan pengujian. Jalankan perintah `make` sebagai pengguna biasa dari folder yang berisi `Makefile`.

```bash
git clone https://github.com/satheoooo/calio.git
cd calio
make doctor
make test check
make smoke
```

`make smoke` menjalankan GNOME Shell dengan monitor virtual, bus privat dan direktori sementara. Cari `CALIO INPUT PASS`, `CALIO NOTIFICATIONS PASS` dan `CALIO PASS` pada hasilnya. Gambar dan log tersimpan di `dist/`.

Peringatan PipeWire/portal, keyring sementara, introspeksi Adwaita, dan putusnya koneksi D-Bus/Wayland saat Shell dimatikan dapat muncul karena sesi ini terisolasi dan sengaja ditutup setelah tes. Itu tidak menunjukkan kegagalan Calio jika perintah berakhir dengan kode 0, `CALIO PASS` muncul, dan tidak ada `CALIO FAIL`, `JS ERROR`, atau galat cleanup. Contoh peringatan dan penjelasannya ada di [troubleshooting](docs/TROUBLESHOOTING.md#peringatan-saat-make-smoke).

Untuk mencoba interaksi di jendela GNOME terpisah, gunakan sesi Wayland dengan helper `mutter-devkit` yang sesuai versi Shell.

```bash
make dev
```

Pada Ubuntu, periksa paket `mutter-dev-bin`; pada distribusi lain, cari penyedia `mutter-devkit` lewat pengelola paket. Peluncur akan memberi petunjuk bila helper belum tersedia. Tutup sesi uji dan jalankan kembali `make dev` setelah mengubah JavaScript agar modul dimuat ulang.

Jika `xterm` terpasang pada komputer utama, `make dev` otomatis membuka **Calio — terminal sesi uji** di dalam devkit. Gunakan terminal tersebut untuk memeriksa `echo "$HOME"`; hasilnya harus mengarah ke `/tmp/calio.…`. Terminal workspace tetap memakai lingkungan desktop utama.

Lihat [panduan pengujian](docs/TESTING.md) untuk penjelasan terminal utama, sesi uji dan langkah aktivasi. Panduan [HTML dengan checklist](docs/testing-guide.html) dapat dibuka secara lokal di peramban.

## Instalasi

Setelah meninjau hasil pengujian, jalankan dari direktori proyek untuk memasang Calio pada akun pengguna saat ini. Instalasi lama dengan UUID yang sama akan dicadangkan.

```bash
make install
```

Simpan pekerjaan dan masuk ulang secara manual bila GNOME belum mengenali ekstensi atau masih memuat kode lama. Aktifkan Calio, kemudian buka preferensinya.

```bash
gnome-extensions enable calio@satheoooo
gnome-extensions prefs calio@satheoooo
```

Untuk menonaktifkan Calio dan mengeluarkannya dari direktori ekstensi, jalankan perintah berikut. Skrip menyimpan cadangan berkas dan mempertahankan preferensi.

```bash
gnome-extensions disable calio@satheoooo
make uninstall
```

Reset preferensi tersedia secara terpisah melalui `bash scripts/uninstall.sh --reset`.

## Lirik musik

Putar lagu di Spotify atau pemutar lain yang menyediakan metadata MPRIS pada sesi yang sama. Buka tab **Musik**, lalu tekan **Karaoke** untuk membuka tampilan melebar: sampul, judul, artis, album dan kontrol di kiri, serta lirik di kanan. Tekan **Kembali** untuk kembali ke pemutar biasa; berpindah tab juga memulihkan lebar semula. Lebar Karaoke maksimum 900 px dan mengikuti ruang monitor yang tersedia.

Di tampilan Karaoke, aktifkan **Lirik · Mati** untuk mengubahnya menjadi **Lirik · Aktif**. Opsi yang sama tersedia pada preferensi **Widget → Musik**. Saat aktif, Calio mengirim judul, artis, album dan durasi ke [LRCLIB](https://lrclib.net) untuk mencari lirik. Fitur ini mati secara bawaan; membuka Karaoke saja tidak mengaktifkan pengiriman metadata.

Lirik bertanda waktu menyorot baris aktif mengikuti posisi pemutar, termasuk setelah seek. Bila waktu lirik atau posisi pemutar tidak tersedia, Calio menampilkan teks biasa. Tekan **Versi lain** untuk memilih hasil lain, termasuk hasil dengan ikon ◷ untuk lirik bertanda waktu. Katalog tidak mencakup setiap lagu atau rekaman; metadata yang kurang lengkap, lagu instrumental, versi live dan gangguan koneksi dapat membuat lirik tidak tersedia. Calio tidak membaca langsung lirik dari akun Spotify.

<img src="docs/screens/lyrics.png" width="960" alt="Karaoke Calio dengan sampul dan kontrol di kiri serta baris lirik uji tersinkron di kanan">

Gambar lirik memakai teks buatan dari pengujian lokal.

## Pengembangan

| Perintah | Kegunaan |
| --- | --- |
| `make help` | Menampilkan seluruh perintah |
| `make doctor` | Memeriksa versi GNOME dan alat pengembangan |
| `make test` | Menjalankan uji perhitungan dan siklus hidup di GJS |
| `make check` | Memvalidasi sintaks, impor, metadata, skema dan aset |
| `make dev` | Membuka sesi GNOME uji dalam jendela terpisah |
| `make smoke` | Menjalankan uji integrasi dengan monitor virtual |
| `make logs` | Membaca log sesi uji |
| `make benchmark` | Mengukur CPU dan RSS dalam satu sesi Shell |
| `make package` | Membuat `dist/calio@satheoooo.shell-extension.zip` |

```text
extension/     Kode GJS, komponen, widget, layanan, skema dan aset
scripts/       Pemeriksaan, pengujian, pengemasan dan instalasi
tests/         Uji unit dan integrasi GNOME Shell
docs/          Desain, arsitektur, panduan dan hasil pengukuran
```

### Verifikasi dan performa

Pemeriksaan mencakup **26 uji unit**, sembilan tab pada lebar 456 dan 320 px, input virtual, MPRIS dengan pemutar uji, notifikasi, timer lintas tab, 50 siklus buka-tutup dan tiga siklus pemulihan panel. Pengujian lirik menggunakan teks buatan dan server lokal. Uji tampilan membandingkan warna di kedua sisi batas sel kalender, grafik dan cincin timer saat blur aktif.

Pada 29 Desember 2026, RSS proses GNOME Shell virtual tercatat **3,21 MiB di atas kondisi awal saat Sistem terbuka dengan blur**. RSS turun tajam selama tahap berikutnya. Sampel singkat ini mencakup Shell, driver dan cache sehingga belum cukup untuk menentukan pemakaian memori Calio secara terpisah. Lihat [hasil pengukuran](docs/BENCHMARK.md) dan [cara membaca angka](docs/PERFORMANCE.md).

Metode, sampel dan cakupan tersedia di [benchmark](docs/BENCHMARK.md), [performa](docs/PERFORMANCE.md) dan [catatan QA](docs/QA.md).

## Batasan dan privasi

- Dukungan saat ini terbatas pada GNOME 50 dan penempatan di monitor utama. Calio memakai beberapa API privat Shell yang perlu ditinjau saat versi GNOME berubah.
- Kalender membaca agenda pada rentang yang sudah dimuat GNOME. Timer bertahan saat berganti tab, tetapi berhenti saat ekstensi dinonaktifkan. Perubahan jam sistem dapat memengaruhi sisa waktu.
- MPRIS memerlukan pemutar pada bus sesi yang sama. Sesi pengujian terpisah memiliki bus sendiri.
- Sampul lokal mendukung PNG, JPEG dan WebP dengan batas sumber 2 MiB. Sampul untuk notch dan tab Musik dapat diminta melalui HTTPS dari `i.scdn.co`, `i.ytimg.com`, `i1.ytimg.com` atau `lh3.googleusercontent.com` sesuai metadata pemutar, termasuk saat island tertutup.
- Lirik daring bersifat opsional dan dicari saat tab Musik digunakan. Metadata lagu dikirim ke `lrclib.net` setelah diaktifkan. Hasil lagu terakhir disimpan sementara di memori, tanpa cache lirik di disk; mematikan opsi membatalkan permintaan yang berjalan.
- Calio tidak menyimpan isi notifikasi ke disk. Integrasi notifikasi mengikuti sesi Shell dan kondisi penguncian.
- Instalasi pada desktop utama, pemutar nyata, multi-monitor, suspend dan penggunaan harian masih memerlukan verifikasi. Lihat rincian skenario pada [QA](docs/QA.md).

## Dokumentasi

| Panduan | Isi |
| --- | --- |
| [Pengujian](docs/TESTING.md) | Tutorial pemula, checklist dan pemulihan desktop |
| [Pemecahan masalah](docs/TROUBLESHOOTING.md) | Dependensi, sesi uji, sensor dan media |
| [Pengembangan](docs/DEVELOPMENT.md) | Arsitektur, kepemilikan sumber daya dan penambahan widget |
| [Desain](docs/DESIGN.md) | Maskot, warna, material kaca dan gerak |
| [Lingkungan](docs/ENVIRONMENT.md) | Konteks perangkat serta versi saat pengujian |
| [Riwayat perubahan](CHANGELOG.md) | Perubahan tiap versi |

## Kontribusi

Laporan bug dan pull request diterima melalui [GitHub](https://github.com/satheoooo/calio). Untuk laporan bug, sertakan versi GNOME, distribusi, jenis sesi, langkah reproduksi dan log yang relevan. Hapus isi notifikasi, nama jaringan dan informasi pribadi sebelum membagikannya.

Sebelum mengirim perubahan, jalankan `make test check`. Untuk perubahan perilaku Shell, jalankan juga `make smoke` dan catat skenario yang diverifikasi.

## Lisensi

Calio tersedia di bawah [GNU General Public License v3.0 atau versi berikutnya](LICENSE).
