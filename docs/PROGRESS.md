# Pengerjaan Calio

Arsip tahapan implementasi awal. Untuk mencoba Calio di komputer Anda, mulai dari [panduan pengujian](TESTING.md). Daftar selesai di bawah mencatat implementasi; cakupan verifikasi tetap mengikuti [QA](QA.md).

- [x] 0 · Inventaris skill, pencarian, validasi skill proyek
- [x] 1 · Lingkungan, demo, sumber Shell terpasang dan dokumentasi
- [x] 2 · Fondasi modul ES, skema dan sesi uji
- [x] 3 · Panel, warna, kaca dan ikon
- [x] 4 · Maskot Cairo dan ekspresi
- [x] 5 · Navigasi, fokus papan ketik, animasi dan pin
- [x] 6 · Beranda, sistem, jaringan dan baterai
- [x] 7 · MPRIS, kontrol dan sampul
- [x] 8 · Agenda, fokus, notifikasi dan peringatan
- [x] 9 · Preferensi, bahasa dan mode hemat
- [x] 10 · Ukur dalam Shell terpisah, periksa pemulihan panel
- [x] 11 · Uji, panduan, audit ZIP dan catatan batasan

## Rencana teknis

Gunakan satu tombol panel di tengah serta satu aktor chrome terpisah yang menempel ke panel. Pertahankan sumber kalender Shell. Simpan referensi dan kondisi elemen asli untuk dipulihkan saat disable. Pisahkan masa hidup layanan, island dan konten tab. Ambil sampel /proc dan /sys secara asinkron sesuai kebutuhan. Pisahkan hitungan murni agar bisa diuji di GJS tanpa desktop. Uji integrasi dengan menyalin sumber ke XDG sementara dan bus privat. Kemas hanya berkas runtime dari extension.

## Bukti pemeriksaan

|Tahap|Bukti|
|---|---|
|0–1|Validator skill, catatan demo dan pemeriksaan Shell 50.1|
|2|Pemuatan ekstensi dalam Shell virtual dengan bus privat|
|3–5|Tangkapan layar, uji input virtual dan perbaikan posisi indikator|
|6–9|Sembilan tampilan, timer, pemutar D-Bus uji, pesan dan jendela preferensi|
|10–11|Sampel RSS dan CPU, 50 interaksi, tiga siklus pemulihan, pemeriksaan ZIP dan HTML lokal|

## Status uji

Tahap di atas menunjukkan pekerjaan implementasi dan pemeriksaan yang sudah dilakukan. Skenario perangkat fisik, jendela devkit dan pemasangan utama masih terbuka di [catatan QA](QA.md).
