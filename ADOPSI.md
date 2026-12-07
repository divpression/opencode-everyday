# Memilih perubahan pada instalasi lama

Ambil distribusi di **folder terpisah**. Pertahankan direktori konfigurasi aktif. Jalankan `opencode debug paths config` bila perlu memastikan lokasinya. Dari folder tempat Anda biasa memakai OpenCode, periksa sendiri sumber plugin dan status MCP: proyek, direktori `plugins/`, atau konfigurasi terkelola mungkin sudah menyediakan integrasi dengan nama lain. Jangan tambahkan salinan kedua. Laporan cukup menyebut nama integrasi dan status, tanpa header, argumen perintah, pesan kesalahan mentah, atau isi konfigurasi.

## Bandingkan, lalu pilih satu bagian

Jalankan dari akar **distribusi terpisah** (folder yang memuat [adopsi.py](adopsi.py) dan [opencode.json](opencode.json)). Jika lokasi dari `opencode debug paths config` berbeda dari contoh, sesuaikan `aktif`.

```sh
aktif="${XDG_CONFIG_HOME:-$HOME/.config}/opencode"
python3 -IB adopsi.py "$aktif/opencode.json"
```

Pemeriksaan lokal ini tidak menjalankan OpenCode, memanggil jaringan, membuat cadangan, atau menulis berkas. Ia membandingkan **satu berkas** dan hanya mencetak lima nama yang dikenal. Isi yang ditawarkan dapat dibaca di [deklarasi publik](opencode.json); tidak perlu menyalin atau menampilkan JSON pribadi.

| Hasil per bagian | Maknanya |
|---|---|
| `tambah` | ID belum ada di berkas tersebut; tawarannya hanya deklarasi publik ID itu. |
| `sematkan versi paket saja` | Entri Plannotator atau perintah `npx` Playwright yang dikenali masih memakai `@latest`. Hanya teks versi pada posisi paket itu yang akan diganti. Opsi, argumen lain dan header tetap milik Anda. |
| `sudah sesuai` / `sudah disematkan` | Tidak perlu menulis ulang. Opsi lokal bisa berbeda meskipun pin telah sesuai. |
| `konflik` | Definisi lokal, versi lain, alias yang dikenali atau bentuk ambigu. Definisi itu dipertahankan; putuskan secara manual jika memang ingin mengubahnya. |

Untuk memilih, misalnya, **hanya Plannotator**:

```sh
python3 -IB adopsi.py "$aktif/opencode.json" plannotator
```

Perintah dengan ID melakukan perbandingan baru. Ketik `ya` hanya bila setuju dengan bagian yang ditampilkan; **Enter** membatalkan tanpa perubahan. ID lain: `github`, `context7`, `codebase-memory`, `playwright`. Ulangi satu per satu sesuai pilihan.

Hasilnya `Diterapkan`, `Dilewati`, atau `Gagal` (kode keluar bukan nol). `Diterapkan` berarti berkas berhasil diganti; periksa **pemuatan dan koneksi** secara terpisah dari folder yang dituju, seperti pada [README](README.md#prasyarat-empat-mcp). OpenCode yang sedang berjalan tidak selalu memuat deklarasi baru dengan sendirinya; bila integrasi pilihan belum muncul, jalankan `/reload` di OpenCode pada folder itu, lalu periksa lagi. Memilih Plannotator tidak mengaktifkan agen yang sebelumnya Anda matikan, mengubah model, atau menggabungkan opsi ke planner yang sudah ada.

**Saat menyimpan:** tutup editor atau proses lain yang sedang menulis berkas ini. Pada Linux, alat memeriksa ulang isi dan identitas sumber serta target, menolak penulis aktif, menyiapkan berkas utuh, lalu menukar kedua inode secara atomik. Hanya bagian pilihan yang disunting; format bagian lain, `cli.json`, penyedia, limit, akun, dan riwayat tetap. Berkas lama menjadi `sebelum.bak` dalam direktori privat `.adopsi-…/` **di sebelah** direktori konfigurasi. Cadangan dapat memuat rahasia: simpan lokal, di luar distribusi. Jangan gunakan `sudo`.

Jika ada perubahan sewaktu meninjau, ulangi perbandingan dan ambil keputusan baru. Bila operasi gagal atau terputus saat pertukaran, jangan menebak versi yang aktif: periksa berkas aktif dan slot cadangan secara privat. Untuk membatalkan perubahan yang sudah berhasil, cocokkan dulu berkas aktif dengan hasil yang disetujui. Jika ada perubahan lebih baru, batalkan hanya bagian pilihan di atas versi terkini; jangan menimpa suntingan tersebut dengan cadangan lama.

## Kapan perlu cara manual?

- Alat memerlukan Python 3.10+, berkas `opencode.json` biasa milik sendiri, direktori tepercaya, serta Linux dan sistem berkas yang mendukung *file lease* dan `RENAME_EXCHANGE` pada sistem berkas yang sama. Berkas dan direktori yang dibandingkan tidak boleh dapat ditulis pihak lain. Hak tulis grup diterima hanya bila grup itu grup pribadi Anda, seperti hasil `umask 002` bawaan Fedora (berkas 0664, direktori 0775); selain itu, termasuk berkas ber-ACL yang membuka hak tulis bagi pengguna atau grup lain, alat menolak dan menyarankan `chmod go-w`. Yang diperiksa: `opencode.json` distribusi dan yang aktif, serta saat menerapkan juga direktori konfigurasi dan induknya. Jangan jalankan pada direktori konfigurasi yang juga merupakan direktori distribusi sumber.
- OpenCode mendukung **JSONC**. Jika ada `opencode.jsonc`, komentar, koma terakhir, kunci ganda, konfigurasi warisan atau deklarasi dari sumber lain, tinjau sumber yang benar di editor lokal. Jangan memformat ulang seluruh dokumen. Untuk kunci ganda, tentukan dulu maksud pemilik; jangan memilih kunci pertama/terakhir lewat parser. Jika berkas belum ada, cek semua sumber lain dulu; buat berkas baru hanya setelah memilih deklarasinya dan tanpa menimpa berkas yang muncul sementara itu.
- Untuk symlink (termasuk direktori induk), hardlink, berkas milik pengguna lain, atau alias/wrapper yang asalnya belum jelas, berhenti. Minta pemilik menentukan sumber kanonik; jangan menulis melalui tautan atau memaksa penggantian.
- **Panduan, skill, dan plugin lokal:** bandingkan hanya path publik yang dipertimbangkan. Misalnya, `cmp -s -- AGENTS.md "$aktif/AGENTS.md"` membandingkan dua berkas biasa tanpa mencetak teks: kode `0` sama, `1` berbeda, kode lain gagal. Bila berbeda, baca sendiri di editor privat dan pilih apa yang perlu dipertahankan. Untuk penambahan yang disetujui, siapkan salinan lengkap di luar direktori aktif, termasuk dependensi relatif dan izin eksekusi. Periksa ulang sumber, kedua direktori induk, dan targetnya. Bila **target harus baru**, dengan GNU coreutils 9.5 atau lebih baru, `mv -T --no-copy --update=none-fail -- "$siap" "$tujuan"` memindahkan salinan siap pakai pada sistem berkas yang sama dan gagal bila tujuan sudah ada. Jangan memakai opsi penggantian ketika perintah gagal. Untuk target yang sudah berisi perubahan pemilik, jangan menyalin direktori di atasnya. Cocokkan hasil dan sumber skill/perintah proyek sebelum melepas sumber lama.
- **Layanan dan TokenEconomizer:** pertahankan `service.json` aktif beserta autentikasi dan environment milik Anda. [Contoh publik](service.example.json) hanya mencantumkan dua nilai nonrahasia untuk dibandingkan bila instalasi lama sudah memakai environment khusus layanan. Paket TE baru memiliki bawaan itu sendiri; tidak perlu menggabungkan contoh, mengganti berkas layanan atau menyunting konfigurasi TE bersama. [Panduan plugin](plugins/tokeneconomizer/README.md) menjelaskan prioritas pilihan pemilik dan cara memeriksa hasilnya.
- Jika direktori aktif merupakan **klon paket lama**, `git ls-files -- service.json` di direktori itu memeriksa nama saja. Bila hasilnya `service.json`, aturan abaikan tidak melindungi salinan yang sudah terlacak. Jangan menarik penghapusan berkas ke direktori aktif, memasukkannya ke commit, atau menampilkan diff isinya. Gunakan distribusi baru di folder terpisah untuk adopsi selektif di atas. Instalasi yang bukan repo Git tidak memerlukan langkah Git.

Untuk setiap perlakuan manual, simpan cadangan pribadi di luar distribusi **setelah** menyetujui perubahan. Periksa identitas berkas, isi dan izin lagi tepat sebelum menulis, simpan hanya hasil utuh melalui penggantian atomik, lalu periksa kembali pada OpenCode. Jika penyimpanan aman atau hasilnya tidak bisa dipastikan, catat `gagal` atau `belum diuji` dan pertahankan versi pemilik.
