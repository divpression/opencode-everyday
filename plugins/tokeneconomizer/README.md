# TokenEconomizer untuk OpenCode V2

Direktori ini memuat adapter OpenCode, dispatcher `plugin/scripts/te-hook`, CLI `plugin/scripts/te`, dan pustaka Python dari [microsoft/TokenEconomizer, commit `7993da5`](https://github.com/microsoft/TokenEconomizer/tree/7993da53b42288263e2837c96707a2fc30f90066). Lisensi: [MIT, Microsoft](LICENSE). `package.json` menunjuk ke adapter V2 asli. Perubahan lokal pada runtime hanya di `tokeneconomizer/plugin/context.py` dan `config.py`: hook dan CLI meneruskan host ke pemuat konfigurasi agar OpenCode punya dua nilai bawaan sendiri. Tidak perlu memasang plugin host lain.

**Instalasi baru (Linux).** Direktori `plugins/tokeneconomizer/` ditemukan oleh OpenCode. Pertahankan struktur dan izin eksekusi kedua peluncur. Prasyarat dispatcher ialah Python 3.10 atau lebih baru pada `PATH` proses OpenCode; pustaka yang disertakan memakai pustaka standar Python. Tidak perlu npm, pip, checkout terpisah, symlink, atau variabel path ke instalasi lain. Jangan daftarkan salinan kedua di `opencode.json`. Pada instalasi lama yang sudah memiliki adapter aktif, gunakan satu adapter saja.

Untuk host `opencode`, di setiap folder, bawaannya `microskills=envfacts` dan `loopguard=off`. Fakta lokal tetap tersedia; pengusul fakta, penilai pengulangan dan penulis saran berbasis model tidak dipanggil. Permintaan biasa OpenCode tetap memakai model sesi. Host lain mempertahankan bawaan hulu. Paket tidak menulis variabel ke lingkungan layanan atau shell.

Bila Anda sudah memakai TokenEconomizer di host lain, `config.json` bersama itu berlaku juga di OpenCode dan mengalahkan bawaan host. Urutan prioritas, dari yang terendah: bawaan host → konfigurasi TE global → konfigurasi TE repositori → environment proses TE (`TE_MICROSKILLS`, `TE_LOOPGUARD`). Pilihan eksplisit dapat mengaktifkan kembali panggilan model. Bila instalasi lama menetapkan environment khusus layanan OpenCode, hook mewarisinya saat layanan dimulai; CLI di terminal memakai environment terminalnya sendiri.

**Apa yang tersimpan.** Riwayat dan resume sesi adalah milik OpenCode. Secara terpisah, TE dapat menulis teks pengguna, masukan alat, hasil atau error alat dan data pemakaian ke `$TOKENECONOMIZER_HOME/opencode-sessions/<id>.json` (bawaan `~/.tokeneconomizer/`). Ini juga berlaku di folder belajar atau percakapan pribadi. Status dan fakta dari pola yang dikenali dikelompokkan di `repos/<kunci>/opencode/` di bawah direktori yang sama. Dua percakapan singkat belum tentu menghasilkan fakta baru. Fakta yang disisipkan ke konteks ikut dalam permintaan model sesi. Menonaktifkan penilai tidak mematikan ekspor atau menghapus arsip.

Sesudah giliran pertama, periksa status TE dari folder yang dipakai:

```sh
"${TOKENECONOMIZER_HOME:-$HOME/.tokeneconomizer}/bin/te" --host opencode status
```

`active` di daftar plugin saja belum membuktikan dispatcher berjalan. Peluncur `bin/te` dibuat oleh dispatcher; cocokkan status, folder dan ID sesi dengan contoh sintetis milik Anda. Setup ini tidak mengukur penghematan biaya pengguna. Pemangkasan daftar alat TE tidak tersedia di host OpenCode pada pin ini.
