#!/usr/bin/env bash
cat <<'HELP'
Perintah Calio
  make doctor      Periksa komputer dan prasyarat
  make dev         Buka GNOME uji di jendela Wayland terpisah
  make smoke       Jalankan uji integrasi dengan monitor virtual
  make test        Uji perhitungan dan layanan GJS
  make check       Periksa kode, skema, aset dan versi
  make logs        Baca catatan sesi terakhir
  make benchmark   Ukur Shell uji dengan dan tanpa Calio
  make package     Buat ZIP di dist/
  make install     Pasang untuk pengguna ini dengan cadangan
  make uninstall   Keluarkan Calio dari folder ekstensi, simpan preferensi
  make help        Tampilkan bantuan ini
HELP
