# Lingkungan yang diperiksa

28 Desember 2026, direktori `/home/satheo/dev/Calio`. Linux membedakan huruf besar dan kecil. Folder awal kosong, Git diinisialisasi pada cabang main. Perintah agy tersedia.

- Ubuntu 26.04.1 LTS x86_64, ubuntu:GNOME, Wayland. GNOME Shell 50.1, Mutter 50.1 (ABI 18), GJS 1.88.0, GTK 4.22.4 dan Adwaita 1.9.1. GI untuk NetworkManager 1.54 dan UPower 1.91 tersedia.
- Satu monitor 1920 × 1080, 60 Hz, skala 125%, teks 1,0. Ryzen 5 5500U, 6 inti dan 12 utas, Radeon Lucienne. Sensor k10temp, amdgpu dan gpu_busy_percent card1 terdeteksi.
- RAM terlihat 6,6 GiB, tersedia sekitar 1,3 GiB saat inspeksi. Swap terpakai 2,3 dari 6,2 GiB. Partisi proyek 468 GiB, sekitar 336 GiB bebas.
- Ekstensi aktif mencakup Clipboard Indicator, Monitor dari astraext, Dash to Dock, DING, Snapd Prompting dan Search Provider, Tiling Assistant, Ubuntu AppIndicators, Web Search Provider, Light Style dan User Themes. Monitor dapat menduplikasi metrik. Periksa kontras tema panel. Blur My Shell, Just Perfection dan Media Controller juga terpasang tetapi tidak aktif saat diperiksa. Tidak ada ekstensi yang diubah.
- Bash, Make, GLib, gresource, gsettings, gdbus, dbus-run-session, gnome-extensions, Python 3, zip dan unzip tersedia. Shell menawarkan --devkit, --headless dan --virtual-monitor. Helper /usr/libexec/mutter-devkit belum terpasang. Untuk jendela uji Ubuntu, paket terkecil yang teridentifikasi dari apt-cache adalah mutter-dev-bin. Tidak diperlukan untuk menjalankan ekstensi. Pemasangan paket sistem merupakan keputusan terpisah.
- Sumber JS dilihat dari libshell-18.so. API privat panel, sumber kalender, messageTray, brightnessManager dan screenshotUI perlu diuji ulang jika Shell diperbarui. Dukungan metadata sengaja dibatasi ke versi 50.
