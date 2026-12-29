# Kebutuhan lingkungan dan mesin uji

## Menyiapkan komputer Anda

Panduan ini khusus untuk ekstensi Linux dengan GNOME Shell **50**. Sesi interaktif `make dev` membutuhkan Wayland dan helper `mutter-devkit` yang sesuai versi Mutter. `make smoke` menggunakan monitor virtual tanpa jendela devkit. Untuk Windows dan macOS, lihat [instalasi](../README.md#instalasi) dan [build desktop](../README.md#build-desktop).

Unduh proyek mengikuti [panduan pengujian](TESTING.md), lalu jalankan `make doctor` dari folder hasil clone. Gunakan terminal dan editor pilihan Anda; lokasi folder proyek bebas.

| Kebutuhan | Kegunaan |
| --- | --- |
| Git, Make, Bash, Python 3, GLib, zip dan unzip | Mengambil sumber, memvalidasi, mengemas dan memasang ekstensi |
| GNOME Shell 50, GJS, D-Bus dan gnome-extensions | Runtime ekstensi dan sesi pengujian |
| Node.js | Pemeriksaan sintaks melalui `make check` |
| GI GTK 4, Libadwaita, Gio, GdkPixbuf dan Soup 3 | Preferensi, I/O dan sampul media |
| GI NetworkManager dan UPower | Integrasi jaringan dan daya |
| mutter-devkit | Opsional, membuka jendela GNOME lewat `make dev` |
| xterm | Opsional, terminal otomatis di sesi devkit |

Nama paket mengikuti distribusi. Cari kebutuhan yang ditandai belum tersedia oleh `make doctor` lewat pengelola paket. Sensor suhu dan GPU, baterai fisik, agenda serta pemutar MPRIS menentukan data yang dapat ditampilkan; spesifikasi mesin uji di bawah bukan persyaratan minimum.

## Catatan mesin uji

Catatan berikut mendokumentasikan pengujian pada 28 Desember 2026 agar hasil QA dan benchmark dapat dibandingkan. Dukungan distribusi lain belum diverifikasi.

- Ubuntu 26.04.1 LTS x86_64, ubuntu:GNOME, Wayland. GNOME Shell 50.1, Mutter 50.1 (ABI 18), GJS 1.88.0, GTK 4.22.4 dan Adwaita 1.9.1. GI untuk NetworkManager 1.54 dan UPower 1.91 tersedia.
- Satu monitor 1920 × 1080, 60 Hz, skala 125%, teks 1,0. Ryzen 5 5500U, 6 inti dan 12 utas, Radeon Lucienne. Sensor k10temp, amdgpu dan gpu_busy_percent card1 terdeteksi.
- RAM terlihat 6,6 GiB, tersedia sekitar 1,3 GiB saat inspeksi. Swap terpakai 2,3 dari 6,2 GiB. Partisi proyek 468 GiB, sekitar 336 GiB bebas.
- Ekstensi aktif mencakup Clipboard Indicator, Monitor dari astraext, Dash to Dock, DING, Snapd Prompting dan Search Provider, Tiling Assistant, Ubuntu AppIndicators, Web Search Provider, Light Style dan User Themes. Monitor dapat menduplikasi metrik. Periksa kontras tema panel. Blur My Shell, Just Perfection dan Media Controller juga terpasang tetapi tidak aktif saat diperiksa. Tidak ada ekstensi yang diubah.
- Bash, Make, GLib, gresource, gsettings, gdbus, dbus-run-session, gnome-extensions, Python 3, Node.js, zip dan unzip tersedia. Shell menawarkan --devkit, --headless dan --virtual-monitor. Helper devkit tidak tersedia saat inventaris awal, lalu terdeteksi pada pemeriksaan ulang. Lihat [QA](QA.md) untuk cakupan uji devkit. Pada Ubuntu, paket yang teridentifikasi untuk helper adalah mutter-dev-bin.
- Sumber JS dilihat dari libshell-18.so. API privat panel, sumber kalender, messageTray, brightnessManager dan screenshotUI perlu diuji ulang jika Shell diperbarui. Dukungan metadata sengaja dibatasi ke versi 50.
