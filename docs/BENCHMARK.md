# Pengukuran GNOME Shell

2026-12-28 16:07

Ukuran runtime 117932 byte. ZIP 43331 byte. Cache sampul pada disk 0 byte.

Rerata 6 sampel per tahap, interval sekitar 1 detik. CPU dihitung terhadap satu inti. Selisih terhadap baseline.

|Tahap|RSS Shell (MiB)|Δ MiB|CPU (%)|Δ poin %|
|---|---:|---:|---:|---:|
|baseline|238.43|+0.00|0.67|+0.00|
|idle|240.18|+1.75|0.17|-0.50|
|system-blur|243.71|+5.28|1.50|+0.83|
|system-clear|245.96|+7.53|2.83|+2.16|
|mpris-fixture|247.15|+8.72|4.00|+3.33|
|after-50|246.80|+8.37|1.33|+0.66|
|disabled|245.96|+7.53|0.00|-0.67|

Monitor virtual 1280 × 800, satu proses GNOME Shell. Tahap MPRIS menggunakan layanan uji tanpa audio. Modul uji telah dimuat saat baseline. RSS mencakup alokasi Shell, driver dan cache. Baca [metode dan batasan](PERFORMANCE.md).
