# Catatan uji Calio

## 30 Desember 2026 · Refactor panel dan Clipboard

- **GNOME Shell 50.1** — 39 uji unit, pemeriksaan statis, pembuatan ZIP dan `make smoke` lulus. Tiga uji tambahan mencakup kembalinya timer dari jeda panjang, format durasi dan deduplikasi gambar. Sesi `make dev` juga mencapai `Calio enabled`.
- **Desktop** — Build TypeScript dan Vite lulus. Dengan simulasi Tauri di Brave lokal, kedua build menghasilkan urutan ukuran jendela yang sama. Pengujian mencakup sepuluh tab, buka lewat tray, hover, Esc, Karaoke, pencarian, sematan dan tempel ke tujuan simulasi. Pemasang Windows dan macOS belum diuji ulang.

## 30 Desember 2026 · GNOME 0.1.1 dan Desktop 0.2.0

- **GNOME Shell 50.1 di Wayland** · 36 uji unit dan pemeriksaan paket lulus. Sesi virtual 1280 × 800 menguji sepuluh tab, perpindahan bahan, blur saat latar bergerak, input, siklus buka-tutup dan pemulihan panel.
- **Clipboard** · Dua aplikasi uji terpisah menerima teks di Gtk.Entry GTK 4 dan tautan di Gtk.TextView GTK 3. Uji GTK 4 dimulai dari pencarian riwayat. Penerima juga membandingkan MIME dan SHA-256 PNG, URI dan daftar berkas GNOME saat menerima pintasan. Perubahan clipboard selama jeda membatalkan pengiriman. Pengujian memakai data buatan tanpa memindahkan berkas.
- **Musik** · Pemutar MPRIS dan respons LRCLIB lokal menguji garis posisi 3 px, perpindahan tampilan, pergantian sampul, sorotan lirik, gulir manual, seek dan kesalahan layanan. Tidak ada pemutaran audio atau permintaan ke akun Spotify.
- **Desktop** · [Build native](https://github.com/satheoooo/calio/actions/runs/52666213985) menghasilkan aplikasi Windows x64 dan macOS universal. Uji antarmuka di Chromium memakai respons buatan untuk panggilan native dan lirik. Pemeriksaan mencakup sepuluh tab, kontrol putar, pindah lagu, seek dari lirik, filter keempat jenis salinan, pratinjau dan kedua cabang tempel.
- **Batas pengujian** · Instalasi dan pintasan di aplikasi Windows atau Mac fisik, X11, layanan musik langsung, dan pengelola berkas nyata belum diuji. Aplikasi tujuan menentukan apakah pintasan diterima.

## Arsip 0.1.0

Pengujian 29 Desember 2026 pada GNOME Shell 50.1. Lingkungan uji memakai Wayland headless 1280 × 800 dan bus privat. Penggerak di tests/integration/driver.js hanya disisipkan pada salinan uji. Data pemantauan berasal dari mesin lokal. Gambar pada panduan berasal dari sesi virtual dan dapat berbeda dari tampilan tema Ubuntu sehari-hari.

## Hasil

|Pemeriksaan|Hasil dan cakupan|
|---|---|
|make doctor|GNOME 50.1, GJS 1.88.0, GI, perkakas, metadata dan helper devkit terdeteksi pada pemeriksaan ulang. Bus desktop utama tidak dapat dibaca dari sandbox.|
|make test|33 uji GJS lulus. Mencakup sampel dan sensor sistem, jaringan, daya, waktu, kalender, ekspresi, antrean, setelan, media, parser LRC, warna sampul, format Clipboard, penanda sensitif, deduplikasi, batas jumlah dan ukuran serta pembersihan.|
|make check|Sintaks modul, skrip Bash, jalur impor lokal, resource Shell, aset, versi, skema dan aturan statis siklus hidup lulus. Pemeriksaan statis hanya menyaring beberapa pola.|
|make smoke|CALIO MONITOR PASS, CALIO INPUT PASS, CALIO NOTIFICATIONS PASS dan CALIO PASS. Mount menunggu monitor tersedia. Sepuluh tab tampil pada lebar 840 px dalam batas monitor virtual. Penggerak memakai penunjuk dan papan ketik virtual serta sinyal tombol St.|
|Interaksi|Hover, bergerak ke isi, keluar, klik cepat pada kepala, pin, gulir, panah kanan setelah fokus navigasi, Escape dan klik luar lulus. Tiga kali disable/enable melalui metode ekstensi memulihkan jam, gaya, efek, induk dan urutan menu tanggal pada panel. Notch berada di tengah dan menu tanggal di kanan saat aktif. Uji 50 buka-tutup cepat mencakup tab bergantian.|
|Media|Pemutar D-Bus buatan merespons Position, PlayPause dan SetPosition. Sampul PNG jingga memberi warna hangat. Saat URL dihapus, kaca kembali ke setelan awal. Sampul kedua memberi warna hijau kebiruan. Menutup pemutar mengembalikan keadaan kosong. Tidak ada audio yang diputar.|
|Clipboard|CALIO CLIPBOARD PASS. Data buatan melalui St.Clipboard pada bus privat. Salinan masuk dari tab lain. Uji menolak teks 65.537 byte, potong berkas dan PNG palsu. Salin ulang tautan, referensi berkas dan PNG berhasil tanpa duplikasi. Miniatur dan pratinjau besar mempertahankan rasio 3:1. Membuka gambar mempertahankan tautan di Clipboard. Esc kembali ke daftar dan filter tetap aktif saat salinan lain masuk.|
|Beranda dan Baterai|CALIO DASHBOARD PASS. Notifikasi uji muncul di kartu, tanggal hari ini ada di kanan, dan tombol jeda serta putar mengendalikan pemutar MPRIS buatan. Pintasan lagu membuka pemutar. Baterai diuji dengan kondisi penuh, data pengisian buatan dan tanpa baterai. Saat sensor hilang, kolomnya disembunyikan.|
|Notch ringkas|CALIO NOTCH MEDIA PASS. Judul panjang diperbarui saat tertutup dan dibatasi lebarnya; indikator memanjang hingga 80 px, bergerak saat bermain, lalu berhenti saat jeda. Judul dan nama aksesibel dibersihkan saat pemutar ditutup. Dua tangkapan area indikator berjarak 240 ms dibandingkan saat mode hemat aktif dan dekorasi mati. Ukuran trigger ringkas diperiksa dan tiga siklus pemulihan panel lulus tanpa galat pembersihan.|
|Lirik|CALIO LYRICS PASS memakai server HTTP loopback dan teks buatan. Opsi mati secara bawaan, metadata kueri, baris aktif dan seek, versi alternatif, teks biasa, hasil kosong, instrumental, MIME salah, batas respons 512 KiB, Retry-After dan pembatalan permintaan diperiksa. Tidak ada permintaan ke katalog lagu nyata.|
|Karaoke|CALIO KARAOKE PASS. Aktivasi daring melalui tombol, perataan baris aktif setelah seek, klik baris, gulir manual, kembali otomatis setelah empat detik dan penggantian sampul diuji. Pemutar tanpa seek menampilkan lirik sinkron sebagai label. Mengubah sampul saja tidak mengirim permintaan lirik tambahan. Tombol Kembali dan pergantian tab memulihkan ukuran. Membuka Karaoke tidak mengaktifkan lirik daring.|
|Artefak kaca|CALIO BACKDROP PASS dan CALIO GLASS PASS. Pada bidang biru, penggerak menyorot dan meninggalkan tanggal 16 tiga kali. Selisih tiap kanal RGB di dua sisi batas sel, grafik CPU dan RAM serta sudut cincin timer dibatasi hingga 3 dari 255. Uji kalender gagal pada kode lama. Menggambar ulang permukaan saat konten berubah membuat uji lulus dengan blur tetap aktif. Pemeriksaan sampel piksel ini tidak mencakup semua latar, driver atau skala layar.|
|Jendela bergerak|CALIO MOTION PASS. Sebuah aplikasi GTK pada Wayland menggambar ulang sebagian jendelanya sekitar 25 kali per detik. Penggerak mengamati sinyal damaged dan permintaan gambar ulang permukaan Calio. Klik di titik kosong dalam panel tidak mencapai aplikasi, lalu mencapai aplikasi di titik yang sama setelah panel ditutup. Uji ini tidak mengukur setiap piksel selama pemutaran video asli.|
|Pencarian judul video|Server lokal menerima satu pencarian untuk dua pembaruan metadata video yang sama. Judul dan artis cocok menampilkan hasil, sedangkan judul sama dengan artis berbeda dan tanpa durasi menampilkan status tidak tersedia.|
|Perpindahan tab|CALIO TABS PASS. Uji memeriksa warna di tepi atas kiri dan kanan terhadap bagian dalam panel. Versi sebelumnya gagal pada bahu kiri. Setelah sepuluh perpindahan cepat berselang 45 ms, setiap ikon disorot, dipilih lalu ditinggalkan. Pada latar putih, gambar dibandingkan dengan hasil gambar ulang penuh. Batas uji di bawah 128 piksel yang menggelap untuk memberi ruang bagi kedipan dan gerak ikon. Gambar dipotong sesudah render agar batas tangkapan tidak memengaruhi blur.|
|Pemulihan blur|Di atas pola garis hitam putih, selisih maksimum dan minimum kanal merah pada celah panel turun dari 81 saat blur mati menjadi 1 setelah dipulihkan. Uji mencakup pengembalian setelan dari objek GSettings kedua, mode hemat, radius nol, perubahan lebar dan pembukaan ulang setelah efek sengaja dilepas. Gejala sesekali setelah mengubah setelan di desktop utama belum direproduksi persis.|
|Sistem|Dua sampel menghasilkan penggunaan per CPU logis. Lebar kedua grafik dan sel CPU diperiksa. Data uji 32 CPU memastikan hanya 12 yang tersibuk ditampilkan. Sepuluh tab diuji lagi pada lebar 320 px dengan bahasa Inggris dan mode hemat. Menu tab tambahan muat di layar.|
|Kalender dan pesan|Tanggal agenda berubah saat tanggal 16 dipilih dan latar tetap rata setelah klik. Tombol membuka kalender asli GNOME. Pesan panjang tampil di beberapa baris dan dapat ditutup. Tombol Jangan Ganggu mengubah show-banners dan mengembalikan setelan dalam sesi terpisah.|
|Fokus dan pengaturan|Timer pendek di pengujian selesai setelah pindah tab. Peringatan muncul setelah tutup. Mode hemat, pengurangan gerak, Inggris, lebar 320 dan menu tambahan terdeteksi. Jendela preferensi bernama Calio terbuka.|
|Visual|Tangkapan layar jam, beranda, sistem, baterai, musik kosong, kalender, fokus, notifikasi dan pengaturan diperiksa. Wi-Fi nyata dan laju muncul pada pemeriksaan awal, gambar jaringan tidak disertakan demi privasi.|
|make benchmark|Tujuh tahap, enam sampel setiap tahap. Lihat [hasil](BENCHMARK.md).|
|make package|Arsip teruji dengan unzip, struktur root, UUID dan daftar isi diperiksa.|
|Panduan HTML|Brave dengan profil terpisah. 13 butir dan 11 tombol salin. Centang Clipboard bertahan setelah muat ulang dan penghitung kembali ke nol setelah reset. Lebar halaman 360 px pada viewport 360 px. Tombol salin tidak dijalankan pada sesi utama.|

## Pemeriksaan antarmuka

|Bagian|Hasil dan bukti|
|---|---|
|Navigasi|PASS · Sepuluh tujuan terdaftar. Tombol ikon memakai nama aksesibel, penanda fokus dan petunjuk saat disorot. Panah berpindah tab, tetapi tetap menggerakkan kursor ketika pencarian aktif. Escape menutup panel.|
|Riwayat|PASS · Filter teks, tautan, gambar, tampilan semua dan Berkas menampilkan item yang sesuai. Pencarian tidak membedakan huruf besar dan kecil. Tombol maju dan mundur mengganti halaman. Sematkan, lepas sematan, hapus gambar dan konfirmasi bersihkan menyisakan satu sematan.|
|Privasi|PASS · Matikan riwayat dari tab lalu aktifkan lagi menghasilkan daftar kosong. Menyembunyikan tab menghentikan layanan. Tiga siklus disable menghapus item. Tab terakhir melewati Clipboard. Penguncian fisik masih perlu diuji.|
|Keterbacaan|PASS · Pada 840 px, empat pratinjau tampil berdampingan. Lebar 320 px memuat satu pratinjau dengan teks panjang dalam batas kartu dan filter di baris kedua. Area isi 14 px, pratinjau 15 px dan lirik sinkron 23 px memakai font sistem.|
|Kontras panel|PASS · Rasio warna teks terhadap sampel piksel latar pada gambar uji mencapai 9,39∶1 untuk keterangan kartu Clipboard, 6,70∶1 pada segmen aktif, 6,74∶1 di Musik dan 11,09∶1 di Sistem. Pengaturan transparansi dan latar lain dapat mengubah hasil.|
|Kontras Karaoke|PASS · Pada sampel tangkapan layar [biru kehijauan](screens/lyrics.png) dan [jingga](screens/lyrics-warm.png), baris aktif 23 px tebal mencapai 8,39∶1 dan 11,24∶1. Baris tepat di atasnya mencapai 4,14∶1 dan 4,96∶1. Sampel diambil dari isi huruf dan latar pada ketinggian yang sama, di luar efek pudar tepi.|
|Kontras panduan|PASS · Pemeriksa statis mengasumsikan latar putih untuk enam peringatan. Brave memakai latar gelap #101119. Delapan sampel dari warna CSS terhitung, termasuk latar transparan, menghasilkan 9,41∶1 hingga 17,31∶1.|
|Susunan|PASS · Kalender dan Sistem memisahkan data utama dari rincian. Cincin timer tetap menjadi fokus. Kartu Clipboard selebar isi satu kolom menjaga posisi sematan, hapus dan salin. Ikon navigasi dan maskot konsisten antarhalaman.|
|Warna dan gerak|PASS · Gradasi mengikuti sampul hanya di Musik. Satu permukaan blur dipakai bersama oleh isi panel. Penanda tab menunjukkan perpindahan, indikator musik mengikuti status putar dan berhenti saat dijeda. Mode hemat dan pengurangan gerak diuji.|
|Isi dan sumber|PASS · Angka perangkat berasal dari sesi uji, sampul, lirik dan isi salinan memakai contoh lokal. Antarmuka menyediakan keadaan kosong dan nonaktif untuk Clipboard serta status pemuatan dan gangguan lirik.|

## Kegagalan yang diperbaiki

- Saat menonaktifkan Calio dari tab jaringan, metode disconnect pada NM.Device bertabrakan dengan pelepasan sinyal. Scope sekarang memakai GObject.signal_handler_disconnect untuk GObject. Log uji menolak kesalahan pembersihan.
- Saat keluar dari Overview, wadah peringatan kosong menutupi jam. Shell mengatur ulang aktor dengan trackFullscreen. Calio kini mengelola visibilitas sendiri dan memeriksa jam sebelum uji interaksi.
- Penanda tab bergeser ke tengah dan permukaan kaca tidak terbaca dengan benar. Perataan indikator serta penyusunan CSS inline diperbaiki dan gambar diambil ulang.
- Gaya panel sementara berubah ketika startup selesai. Kaca dipasang setelah startup-complete. Perbandingan dilakukan pada panel stabil sebelum dan sesudah disable.
- Gulir pada isi ditangani ScrollView sebelum navigasi menerima peristiwa. Kini gulir ditangkap saat panel terbuka dan diteruskan untuk isi panjang.
- Satu pengujian awal dengan perangkat virtual baru belum menggerakkan penunjuk dari lokasi awal. Penggerak mengarah ke ruang kosong sebelum menguji bagian tengah. Pekerjaan maskot juga dihentikan ketika aktor dihancurkan.

## Batas dan cara melanjutkan

- Log verifikasi devkit sebelumnya memuat `CALIO NOTCH DEV PASS true true`: notch terpasang di tengah dan menu tanggal di kanan. Sesi itu ditutup dengan timeout; penutupan lewat jendela dan terminal xterm otomatis belum diverifikasi ulang. `make smoke` lulus pada pemeriksaan ulang.
- Build dengan dasbor, lirik tanpa lapisan tambahan dan pratinjau gambar diperiksa di devkit selama 18 detik. Log memuat `Calio enabled` tanpa JS ERROR atau galat cleanup. Batas waktu menghentikan sesi secara otomatis. Pengujian klik dan piksel berlangsung di monitor virtual.
- Belum diuji di desktop utama, termasuk pemasangan, pencopotan, pemulihan cadangan, setelan lintas login dan konflik ekstensi lain. Skrip instalasi dan pencopotan hanya diperiksa sintaks dan alurnya.
- Belum diuji secara fisik pada 125%, beberapa monitor, wallpaper foto terang/gelap, jendela maksimum, layar penuh, suspend, penguncian, cabut-pasang daya, perpindahan jaringan, VPN nyata atau perangkat tanpa baterai. Verifikasi gerak mata halus, kedip ganda, semua ekspresi, tombol pin dan tooltip secara visual.
- Belum diuji Spotify, VLC, Firefox, Chromium, banyak pemutar sekaligus, sampul daring, seek yang ditolak, perpindahan trek nyata, penghapusan banyak notifikasi, pesan dari aplikasi lain, agenda pribadi dan seluruh jenis peringatan perangkat. Ikuti [daftar uji](TESTING.md).
- GNOME uji mencatat peringatan PipeWire, portal, fitur eksperimen Mutter dan introspeksi GI NM serta Adwaita. Saat bus berakhir, klien dapat mencatat putus koneksi. Tidak ada JS ERROR, CALIO FAIL atau galat cleanup dalam uji terakhir.
- Uji enam detik per keadaan belum cukup untuk menentukan kebocoran jangka panjang. Jalankan beberapa putaran dan sesi kerja yang lebih panjang sebelum mengganti indikator lama.
