# Jika terjadi masalah

|Gejala|Langkah aman|
|---|---|
|Perintah tidak ada|Jalankan `make doctor`. Di Ubuntu, lihat paket melalui `apt show mutter-dev-bin`. Pasang paket yang memang diperlukan hanya setelah meninjau perubahan.|
|Versi ditolak|Target saat ini hanya GNOME 50. Periksa `gnome-shell --version`. Jangan mematikan validasi versi.|
|Helper devkit tidak ditemukan|Shell bisa mengenal --devkit meskipun helper terpisah belum terpasang. Gunakan `make smoke`. Untuk jendela interaktif Ubuntu, paket mutter-dev-bin menyediakan Development Kit.|
|Sesi uji tidak mulai|Gunakan terminal Wayland biasa. Pastikan `echo "$XDG_SESSION_TYPE"` menampilkan wayland. Sandbox dapat melarang pembuatan soket D-Bus. Di X11 gunakan VM GNOME 50 Wayland atau akun uji terpisah.|
|Devkit gagal terhubung ke PipeWire|Jalankan ulang `make dev` dengan skrip terbaru. Mode dev meneruskan direktori socket PipeWire desktop karena devkit memakainya untuk menampilkan monitor virtual.|
|Terminal Ptyxis menampilkan `Failed to connect to user scope bus`|Ptyxis mencoba membuat scope systemd pengguna, yang tidak tersedia di sesi D-Bus privat. Jika xterm terpasang pada komputer utama, `make dev` otomatis membuka **Calio — terminal sesi uji** dengan font 16. Gunakan terminal itu untuk memeriksa lingkungan. Calio juga dapat dicoba lewat maskot tanpa terminal.|
|`echo "$HOME"` menunjukkan `/home/…` di xterm|Terminal tersebut berada di desktop utama. Gunakan xterm berjudul **Calio — terminal sesi uji** yang dibuka otomatis oleh `make dev`. Nilai HOME di sana seharusnya `/tmp/calio.…`, dan XDG_RUNTIME_DIR berada di subfolder `run`. Pintasan Alt+F2 dapat ditangkap desktop utama.|
|Calio tidak terlihat|Keluar dari Overview. Periksa aktivasi di terminal yang benar dengan `gnome-extensions info calio@satheoooo`. Di sesi uji periksa HOME sementara. Di desktop utama instalasi pertama mungkin memerlukan masuk ulang secara manual.|
|Jam ganda atau kontras buruk|Periksa ekstensi jam, User Themes, Monitor, Blur My Shell atau pengubah panel. Coba matikan kaca bilah atas dari preferensi Calio, atau pilih Solid.|
|Batang musik diam|Pastikan pemutar sedang memutar lagu dan Calio mengenali judulnya. Periksa **Kurangi gerakan** di tab Kinerja dan izin animasi di GNOME. Indikator mengikuti status putar tanpa membaca audio.|
|Blur tidak terlihat|Di **Preferensi → Tampilan**, pilih **Glass**, aktifkan **Kabur Calio** dan pastikan radius di atas nol. Jika mode hemat sumber daya aktif, gunakan **Matikan mode hemat** di bagian Kaca. Buka kembali panel di atas jendela berisi teks untuk melihat efeknya. **Kabur layar saat terbuka** hanya diperlukan jika ingin seluruh desktop ikut kabur.|
|Maskot sering berkeringat|Tetes biru muncul saat RAM mencapai ambang peringatan, 85% secara bawaan. Ekspresi kembali normal saat penggunaan turun di bawah 81% jika tidak ada kondisi lain. Periksa tab Sistem dan pengaturan **Ambang batas → RAM tinggi (%)**.|
|Clipboard kosong|Pastikan tab terlihat dan **Widget → Clipboard** aktif. Salin contoh teks baru dalam sesi yang sama. Riwayat lama tidak diimpor. Berkas ada di bagian **Berkas**. Salinan yang ditandai sensitif, tindakan potong berkas yang dikenali dan data melebihi batas dilewati.|
|Kaca Musik tetap gelap|Periksa apakah gambar sampul muncul. Warna mengikuti gambar yang berhasil dimuat. Sampul monokrom memberi gradasi netral. Tanpa gambar, pemutar memakai material dasar.|
|Musik kosong|Pemutar harus berada pada bus D-Bus yang sama. Pemutar desktop utama tidak berbagi bus dengan sesi uji. Jalankan `busctl --user list \| grep org.mpris.MediaPlayer2` pada sesi yang benar. Peramban dapat membatasi metadata dan seek.|
|Lirik kosong atau tidak sesuai|Buka **Musik → Karaoke → Aktifkan lirik**. Pastikan MPRIS menyediakan judul dan artis, lalu periksa koneksi ke LRCLIB. Klik ikon daftar untuk mencari versi lain. Tanpa waktu atau posisi pemutar, teks hanya bisa digulir manual. Pemutar yang tidak mendukung perpindahan posisi tetap bisa menyorot baris aktif jika menyediakan waktu.|
|Kotak gelap di belakang tanggal, grafik atau timer|Tutup sesi uji lama dan jalankan kembali `make dev` agar Shell memuat perbaikan gambar ulang. Jalankan `make smoke` dan cari `CALIO BACKDROP PASS`. Jika masih terjadi, catat preset, skala layar, tab serta urutan tombol. Bandingkan dengan opsi **Kabur Calio** dimatikan.|
|Sensor kosong|Tanda pisah berarti data belum tersedia. CPU dan jaringan perlu dua sampel. Periksa ketersediaan /sys/class/hwmon, GPU AMD, UPower dan NetworkManager. Jangan mengubah izin perangkat.|
|Agenda tidak tersedia|Calio hanya membaca rentang yang sudah dimuat jam GNOME. Buka kalender GNOME untuk melihat rentang lain.|
|Peringatan PipeWire atau portal saat smoke|Sesi sementara tidak berbagi server audio utama. Periksa baris CALIO FAIL, JS ERROR, Calio/cleanup dan kode keluar. Peringatan layanan sesi dapat muncul saat jendela ditutup.|

## Spotify web tidak bisa memutar lagu

Jika halaman Spotify terbuka tetapi lagu tidak mulai, periksa dukungan konten terlindungi pada profil peramban yang dipakai. Pada Brave, buka `brave://settings/extensions`, aktifkan **Widevine**, lalu mulai ulang peramban dan muat ulang Spotify. Lihat [panduan Widevine Brave](https://support.brave.app/hc/en-us/articles/360023851591-How-do-I-view-DRM-protected-content) dan [bantuan web player Spotify](https://support.spotify.com/us/article/web-player-help/). Ini langkah diagnosis; penyebab pastinya memerlukan pesan galat dari peramban.

Sesi `make dev` memakai HOME dan profil peramban sementara. Setelan dan komponen profil utama belum tentu tersedia di sana, dan perubahan profil sementara hilang saat sesi ditutup. Calio mengirim kontrol melalui MPRIS setelah peramban menyediakan pemutar; Calio tidak mengaktifkan DRM atau login Spotify. Jika lagu bisa diputar tetapi Calio kosong, ikuti langkah **Musik kosong** di tabel di atas.

### Peringatan saat `make smoke`

`make smoke` menjalankan GNOME Shell di bus D-Bus dan direktori runtime sementara. Sebagian layanan desktop tidak tersedia di sesi itu, lalu koneksi sengaja ditutup setelah pengujian.

- `Failed to connect to PipeWire`: portal tidak menemukan server PipeWire di sesi virtual. Ini dapat memengaruhi fitur screencast portal, tetapi bukan tes render dan interaksi Calio.
- `couldn't access control socket .../keyring/control`: socket keyring belum tersedia di direktori runtime sementara. Baris `Successfully activated service 'org.freedesktop.secrets'` menunjukkan D-Bus tetap mengaktifkan layanan rahasia.
- `visible-page ... Falling back to slow path`: peringatan kompatibilitas introspeksi GJS/Adwaita saat membuka preferensi. GJS memakai jalur pemanggilan yang lebih lambat; ini bukan kegagalan tes.
- `Lost connection to Wayland compositor`, `Broken pipe`, dan layanan kalender kehilangan bus: proses Shell uji sedang dihentikan dan bus privat ditutup. Pesan ini muncul saat teardown.

Hasil smoke pada cuplikan tersebut lulus: sembilan tab dirender, `CALIO INPUT PASS`, `CALIO NOTIFICATIONS PASS` dan `CALIO PASS` tercatat. Untuk memastikan hasil pada mesin Anda, periksa kode keluar `make smoke` dan `dist/smoke.log`. Exit code `0`, `CALIO PASS`, serta tidak adanya `CALIO FAIL`, `JS ERROR`, atau galat cleanup berarti uji smoke berhasil. Periksa versi GNOME, layanan dan kode keluar jika ada penanda gagal.

## Memulihkan panel

Tutup jendela uji atau tekan Ctrl+C di terminal peluncur. Bila Calio dipasang dengan sengaja pada desktop utama, gunakan terminal utama dan jalankan `gnome-extensions disable calio@satheoooo`. Jika perlu, simpan pekerjaan dan masuk kembali secara normal. Kemudian jalankan `make uninstall` dari proyek untuk memindahkan salinan terverifikasi ke cadangan. Jangan menghentikan proses Shell. Bila desktop sulit diakses, masuk dari akun pemulihan atau konsol teks, verifikasi UUID di metadata.json dan pindahkan hanya folder calio@satheoooo keluar dari direktori ekstensi sebelum masuk kembali.

Sertakan versi GNOME, langkah terpendek untuk mengulang masalah dan baris galat yang relevan dari `make logs`. Hilangkan nama jaringan, lokasi berkas pribadi dan isi notifikasi sebelum berbagi.
