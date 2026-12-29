# Performa

[Hasil pengukuran terakhir](BENCHMARK.md) dihasilkan oleh `make benchmark`. Perintah ini membuat ZIP terlebih dahulu, membuka sesi virtual terpisah dan menulis sampel mentah ke dist/benchmark.log. Angka pada tabel berasal dari [versi Clipboard](https://github.com/satheoooo/calio/tree/150c198210575f223808c4cc9687f4d7aebf727a), sebelum revisi lirik bergulir. Tahap musik mengukur pemutar biasa dengan lirik daring mati.

|Sasaran|Temuan pada 29 Desember 2026|
|---|---|
|Tambahan RAM saat diam di bawah 15 MB|Selisih RSS +1,68 MiB terhadap kondisi awal.|
|Tambahan RAM terbuka di bawah 35 MB|Sistem dengan blur +8,25 MiB. Pemutar simulasi +12,47 MiB. Pengukuran ini memakai riwayat Clipboard kosong.|
|Tambahan CPU diam di bawah 0,5%|CPU Shell 0,67% saat diam dan pada kondisi awal. Selisih setelah 50 interaksi mencapai +0,50 poin. Target jangka panjang belum terbukti.|
|ZIP di bawah 2 MB|59.322 byte. Isi runtime terurai 166.326 byte sebelum alokasi blok disk.|
|Cache sampul maksimal 5 MB|Satu ikon PNG hingga 144 × 144. Sumber hingga 2 MiB. Tidak ada cache sampul di disk. Puncak alokasi dekoder tidak diukur.|
|Tanpa proses pendamping permanen dan penulisan kontinu|Berdasarkan kode, semua layanan berjalan di GJS dan preferensi ditulis saat diubah. Tidak ada pencatat sampel di runtime.|

## Cara membaca angka

Monitor virtual 1280 × 800 menjalankan satu proses Shell dengan HOME dan bus sementara. Penggerak menunda aktivasi untuk mengukur kondisi awal setelah keluar dari Overview. Kode modul dan penggerak sudah dimuat, jadi selisih dapat meremehkan biaya awal pemuatan. Pembacaan /proc/self/status memberi VmRSS. Perubahan utime dan stime /proc/self/stat dibagi CLK_TCK serta selang waktu monotonik memberi persentase terhadap satu inti. Tunggu 1,4 detik lalu ambil enam sampel berselang sekitar satu detik setiap tahap.

Urutan tetap mulai dari baseline, diam, Sistem dengan blur, Sistem tanpa blur, MPRIS uji tanpa audio dan tanpa blur, diam setelah 50 interaksi dengan blur kembali aktif, lalu nonaktif. Nilai CPU adalah seluruh Shell. Selisih menghitung perubahan terhadap baseline pada proses yang sama. Aktivitas compositor, pengumpul sampah, penjadwalan, alokasi GPU dan cache ikut memengaruhi hasil. Perbedaan dua tahap blur tidak membuktikan mana yang lebih murah. Jangan menjumlahkan selisih antartahap.

Pada sesi terakhir RSS Shell naik dari 237,55 MiB sebelum aktivasi menjadi 249,42 MiB setelah ekstensi dimatikan. RSS hanya menghitung halaman memori yang berada di RAM saat diukur. Ulangi dalam kondisi memori yang stabil dan periksa tren setelah beberapa putaran sebelum menyimpulkan ada atau tidaknya kebocoran.

## Penghematan

- CPU dan RAM setiap 2 detik saat Beranda atau Sistem terlihat. Latar 10 detik bila ekspresi atau peringatan membutuhkannya. Suhu 3 detik saat terlihat dan minimal 15 detik di latar. Penyimpanan root setiap 30 detik di Sistem. Jaringan setiap 2 detik hanya di tabnya.
- UPower, perubahan koneksi dan metadata musik memakai sinyal. Posisi diminta saat diperlukan, kemudian diproyeksikan dari posisi nyata, laju pemutar dan waktu monotonik. Tidak ada polling pemutar setiap detik.
- Pembukaan singkat menunda pekerjaan sensor 100 ms. Deret grafik maksimal 60 titik, 20 dalam mode hemat. Mode hemat menggandakan interval dan mematikan blur serta gerak dekoratif. Posisi mata diambil adaptif dan dibatasi ketika diam. Jam mengikuti batas menit kecuali detik atau timer aktif.
- Pembacaan CPU logis memakai sampel yang sama dengan CPU keseluruhan dan hanya diproses pada tab Sistem. Perbaikan blur meminta gambar ulang saat tombol dan tampilan berubah tanpa menambah timer. CPU Shell rata-rata 3,33% satu inti pada Sistem dengan blur dan 5,99% pada simulasi musik tanpa blur. Pemutar asli dan pengeluaran audio belum diukur.
- Clipboard merespons sinyal perubahan pemilik. Riwayat menampung hingga 24 item dan 8 MiB data sumber. Penggunaan memori tambahan mencakup string, ikon pratinjau hingga 160 × 96, aktor dan dekoder gambar. Pengujian ini belum mengukur biaya riwayat penuh.
- Untuk laptop dengan RAM terbatas, mulai dari Performance. Aktifkan Glass kemudian bila respons tetap nyaman. Blur seluruh layar dimatikan secara bawaan.
