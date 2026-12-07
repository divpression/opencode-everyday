# Setup OpenCode untuk kerja dan nonkerja

[AGENTS.md](AGENTS.md) adalah panduan global untuk AI. Anda bisa memakai folder mana pun untuk mengobrol, belajar, atau mengerjakan proyek. Bahasa percakapan bawaan adalah Bahasa Indonesia; instruksi untuk AI ditulis dalam bahasa Inggris.

## Instalasi baru

Untuk mulai berbicara, cukup [OpenCode V2](https://opencode.ai/docs/) dan akses ke satu model dengan akun Anda. Jika penyedia memerlukan login, buka `/connect` dan ikuti [petunjuk penyedia](https://opencode.ai/docs/providers). Anda tetap memilih model dan tingkat penalaran; paket ini tidak menetapkan model, agen bawaan, atau batas konteks. Keempat MCP bukan syarat untuk mengobrol.

Pada Linux dengan **tujuan yang belum ada**, klon repositori ini:

```sh
tujuan="${XDG_CONFIG_HOME:-$HOME/.config}/opencode"
if [ ! -e "$tujuan" ] && [ ! -L "$tujuan" ]; then
  git clone https://github.com/divpression/opencode-everyday.git "$tujuan"
else
  echo 'Direktori sudah ada; ikuti panduan adopsi instalasi lama.'
fi
```

Akar distribusi adalah direktori yang berisi README ini, [opencode.json](opencode.json), `AGENTS.md`, `plugins/` dan `skills/` berdampingan. Pada klon distribusi yang benar, semuanya langsung berada di direktori konfigurasi. Tidak ada wizard atau pemasangan OMP/Pi. Saat pertama kali layanan berjalan, OpenCode membuat `service.json` privat untuk autentikasi. Berkas itu dan varian nama layanan diabaikan oleh Git. [Contoh dua setelan TE](service.example.json) hanya untuk rujukan instalasi lama; biarkan berkas layanan dibuat sendiri. Periksa versi dengan `opencode --version` dan lokasi dengan `opencode debug paths config`.

**Sudah menggunakan OpenCode?** Ambil distribusi di folder terpisah dan ikuti [Adopsi instalasi lama](ADOPSI.md). Anda dapat melihat perbedaan tanpa menampilkan nilai privat, mengambil satu bagian, atau membatalkan semuanya.

## Memulai dan melanjutkan percakapan

Buka terminal di folder pilihan, lalu jalankan `opencode`. Anda bisa langsung berbicara tanpa mendaftarkan folder atau memilih kategori kerja/belajar. Untuk mengirim satu pesan dari terminal, contohnya:

```sh
opencode run "Bantu saya memahami mengapa langit tampak biru."
```

Untuk kembali ke percakapan tertentu, lihat ID-nya dengan `opencode session list`, lalu buka dengan `opencode --session ID_SESI`. Ganti `ID_SESI` dengan ID yang Anda pilih. Jika ingin langsung mengirim pesan ke sesi tersebut:

```sh
opencode run --session ID_SESI "Lanjutkan penjelasan tadi."
```

Riwayat dan resume dikelola OpenCode. Catatan baru ditulis ke folder bila Anda memintanya atau menyepakatinya sebagai hasil pekerjaan. `AGENTS.md`, skill, serta workflow pilihan proyek berlaku di ruang kerja itu. Tanpa workflow khusus, Anda bisa langsung bekerja.

## Memilih cara kerja di proyek

| Jika Anda ingin… | Contoh yang diketik di OpenCode |
|---|---|
| Meminta saran urutan tiket | `@ticket-orchestrator Urutkan tiket A dan B; beri saran saja.` Anda mendapat rencana di chat. Pemilihan model pekerja tidak mengganti model percakapan atau memulai pekerja. |
| Menjalankan proses latar belakang atau subagen di terminal persisten | `@herdr-core Jalankan server dev di terminal latar belakang dan beri tahu saya bila ada galat.` Sarana netral lewat `hc`; tidak bergantung pada workflow proyek. Anda tetap memilih cara kerja dan skill implementasi untuk proyek Anda. |
| Memeriksa kesiapan rilis | `@deploy Periksa kesiapan staging dari runbook privat ~/panduan/rilis.md; cukup rencana lokal.` Ganti path contoh dengan runbook Anda. Membaca server, merilis, dan menjalankan migrasi memerlukan persetujuan sesuai target dan dampaknya. |
| Mengaudit tanpa mengedit | `/codebase-audit Telusuri pemanggil komponen pembayaran` atau `/modern-web-audit Periksa fokus dialog konfirmasi`. Untuk pencarian dan pengambilan panduan Modern Web lewat CLI lokal, sediakan **Node.js 22 atau lebih baru**. Perintah audit memindahkan sesi ke agen `audit-only` yang hanya membaca; untuk melanjutkan dengan perubahan, pilih agen lain, misalnya Build. |
| Memperbaiki panduan proyek | `/project-agents Usulkan tambahan perintah tes untuk AGENTS.md`. Tinjau diff di chat; penerapan adalah langkah terpisah. `/init` bawaan tetap tersedia. |

## Plugin dan data yang tersimpan

- [Ponytail](plugins/ponytail/README.md) ditemukan dari `plugins/`; level awal `full` untuk pekerjaan teknis. Pilihan lewat `/ponytail` bertahan lintas folder dan sesi; ia disimpan di berkas `.ponytail-active` pada direktori konfigurasi, yang diabaikan Git.
- [TokenEconomizer](plugins/tokeneconomizer/README.md) juga ditemukan dari `plugins/`. Dispatcher memerlukan Python 3.10+ di `PATH` layanan. Di semua folder, bawaan paket untuk OpenCode adalah `microskills=envfacts` dan `loopguard=off`: fakta lokal tetap tersedia tanpa model pembantu. Pilihan eksplisit pemilik tetap berlaku. **TE dapat menyimpan salinan lokal teks pengguna, masukan dan hasil alat, termasuk di ruang nonkerja**, terpisah dari riwayat OpenCode. Arsip per sesi ada di `${TOKENECONOMIZER_HOME:-$HOME/.tokeneconomizer}/opencode-sessions/`; status dan fakta per lokasi ada di `repos/` di bawah direktori yang sama. Bila Anda sudah memakai TokenEconomizer di host lain dan `config.json` bersamanya mengatur `microskills` atau `loopguard`, nilai itu mengalahkan bawaan OpenCode; periksa dengan `"${TOKENECONOMIZER_HOME:-$HOME/.tokeneconomizer}/bin/te" --host opencode config show` setelah giliran pertama. Lihat cara memeriksa setelan efektif di README plugin.
- [Plannotator 0.29.19](https://github.com/backnotprop/plannotator/releases/tag/v0.29.19) dideklarasikan di `opencode.json`. Pilih **Plan** bawaan untuk meninjau rencana; `submit_plan` membuka tinjauan di peramban. Mode `plan-agent` memakai agen Plan bawaan; agen perencana buatan Anda sendiri dapat ditambahkan lewat opsi `planningAgents` plugin. Tinjauan rencana dapat berjalan dengan runtime tertanam; anotasi berkas dan tinjauan diff lewat perintah `/plannotator-*` yang memakai CLI memerlukan executable `plannotator` tersendiri di `PATH` layanan. Rencana yang disimpan Plannotator merupakan data lokal tersendiri. Persetujuan rencana tidak memberikan izin otomatis untuk tindakan eksternal.

Tidak perlu mendaftarkan Ponytail atau TokenEconomizer lagi di `plugins` dalam JSON. `opencode plugin list` membantu menemukan plugin beserta sumbernya; keberhasilan sebuah fitur diperiksa dari hasilnya, misalnya terbukanya tinjauan dan kembalinya umpan balik.

## Prasyarat empat MCP

| Fitur | Untuk memakainya |
|---|---|
| **GitHub** | Endpoint resmi GitHub memakai `GITHUB_PERSONAL_ACCESS_TOKEN` **milik Anda** melalui [referensi environment](https://github.com/github/github-mcp-server/blob/main/docs/installation-guides/install-opencode.md). Sediakan token dengan hak sesuai kebutuhan lewat pengelola rahasia Anda ke proses layanan OpenCode; paket tidak memuat nilainya. Login ke penyedia model atau ke Git saja tidak membuktikan akses MCP. |
| **Context7** | Perlu jaringan dan login akun sendiri ke [endpoint OAuth Context7](https://context7.com/docs/resources/all-clients#oauth-authentication). Bila perlu autentikasi, buka `/mcps`, pilih `context7`, lalu masuk lewat peramban. |
| **Codebase Memory** | Sediakan executable sistem [`codebase-memory-mcp` 0.10.8](https://github.com/DeusData/codebase-memory-mcp/releases/tag/v0.10.8) di `PATH` layanan. Cocokkan `codebase-memory-mcp --version`; untuk menelusuri simbol, proyeknya juga harus sudah diindeks. |
| **Playwright** | Perlu Node.js 20+, `npx`, dan Chromium beserta pustaka Linux-nya. Deklarasi memakai [`@playwright/mcp@0.0.86`](https://github.com/microsoft/playwright-mcp/tree/v0.0.86), tanpa profil browser pribadi. Untuk mengambil Chromium yang cocok dengan pin ini: `npx -y playwright@1.66.0-alpha-2026-11-18 install chromium`. |

Paket npm yang disematkan perlu tersedia di cache atau dapat diunduh saat pertama dipakai. Dari **folder yang akan digunakan**, periksa `/mcps` atau `opencode mcp list`: `connected` berarti terkoneksi di lokasi itu, `needs authentication` menunggu login, `failed` berarti koneksi gagal, dan `disabled` berarti dinonaktifkan. Daftar layanan bukan bukti hak atas repo atau bahwa browser sudah bisa dibuka. Setelan proyek bisa berbeda; jangan membagikan pesan kesalahan mentah dari instalasi pribadi.

Baseline: **OpenCode 2.4.4 di Linux**. Dalam uji dengan cache terisi, data sintetis dan jaringan loopback, kedua MCP lokal terhubung, umpan balik Plannotator kembali ke sesi Plan, dan dua layanan jarak jauh berstatus `failed` tanpa jaringan. Akun dan kuota Anda hanya dapat diverifikasi di instalasi Anda sendiri.
