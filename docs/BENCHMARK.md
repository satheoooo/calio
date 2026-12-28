# Pengukuran GNOME Shell

2026-12-29 06:34

Ukuran runtime 166326 byte. ZIP 59322 byte. Cache sampul pada disk 0 byte.

Rerata 6 sampel per tahap, interval sekitar 1 detik. CPU dihitung terhadap satu inti. Selisih terhadap baseline.

|Tahap|RSS Shell (MiB)|Δ MiB|CPU (%)|Δ poin %|
|---|---:|---:|---:|---:|
|baseline|237.55|+0.00|0.67|+0.00|
|idle|239.23|+1.68|0.67|+0.00|
|system-blur|245.80|+8.25|3.33|+2.67|
|system-clear|249.30|+11.74|3.00|+2.33|
|mpris-fixture|250.02|+12.47|5.99|+5.33|
|after-50|249.99|+12.44|1.16|+0.50|
|disabled|249.42|+11.87|0.50|-0.17|

Monitor virtual 1280 × 800, satu proses GNOME Shell. Tahap MPRIS menggunakan layanan uji tanpa audio. Modul uji telah dimuat saat baseline. RSS mencakup alokasi Shell, driver dan cache. Baca [metode dan batasan](PERFORMANCE.md).
