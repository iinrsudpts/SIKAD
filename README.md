# Memperbarui SIKAD dari 0.2 ke 0.3

Untuk instalasi yang sudah berjalan, cukup unggah seluruh isi hasil ekstraksi ke akar repositori iinrsudpts/SIKAD pada cabang main. Pertahankan folder dist. Pastikan budget.mjs, rupiah.mjs dan components.jsx berada sejajar dengan package.json. Commit sekali. Tunggu deployment Cloudflare Pages sukses, lalu muat ulang halaman. Periksa tulisan Versi uji 0.3 di halaman masuk. Seluruh pengaturan lama tetap dipakai. Tidak ada perubahan skema, jangan jalankan ulang setup.sql.

## Memperbaiki pagu Rp5 juta

1. Pilih Buku 2025 dan bulan saat pagu dicatat. Buka Anggaran dan temukan rekening ATK yang bernilai Rp5.000.000.
2. Klik Edit. Kode rekening terkunci. Ganti nominal dengan 50000000. Pastikan muncul Rp50.000.000 dan Lima puluh juta rupiah.
3. Isi alasan koreksi, misalnya Salah input jumlah nol. Pilih Periksa dahulu. Selisih yang diharapkan adalah +Rp45.000.000. Kembali untuk memperbaiki atau pilih Ya, simpan.
4. Periksa riwayat pagu dan sisa anggaran. Jika belum ada belanja, sisa pagu Rp50.000.000. Saldo bank dan kas tidak berubah.

Gunakan Revisi untuk perubahan resmi dengan dasar dokumen. Nilai pengganti adalah total baru. Hapus menonaktifkan rekening dalam periode yang dipilih dan menyimpan riwayat. Rekening dengan transaksi belanja atau SPJ panjar aktif tidak bisa dihapus. Buku yang ditutup tidak dapat dikoreksi pada bulan tersebut. Perubahan berlaku mulai bulan terpilih, paling awal tanggal mulai pembukuan. Catatan lama tanpa jenis perubahan tetap ditampilkan sebagai pagu awal atau perubahan lama.

Masukkan rupiah bulat. Tempel nominal seperti Rp50.000.000 atau 50000000. Pada pemeriksaan nominal gunakan Kembali untuk mengubahnya. Untuk menambahkan rekening berbeda gunakan Tambah pagu. Jangan mengulangi Tambah pagu untuk kode yang sudah aktif.

---
## Instalasi baru saja

# SIKAD Chapter 1 • Uji online 0.3

Bendahara Pengeluaran BLUD RSUD dr. Achmad Diponegoro Putussibau

Paket ini disiapkan untuk satu bendahara dan satu RSUD. Semua contoh harus menggunakan data fiktif sampai pengelola RSUD meninjau keamanan, SOP, dan format laporan. Tidak ada akun, proyek, kunci maupun data nyata dalam paket.

## 1. Supabase

1. Buat proyek khusus di [Supabase](https://supabase.com/dashboard). Simpan sandi database di pengelola kata sandi.
2. Buka SQL Editor, pilih New query, salin seluruh isi setup.sql dan pilih Run sekali. Periksa keberadaan tabel sikad_journal serta bucket privat sikad-bukti. Jangan menonaktifkan RLS atau membuka akses publik. Jika nama sudah dipakai, hentikan dan periksa proyek yang dipilih.
3. Di Authentication, aktifkan email dan kata sandi, matikan pendaftaran pengguna umum. Di Users pilih Add user lalu Create new user. Gunakan email bendahara dan kata sandi unik. Pastikan email terkonfirmasi. Salin User UID pengguna tersebut.
4. Ambil URL proyek melalui Connect dan dua API key dari pengaturan proyek. Gunakan jenis baru sb_publishable_ dan sb_secret_. URL berakhir .supabase.co tanpa garis miring akhir. Jangan gunakan password database sebagai API key.
5. Pastikan Data API aktif untuk skema public. Akun browser tidak mempunyai hak langsung terhadap tabel. Server Pages memeriksa identitas bendahara melalui Supabase Auth untuk setiap permintaan sebelum mengakses data.

## 2. GitHub

Buat repositori PRIVATE kosong bernama sikad-rsad. Ekstrak ZIP di komputer. Pilih Add file kemudian Upload files. Seret seluruh isi folder termasuk direktori dist ke akar repositori. Jangan mengunggah ZIP sebagai satu file. Pastikan README.md, setup.sql, package.json dan folder dist berada sejajar di cabang main. Di dalam dist harus ada index.html, app.js, style.css dan _worker.js. Jangan masukkan kata sandi, berkas .env, cadangan JSON, bukti atau data pengguna. Pilih Commit changes.

## 3. Cloudflare Pages

Buka Workers & Pages pada [Cloudflare](https://dash.cloudflare.com). Buat proyek Pages melalui integrasi Git, hubungkan GitHub dan beri akses hanya ke repositori SIKAD. Pilih main untuk produksi. Jangan gunakan Direct Upload melalui drag-and-drop.

| Pengaturan | Nilai |
|---|---|
| Nama proyek | sikad-rsad atau nama unik yang tersedia |
| Framework preset | None |
| Root directory | Biarkan kosong untuk akar repositori |
| Build command | npm run build && npm test |
| Build output directory | dist |
| NODE_VERSION | 22 |

Di Settings, Variables and Secrets untuk Production, tambahkan empat nilai berikut. Jika harus deploy dahulu, aplikasi akan menolak akses data sampai seluruh nilai lengkap. Setelah menyimpan nilai lakukan deploy ulang. Jangan menyalin rahasia produksi ke Preview. Batasi akses pengelola repositori dan lindungi cabang main.

| Nama persis | Isi | Tipe |
|---|---|---|
| SUPABASE_URL | URL proyek HTTPS | Text |
| SUPABASE_PUBLISHABLE_KEY | sb_publishable_… | Text |
| SUPABASE_SECRET_KEY | sb_secret_… | Secret terenkripsi |
| SIKAD_USER_ID | User UID bendahara | Text |

Kunci rahasia memiliki hak luas di proyek. Jangan letakkan di kode, GitHub, variabel VITE_ atau chat. Gunakan proyek khusus. Rotasi jika ada dugaan kunci bocor.

## 4. Pemeriksaan setelah deploy

- Buka alamat pages.dev yang diberikan Cloudflare. Pastikan halaman masuk tampil. Jika API mengembalikan HTML, cek bahwa dist/_worker.js tersedia dan build output mengarah ke dist.
- Masuk dengan pengguna yang diizinkan. Sesi disimpan di memori tab. Muat ulang atau Keluar menghapus sesi di tab ini. Sesi kedaluwarsa sesuai masa berlaku access token. Jangan biarkan perangkat tanpa pengawasan.
- Simulasi 2026 berjalan sementara di memori. Untuk uji Supabase gunakan buku kosong tahun khusus uji, misalnya 2025. Jangan isi profil pada tahun yang akan menerima impor.
- Masukkan saldo bank 1.000.000 dan kas tunai 0. Isi pagu ATK 500.000 dan catat belanja bank 100.000 tanpa pajak. Lampirkan PDF fiktif. Keluar, masuk lagi dan pilih kembali tahun uji. Cocokkan bank 900.000, sisa pagu 400.000 dan unduh kembali bukti.
- Coba membuka buku sama di dua tab. Setelah tab pertama menyimpan, tab lain harus menolak perubahan lama. Muat ulang dan pilih kembali tahun. Bila internet terputus periksa jurnal sebelum mengirim ulang transaksi.
- Periksa buku kas, pajak, panjar, LPJ, ekspor Excel dan pencetakan PDF. Tutup hanya bulan simulasi yang siap dikunci. Saldo fisik dan rekening koran harus cocok, arsip harus lengkap. Tutup bulan tidak dapat dibatalkan pada versi ini.

## 5. Migrasi data uji offline

Di aplikasi offline, pilih buku kerja dan buka Pengaturan lalu Cadangkan buku. Simpan JSON asli dengan aman. Di aplikasi online pilih buku kosong dengan tahun yang sama. Buka Pengaturan dan pilih Impor ke buku kosong. Periksa nama, saldo, nomor bukti, total realisasi, saldo pajak, panjar, bulan terkunci dan lampiran. Data lokal tidak terhapus. Simulasi tidak ikut diimpor.

Batas uji 500 catatan, 16 MB per impor termasuk lampiran dalam bentuk base64, maksimum 5 MB per file PDF, PNG atau JPEG. Gunakan paket kecil untuk uji karena batas permintaan dan waktu eksekusi Pages berlaku. Riwayat impor memakai waktu pencatatan server dan mempertahankan tanggal buku. Impor menolak buku yang sudah berisi data. Cadangan tidak terenkripsi. Jangan memasukkan dokumen sensitif.

## Teknis dan batas penggunaan

- ui.jsx mengatur antarmuka. core.mjs menghitung dan memvalidasi pembukuan. reports.mjs dan excel.mjs menghasilkan laporan. storage.mjs adalah klien API. worker.mjs menangani autentikasi dan akses server. build.mjs menghasilkan dist. Untuk pengembangan gunakan Node.js 22 lalu npm install, npm run build dan npm test.
- Server menyimpan jurnal berurutan per tahun dengan nomor urut unik untuk mencegah penulisan bersamaan. Koreksi dilakukan melalui pembatalan. Setiap entri menyimpan aktor dan waktu server. Pemeriksaan izin hanya untuk satu UID. Belum ada alur Pejabat Keuangan atau otorisasi berjenjang.
- Satu rekening bank agregat, satu kas tunai, satu sumber BLUD. Tarif pajak diisi manual. Laporan adalah draf. Aplikasi tidak melakukan transfer bank.
- Uji kode memakai layanan tiruan. Verifikasi langsung login, SQL, hak akses, penyimpanan, backup dan pemulihan masih diperlukan. Seluruh jurnal satu tahun dibaca ulang saat transaksi. Jika unggah lampiran berhasil tetapi penyimpanan jurnal gagal, berkas yang belum terhubung dapat tertinggal di bucket privat. Periksa sebelum produksi. Belum ada pemindaian malware, backup terjadwal, pembatasan laju aplikasi atau MFA wajib. Tinjau kapasitas, biaya, kebijakan lokasi data dan pengamanan bersama TI RSUD.
- Dokumentasi [Cloudflare Pages](https://developers.cloudflare.com/pages/functions/advanced-mode/), [Supabase API keys](https://supabase.com/docs/guides/api/api-keys) dan [Storage](https://supabase.com/docs/guides/storage/buckets/fundamentals).
