<div align="center">

<img src="docs/assets/calio.svg" width="96" height="96" alt="Maskot Calio">

<h1>Calio</h1>

<p><strong>Your Little Desktop Companion.</strong></p>

<p>Kontrol musik, cek kondisi laptop dan mulai sesi fokus<br>dari satu panel di bagian atas layar.</p>

<p>
  <img src="https://img.shields.io/badge/GNOME-50-93C5FD?style=flat-square" alt="GNOME Shell 50">
  <img src="https://img.shields.io/badge/Windows-10%20%2F%2011%20x64-A7F3D0?style=flat-square" alt="Windows 10 dan 11 x64">
  <img src="https://img.shields.io/badge/macOS-12%2B%20Universal-C4B5FD?style=flat-square" alt="macOS 12 atau lebih baru, Universal">
  <img src="https://img.shields.io/badge/status-prarilis-FDBA9A?style=flat-square" alt="Status prarilis">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0--or--later-C4B5FD?style=flat-square" alt="Lisensi GPL-3.0-or-later"></a>
</p>

<p>
  <a href="#instalasi"><strong>Unduh dan instal</strong></a> ·
  <a href="#kompatibilitas">Spesifikasi</a> ·
  <a href="#fitur">Fitur</a> ·
  <a href="#galeri">Galeri</a> ·
  <a href="#pengembangan">Pengembangan</a> ·
  <a href="#dokumentasi">Dokumentasi</a> ·
  <a href="https://github.com/satheoooo/calio/issues">Laporkan masalah</a>
</p>

<a href="docs/screens/overview.png">
  <img src="docs/screens/overview.png" width="960" alt="Beranda Calio di atas wallpaper biru bergambar maskot ber-headphone di meja komputer">
</a>

<em>Calio di GNOME Shell 50.1 dengan wallpaper Calio Cozy Desktop.</em>

</div>

## Kompatibilitas

| Sistem | Versi yang ditargetkan | Prosesor | Kebutuhan tambahan |
| --- | --- | --- | --- |
| [Windows](#windows) | Windows 10 atau 11, 64-bit | Intel atau AMD x64 | [Microsoft Edge WebView2 Runtime](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/distribution). Kontrol musik memerlukan [Windows 10 versi 1809 (build 17763) atau lebih baru](https://learn.microsoft.com/en-us/uwp/api/windows.media.control.globalsystemmediatransportcontrolssessionmanager?view=winrt-26100). |
| [macOS](#macos) | macOS 12.0 Monterey atau lebih baru | Apple silicon (arm64) atau Intel (x86_64) | Satu DMG untuk kedua jenis Mac. Izinkan **Automation** untuk mengontrol Spotify atau Music. |
| [Linux](#linux) | GNOME Shell **50.x** | Diuji pada x86_64 | `gnome-extensions` untuk instalasi, NetworkManager untuk jaringan dan UPower untuk baterai. |

**Cek perangkat sebelum mengunduh**

- **Windows** — Buka **Settings → System → About**. Lihat **System type** dan **Windows specifications**. Belum tersedia paket Windows 32-bit atau ARM64 native.
- **Mac** — Buka menu Apple → [About This Mac](https://support.apple.com/en-us/109033) untuk melihat versi macOS dan jenis chip atau prosesor.
- **Linux** — Jalankan `gnome-shell --version` di Terminal. Hasilnya harus menunjukkan versi 50.x. Ekstensi ini belum mendukung versi GNOME lain, KDE Plasma atau Xfce.

**Cakupan pengujian** — Ekstensi Linux sudah diuji di [Ubuntu 26.04.1 LTS dengan GNOME Shell 50.1 pada Wayland](docs/ENVIRONMENT.md#catatan-mesin-uji). Distribusi lain belum diverifikasi. Paket Windows dan macOS sudah diperiksa isinya, tetapi instalasi dan penggunaan di PC dan Mac fisik belum diuji.

**RAM dan penyimpanan** — Kebutuhan minimum RAM dan ruang kosong untuk instalasi belum diukur. Ukuran di bawah hanya mencakup berkas unduhan. Pemasang Windows dapat mengunduh WebView2 secara terpisah.

## Instalasi

| Sistem | Unduh langsung | Ukuran | Catatan rilis |
| --- | --- | ---: | --- |
| Windows 10/11 x64 | [Installer .exe](https://github.com/satheoooo/calio/releases/download/v0.2.0-windows/Calio-0.2.0-windows-x64-setup.exe) | 2,13 MiB | [0.2.0 Windows](https://github.com/satheoooo/calio/releases/tag/v0.2.0-windows) |
| macOS 12+ · Apple silicon dan Intel | [DMG universal](https://github.com/satheoooo/calio/releases/download/v0.2.0-macos/Calio-0.2.0-macos-universal.dmg) | 5,97 MiB | [0.2.0 macOS](https://github.com/satheoooo/calio/releases/tag/v0.2.0-macos) |
| Linux · GNOME Shell 50 | [Ekstensi .zip](https://github.com/satheoooo/calio/releases/download/v0.1.1-linux/calio-0.1.1-linux.shell-extension.zip) | 66,7 KiB | [0.1.1 Linux](https://github.com/satheoooo/calio/releases/tag/v0.1.1-linux) |

Pilih berkas pada kolom **Unduh langsung**. Untuk kode pembaruan yang sesuai dengan setiap unduhan, ikuti tautan **Sumber paket** di catatan rilis. Arsip otomatis **Source code** mengikuti tag awal.

### Windows

1. Unduh dan buka `Calio-0.2.0-windows-x64-setup.exe`. Ikuti pemasang untuk akun Anda. Biarkan koneksi internet aktif jika pemasang perlu mengambil WebView2.
2. Jalankan **Calio** dari menu Start. Klik maskot di tengah atas layar atau ikon Calio di area notifikasi.

Saat membuka pemasang, Anda mungkin melihat pesan **Penerbit tidak dikenal** dari Windows.

<details>
<summary>Tentang verifikasi penerbit</summary>

Pemasang prarilis ini belum ditandatangani dengan sertifikat penerbit. Jika perangkat Anda hanya mengizinkan pemasang dari penerbit terverifikasi, instalasi Calio belum bisa dilanjutkan.

</details>

### macOS

1. Buka `Calio-0.2.0-macos-universal.dmg` dan seret **Calio** ke **Applications**.
2. Buka **Applications → Calio**, lalu klik maskot atau ikon Calio di menu bar.
3. Untuk mengontrol Spotify atau Music, izinkan akses **Automation** saat macOS memintanya.

Saat pertama kali membuka Calio, Anda mungkin melihat pesan bahwa macOS belum dapat memverifikasi aplikasi ini.

<details>
<summary>Tentang verifikasi aplikasi</summary>

Prarilis ini menggunakan tanda tangan ad hoc dan belum dinotarisasi Apple. Bergantung pada pengaturan keamanan Mac, Calio mungkin belum bisa dibuka. Pengembang dapat mengikuti [panduan build lokal](#build-desktop).

</details>

### Menggunakan Calio Desktop

<img src="docs/screens/desktop.png" width="960" alt="Beranda Calio Desktop dengan pemutar mini, ringkasan sistem, notifikasi dan kalender">

*Pratinjau antarmuka Windows dan macOS dari build lokal di peramban. Data pemutar dan perangkat menggunakan simulasi Tauri.*

Tekan **Esc** untuk meringkas panel yang aktif. Klik ikon pin untuk membiarkannya terbuka. Pilih **Pengaturan → Keluar dari Calio** untuk menghentikan aplikasi.

- **Musik** mengikuti sesi media Windows atau aplikasi Spotify dan Music di Mac. Saat **Karaoke** diaktifkan, lirik tampil di samping pemutar. Pencarian daring mati secara bawaan. Setelah Anda mengizinkannya, Calio mengirim judul dan, jika tersedia, artis ke [LRCLIB](https://lrclib.net). Sampul Spotify dapat dimuat langsung dari CDN pemutar.
- **Clipboard** otomatis mencatat teks, URL, gambar dan referensi berkas baru di RAM, hingga 24 entri atau 8 MiB. Data sensitif tanpa penanda bisa ikut tercatat. Matikan **Pengaturan → Riwayat Clipboard di RAM** untuk menghapus riwayat dan menghentikan pencatatan.
- **Notifikasi** menampilkan pengingat timer Calio. Kalender menampilkan tanggal tanpa agenda eksternal. Efek kaca memakai transparansi dan gradasi. [Cakupan dan batasan per platform](docs/RENCANA-PLATFORM.md) menjelaskan perbedaannya dengan GNOME.

### Linux

1. [Unduh **calio-0.1.1-linux.shell-extension.zip**](https://github.com/satheoooo/calio/releases/download/v0.1.1-linux/calio-0.1.1-linux.shell-extension.zip) dan simpan tanpa mengekstraknya.
2. Buka folder tempat ZIP tersimpan. Klik kanan di ruang kosong, pilih **Buka di Terminal / Open in Terminal**, lalu jalankan perintah berikut.

   ```bash
   gnome-extensions install ./calio-0.1.1-linux.shell-extension.zip
   ```

3. Simpan pekerjaan. Klik menu sistem di kanan atas → ikon daya → **Log Out / Keluar**. Masuk kembali ke akun yang sama.
4. Buka Terminal lagi dan aktifkan Calio.

   ```bash
   gnome-extensions enable calio@satheoooo
   ```

Arahkan kursor ke maskot di tengah bilah atas untuk membuka Beranda.

Jika muncul `does not exist` sebelum logout, lanjutkan ke langkah 3 dan 4. Mengunci layar saja masih memakai sesi lama.

<details>
<summary>Memperbarui, memeriksa status, atau menghapus Calio</summary>

Jika Calio sudah terpasang, unduh ZIP dan buka Terminal di folder unduhan. Untuk mengganti versi lama dengan versi 0.1.1, jalankan perintah ini, lalu ikuti langkah 3 dan 4.

```bash
gnome-extensions install --force ./calio-0.1.1-linux.shell-extension.zip
```

- Cek status dengan `gnome-extensions info calio@satheoooo`.
- Buka pengaturan dengan `gnome-extensions prefs calio@satheoooo`.
- Hapus ekstensi dengan `gnome-extensions uninstall calio@satheoooo`.

</details>

## Calio di GNOME

<img src="docs/screens/home.png" width="900" alt="Beranda Calio di GNOME dengan ringkasan sistem dan pemutar mini">

Arahkan penunjuk ke maskot di tengah bilah atas untuk membuka Beranda. Klik judul lagu untuk membuka pemutar, pilih **Fokus** untuk memulai timer atau sematkan panel agar tetap terbuka. Saat panel tertutup, judul lagu dan indikator pemutaran tetap terlihat di samping maskot.

Dibangun dengan GJS, St, Clutter dan Cairo, Calio memakai data lokal serta integrasi desktop melalui D-Bus. Bahasa Indonesia menjadi pilihan awal, dengan dukungan bahasa Inggris dan format tanggal sistem.

> **Prarilis 0.1.1.** Target saat ini GNOME Shell 50. Pengujian otomatis telah berjalan di sesi GNOME virtual. Kompatibilitas perangkat dan kestabilan penggunaan harian masih dalam tahap verifikasi.

> **Privasi** · [Riwayat Clipboard](#clipboard) aktif otomatis di RAM. Salinan sensitif tanpa penanda bisa ikut tersimpan. Untuk mematikannya, buka **Preferensi → Widget → Clipboard**.

## Fitur

Rincian berikut berlaku untuk ekstensi Linux. Untuk Windows dan macOS, lihat [Calio Desktop](#menggunakan-calio-desktop).

- **Maskot yang ekspresif.** Mata mengikuti penunjuk, berkedip, dan bereaksi terhadap musik, fokus, daya serta kondisi sistem.
- **Interaksi ringkas.** Hover untuk membuka, pin untuk mempertahankan tampilan, serta navigasi melalui gulir dan papan ketik.
- **Tampilan yang bisa disesuaikan.** Pilih bahan, transparansi, dan urutan tab. Biru Calio tetap menjadi warna utama. Aksen musik, kalender, dan timer bisa diganti ke Lavender, Mint, Peach, atau Gold. Mode hemat mempertahankan transparansi bahan dan mematikan blur.
- **Pemantauan sesuai kebutuhan.** Pembacaan sistem asinkron, riwayat grafik terbatas, pembaruan berbasis sinyal, serta mode hemat sumber daya.

| Tampilan | Fungsi |
| --- | --- |
| **Beranda** | Pemutar mini, dua notifikasi terbaru dan kalender bulanan di kanan sapaan. Klik judul lagu untuk membuka Musik atau gunakan tombol pemutar langsung di kartu |
| **Musik** | Kontrol MPRIS, pilihan pemutar, kaca sewarna sampul, album, tahun, posisi dan Karaoke |
| **Sistem** | Model prosesor, penggunaan per CPU logis, grafik CPU dan RAM, swap, penyimpanan root, suhu, GPU AMD dan waktu aktif |
| **Jaringan** | Wi-Fi atau Ethernet, sinyal, VPN, laju saat ini, puncak grafik dan total data per arah |
| **Baterai** | Persentase, pengisian, estimasi waktu, energi dalam Wh, daya dalam W, kesehatan dan profil daya. Tata letak mengikuti data yang tersedia |
| **Kalender** | Navigasi bulan, agenda dalam rentang yang dimuat GNOME dan akses kalender asli |
| **Fokus** | Sesi 25/5/15 menit, durasi khusus, jeda, lanjut, reset dan lewati |
| **Clipboard** | Perbesar gambar, salin atau langsung tempel teks, tautan, gambar dan referensi berkas. Cari, filter, sematkan atau hapus |
| **Notifikasi** | Pesan GNOME, jumlah, tindakan hapus dan Jangan Ganggu |
| **Pengaturan** | Kontrol cepat serta preferensi GTK4 dan Libadwaita dengan penyimpanan GSettings |

## Galeri

Tangkapan layar berikut diambil di komputer pengembang dalam sesi GNOME terpisah dengan wallpaper yang sama seperti desktop utama. Tab Sistem menampilkan pembacaan perangkat lokal. Contoh pengisian daya, notifikasi, lagu, lirik dan isi Clipboard memakai data uji.

**Panel ringkas** menampilkan lagu yang sedang diputar tanpa menutupi jendela kerja.

<img src="docs/screens/idle.png" width="960" alt="Sampul dan judul Ombak Pagi di kiri maskot, indikator pemutaran di kanan dan jam di ujung bilah atas">

**Sistem** menampilkan beban tiap CPU logis, memori, penyimpanan dan suhu.

<img src="docs/screens/system.png" width="900" alt="Grafik CPU dan RAM serta pembacaan 12 CPU logis pada komputer pengembang">

**Fokus** menampilkan sisa sesi dan jadwal istirahat berikutnya.

<img src="docs/screens/focus.png" width="900" alt="Timer fokus yang sedang berjalan dengan tombol jeda dan pilihan durasi">

<details>
<summary>Lihat tampilan Baterai dan Kalender</summary>

<img src="docs/screens/battery.png" width="900" alt="Contoh baterai saat mengisi daya, lengkap dengan estimasi waktu, kesehatan dan profil daya">

<img src="docs/screens/calendar.png" width="900" alt="Kalender bulanan dengan agenda hari ini dan pintasan ke kalender GNOME">

</details>

Lihat juga [riwayat dan pratinjau Clipboard](#clipboard) serta [pemutar dan lirik Karaoke](#lirik-musik).

## Mencoba dari kode sumber

Untuk Windows dan macOS, ikuti [build desktop](#build-desktop). Langkah di bawah berlaku untuk ekstensi Linux. [Lingkungan uji GNOME](docs/ENVIRONMENT.md) menggunakan GJS 1.88.0, GTK 4.22 dan Libadwaita 1.9.

Integrasi jaringan memakai NetworkManager, informasi daya memakai UPower, dan musik memakai pemutar MPRIS pada bus sesi yang sama. Sensor suhu, GPU, agenda serta kemampuan seek mengikuti dukungan perangkat dan layanan yang tersedia.

Alat pengembangan mencakup Git, Make, Bash, GJS, Python 3, GLib, D-Bus, `gnome-extensions`, `zip`, `unzip` dan Node.js untuk memeriksa sintaks. Modul GI yang dibutuhkan meliputi GTK 4, Libadwaita, Gio, GdkPixbuf, Soup 3, NetworkManager dan UPower. Uji tempel di `make smoke` juga memakai GTK 3. Siapkan melalui pengelola paket distribusi, lalu jalankan `make doctor` untuk memeriksa kebutuhan di komputer Anda. Editor dan agen AI tidak diperlukan.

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

### Memasang ekstensi GNOME dari kode sumber

Di direktori proyek, jalankan `make install`, lalu ikuti [langkah 3 dan 4 untuk Linux](#linux). Pemasang mencadangkan versi lama dan menampilkan lokasi cadangannya. Untuk memperbarui dari GitHub, jalankan `git pull --ff-only` sebelum `make install`.

Untuk menonaktifkan Calio dan mengeluarkannya dari direktori ekstensi, jalankan perintah berikut. Skrip menyimpan cadangan berkas dan mempertahankan preferensi.

```bash
gnome-extensions disable calio@satheoooo
make uninstall
```

Reset preferensi tersedia secara terpisah melalui `bash scripts/uninstall.sh --reset`.

## Clipboard

1. Letakkan kursor di aplikasi tujuan. Untuk berkas, buka folder tujuan.
2. Buka **Clipboard** di Calio. Pilih jenis item atau cari namanya.
3. Klik **ikon salin di kanan bawah kartu**. Calio menyalin item, menutup panel meski disematkan, lalu mencoba menempel di aplikasi asal.

**Hanya ingin menyalin?** Klik isi kartu atau pilih **Salin** di pratinjau gambar. Untuk gambar pada GNOME, klik waktu di bawah miniatur.

Kalau belum tertempel, periksa tujuan sebelum menekan **Ctrl+V** atau **⌘V** di Mac. Calio tidak bisa memastikan aplikasi menerima perintah. Jika fokus berubah, izin kurang atau aplikasi memakai pintasan khusus, gunakan menu **Tempel** aplikasi tersebut. Berkas perlu aplikasi yang menerima referensi berkas.

Di Mac, tempel otomatis bersifat opsional dan memerlukan izin **Accessibility** untuk Calio di **Privacy & Security**. Izin ini berbeda dari **Automation** untuk pemutar. Di Windows, aplikasi dengan hak akses lebih tinggi dapat menolak pintasan.

### Riwayat di GNOME

Calio menggunakan menu Tempel manual di terminal yang dikenali karena Ctrl+V dapat memiliki fungsi lain. Pilih **Clipboard** atau **Berkas**. Ikon kaca pembesar mencari teks dan nama berkas. Gunakan panah untuk berganti halaman.

<img src="docs/screens/clipboard.png" width="900" alt="Riwayat uji berisi catatan yang disematkan, tautan, gambar dan perintah dalam satu baris">

**Klik gambar untuk memperbesarnya.** Membuka pratinjau tidak mengubah isi Clipboard. Tekan **Esc** atau panah kembali untuk melihat daftar dengan filter yang sama.

<img src="docs/screens/clipboard-preview.png" width="900" alt="Pratinjau gambar lebar dengan tombol kembali dan salin">

- Calio mulai mencatat salinan baru saat aktif. Batas riwayat 24 item atau 8 MiB data sumber. Teks dan daftar berkas dibatasi 64 KiB per salinan, PNG atau JPEG 2 MiB. Berkas disimpan sebagai referensi lokasi. Calio tidak membuka isinya dan melewati tindakan potong yang dikenali.
- Sematkan item agar tetap di depan. Tombol sampah meminta konfirmasi untuk menghapus semua item tanpa sematan di kedua bagian. Untuk menghapus juga sematan, matikan riwayat. Menghapus riwayat Calio tidak mengosongkan clipboard sistem atau riwayat aplikasi lain.
- Calio menyimpan riwayat di memori selama sesi, tanpa menulisnya ke berkas atau mengirimnya ke jaringan. Mengunci layar, menonaktifkan ekstensi, menyembunyikan tab atau mematikan riwayat menghapus semua entri. Pilihan **Tab terakhir** melewati Clipboard agar isinya tidak muncul saat penunjuk lewat.

## Lirik musik

Putar lagu di Spotify atau pemutar lain yang menyediakan metadata MPRIS pada sesi yang sama. Buka **Musik** untuk melihat nama pemutar, judul, artis dan album. Sorot tombol untuk membaca fungsinya. Garis posisi setebal 3 px bisa digeser jika pemutar mendukungnya. Gradasi biru gelap mengikuti warna sampul saat tersedia.

<img src="docs/screens/music.png" width="900" alt="Pemutar dengan kaca hijau kebiruan mengikuti warna sampul uji">

Tekan **Karaoke** untuk melihat pemutar di kiri dan lirik di kanan, langsung di atas gradasi warna sampul. Lebarnya 960 px atau mengikuti pilihan yang lebih lebar, dibatasi ruang monitor. Tekan **Kembali** atau pindah tab untuk memulihkan lebar semula.

Di tampilan Karaoke, pilih **Aktifkan lirik** atau buka **Preferensi → Widget → Musik**. Saat aktif, Calio mengirim judul, artis, album dan durasi ke [LRCLIB](https://lrclib.net) untuk mencari lirik. Fitur ini mati secara bawaan. Membuka Karaoke saja tidak mengaktifkan pengiriman metadata. Tekan ikon mata dicoret untuk mematikan lirik daring.

**YouTube** · Saat lirik daring aktif, buka tab Musik. Calio mencoba mengenali judul dari metadata pemutar, menghapus keterangan video yang umum, lalu mencari di LRCLIB. Calio tidak mengirim URL video. Kecocokan otomatis berdasarkan judul memerlukan artis yang sama atau satu rekaman dengan durasi yang terpaut paling banyak tiga detik. Bila belum yakin, Calio menampilkan **Pratinjau lirik tidak tersedia**. Pilih **Versi lain** untuk memeriksa hasil secara manual.

Baris yang sedang dinyanyikan tampil putih tebal. Lirik bergulir otomatis mengikuti posisi lagu. Klik baris untuk melompat ke bagian itu jika pemutar mendukung perpindahan posisi. Gulir manual untuk membaca bagian lain. Bila waktu lirik atau posisi pemutar tidak tersedia, Calio menampilkan teks biasa.

Tekan ikon daftar **Versi lain** untuk memilih rekaman lain. Ikon mikrofon menandai versi dengan waktu. Ketersediaan lirik bergantung pada katalog dan metadata rekaman. Calio tidak membaca langsung lirik dari akun Spotify.

<img src="docs/screens/lyrics.png" width="960" alt="Karaoke Calio dengan sampul dan kontrol di kiri serta baris lirik uji tersinkron di kanan">

Sampul dan lirik di atas dibuat untuk pengujian lokal. Lihat juga [contoh gradasi dengan sampul jingga](docs/screens/lyrics-warm.png).

## Pengembangan

### Build desktop

Siapkan Git, Node.js 24, Rust stabil dan [prasyarat Tauri 2](https://v2.tauri.app/start/prerequisites/) pada OS tujuan. Windows memerlukan alat C++ MSVC dan WebView2. Di Mac, siapkan Xcode Command Line Tools. Dari direktori utama repo, jalankan perintah berikut.

```sh
cd apps/desktop
npm ci
npm run tauri -- dev
```

Hentikan mode pengembangan dengan **Ctrl+C** sebelum membuat installer. Jalankan perintah untuk OS Anda dari folder yang sama.

**Windows x64** menghasilkan EXE di `src-tauri/target/x86_64-pc-windows-msvc/release/bundle/nsis/`.

```powershell
npm run tauri -- build --target x86_64-pc-windows-msvc --bundles nsis
```

**macOS universal** menghasilkan DMG di `src-tauri/target/universal-apple-darwin/release/bundle/dmg/`.

```sh
rustup target add aarch64-apple-darwin x86_64-apple-darwin
npm run tauri -- build --target universal-apple-darwin --bundles dmg
```

Untuk membuat kedua paket sekaligus, jalankan [Calio Desktop](https://github.com/satheoooo/calio/actions/workflows/desktop.yml) melalui **Actions → Run workflow**. Unduh artefak `calio-windows` dan `calio-macos` setelah kedua pekerjaan berhasil. Penerbitan rilis dilakukan terpisah.

### Pengembangan GNOME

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
apps/desktop/  Aplikasi Windows dan macOS dengan Tauri, Rust dan React
extension/     Kode GJS, komponen, widget, layanan, skema dan aset
scripts/       Pemeriksaan, pengujian, pengemasan dan instalasi
tests/         Uji unit dan integrasi GNOME Shell
docs/          Desain, arsitektur, panduan dan hasil pengukuran
```

### Verifikasi dan performa

Pemeriksaan mencakup **40 uji unit**, sepuluh tab pada lebar 840 dan 320 px, input virtual, Clipboard, MPRIS dengan pemutar uji, notifikasi, timer lintas tab, 50 siklus buka-tutup dan tiga siklus pemulihan panel. Lirik, sampul dan salinan pada gambar menggunakan data buatan di sesi terpisah. Uji tampilan membandingkan warna di kedua sisi batas sel kalender, grafik dan cincin timer saat blur aktif.

Pada [pengukuran 30 Desember 2026](docs/BENCHMARK.md), RSS proses GNOME Shell virtual naik **2,08 MiB saat diam**, **9,52 MiB saat Sistem terbuka dengan blur** dan **15,40 MiB setelah 50 siklus buka-tutup** dibandingkan kondisi awal. Setelah Calio dimatikan, selisihnya masih 14,67 MiB. Sampel singkat ini mencakup Shell, driver dan cache dengan riwayat Clipboard kosong. Selisih tersebut belum menunjukkan pemakaian memori Calio secara terpisah.

Metode, sampel dan cakupan tersedia di [benchmark](docs/BENCHMARK.md), [performa](docs/PERFORMANCE.md) dan [catatan QA](docs/QA.md).

## Batasan dan privasi GNOME

- Dukungan saat ini terbatas pada GNOME 50 dan penempatan di monitor utama. Calio memakai beberapa API privat Shell yang perlu ditinjau saat versi GNOME berubah.
- Kalender membaca agenda pada rentang yang sudah dimuat GNOME. Timer bertahan saat berganti tab, tetapi berhenti saat ekstensi dinonaktifkan. Perubahan jam sistem dapat memengaruhi sisa waktu.
- MPRIS memerlukan pemutar pada bus sesi yang sama. Sesi pengujian terpisah memiliki bus sendiri.
- Sampul lokal mendukung PNG, JPEG dan WebP dengan batas sumber 2 MiB. Sampul untuk notch dan tab Musik dapat diminta melalui HTTPS dari `i.scdn.co`, `i.ytimg.com`, `i1.ytimg.com` atau `lh3.googleusercontent.com` sesuai metadata pemutar, termasuk saat island tertutup.
- Lirik daring bersifat opsional dan dicari saat tab Musik digunakan. Metadata lagu dikirim ke `lrclib.net` setelah diaktifkan. Hasil lagu terakhir disimpan sementara di memori, tanpa cache lirik di disk; mematikan opsi membatalkan permintaan yang berjalan.
- Calio tidak menyimpan isi notifikasi ke disk. Integrasi notifikasi mengikuti sesi Shell dan kondisi penguncian.
- Berkas instalasi sudah diverifikasi pada GNOME Shell 50.1. Pemutar nyata, multi-monitor, suspend dan penggunaan harian masih memerlukan verifikasi. Lihat rincian skenario pada [QA](docs/QA.md).

## Dokumentasi

| Panduan | Isi |
| --- | --- |
| [Pengujian](docs/TESTING.md) | Tutorial pemula, checklist dan pemulihan desktop |
| [Pemecahan masalah](docs/TROUBLESHOOTING.md) | Dependensi, sesi uji, sensor dan media |
| [Perawatan](docs/MAINTENANCE.md) | Pemeriksaan rutin, pengujian lintas platform, rilis dan pemulihan versi |
| [Pengembangan](docs/DEVELOPMENT.md) | Arsitektur, kepemilikan sumber daya dan penambahan widget |
| [Windows, macOS dan Linux](docs/RENCANA-PLATFORM.md) | Dukungan fitur, modul bersama dan rilis tiap OS |
| [Desain](docs/DESIGN.md) | Maskot, warna, material kaca dan gerak |
| [Lingkungan](docs/ENVIRONMENT.md) | Konteks perangkat serta versi saat pengujian |
| [Riwayat perubahan](CHANGELOG.md) | Perubahan tiap versi |

## Kontribusi

Laporan bug dan pull request diterima melalui [GitHub](https://github.com/satheoooo/calio). Sertakan versi Calio, OS, arsitektur, langkah reproduksi dan log yang relevan. Di Linux, tambahkan versi GNOME, distribusi dan jenis sesi. Hapus isi notifikasi, nama jaringan dan informasi pribadi sebelum membagikannya.

Untuk perubahan desktop, jalankan `npm run build` di `apps/desktop/` dan periksa paket pada OS sasaran. Untuk ekstensi GNOME, jalankan `make test check`. Untuk perubahan perilaku Shell, jalankan juga `make smoke` dan catat skenario yang diverifikasi.

## Lisensi

Calio tersedia di bawah [GNU General Public License v3.0 atau versi berikutnya](LICENSE).
