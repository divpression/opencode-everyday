# opencode-everyday

Instruksi tingkat pengguna, panduan agen, perintah, skill, plugin, dan deklarasi MCP untuk OpenCode V2. Repositori ini menyediakan lingkungan terstruktur untuk alur kerja rekayasa perangkat lunak harian, eksplorasi kode, dan manajemen tugas.

Lima komponen utama mengendalikan perilaku agen, batasan keamanan, dan alur eksekusi:

- [AGENTS.md](AGENTS.md) menetapkan batas wewenang teknis, kepemilikan keputusan oleh manusia, aturan mode perencanaan (*planning mode*), batasan penambahan dependensi, dan komunikasi bilingual.
- [opencode.json](opencode.json) mengatur deklarasi server MCP, plugin Plannotator, serta konfigurasi agen `planner` primer dengan pembatasan izin baca-saja (*read-only*).
- `plugins/` memuat plugin lokal yang dimuat otomatis oleh OpenCode: agen `audit-only` (riset lengkap tanpa mengubah apa pun), Ponytail (*minimal-diff*), dan TokenEconomizer (arsip sesi dan fakta lokal).
- `skills/` menyediakan katalog skill untuk orkestrasi tiket, terminal persisten Herdr, graf kode, ekstensi Chrome, panduan web modern, dan manajemen rilis/deploy.
- [ADOPSI.md](ADOPSI.md) dan [adopsi.py](adopsi.py) menyediakan utilitas perbandingan dan adopsi selektif berbasis pertukaran inode atomik di Linux untuk instalasi lama tanpa menimpa konfigurasi privat.

## Keamanan dan batasan wewenang

Sesuai panduan di `AGENTS.md`:
- Persetujuan eksplisit berlingkup (*scoped approval*) diwajibkan sebelum melakukan commit lokal (di luar rencana yang telah disetujui), push Git, mutasi issue atau PR, rilis/deploy, migrasi basis data produksi, operasi data yang destruktif, atau tindakan yang menimbulkan biaya tambahan.
- Berkas rahasia, kredensial, token, berkas `.env`, dan kunci SSH tidak boleh dihapus atau ditimpa.
- Uji coba dibatasi maksimal 2 pekerja tes lokal konkuren lintas proses induk dan pekerja.
- Pada mode perencanaan (*planning mode*), agen perencana tidak diizinkan menyunting berkas, menulis berkas, atau menjalankan perintah shell. Seluruh rencana diajukan ke Plannotator untuk ditinjau oleh pengguna.

## Perintah

Plugin lokal di repositori ini mendaftarkan perintah slash berikut:

### `/codebase-audit [target]`
Menjalankan audit struktural arsitektur dan grafik pemanggilan secara baca-saja pada proyek atau target direktori tertentu.
- Memanfaatkan `codebase-memory` (atau fallback pencarian kode lokal) untuk menelusuri hierarki panggilan (*call graph*) dan referensi simbol.
- Mengidentifikasi *shallow modules* (pembungkus tipis yang menambah kompleksitas navigasi tanpa menyederhanakan kode pemanggil).
- Menandai duplikasi komponen antarmuka pengguna (UI) dan utilitas fungsi yang disalin antar-modul.
- Mengelompokkan temuan berdasarkan tingkat prioritas (Tinggi, Sedang, Rendah) disertai lokasi konkret dan rekomendasi solusi minimal.

### `/modern-web-audit [target]`
Mengaudit kode antarmuka klien (HTML, CSS, dan JavaScript) menggunakan korpus lokal Google Chrome Modern Web Guidance.
- Memeriksa skrip modal/dialog khusus terhadap kapabilitas bawaan web seperti elemen native `<dialog>` dan Popover API.
- Memeriksa peretasan tata letak terhadap CSS modern (Subgrid, Container Queries `@container`, `:has()`, dan `light-dark()`).
- Memeriksa validasi form kustom terhadap `:user-invalid` dan kontrol form native.
- Panduan dibaca dari korpus lokal dengan `DISABLE_TELEMETRY=1`, dan audit tidak mengubah berkas proyek.

### `/project-agents [lingkup]`
Menelaah konfigurasi proyek, manifest dependensi, dan perintah aktif, lalu menyusun usulan penambahan instruksi ke `AGENTS.md` proyek.
- Mempertahankan bagian yang dikelola alat eksternal atau workflow Matt Pocock (`## Agent skills`, `Issue tracker`, `Domain docs`).
- Menampilkan usulan diff di jendela obrolan; penerapan berkas ke disk merupakan langkah terpisah yang memerlukan persetujuan.

### `/ponytail [level]`
Mengatur mode rekayasa minimalis (lazy senior dev) untuk menghasilkan perubahan kode paling ringkas yang menyelesaikan masalah secara tuntas.
- Pilihan level: `lite`, `full` (bawaan), `ultra`, `off`, atau `status` untuk melihat level aktif.
- Pilihan disimpan di berkas `.ponytail-active` pada direktori konfigurasi (diabaikan oleh Git).
- Menyediakan perintah pendukung:
  - `/ponytail-audit`: Audit kualitas minimal-diff pada repositori atau folder.
  - `/ponytail-debt`: Menelusuri komentar jalan pintas teknis (`shortcut:` atau `ponytail:`).
  - `/ponytail-review`: Meninjau diff atau berkas terpilih dengan lensa minimal-diff.
  - `/ponytail-help`: Menampilkan referensi perintah dan level mode Ponytail.
  - `/ponytail-gain`: Menampilkan ringkasan tolak ukur publik Ponytail.

## Agen dan alur perencanaan

Konfigurasi di `opencode.json` menyelaraskan alur kerja perencanaan terstruktur dengan tinjauan visual browser melalui [@plannotator/opencode](https://github.com/backnotprop/plannotator):

1. **Agen `plan` bawaan dinonaktifkan** (`disabled: true`).
2. **Agen `planner` primer** disetel dengan izin baca-saja ketat (`edit: deny`, `write: deny`, `shell: deny`). Agen ini bertugas membaca, meneliti kode, berdiskusi, dan menyusun rencana tindakan.
3. Saat rencana sudah matang, agen memanggil `submit_plan` untuk membuka tinjauan rencana visual di peramban pengguna.
4. Setelah pengguna menyetujui rencana (*Approve*), Plannotator secara otomatis mengoper kendali sesi ke agen pelaksana (*build agent*) untuk langsung mengeksekusi implementasi sesuai cakupan rencana yang telah disepakati.

## Agen `audit-only`

Perintah `/codebase-audit`, `/modern-web-audit`, dan `/project-agents` memindahkan sesi ke agen utama `audit-only`. Agen ini memakai alat riset yang sama dengan Build (web, MCP, skill, graf kode), tetapi tidak boleh mengubah apa pun:

| Status | Alat |
| :--- | :--- |
| Diizinkan | Baca berkas (`read`, `glob`, `grep`), skill, `webfetch` dan `websearch`, MCP baca (Context7, GitHub baca, Codebase Memory baca), peramban Playwright, dan pertanyaan kepada pengguna |
| Minta konfirmasi | `shell`, setiap perintah |
| Ditolak | `edit`/`write`/`patch`, subagen, Code Mode, alat tulis GitHub dan Codebase Memory, alat Playwright yang menjalankan kode atau mengunggah berkas (`browser_run_code_unsafe`, `browser_file_upload`, `browser_drop`), serta alat lain yang tidak dikenal |

- Instruksi agen mewajibkan setiap temuan diverifikasi ke sumber, hasil perintah, atau halaman rujukan, dan setiap usulan perbaikan disertai dampaknya.
- `shell` hanya dijaga oleh konfirmasi: perintah yang Anda setujui berjalan dengan wewenang penuh, jadi setujui hanya perintah baca.
- Untuk melanjutkan dengan perubahan, pilih agen lain, misalnya Build.
- Daftar izin ada di `plugins/audit-only/index.js` (`rules`). Alat baru ditolak sampai ditambahkan ke daftar itu.
- Setelah plugin diperbarui, jalankan `/reload` di OpenCode atau mulai ulang OpenCode agar plugin baru termuat.

## Alur kerja tiket dan proses latar belakang

Repositori ini mendukung koordinasi tugas berjenjang:

- **Perencanaan Roadmap (`@ticket-orchestrator`)**: Menelaah tiket proyek, mengurai urutan ketergantungan antar-tugas, mengklasifikasikan kompleksitas tugas (L1 hingga L4) untuk alokasi model pekerja yang tepat dan hemat biaya, serta menyusun berkas roadmap eksekusi di `.ai/`.
- **Terminal Persisten & Subagen (`@herdr-core`)**: Mengelola subagen atau proses latar belakang jangka panjang (seperti dev server atau tes berdurasi lama) di jendela terminal persisten melalui CLI `hc` ([Herdr Core](https://herdr.dev)), menjaga proses tetap berjalan tanpa bergantung pada tmux manual atau perintah `&`.

## Katalog skill

| Skill | Tujuan | Rujukan / Alat Utama |
| :--- | :--- | :--- |
| `ticket-orchestrator` | Perencanaan urutan tiket, model pekerja, dan roadmap | Menghasilkan berkas roadmap di direktori `.ai/` |
| `herdr-core` | Eksekusi proses latar belakang dan subagen di terminal persisten | CLI `hc`, mendeteksi lingkungan `$HC_TERMINAL_ID` |
| `codebase-memory` | Penelusuran graf kode untuk analisis dampak perubahan (*blast radius*) | Pemanggilan inbound/outbound, `trace_path`, kueri Cypher via `codebase-memory-mcp` |
| `chrome-extensions` | Rekayasa ekstensi Chrome Manifest V3 dan kesiapan Web Store | Validasi izin, CSP sandbox, template persiapan listing toko |
| `modern-web-guidance` | Panduan kapabilitas platform web modern (HTML, CSS, JS, PWA) | Skrip lokal `modern-web.mjs`, `search.mjs`, `legacy-scan.mjs` |
| `deploy` | Manajemen rilis pementasan (*staging*) dan produksi | Runbook privat pemilik, verifikasi pre-flight, dan prosedur rollback |
| `project-agents` | Pengelola instruksi repositori aditif untuk `AGENTS.md` | Disediakan oleh plugin `audit-only` |
| `ponytail` & varian | Prinsip minimal-diff dan buku besar hutang teknis | Disediakan oleh plugin `ponytail`, melacak tag `shortcut:` |

## Plugin dan data yang tersimpan

- **[Ponytail](plugins/ponytail/README.md)**: Ditemukan otomatis dari folder `plugins/`. Pilihan level disimpan di `.ponytail-active` di direktori konfigurasi.
- **[TokenEconomizer](plugins/tokeneconomizer/README.md)**: Ditemukan otomatis dari folder `plugins/`. Memerlukan Python 3.10+ di `PATH` sistem. Nilai bawaan untuk OpenCode adalah `microskills=envfacts` dan `loopguard=off` agar fakta lokal tersedia tanpa memanggil model pembantu eksternal. Arsip jejak per sesi disimpan di `${TOKENECONOMIZER_HOME:-$HOME/.tokeneconomizer}/opencode-sessions/`, sedangkan status per repositori disimpan di `repos/`.
- **[@plannotator/opencode 0.29.19](https://github.com/backnotprop/plannotator/releases/tag/v0.29.19)**: Dideklarasikan di `opencode.json`. Berkas rencana yang disetujui disimpan secara lokal di `~/.plannotator/plans/`. Fitur CLI tambahan (`/plannotator-*`) memerlukan executable `plannotator` terpasang di sistem.

## Prasyarat empat MCP

Server MCP dikonfigurasi di `opencode.json`. Keempat MCP ini merupakan sarana bantu fungsional dan bukan syarat wajib untuk percakapan dasar:

| Layanan MCP | Tipe | Prasyarat & Autentikasi |
| :--- | :--- | :--- |
| **GitHub** | Remote | Endpoint resmi GitHub Copilot MCP (`https://api.githubcopilot.com/mcp/`). Memerlukan Personal Access Token Anda melalui variabel lingkungan `GITHUB_PERSONAL_ACCESS_TOKEN`. |
| **Context7** | Remote | Endpoint OAuth Context7 (`https://mcp.context7.com/mcp/oauth`). Autentikasi dilakukan melalui perintah `/mcps` di OpenCode. |
| **Codebase Memory** | Local | Memerlukan biner sistem [`codebase-memory-mcp`](https://github.com/DeusData/codebase-memory-mcp) di `PATH`. Proyek target harus diindeks sebelum penelusuran simbol graf dapat dilakukan. |
| **Playwright** | Local | Dijalankan via `npx -y @playwright/mcp@0.0.86 --browser chromium --headless --isolated`. Memerlukan Node.js 20+, `npx`, dan Chromium beserta pustaka pendukung Linux. |

Status koneksi MCP dapat diperiksa per lokasi kerja menggunakan perintah `/mcps` atau `opencode mcp list`.

## Instalasi

### 1. Instalasi baru (klon bersih)
Jika Anda belum memiliki direktori konfigurasi OpenCode di Linux:

```sh
tujuan="${XDG_CONFIG_HOME:-$HOME/.config}/opencode"
if [ ! -e "$tujuan" ] && [ ! -L "$tujuan" ]; then
  git clone https://github.com/divpression/opencode-everyday.git "$tujuan"
else
  echo 'Direktori sudah ada; gunakan panduan adopsi instalasi lama.'
fi
```

Setelah klon selesai, buka terminal dan jalankan `opencode`. Saat pertama kali dijalankan, OpenCode akan membuat berkas autentikasi privat `service.json` secara otomatis (diabaikan oleh Git).

### 2. Mengadopsi ke instalasi OpenCode yang sudah berjalan
Jika Anda sudah memiliki instalasi OpenCode aktif, klon repositori ini ke folder terpisah dan gunakan utilitas perbandingan atomik kami:

```sh
# Jalankan dari akar folder klon distribusi
aktif="${XDG_CONFIG_HOME:-$HOME/.config}/opencode"
python3 -IB adopsi.py "$aktif/opencode.json"
```

Ikuti panduan lengkap di [ADOPSI.md](ADOPSI.md) untuk memilih dan menerapkan bagian yang diinginkan secara aman tanpa menimpa berkas kredensial privat Anda.

## Aturan bahasa

- Percakapan, pertanyaan, rencana, dan laporan yang ditujukan kepada pengguna menggunakan **Bahasa Indonesia**.
- Pengidentifikasi kode, komentar teknis dalam kode, pesan commit Git, dan prompt penugasan pekerja menggunakan **Bahasa Inggris**.
- Dokumentasi yang sudah ada di proyek tetap mempertahankan bahasa aslinya.

## Lisensi

Repositori ini dilisensikan di bawah lisensi MIT. Lihat berkas [LICENSE](plugins/ponytail/LICENSE) untuk detail lisensi komponen terkait.
