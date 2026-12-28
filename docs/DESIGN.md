# Desain Calio

## Satu wajah sebagai titik perhatian

Saat tertutup, notch hitam bersudut bawah membulat menempatkan maskot putih 24 px di tengah, sampul 18 px dan judul musik di kiri, serta indikator pemutaran hingga 80 px di kanan. Judul panjang dipotong dengan elipsis. Lebar isi maksimum 256 px ditambah bantalan dan bahu, menyusut pada monitor sempit; tinggi notch 28 px. Indikator adalah animasi dekoratif status pemutaran, bukan pengukur amplitudo audio. Geraknya berhenti saat jeda, pengurangan gerak atau mode hemat. Menu tanggal GNOME dipindahkan sementara ke ujung kanan panel; tanggal dan jam lokal Calio menggantikan label jam di dalam menu yang sama. Kalender, notifikasi serta indikator sistem tetap berfungsi. Posisi, urutan dan visibilitas semula dipulihkan saat disable. Saat dibuka, island tetap memakai ukuran tampilan penuh sesuai preferensi, di tengah tepi atas monitor utama. Tombol maskot ada di kiri, sematan di kanan. Baris ikon tidak berpindah saat tab berubah.

|Ikon|Fitur dan petunjuk visual|
|---|---|
|Rumah|Beranda dengan sapaan, mata dan ringkasan yang dapat diklik|
|Nada|Musik dengan piringan dan batang dekoratif|
|Denyut|Sistem dengan chip, modul RAM, disk, termometer dan grafik|
|Gelombang|Jaringan dengan panah, awan saat putus|
|Baterai|Isi sesuai persentase, petir, daun atau kilau|
|Tanggal|Kalender dengan lingkaran hari ini dan tanda agenda|
|Stopwatch|Fokus dengan cincin sisa waktu|
|Lonceng|Notifikasi, bulan saat kosong|
|Penggeser|Pengaturan cepat dan akses ke jendela preferensi|

Ikon adalah jalur SVG asli 24 × 24, garis 1,85, ujung bulat, ditampilkan sekitar 18 px. Label aksesibel dan tooltip melengkapi gambar. Layar sempit mengubah tab terakhir menjadi menu tambahan. Pengaturan selalu tersedia.

## Bentuk, warna dan gerak

Wajah memakai bidang 100 × 104, telinga tumpul, pipi membulat, dua mata kapsul 12 × 26 terpisah 32 satuan. Pusat mata bergeser maksimal 8 satuan. Cairo menggambar kepala, kedua mata, tanda tidur, petir, keringat dan not musik tanpa berkas raster. Mata menutup acak sekitar 3–7 detik dengan sesekali kedipan ganda. Nilai awal prioritas mengikuti panas, RAM, baterai lemah, tidur, fokus, pengisian, musik dan penunjuk dekat. Perayaan dan kejutan bersifat sementara. Ambang pelepasan berbeda dari ambang masuk.

Warna dasar #111218, teks #FFFFFF dan #D4D4E1. Aksen mint #A7F3D0, lavender #C4B5FD, biru #93C5FD, persik #FDBA9A, kuning #FDE68A. Peringatan #FBBF24 dan suhu tinggi #FCA5A5 didampingi teks. Font sistem dengan ukuran 12, 13, 17, 23 dan 39 px. Jarak pokok 4, 8, 12, 16 dan 20 px. Radius tombol 12 px dan panel 28 px. Lebar bawaan 456 px. Tata letak mengacu pada faktor skala St dan tinggi monitor.

Animasi Clutter menggunakan ease-out cubic. Hover 175 ms, buka 320 ms dari titik atas tengah, jeda keluar 300 ms, tutup 240 ms, pergantian isi 190 ms, indikator 180 ms, ikon 120 ms dan tooltip setelah 400 ms. Skala horizontal dan vertikal mengubah siluet saat membuka. Tinggi konten mengikuti tab. Gunakan pengaturan kurangi gerakan atau matikan animasi GNOME untuk transisi instan.

## Kaca

Glass memakai dasar gelap 68% untuk menjaga kontras, Crystal lebih tembus, Dark Glass lebih gelap, Solid buram, Performance meniadakan efek mahal. Shell.BlurEffect mode BACKGROUND aktif pada panel dan island jika didukung. Layar penuh di belakang island hanya dikaburkan jika dipilih. CSS St memberi sorotan, garis halus dan radius. Bahu digambar Cairo. Aktor blur GNOME 50 berbentuk kotak sehingga bagian luar lengkung dapat berbeda tipis. Tidak ada gambar latar palsu. Gaya lama dan status jam disimpan. Hanya efek bernama calio-blur yang dilepas.

Pada island, efek blur berada di aktor permukaan tersendiri di belakang konten. Tombol, label dan animasi tab tidak menjadi anak aktor berefek, sehingga perubahan konten tidak masuk kembali ke hasil blur. Tab Musik menyediakan opsi lirik dengan baris sebelumnya, aktif dan berikutnya; baris aktif berwarna mint. Lirik tanpa waktu tampil sebagai teks yang dapat digulir di kolom lirik.

Pemutar Musik menyusun sampul dan informasi lagu berdampingan, dengan progres dan kontrol di bawahnya. Tombol Karaoke membuka dua kolom selebar maksimum 900 px, dibatasi ruang monitor: pemutar di kiri dan lirik di kanan. Kolom lirik memiliki gulir tersendiri untuk teks panjang. Tombol Kembali, perpindahan tab dan penutupan island mengembalikan lebar preferensi. Mode Karaoke tidak mengubah persetujuan lirik daring.
