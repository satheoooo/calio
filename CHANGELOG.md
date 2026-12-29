# Riwayat

## 0.2.0 · [Windows x64](https://github.com/satheoooo/calio/releases/tag/v0.2.0-windows) dan [macOS universal](https://github.com/satheoooo/calio/releases/tag/v0.2.0-macos)

- Prarilis pertama Calio Desktop. Buka panel dari maskot, ikon area notifikasi Windows atau menu bar Mac.
- Beranda memuat pemutar mini, statistik perangkat, kalender dan pengingat fokus. Tab Sistem, Jaringan dan Baterai menampilkan rincian sesuai data yang tersedia.
- Kontrol musik mengikuti sesi media Windows atau Spotify dan Music di Mac. Karaoke menggunakan LRCLIB setelah pengguna memberi izin.
- Clipboard menyimpan teks dan gambar di RAM, dengan pencarian, sematan dan pratinjau. Saat panel ditutup dari Clipboard, Calio kembali ke Beranda.
- [Panduan instalasi](README.md#instalasi) dan [perbedaan tiap platform](docs/RENCANA-PLATFORM.md). Ekstensi Linux tetap pada versi 0.1.1.

## [0.1.1 · Linux · GNOME Shell 50](https://github.com/satheoooo/calio/releases/tag/v0.1.1-linux)

- Glass, Crystal dan Dark Glass mengikuti pilihan Bahan meskipun mode hemat aktif. Mode hemat tetap mematikan blur. Solid dan Performance memakai latar pekat.
- Bilah atas dan gradasi sampul musik mengikuti tingkat transparansi bahan.
- Saat menerapkan preferensi, Calio melepaskan referensi lapisan kaca sebelum membongkar panel lama.

## [0.1.0 · Linux · GNOME Shell 50](https://github.com/satheoooo/calio/releases/tag/v0.1.0)

- Paket ZIP untuk GNOME Shell 50 tersedia di GitHub Releases. [Panduan pemasangan](README.md#instalasi) mencakup aktivasi setelah masuk ulang dan pembaruan.
- Seluruh kartu musik di Beranda disorot saat kursor melewati judul atau tombol pemutar.
- Garis tepian dan pantulan panel dipindahkan ke bawah agar ujung atas menyatu dengan lengkung di kedua sisi.
- Indikator musik tetap bergerak ketika efek dekoratif dimatikan dan melambat saat mode hemat aktif. Pengurangan gerak tetap dihormati.

- Beranda menampilkan pemutar mini dengan kontrol, dua notifikasi terbaru dan kalender bulanan di kanan sapaan.
- Glass menggambar ulang latar ketika jendela yang bertumpuk memperbarui gambarnya. Panel menerima klik di ruang kosong.
- Saat lirik daring aktif, Calio mengenali format judul video yang umum dan mencoba pencarian judul di LRCLIB. Hasil meragukan bisa diperiksa melalui Versi lain.

- Beranda menampilkan dasbor ringkas dengan pintasan ke Sistem, Baterai, lagu aktif, timer dan kalender. Tab Baterai menyesuaikan susunan dengan ruang dan sensor yang tersedia.
- Klik miniatur di Clipboard untuk melihat gambar dengan proporsi asli. Ikon salin bekerja terpisah. Esc mengembalikan daftar.
- Pengaturan awal dipulihkan sekaligus. Saat dibuka, Calio memeriksa ulang efek blur. Permukaan digambar ulang selama animasi tab dan saat petunjuk tombol berubah untuk mencegah bekas gelap.
- Karaoke menampilkan lirik langsung di atas gradasi sampul tanpa lapisan kaca tambahan. Baris aktif disorot dan bisa dipilih untuk melompat ke bagian lagu jika didukung pemutar.

- Clipboard mencatat salinan baru di RAM secara otomatis. Tab ini memiliki pencarian, filter, sematan, salin ulang dan pilihan untuk menghapus serta mematikan riwayat.
- Panel selebar 840 px memakai dua kolom saat ruang cukup. Tombol ikon dilengkapi petunjuk dan nama aksesibel. Kalender menampilkan agenda di samping tanggal dan Fokus menampilkan sesi berikutnya.
- Kaca Musik mengikuti warna sampul. Album dan tahun tampil saat tersedia. Karaoke menyediakan kolom lirik di sebelah pemutar.

- Memperbaiki kotak gelap yang tertinggal saat menyorot tanggal, menekan tombol, atau memperbarui grafik dan timer. Uji GNOME memeriksa warna latar saat blur aktif.
- Tab Sistem menampilkan model prosesor, beban per CPU logis, serta persentase dan ruang tersedia pada RAM, swap dan penyimpanan.
- Menambah rincian transfer dan daya, tanggal agenda, pintasan Beranda, penanda mode Fokus dan status pengaturan. Judul lagu panjang dan isi notifikasi dapat memakai beberapa baris.
- Tombol Karaoke membuka tampilan Musik dua kolom yang melebar: sampul dan informasi lagu di kiri, lirik di kanan, dengan gulir lirik tersendiri dan tombol Kembali.
- Opsi lirik LRCLIB pada tab Musik: baris sinkron, teks biasa, pilihan versi lain dan pembatalan permintaan saat dinonaktifkan. Metadata hanya dikirim setelah pengguna mengaktifkannya.
- Memisahkan permukaan blur island dari tombol dan konten untuk mengatasi bayangan tampilan lama saat berinteraksi.
- Notch ringkas 28 px dengan judul lagu di kiri, maskot lebih kecil dan indikator pemutaran memanjang di kanan; ukuran island terbuka mengikuti preferensi.
- Notch hitam dengan maskot dan indikator musik di tengah; menu tanggal dan jam berada di kanan, lalu pulih ke posisi semula saat Calio dimatikan.
- Sesi interaktif menunggu monitor siap, meneruskan socket PipeWire untuk devkit dan membuka terminal uji otomatis bila xterm tersedia.
- Panduan pengujian dan pengembangan berlaku untuk terminal serta editor pilihan pengguna, dengan langkah clone dan kebutuhan lingkungan.

### Versi uji pribadi · 28 Desember 2026

Rilis uji pribadi untuk GNOME Shell 50. Menambahkan maskot vektor, sembilan tab, material kaca, layanan lokal, preferensi dwibahasa, pengujian Shell virtual dan kemasan ZIP. Lihat docs/QA.md untuk cakupan pengujian dan skenario tersisa.
