# Ponytail untuk OpenCode V2

Sumber: [DietrichGebert/ponytail `v5.3.3`](https://github.com/DietrichGebert/ponytail/tree/7801d061243d7b753bad0e0b3c057cd250b11755), paket npm [`@dietrichgebert/ponytail@5.3.3`](https://registry.npmjs.org/@dietrichgebert%2fponytail/5.3.3), [lisensi MIT](LICENSE). Integritas tarball:

```text
sha512-Gq0ESMi1ZkcY+dvH1dyhOzR3+pYQ/LGW39E4dExcCzhaLe1AMPE43sPrW/JbEiaC986dUWeSzs97WfTABLkdDg==
```

`plugins/ponytail/` adalah satu plugin lokal yang ditemukan OpenCode. `index.mjs` memanggil adapter resmi `.opencode/plugins/ponytail.mjs` satu kali. Adapter, pembaca frontmatter dan kedua berkas `hooks/` dipertahankan dari tarball. Tidak perlu menambah entri `plugins` di JSON atau memasang paket npm kedua.

Adapter mengurus `/ponytail`, mode dan injeksi aturan. Tanpa pilihan yang tersimpan, level bawaan adalah `full`. Level berlaku lintas sesi dan folder: pertanyaan teknis maupun percakapan biasa bisa menerima aturan yang sama. Teks aturan kurasi membatasi prosedur teknis pada pekerjaan teknis. `/ponytail status` mengajukan pertanyaan status ke model; `/ponytail off` mematikan injeksi, dan `/ponytail full` mengaktifkannya lagi. Lihat `/ponytail-help` untuk urutan default dan lokasi pengaturan pada Linux.

Perintah `ponytail-{debt,review,audit,help,gain}` melampirkan **ID skill native** ke prompt. Berkas `skills/<id>/SKILL.md` yang dipilih OpenCode adalah satu-satunya isi prosedur untuk perintah dan skill itu. Kurasi ini membawa koreksi penanda HTML/SQL dari prosedur OMP, hasil berbahasa Indonesia, serta review dan audit tambahan yang mengikuti workflow proyek. Proyek dapat mengganti skill atau perintah sesuai aturan prioritas OpenCode.
