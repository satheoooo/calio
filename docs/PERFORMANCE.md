# Performa

[Hasil pengukuran terakhir](BENCHMARK.md) dihasilkan oleh `make benchmark`. Perintah ini membuat ZIP terlebih dahulu, membuka sesi virtual terpisah dan menulis sampel mentah ke dist/benchmark.log.

|Sasaran|Temuan pada 29 Desember 2026|
|---|---|
|Tambahan RAM saat diam di bawah 15 MB|Selisih RSS −0,21 MiB terhadap kondisi awal. Variasi ini terlalu besar untuk mengisolasi biaya Calio.|
|Tambahan RAM terbuka di bawah 35 MB|Sistem dengan blur +3,21 MiB. RSS turun tajam mulai tahap tanpa blur sehingga sasaran memori perlu diuji lagi pada sesi yang stabil.|
|Tambahan CPU diam di bawah 0,5%|CPU Shell 1,33% saat diam, kondisi awal 1,00%. Selisih +0,33 poin saat diam dan +0,17 poin setelah 50 interaksi. Target jangka panjang belum terbukti.|
|ZIP di bawah 2 MB|50.980 byte. Isi runtime terurai 142.902 byte sebelum alokasi blok disk.|
|Cache gambar maksimal 5 MB|Satu ikon PNG thumbnail hingga 144 × 144. Sumber hingga 2 MiB. Tidak ada cache sampul di disk. Puncak alokasi dekoder tidak diukur.|
|Tanpa proses pendamping permanen dan penulisan kontinu|Berdasarkan kode, semua layanan berjalan di GJS dan preferensi ditulis saat diubah. Tidak ada pencatat sampel di runtime.|

## Cara membaca angka

Monitor virtual 1280 × 800 menjalankan satu proses Shell dengan HOME dan bus sementara. Penggerak menunda aktivasi untuk mengukur kondisi awal setelah keluar dari Overview. Kode modul dan penggerak sudah dimuat, jadi selisih dapat meremehkan biaya awal pemuatan. Pembacaan /proc/self/status memberi VmRSS. Perubahan utime dan stime /proc/self/stat dibagi CLK_TCK serta selang waktu monotonik memberi persentase terhadap satu inti. Tunggu 1,4 detik lalu ambil enam sampel berselang sekitar satu detik setiap tahap.

Urutan tetap mulai dari baseline, diam, Sistem dengan blur, Sistem tanpa blur, MPRIS uji tanpa audio dan tanpa blur, diam setelah 50 interaksi dengan blur kembali aktif, lalu nonaktif. Nilai CPU adalah seluruh Shell. Selisih menghitung perubahan terhadap baseline pada proses yang sama. Aktivitas compositor, pengumpul sampah, penjadwalan, alokasi GPU dan cache ikut memengaruhi hasil. Perbedaan dua tahap blur tidak membuktikan mana yang lebih murah. Jangan menjumlahkan selisih antartahap.

Pada sesi terakhir RSS Shell turun dari 232,62 MiB sebelum aktivasi hingga 113,38 MiB setelah ekstensi dimatikan. RSS hanya menghitung halaman memori yang berada di RAM saat diukur. Selisih negatif tidak menunjukkan penghematan oleh ekstensi. Ulangi dalam kondisi memori yang stabil dan periksa tren setelah beberapa putaran sebelum menyimpulkan ada atau tidaknya kebocoran.

## Penghematan

- CPU dan RAM setiap 2 detik saat Beranda atau Sistem terlihat. Latar 10 detik bila ekspresi atau peringatan membutuhkannya. Suhu 3 detik saat terlihat dan minimal 15 detik di latar. Penyimpanan root setiap 30 detik di Sistem. Jaringan setiap 2 detik hanya di tabnya.
- UPower, perubahan koneksi dan metadata musik memakai sinyal. Posisi diminta saat diperlukan, kemudian diproyeksikan dari posisi nyata, laju pemutar dan waktu monotonik. Tidak ada polling pemutar setiap detik.
- Pembukaan singkat menunda pekerjaan sensor 100 ms. Deret grafik maksimal 60 titik, 20 dalam mode hemat. Mode hemat menggandakan interval dan mematikan blur serta gerak dekoratif. Posisi mata diambil adaptif dan dibatasi ketika diam. Jam mengikuti batas menit kecuali detik atau timer aktif.
- Pembacaan CPU logis memakai sampel yang sama dengan CPU keseluruhan dan hanya diproses pada tab Sistem. Perbaikan blur meminta gambar ulang saat tombol dan tampilan berubah tanpa menambah timer. CPU Shell rata-rata 3,00% satu inti pada Sistem dengan blur dan 7,99% pada simulasi musik tanpa blur. Pemutar asli dan pengeluaran audio belum diukur.
- Untuk laptop dengan RAM terbatas, mulai dari Performance. Aktifkan Glass kemudian bila respons tetap nyaman. Blur seluruh layar dimatikan secara bawaan.
