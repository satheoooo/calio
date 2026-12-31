# Mengembangkan Calio

Buka folder hasil clone di editor pilihan Anda dan jalankan perintah dari terminal pada folder yang berisi `Makefile`. Ikuti [panduan pengujian](TESTING.md) untuk kebutuhan alat dan cara mengunduh sumber. Jalankan `make help`, `make doctor`, `make test`, `make check` dan `make smoke`. Untuk melihat perubahan secara langsung, tutup jendela uji dan ulangi `make dev`. Modul ES dicache selama proses Shell hidup.

Untuk pemeriksaan rutin, rilis dan pemulihan versi, lihat [Perawatan Calio](MAINTENANCE.md).

## Alur kode GNOME

|Lokasi|Tanggung jawab|
|---|---|
|extension/extension.js|enable dan disable, ambang peringatan, waktu, orkestrasi layanan|
|core/model.js|Hitungan murni, urutan tab, timer berbasis tenggat dan antrean|
|core/scope.js|Kepemilikan sinyal, timeout bernama dan pembatalan Gio|
|core/language.js|Pemilihan bahasa Indonesia, Inggris dan format lokal|
|services/monitor.js|Pembacaan asinkron proc, sys, kapasitas root, NetworkManager dan UPower|
|services/media.js|Penemuan nama MPRIS, properti, Seeked, kontrol dan sampul|
|services/clipboard.js, core/clips.js|Sinyal perubahan clipboard, transfer terbatas, filter format, pratinjau dan riwayat dalam memori|
|services/lyrics.js, core/lyrics.js|Permintaan LRCLIB opsional, pembatalan, versi alternatif, parser LRC dan pencarian baris aktif|
|widgets/lyrics.js|Tampilan Karaoke, penyorotan baris, gulir otomatis dan navigasi lirik bertanda waktu. Daftar memuat hingga 180 baris sekaligus dan bergeser mengikuti posisi lagu.|
|components/island.js|Notch tengah, penempatan menu tanggal, navigasi, fokus, sematan, area gulir dan peringatan|
|components/ui.js, glass.js, drawing.js|Kontrol St, efek Shell, maskot dan grafik Cairo|
|widgets/home.js|Beranda, pemutar mini, notifikasi terbaru, kalender ringkas dan pintasan|
|widgets/status.js|Sistem, jaringan dan baterai|
|widgets/tools.js|Kalender dan pembacaan agenda GNOME, fokus, notifikasi dan pengaturan|
|widgets/music.js, clipboard.js|Pemutar musik dan riwayat salinan|
|prefs.js, schemas/|Jendela GTK4 dan Adwaita, batas setelan dan default|
|scripts/, tests/|Perintah Bash, validasi Python, perhitungan GJS dan penggerak Shell privat|

Bus sesi mengirim perubahan pemutar. Bus sistem menyediakan kondisi daya dan koneksi. Monitor membatalkan pekerjaan lama ketika tab berganti. Pemilik halaman dilepas sebelum isinya dihancurkan. Panggil `scope.on` untuk sumber yang hidup lebih lama dari tampilan. Gunakan `scope.after` untuk penjadwalan satu kali, periksa `scope.dead` setelah operasi asinkron. Jangan gunakan perintah shell atau I/O sinkron dari ekstensi.

## Alur kode desktop

Di `apps/desktop/src/`, `main.tsx` merangkai tab dan menjalankan timer. `usePanel.ts` mengatur ukuran jendela, fokus, hover, sematan dan perintah dari tray. `data.ts` membaca preferensi dan data dari Tauri. Pertahankan `useHistory` di tingkat aplikasi agar riwayat tetap diperbarui ketika tab Clipboard tertutup.

`Clipboard.tsx` menangani pencarian, pratinjau dan tindakan pada salinan. `Music.tsx` menangani pemutar dan lirik. Widget lain ada di `Widgets.tsx`. Perintah native terdaftar di `apps/desktop/src-tauri/src/main.rs`. Untuk perubahan kontrak data, cocokkan parameter dan respons Rust dengan pemanggil TypeScript.

## Mengubah fitur GNOME

1. Untuk widget baru, tambahkan ID dan terjemahan ke tabs di model, daftar tabs serta pilihan start dan last di XML, SVG di assets/icons dan registrasi di views. Perbarui validator, teks bantuan dan pengujian urutan.
2. Fungsi widget menerima app, body dan scope. Buat aktor satu kali. Kembalikan fungsi untuk mengubah properti saat layanan menerbitkan update. Batasi timer pada masa hidup halaman.
3. Ubah prioritas ekspresi di model dan bentuk mata atau ornamen pada mascot di drawing.js. Sesuaikan waktu lewat move dan preferensi speed. Periksa tampilan 26 dan 68 px.
4. Untuk menambah setelan, tentukan tipe, range atau choices, summary Indonesia dan description Inggris di skema. Masukkan kunci ke kelompok prefs.js. Uji nilai batas dan reset dengan backend memori.
5. Jalankan ulang pengujian lalu `make package`. Validator memilih berkas runtime dari grafik impor lokal. Skrip pengujian hanya disisipkan ke salinan temporer saat smoke atau benchmark.

Gunakan [panduan GJS](https://gjs.guide/extensions/), [referensi GLib dan Gio](https://docs.gtk.org/), [UPower](https://upower.freedesktop.org/docs/Device.html) dan [NetworkManager](https://networkmanager.dev/docs/libnm/latest/). Jika antarmuka privat Shell berubah, cocokkan dengan sumber lokal melalui gresource sebelum memperluas shell-version.
