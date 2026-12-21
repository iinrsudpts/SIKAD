# SIKAD 0.5 • Uji Bendahara Pengeluaran BLUD

RSUD dr. Achmad Diponegoro Putussibau

## PWA dan sesi masuk

Jika memakai 0.4, langsung ke langkah 2. Akun, tabel, lampiran dan buku latihan tetap sama. Pembaruan ini tidak menghapus transaksi. Jika masih memakai 0.3, mulai dari langkah 1.

Sesudah deployment, tutup tab lama, buka kembali situs melalui HTTPS dan masuk sekali. Muat ulang untuk menguji pemulihan sesi. Aktifkan Ingat saya 7 hari hanya pada perangkat pribadi. Tanpa centang, cookie berlaku selama sesi peramban. Peramban bisa memulihkan sesi saat dibuka lagi. Gunakan Keluar saat terhubung ke internet dan pastikan halaman masuk muncul sebelum berganti pengguna.

Klik Pasang SIKAD pada halaman masuk atau Pengaturan. Di iPhone gunakan Safari → Bagikan → Tambahkan ke Layar Utama → Buka sebagai App Web → Tambah. Buka melalui ikon baru dan masuk bila diminta. Setelah pemuatan pertama berhasil, uji panduan dalam mode pesawat. Transaksi, arsip, autentikasi dan pemuatan buku memerlukan internet. Kembali online sebelum membuka buku.

## Langkah pembaruan

1. Jalankan UJI-BENDAHARA.sql melalui SQL Editor proyek Supabase SIKAD yang sama. Skrip hanya menyiapkan tabel terpisah untuk latihan. Skrip bisa dijalankan ulang tanpa membersihkan latihan. Jangan jalankan ulang setup.sql.
2. Ekstrak paket. Unggah seluruh isi hasil ekstrak di akar repositori iinrsudpts/SIKAD pada branch main, termasuk dist. Pastikan package.json berada di akar. Commit dalam satu kali unggah. Cloudflare Pages tetap menggunakan npm run build && npm test, direktori dist, Node 22. Variabel dan akun lama tetap berlaku.
3. Setelah deployment sukses, muat ulang situs. Periksa label Versi uji 0.5 dan tautan Panduan bendahara di halaman masuk. Buka /panduan untuk panduan mandiri tanpa login. Panduan tidak membaca data buku.
4. Khusus buku baru, masuk tanpa mengisi saldo awal. Pastikan muncul Mulai dari buku kosong. Bila muncul kesalahan jurnal, periksa proyek Supabase dan hasil langkah pertama. Bila angka lama masih muncul, periksa versi di halaman login dan deployment. Jangan menghapus tabel lama.
5. Serahkan URL aplikasi dan panduan kepada bendahara. Gunakan akun khusus bendahara. Jika mengganti akun, ganti SIKAD_USER_ID dengan UID yang tepat dan deploy ulang. Gunakan saluran aman untuk akses akun. Jangan membagikan password database, kunci Supabase maupun akses GitHub atau Cloudflare. Gunakan data fiktif.

## Ruang uji dan data

- Versi 0.5 ini khusus pengujian. Tidak memuat simulasi, saldo awal, penyedia, rekening atau dokumen bawaan. Contoh angka di panduan hanya teks. Jurnal latihan menggunakan public.sikad_uji_bendahara per UID dan tahun. Berkas disimpan dalam bucket privat sikad-bukti pada awalan uji-v4 per akun dan tahun. Setiap kali masuk kembali data latihan tetap ada.
- Tabel sikad_journal dan lampiran lama tetap utuh dan tidak dibaca oleh versi uji. Tidak ada tombol untuk menghapus seluruh buku. Perubahan ke UID lain memisahkan buku latihan. Jika memerlukan akses lama, pulihkan deployment 0.3 melalui pengelola dan gunakan akun asal. Hindari memberikan akses ke deployment lama jika data di sana tidak boleh terlihat.
- Untuk instalasi dari nol saja, siapkan proyek Supabase khusus dan jalankan setup.sql lalu UJI-BENDAHARA.sql. Aktifkan login email, matikan pendaftaran umum, gunakan akun uji terkonfirmasi. Atur SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY dan SIKAD_USER_ID sebagai teks, SUPABASE_SECRET_KEY sebagai rahasia terenkripsi di Cloudflare Production. Jangan menyimpan kredensial di repositori.
- Kode sumber pada ui.jsx, entry.jsx, components.jsx, guide.jsx, panduan.jsx, core.mjs, finance.mjs, budget.mjs, rupiah.mjs, reports.mjs, excel.mjs, storage.mjs dan worker.mjs. Untuk pengembangan jalankan npm install, npm run build, npm test.

## Pemeriksaan penerimaan

1. Gunakan latihan di bagian bawah Panduan. Periksa neto Rp980.000 dan saldo bank Rp9.020.000. Setelah setoran pajak, saldo bank Rp9.000.000 dan pagu tersisa Rp2.000.000.
2. Lampirkan dua bukti dummy, lalu tambahkan satu lewat Arsipkan. Pastikan ketiga nama terlihat setelah login ulang dan masing-masing dapat diunduh.
3. Bandingkan kuitansi, BKU, buku bank, rincian potongan, register SPJ, arsip, realisasi RBA dan LPJ. Periksa pratinjau A4, Excel dan Simpan sebagai PDF.
4. Periksa penolakan bukti ganda, saldo tidak cukup, penurunan pagu di bawah realisasi dan hapus rekening terpakai. Sebelum menutup buku, pastikan semua arsip dan saldo telah dicek. Penguncian bersifat permanen di antarmuka.

## Batas versi uji

Satu UID, satu sumber BLUD, satu saldo bank agregat dan kas tunai per buku. Tarif pajak diisi pengguna. Perhitungan tarif dikalikan dasar dan dibulatkan ke rupiah terdekat. Pemantauan setoran dilakukan per bukti asal, bukan per baris pajak. Dokumen cetak merupakan draf uji. Belum ada persetujuan Pejabat Keuangan, pemindaian malware, MFA wajib atau backup terjadwal. Layanan penyimpanan dan jurnal terpisah, sehingga kegagalan pencatatan sesudah unggah bisa menyisakan berkas tanpa jurnal. Cadangan memuat lampiran tanpa enkripsi. Impor terbatas pada versi uji 0.4, tahun sama, buku kosong, 500 entri dan 16 MB. Uji nyata terhadap layanan RSUD dan printer diperlukan. Jangan memakai data pasien, kredensial atau rincian rekening asli untuk latihan.
