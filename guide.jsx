import {useState} from 'react'
import {BookOpen,Printer,Search,CheckCircle2} from 'lucide-react'
const lessons=[
['Mulai','Masuk dan pilih buku',0,[
'Masuk dengan akun bendahara yang ditetapkan. Pada layar kecil gunakan tombol ☰ untuk membuka menu. Memuat ulang halaman mempertahankan sesi aktif. Gunakan Ingat saya hanya di perangkat pribadi. Jika sesi berakhir, masuk kembali dan periksa Riwayat sebelum mengulang transaksi.',
'Pilih tahun buku di bagian atas, lalu pilih bulan yang akan dikerjakan. Buku uji dimulai kosong. Gunakan identitas, nilai dan dokumen fiktif tanpa informasi pasien.',
'Tahun dan bulan mengendalikan tampilan laporan. Saat berganti tahun, saldo awal, pagu dan daftar penyedia dikelola terpisah.']],
['Mulai','Isi saldo awal satu kali',0,[
'Di Ringkasan pilih Atur saldo awal. Isi nama, NIP jika perlu, tanggal mulai, nama rekening kas, saldo bank dan kas fisik dalam rupiah bulat.',
'Pajak yang masih dipegang sudah termasuk dalam saldo kas. Panjar yang belum selesai berada di luar saldo tersebut. Isi 0 bila tidak ada. Jangan mencatat saldo yang sama lagi sebagai Dana masuk.',
'Pilih Periksa dahulu, cocokkan terbilang, lalu Ya, simpan. Profil dan saldo awal hanya bisa diisi sekali per buku. Periksa tanggal dengan teliti.']],
['Mulai','Siapkan anggaran dan data yang dipakai berulang',2,[
'Buka Anggaran, pilih Tambah pagu. Salin kode rekening, uraian, nilai total dan dasar penetapan dari RBA/DPA uji. Periksa dahulu lalu simpan. Ulangi hanya untuk rekening berbeda.',
'Edit memperbaiki salah input. Revisi mencatat pagu total baru berdasarkan dokumen. Hapus hanya untuk rekening tanpa belanja atau SPJ aktif. Perubahan tersimpan di Riwayat pagu.',
'Di Data master, pilih Tambah data untuk menyimpan penyedia dan unit. Saat membuat belanja, pilih nama yang sudah tersimpan. Nama baru juga dapat diketik langsung di formulir transaksi.']],
['Transaksi','Catat dana masuk dan mutasi kas',1,[
'Klik Transaksi baru. Pilih Dana masuk untuk tambahan dana yang benar-benar diterima. Isi tanggal, nomor bukti, uraian, metode dan jumlah. Lampirkan bukti dan periksa kembali sebelum menyimpan.',
'Tarik tunai memindahkan uang dari bank ke kas tunai. Setor tunai melakukan kebalikannya. Catat mutasi satu kali saja. Saldo gabungan dan realisasi belanja tidak berubah.',
'Periksa di Buku kas dengan memilih Buku Pembantu Bank dan Buku Pembantu Tunai.']],
['Transaksi','Catat belanja dan potongan',1,[
'Pilih Transaksi baru lalu Belanja. Periksa tanggal dan nomor bukti otomatis. Cari rekening dengan kode atau nama. Cocokkan sisa pagu. Isi uraian, penyedia, unit, metode pembayaran dan bruto.',
'Tanpa potongan, biarkan daftar pajak kosong. Jika ada, klik Tambah potongan untuk tiap jenis. Ketik nilai potongan atau pilih Hitung dari dasar dan tarif. Tarif diisi sendiri sesuai dokumen. Perhitungan dibulatkan ke rupiah terdekat. Periksa kembali hasilnya.',
'Bandingkan nilai neto, sisa pagu dan saldo setelah pembayaran. Unggah dokumen, pilih Periksa dahulu, periksa kembali nama penerima lalu Ya, simpan. Aplikasi mencatat transaksi dan tidak melakukan transfer.',
'Data yang sama masuk ke BKU, buku pembantu, realisasi, register SPJ, laporan per penyedia dan unit, serta LPJ. Jangan menginput transaksi yang sama di setiap buku.']],
['Transaksi','Setor pajak atau selesaikan panjar',4,[
'Buka Pajak & panjar untuk melihat sisa per bukti. Saat pajak benar-benar disetor, pilih Transaksi baru lalu Setor pajak. Pilih referensi belanja, isi jenis pajak, NTPN uji dan nilai setoran. Catat setoran terpisah bila bukti setornya berbeda. Sisa dipantau per bukti asal.',
'Beri panjar mencatat uang keluar ke penerima dan belum mengurangi pagu. Pilih SPJ panjar saat biaya diakui. Hubungkan ke nomor panjar dan rekening belanja. Uang tidak dikeluarkan dua kali.',
'Untuk sisa yang dikembalikan pilih Kembali panjar dengan referensi yang sama. Periksa kembali daftar Panjar belum selesai.']],
['Arsip','Simpan dan cari dokumen',5,[
'Di formulir transaksi pilih lampiran PDF, JPG atau PNG. Pilih sampai lima berkas sekaligus, maksimal 5 MB per berkas dan 10 MB sekali unggah. Gunakan nama jelas seperti Nota-001.pdf atau Transfer-001.jpg. Catat lokasi fisik bila tersedia.',
'Untuk menambah lampiran, buka Arsip bukti, cari nomor, nama penyedia, nama berkas atau lokasi map, lalu pilih transaksi dan Arsipkan. Berkas baru ditambahkan ke bukti sebelumnya. Ulangi untuk kelompok berkas lain.',
'Unduh dengan memilih nama berkas di detail. Gunakan filter Tanpa digital untuk menemukan dokumen yang belum diunggah. Untuk mengoreksi transaksi, buka detail, pilih Batalkan transaksi dengan alasan lalu buat pengganti bernomor baru. Selesaikan pembatalan transaksi turunannya lebih dahulu.']],
['Cetak','Cetak kuitansi, BKU dan LPJ',7,[
'Untuk satu bukti, buka Transaksi, pilih baris, cocokkan penerima, bruto, pajak serta neto, kemudian Cetak bukti. Periksa pratinjau. Pilih printer atau Simpan sebagai PDF.',
'Untuk rekap, pilih tahun dan bulan. Buka Laporan, pilih jenis laporan lalu Bulanan atau Tahunan. BKU memperlihatkan mutasi kas, sedangkan realisasi anggaran bersifat kumulatif. Untuk SPJ pilih Register SPJ. Untuk pertanggungjawaban pilih LPJ Bendahara.',
'Klik Cetak / PDF. Pilih A4, lanskap untuk tabel lebar, dan sesuaikan skala hingga semua kolom terlihat. Matikan header dan footer browser jika tidak diperlukan. Pilih Cetak atau Simpan. Tombol Excel mengunduh data tabel untuk pemeriksaan.',
'Semua hasil ditandai sebagai draf uji. Periksa kembali format internal RSUD sebelum penggunaan resmi.']],
['Cetak','Rekonsiliasi dan tutup bulan',6,[
'Bandingkan BKU dengan saldo rekening koran serta uang tunai fisik. Periksa transaksi tanpa arsip, pajak dan panjar. Di Tutup buku pilih Periksa kas dan bank, isi posisi akhir bulan, pemeriksa dan catatan.',
'Bila ada selisih, telusuri mutasi, pembatalan, pajak dan tanggal. Jangan mengubah saldo aktual agar tampak cocok. Cetak Berita acara dari Laporan setelah diperiksa.',
'Pilih Pengaturan lalu Cadangkan buku. JSON memuat lampiran dan belum terenkripsi. Simpan secara aman dan jangan kirim lewat chat. Impor hanya untuk cadangan versi uji 0.4 ke tahun yang sama dan masih kosong, maksimal 500 catatan dan 16 MB.',
'Tutup berurutan sejak bulan awal hanya setelah selesai mengecek. Bulan terkunci permanen untuk akun ini. Lewati penguncian saat masih mencoba koreksi. Setelah bekerja, klik Keluar saat masih online. Untuk memasang aplikasi gunakan Pasang SIKAD di Pengaturan. Di Safari iPhone, pilih Bagikan lalu Tambahkan ke Layar Utama.']]
]
export function Guide({go,standalone=false}){
 const [query,set]=useState('')
 return <div className={'guide '+(standalone?'public-guide':'')}>
 <div className="guide-top"><div><small>SIKAD • RSUD dr. Achmad Diponegoro Putussibau</small><h1>Panduan Bendahara Pengeluaran</h1><p>Mulai dari buku kosong hingga mencetak laporan. Satu transaksi memperbarui seluruh buku terkait.</p></div><button className="hide" onClick={()=>window.print()}><Printer/> Cetak panduan</button></div>
 <div className="guide-nav hide"><label><Search/><input aria-label="Cari panduan" placeholder="Cari langkah, misalnya panjar…" value={query} onChange={e=>set(e.target.value)}/></label>{['Mulai','Transaksi','Arsip','Cetak'].map(g=><button key={g} onClick={()=>set(g)}>{g}</button>)}<button onClick={()=>set('')}>Semua</button></div>
 <div className="lessons">{lessons.map(([g,h,page,steps],i)=><section key={h} className={'lesson '+([g,h,...steps].join(' ').toLowerCase().includes(query.toLowerCase())?'':'excluded')}><div className="line"><i>{String(i+1).padStart(2,'0')}</i><h3>{h}</h3></div><ol>{steps.map(s=><li key={s}>{s}</li>)}</ol>{go&&<button className="link hide" onClick={()=>go(page,page===4?12:0)}>Buka {['Ringkasan','Transaksi','Anggaran','','Pajak & panjar','Arsip bukti','Tutup buku','Laporan'][page]}</button>}</section>)}</div>
 {!lessons.some(([g,h,p,...steps])=>[g,h,...steps].join(' ').toLowerCase().includes(query.toLowerCase()))&&<p className="hide">Tidak ditemukan. Pilih Semua untuk menampilkan seluruh langkah.</p>}
 <section className="exercise"><h3><CheckCircle2/> Latihan satu kali input</h3><p>Contoh ini tidak dimasukkan otomatis. Gunakan saldo bank Rp10.000.000, tunai Rp0 dan pagu ATK Rp3.000.000. Catat satu belanja bank Rp1.000.000 dengan potongan simulasi Rp20.000. Gunakan berkas contoh tanpa data pribadi.</p>
 <div className="checks">{[['Neto','980.000'],['Saldo bank','9.020.000'],['Sisa pagu','2.000.000'],['Pajak tersisa','20.000']].map(([n,v])=><div key={n}><small>{n}</small><b>Rp{v}</b></div>)}</div><p>Keluar dan masuk lagi. Periksa transaksi, unduh bukti, lalu cetak BKU serta LPJ. Setelah setoran pajak Rp20.000, saldo bank menjadi Rp9.000.000 dan sisa pagu tetap Rp2.000.000.</p></section></div>
}
