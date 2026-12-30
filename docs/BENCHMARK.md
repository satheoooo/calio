# Pengukuran GNOME Shell

2026-12-30 10:00

Ukuran runtime 194372 byte. ZIP 68272 byte. Cache sampul pada disk 0 byte.

Rerata 6 sampel per tahap, interval sekitar 1 detik. CPU dihitung terhadap satu inti. Selisih terhadap baseline.

|Tahap|RSS Shell (MiB)|Δ MiB|CPU (%)|Δ poin %|
|---|---:|---:|---:|---:|
|baseline|233.06|+0.00|0.66|+0.00|
|idle|235.14|+2.08|0.83|+0.17|
|system-blur|242.58|+9.52|2.16|+1.50|
|system-clear|245.35|+12.30|3.16|+2.50|
|mpris-fixture|247.02|+13.96|3.66|+3.00|
|after-50|248.46|+15.40|1.33|+0.67|
|disabled|247.73|+14.67|0.33|-0.33|

Monitor virtual 1280 × 800, satu proses GNOME Shell. Tahap MPRIS menggunakan layanan uji tanpa audio. Modul uji telah dimuat saat baseline. RSS mencakup alokasi Shell, driver dan cache. Baca [metode dan batasan](PERFORMANCE.md).
