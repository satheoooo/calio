# Catatan uji 0.1.0

Pengujian 29 Desember 2026 pada GNOME Shell 50.1. Lingkungan uji memakai Wayland headless 1280 × 800 dan bus privat. Penggerak di tests/integration/driver.js hanya disisipkan pada salinan uji. Data pemantauan berasal dari mesin lokal. Gambar pada panduan berasal dari sesi virtual dan dapat berbeda dari tampilan tema Ubuntu sehari-hari.

## Hasil

|Pemeriksaan|Hasil dan cakupan|
|---|---|
|make doctor|GNOME 50.1, GJS 1.88.0, GI, perkakas, metadata dan helper devkit terdeteksi pada pemeriksaan ulang. Bus desktop utama tidak dapat dibaca dari sandbox.|
|make test|26 uji GJS lulus. Delta CPU, perubahan ID CPU logis, sampel rusak, RAM, swap, penyimpanan, laju jaringan, reset dan pergantian antarmuka, daya, sensor hilang, waktu, kalender, ekspresi, histeresis, antrean, setelan, media kosong, parser LRC, pencarian baris lirik dan pembersihan.|
|make check|Sintaks modul, skrip Bash, jalur impor lokal, resource Shell, aset, versi, skema dan aturan statis siklus hidup lulus. Pemeriksaan statis hanya menyaring beberapa pola.|
|make smoke|Pemeriksaan ulang notch menghasilkan CALIO MONITOR PASS, CALIO INPUT PASS, CALIO NOTIFICATIONS PASS dan CALIO PASS. Mount menunggu monitor tersedia. Semua sembilan tab tampil dan berada dalam batas monitor virtual. Diuji melalui API Clutter dengan penunjuk dan papan ketik virtual.|
|Interaksi|Hover, bergerak ke isi, keluar, klik cepat pada kepala, pin, gulir, panah kanan setelah fokus navigasi, Escape dan klik luar lulus. Tiga kali disable/enable melalui metode ekstensi memulihkan jam, gaya, efek, induk dan urutan menu tanggal pada panel. Notch berada di tengah dan menu tanggal di kanan saat aktif. Uji 50 buka-tutup cepat mencakup tab bergantian.|
|Media|Pemutar D-Bus buatan di bus privat merespons Position, PlayPause dan SetPosition. Sampul PNG lokal didekode, penghapusan pemutar mengembalikan keadaan kosong. Tidak ada audio yang diputar.|
|Notch ringkas|CALIO NOTCH MEDIA PASS. Judul panjang diperbarui saat tertutup dan dibatasi lebarnya; indikator memanjang hingga 80 px, bergerak saat bermain, lalu berhenti saat jeda. Judul dan nama aksesibel dibersihkan saat pemutar ditutup. Ukuran trigger ringkas diperiksa dan tiga siklus pemulihan panel lulus tanpa galat pembersihan.|
|Lirik|CALIO LYRICS PASS memakai server HTTP loopback dan teks buatan. Opsi mati secara bawaan, metadata kueri, baris aktif dan seek, versi alternatif, teks biasa, hasil kosong, instrumental, MIME salah, batas respons 512 KiB, Retry-After dan pembatalan permintaan diperiksa. Tidak ada permintaan ke katalog lagu nyata.|
|Karaoke|CALIO KARAOKE PASS. Sampul dan informasi berdampingan pada pemutar biasa; tombol Karaoke membuka lirik di kanan dengan lebar dalam batas monitor 1280 px. Gulir lirik panjang tidak berpindah tab. Tombol Kembali dan pergantian tab memulihkan ukuran. Membuka Karaoke tidak mengaktifkan lirik daring secara otomatis. Tangkapan layar dua kolom diperiksa.|
|Artefak kaca|CALIO BACKDROP PASS dan CALIO GLASS PASS. Pada bidang biru, penggerak menyorot dan meninggalkan tanggal 16 tiga kali. Selisih tiap kanal RGB di dua sisi batas sel, grafik CPU dan RAM serta sudut cincin timer dibatasi hingga 3 dari 255. Uji kalender gagal pada kode lama. Menggambar ulang permukaan saat konten berubah membuat uji lulus dengan blur tetap aktif. Pemeriksaan sampel piksel ini tidak mencakup semua latar, driver atau skala layar.|
|Sistem|Dua sampel menghasilkan penggunaan per CPU logis. Lebar kedua grafik dan sel CPU diperiksa. Data uji 32 CPU memastikan hanya 12 yang tersibuk ditampilkan. Kesembilan tab diuji lagi pada lebar 320 px dengan bahasa Inggris dan mode hemat. Menu tab tambahan muat di layar.|
|Kalender dan pesan|Tanggal agenda berubah saat tanggal 16 dipilih dan latar tetap rata setelah klik. Tombol membuka kalender asli GNOME. Pesan panjang tampil di beberapa baris dan dapat ditutup. Tombol Jangan Ganggu mengubah show-banners dan mengembalikan setelan dalam sesi terpisah.|
|Fokus dan pengaturan|Timer pendek di pengujian selesai setelah pindah tab. Peringatan muncul setelah tutup. Mode hemat, pengurangan gerak, Inggris, lebar 320 dan menu tambahan terdeteksi. Jendela preferensi bernama Calio terbuka.|
|Visual|Tangkapan layar jam, beranda, sistem, baterai, musik kosong, kalender, fokus, notifikasi dan pengaturan diperiksa. Wi-Fi nyata dan laju muncul pada pemeriksaan awal, gambar jaringan tidak disertakan demi privasi.|
|make benchmark|Tujuh tahap, enam sampel setiap tahap. Lihat [hasil](BENCHMARK.md).|
|make package|Arsip teruji dengan unzip, struktur root, UUID dan daftar isi diperiksa.|
|Panduan HTML|Dibuka lokal di Brave. 12 butir, 11 tombol salin, centang bertahan setelah muat ulang, reset bekerja. Tampilan 360 px tidak melebar. Izin clipboard bergantung peramban.|

## Kegagalan yang diperbaiki

- Saat menonaktifkan Calio dari tab jaringan, metode disconnect pada NM.Device bertabrakan dengan pelepasan sinyal. Scope sekarang memakai GObject.signal_handler_disconnect untuk GObject. Log uji menolak kesalahan pembersihan.
- Saat keluar dari Overview, wadah peringatan kosong menutupi jam. Shell mengatur ulang aktor dengan trackFullscreen. Calio kini mengelola visibilitas sendiri dan memeriksa jam sebelum uji interaksi.
- Penanda tab bergeser ke tengah dan permukaan kaca tidak terbaca dengan benar. Perataan indikator serta penyusunan CSS inline diperbaiki dan gambar diambil ulang.
- Gaya panel sementara berubah ketika startup selesai. Kaca dipasang setelah startup-complete. Perbandingan dilakukan pada panel stabil sebelum dan sesudah disable.
- Gulir pada isi ditangani ScrollView sebelum navigasi menerima peristiwa. Kini gulir ditangkap saat panel terbuka dan diteruskan untuk isi panjang.
- Satu pengujian awal dengan perangkat virtual baru belum menggerakkan penunjuk dari lokasi awal. Penggerak mengarah ke ruang kosong sebelum menguji bagian tengah. Pekerjaan maskot juga dihentikan ketika aktor dihancurkan.

## Batas dan cara melanjutkan

- Log verifikasi devkit sebelumnya memuat `CALIO NOTCH DEV PASS true true`: notch terpasang di tengah dan menu tanggal di kanan. Sesi itu ditutup dengan timeout; penutupan lewat jendela dan terminal xterm otomatis belum diverifikasi ulang. `make smoke` lulus pada pemeriksaan ulang.
- Build dengan perbaikan latar dan rincian Sistem diperiksa di devkit selama 18 detik. Log memuat `Calio enabled` tanpa JS ERROR atau galat cleanup. Batas waktu menghentikan sesi secara otomatis. Pengujian klik dan piksel berlangsung di monitor virtual.
- Belum diuji di desktop utama, termasuk pemasangan, pencopotan, pemulihan cadangan, setelan lintas login dan konflik ekstensi lain. Skrip instalasi dan pencopotan hanya diperiksa sintaks dan alurnya.
- Belum diuji secara fisik pada 125%, beberapa monitor, wallpaper foto terang/gelap, jendela maksimum, layar penuh, suspend, penguncian, cabut-pasang daya, perpindahan jaringan, VPN nyata atau perangkat tanpa baterai. Verifikasi gerak mata halus, kedip ganda, semua ekspresi, tombol pin dan tooltip secara visual.
- Belum diuji Spotify, VLC, Firefox, Chromium, banyak pemutar sekaligus, sampul daring, seek yang ditolak, perpindahan trek nyata, penghapusan banyak notifikasi, pesan dari aplikasi lain, agenda pribadi dan seluruh jenis peringatan perangkat. Ikuti [daftar uji](TESTING.md).
- GNOME uji mencatat peringatan PipeWire, portal, fitur eksperimen Mutter dan introspeksi GI NM serta Adwaita. Saat bus berakhir, klien dapat mencatat putus koneksi. Tidak ada JS ERROR, CALIO FAIL atau galat cleanup dalam uji terakhir.
- Uji enam detik per keadaan belum cukup untuk menentukan kebocoran jangka panjang. Jalankan beberapa putaran dan sesi kerja yang lebih panjang sebelum mengganti indikator lama.
