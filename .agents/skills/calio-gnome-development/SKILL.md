---
name: calio-gnome-development
description: Gunakan saat mengubah panel, widget, layanan GJS, atau uji sesi terpisah Calio pada GNOME Shell 50.
---

# Calio di GNOME

- Periksa versi dengan `make doctor`. Cocokkan API privat dengan sumber lokal melalui `gresource list /usr/lib/gnome-shell/libshell-18.so` lalu `gresource extract`. Periksa ulang ketika Mutter berubah.
- Gunakan modul ES, kelas ekstensi tanpa efek saat impor, St dan Clutter di Shell. Batasi Gtk dan Adw pada prefs.js. Hindari CSS browser. Render Cairo dalam satuan logis dan bebaskan konteks pada akhir repaint.
- Buat satu pemilik untuk tiap sinyal, sumber GLib, aktor tambahan dan Gio.Cancellable. Lepaskan saat tab ditutup atau disable. Jangan mengubah struktur menu tanggal bawaan secara permanen. Hindari kueri sinkron dan angka nol untuk sensor yang hilang.
- Uji `make test check package`, lalu buka sesi terisolasi dengan `make dev`. Periksa log, urutan sembilan tab, pengalihan cepat, animasi nonaktif dan pemulihan jam saat ekstensi dimatikan. Jangan menguji dengan me-restart sesi utama.
- Rujukan [GJS 50](https://gjs.guide/extensions/upgrading/gnome-shell-50.html), [Shell](https://gnome.pages.gitlab.gnome.org/gnome-shell/shell/), [MPRIS](https://specifications.freedesktop.org/mpris-spec/latest/), [proc](https://docs.kernel.org/filesystems/proc.html).
