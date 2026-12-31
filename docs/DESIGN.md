# Desain Calio

## Tata letak dan tindakan

- **Dahulukan kolom horizontal ketika isi panel padat.** Dengan ruang yang cukup, pengguna bisa membaca informasi yang berkaitan berdampingan tanpa mengecilkan huruf.
  <!-- 2026-12-29: "utamakan tampilannya horizontal aja kalo emang keramean. pastikan mudah dibaca dan font nya jelas" -->
- **Gunakan ikon untuk tindakan yang jelas, lengkap dengan nama aksesibel dan tooltip.** Teks di panel tetap ringkas dan fungsi tombol bisa dikenali lewat penunjuk atau pembaca layar.
  <!-- 2026-12-29: "jangan terlalu banyak teks, kalo bisa kasih ICON" -->

## Satu wajah sebagai titik perhatian

Saat tertutup, notch hitam bersudut bawah membulat menempatkan maskot putih 24 px di tengah, sampul 18 px dan judul musik di kiri, serta indikator pemutaran hingga 80 px di kanan. Judul panjang dipotong dengan elipsis. Lebar isi maksimum 256 px ditambah bantalan dan bahu, menyusut pada monitor sempit; tinggi notch 28 px. Indikator adalah animasi dekoratif status pemutaran, bukan pengukur amplitudo audio. Batang mengikuti status putar meski efek dekoratif dimatikan. Jeda dan pengurangan gerak menghentikan animasi. Mode hemat memperbarui batang setiap 160 ms, mode biasa setiap 80 ms. Menu tanggal GNOME dipindahkan sementara ke ujung kanan panel; tanggal dan jam lokal Calio menggantikan label jam di dalam menu yang sama. Kalender, notifikasi serta indikator sistem tetap berfungsi. Posisi, urutan dan visibilitas semula dipulihkan saat disable. Saat dibuka, island tetap memakai ukuran tampilan penuh sesuai preferensi, di tengah tepi atas monitor utama. Tombol maskot ada di kiri, sematan di kanan. Baris ikon tidak berpindah saat tab berubah.

|Ikon|Fitur dan petunjuk visual|
|---|---|
|Rumah|Sapaan di kiri, kartu pemutar, notifikasi dan kalender di kanan. Baris bawah memuat CPU, RAM, suhu, baterai dan timer|
|Nada|Musik dengan piringan dan batang dekoratif|
|Denyut|Sistem dengan chip, modul RAM, disk, termometer dan grafik|
|Gelombang|Jaringan dengan panah, awan saat putus|
|Baterai|Isi sesuai persentase, petir, daun atau kilau. Data tersedia berjajar pada panel lebar dan tersusun ke bawah pada panel sempit|
|Tanggal|Kalender dengan lingkaran hari ini dan tanda agenda|
|Stopwatch|Fokus dengan cincin sisa waktu|
|Papan klip|Riwayat horizontal dengan pencarian dan filter. Klik gambar untuk memperbesar, klik ikon salin untuk menyalin|
|Lonceng|Notifikasi, bulan saat kosong|
|Penggeser|Pengaturan cepat dan akses ke jendela preferensi|

Ikon navigasi memakai SVG asli 24 × 24 dengan ujung bulat, ditampilkan pada 18 atau 21 px. Tombol tindakan memakai ikon simbolik GNOME. Layar sempit mengubah tab terakhir menjadi menu tambahan. Pengaturan selalu tersedia.

## Bentuk, warna dan gerak

Wajah memakai bidang 100 × 104, telinga tumpul, pipi membulat, dua mata kapsul 12 × 26 terpisah 32 satuan. Pusat mata bergeser maksimal 8 satuan. Cairo menggambar kepala, kedua mata, tanda tidur, petir, keringat dan not musik tanpa berkas raster. Mata menutup acak sekitar 3–7 detik dengan sesekali kedipan ganda. Nilai awal prioritas mengikuti panas, RAM, baterai lemah, tidur, fokus, pengisian, musik dan penunjuk dekat. Perayaan dan kejutan bersifat sementara. Ambang pelepasan berbeda dari ambang masuk.

Palet bersama ada di [model.js](../extension/core/model.js). Gunakan #161922 untuk latar, #252B36 untuk permukaan, #60A5FA untuk aksen bawaan, #93C5FD saat disorot dan #2563EB untuk pilihan aktif. Teks utama #FFFFFF dan keterangan #E1E5EB. Kunci preferensi lama tetap terbaca. Calio memakai biru untuk CPU dan unduhan, lavender untuk RAM, mint untuk baterai dan penyimpanan, serta persik untuk suhu dan unggahan. Pilihan aksen mengatur indikator musik, judul kalender di Beranda dan cincin Fokus. Peringatan #FBBF24 dan suhu tinggi #FCA5A5 didampingi teks. Font sistem 14 px untuk isi, 13 px untuk keterangan, 15 px untuk salinan, 18 px untuk judul dan 39 px untuk timer. Lebar bawaan 840 px dapat diubah dari 320 hingga 1040 px. Mulai 760 px, header menampilkan tanggal dan jam. Panel seperti Sistem, Kalender dan Fokus memakai dua kolom. Pada ukuran sempit, bagian tersebut tersusun vertikal.

Animasi Clutter menggunakan ease-out cubic. Hover 175 ms, buka 260 ms dari titik atas tengah, jeda keluar 300 ms, tutup 240 ms, pergantian isi 220 ms, indikator 210 ms, ikon 200 ms dan tooltip setelah 400 ms. Skala horizontal dan vertikal mengubah siluet saat membuka. Tinggi konten mengikuti tab. Gunakan pengaturan kurangi gerakan atau matikan animasi GNOME untuk transisi instan.

## Kaca

Glass memakai dasar gelap 68% untuk menjaga kontras, Crystal lebih tembus, Dark Glass lebih gelap, Solid buram, Performance meniadakan efek mahal. Shell.BlurEffect mode BACKGROUND aktif pada panel dan island jika didukung. Layar penuh di belakang island hanya dikaburkan jika dipilih. Garis dan pantulan hanya berada di bawah panel agar kedua bahu menyatu dengan bagian atas. Bahu digambar Cairo. Aktor blur GNOME 50 berbentuk kotak sehingga bagian luar lengkung dapat berbeda tipis. Tidak ada gambar latar palsu. Gaya lama dan status jam disimpan. Hanya efek bernama calio-blur yang dilepas.

Efek blur memakai aktor tersendiri di belakang konten. Saat GNOME hanya menggambar ulang area tombol atau grafik, warna latar pada area itu dapat berbeda. Calio meminta penggambaran ulang seluruh permukaan saat animasi berjalan, petunjuk tombol muncul atau hilang, maupun saat data, posisi gulir dan ukuran konten berubah. Pembaruan ini mengikuti animasi dan sinyal yang sudah ada. Saat panel dibuka, Calio memeriksa ulang efek dan radiusnya. Saat Glass terbuka, perubahan gambar pada jendela di bawahnya memicu gambar ulang permukaan panel. Pemantauan berhenti saat panel ditutup. Mode hemat mematikan blur dan mempertahankan transparansi bahan yang dipilih. Solid dan Performance selalu memakai latar pekat.

## Sistem

Grafik CPU dan RAM berbagi lebar yang sama. Beban tiap CPU logis dihitung dari dua pembacaan `/proc/stat` dengan nomor CPU yang sama. Nomor yang baru muncul menampilkan tanda pisah sampai sampel kedua. Hingga 16 CPU logis ditampilkan sesuai urutan sistem. Pada mesin yang lebih besar, Calio menampilkan 12 yang tersibuk dan jumlah keseluruhan. Model prosesor dibaca saat tab pertama kali dibuka. Bagian RAM, swap dan penyimpanan memakai satu baris untuk persentase dan satu baris untuk kapasitas terpakai, total serta yang masih tersedia. Swap yang tidak aktif disembunyikan.

## Musik

Sampel 16 × 16 dari sampul yang sudah dimuat menentukan warna gradasi kaca gelap. Warna jenuh diberi bobot lebih besar. Lagu tanpa sampul dan tab lain memakai material dasar. Pada pemutar lebar, sampul dan informasi lagu berada di kiri, progres dan kontrol di kanan.

Karaoke menempatkan pemutar di kiri dan lirik di kanan. Lebarnya 960 px atau mengikuti pilihan pengguna jika lebih lebar, dibatasi ruang monitor. Pada lebar kurang dari 700 px, lirik berada di bawah pemutar. Lirik tampil langsung di atas gradasi sampul yang menguat di bagian bawah panel. Lirik berukuran 23 px. Baris aktif putih dengan bobot 800, baris lainnya lebih redup dengan bobot 600. Tepi atas dan bawah memudar. Teks tanpa waktu dapat digulir secara manual.

Gulir otomatis menempatkan baris aktif di tengah jika ruang memungkinkan. Gulir manual memberi jeda empat detik untuk membaca. Perpindahan berlangsung seketika saat gerak dikurangi atau mode hemat aktif. Tombol Kembali, perpindahan tab dan penutupan panel memulihkan lebar pilihan. Mode Karaoke tidak mengubah persetujuan lirik daring.
