# Catatan riset

Di [demo Notchfolk](https://galyarderlabs.github.io/notchfolk/) arahkan penunjuk ke tengah, sematkan, lalu pindah ke Music dan Vitals. Saat diuji, sematan menjaga halaman terbuka. Musik menyatukan kontrol transport dan durasi. Vitals memisahkan metrik inti dari rincian disk. Data di sana merupakan demonstrasi. Bentuk yang menyatu dengan tepi atas, pilihan lapisan kaca dan navigasi ringkas memudahkan pemindaian.

Calio memberi ruang utama kepada wajah putih kecil di tengah notch hitam, dengan sampul dan indikator musik di sisinya. Tanggal dan jam berada di kanan panel. Kepala dan mata digambar terpisah. Saat membuka, deret ikon tetap di atas, diikuti satu tampilan, dengan ringkasan singkat berbahasa Indonesia. Isyarat warna selalu disertai angka atau teks. Rancangan awal berupa banyak kartu diganti dengan satu bidang kaca agar mata dan isi lebih jelas pada skala layar yang berbeda.

    sampul    kepala   musik          tanggal jam
    kepala   9 ikon    pin
           isi tab

Gunakan tinta #111218, teks #FFFFFF, mint #A7F3D0, ungu #C4B5FD, biru #93C5FD dan persik #FDBA9A. Font sistem, judul 17 px dan isi 13 px. Prioritaskan fokus terlihat dan penunjuk gerakan minimal sesuai [GNOME HIG](https://developer.gnome.org/hig/).

[Porting Shell 50](https://gjs.guide/extensions/upgrading/gnome-shell-50.html) dan [panduan uji Mutter](https://github.com/GNOME/mutter/blob/main/doc/building-and-running.md) menjadi dasar pemilihan sesi. [Shell.BlurEffect](https://gnome.pages.gitlab.gnome.org/gnome-shell/shell/class.BlurEffect.html) mode BACKGROUND harus mengambil piksel di belakang aktor, sehingga blur layar penuh dimatikan secara bawaan. Posisi [MPRIS](https://specifications.freedesktop.org/mpris-spec/latest/Player_Interface.html) memakai mikrodetik, dengan sinkronisasi Seeked. [Dokumentasi proc](https://docs.kernel.org/filesystems/proc.html) mendasari pemakaian delta CPU dan MemAvailable. Tidak ada pengambilan aset dari demo.
