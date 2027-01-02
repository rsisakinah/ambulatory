# AMBULATORY DEPT v2 (Chief Ambulatory) — Panduan Pemasangan

Ini pembaruan sesuai PRD v1.4. Data lama (Sheets) **tidak dipindah dan tidak diubah**; sheet baru hanya ditambahkan.

## A. Backend (Apps Script)
1. Buka proyek Apps Script AMBULATORY DEPT yang sekarang.
2. Ganti isi **Kode.gs** dengan `Kode.gs` dari paket ini.
3. Buat berkas skrip baru bernama **Chief** (`+` → Skrip) lalu tempel seluruh isi `Chief.gs`.
4. Pilih fungsi **`setupAwal`** → Run (setujui izin). Aman diulang. Setelah selesai buka **Execution log**: akan tertulis *Kode tautan staf*. Kode itu juga tampil di menu **Pengaturan**.
5. **Deploy → Kelola deployment → pensil → Versi baru → Deploy** (URL `/exec` tidak berubah).
6. (Opsional) **Project Settings → Script Properties**:
   - `PX_URL` dan `PX_KODE` — sambungan API Poli Exclusive (hanya untuk menu Poli Exclusive).
   - `FONNTE_TOKEN` — sudah ada bila WA surat istirahat dipakai.

> **Penting (v2.3.0):** `Chief.gs` harus diganti **dan** di-deploy sebagai **Versi baru**. Tanpa itu, riwayat dokumen rehab untuk staf, hitung otomatis pasien lama, dan penanda versi tidak akan bekerja (Apps Script lama tetap melayani kode lama).

## B. Frontend (GitHub Pages)
1. Ekstrak `ambulatory-dept-v2-web.zip`. **Folder hasil ekstraksi itulah yang di-`git init`** (di dalamnya langsung ada `index.html`).
2. Bila alamat `/exec` belum pernah diisi: edit `js/config.js`, ganti `ISI_URL_EXEC_DI_SINI`.
3. Dari folder itu (PowerShell), pastikan `dir` menampilkan `index.html`, lalu:
```
git add .
git commit -m "Pembaruan Chief Ambulatory"
git push
```
   (Bila repo baru: `git init`, `git branch -M main`, `git remote add origin https://github.com/USERNAME/NAMA-REPO.git`, `git push -u origin main`.) Tekan Ctrl+Shift+R setelah 1–2 menit.

### Cara memastikan pembaruan sudah aktif
Tekan **Ctrl+Shift+R** (di HP: tutup tab lalu buka lagi). Buka tombol **Menu** (pojok kanan-bawah) → baris paling bawah harus berbunyi **"Tampilan v2.3.0 • Server v2.3.0"**. Bila Server tertulis lain/gagal, `Chief.gs` belum di-deploy sebagai versi baru; bila Tampilan lama, cache peramban belum bersih.

## C. Setelah terpasang
1. Login sebagai Kepala Poli (akun admin yang sudah ada) → **Pengaturan**: salin **tautan staf** (`…/index.html?s=KODE`) dan bagikan ke staf (grup WhatsApp). Staf tidak perlu login.
2. **Data Master**: isi **Petugas** (beri PIN 6 angka), **Poli**, **Ruangan** (13 ruangan rehab awal tersedia), jadwal dokter. Bisa **Impor** dari Excel/CSV/tempel; selalu ada pratinjau sebelum disimpan.
3. Akun login lama dipakai sebagai **Penanggung jawab** (peran *petugas*) dan **Kepala Poli** (peran *admin*).
4. Jadwal Mingguan → **Isi dari jadwal dokter** untuk membuat sesi minggu berjalan.

## v2.10.0 — Tugas non-poli, Rekap per rentang, IKI sesuai lembar

1. **Tugas non-poli** (mis. Aff Stand, Phaco): sekarang tampil di Jadwal per Lantai sesuai lantainya (petugas diambil dari jadwal mingguan bila ada). Di form Laporan Harian staf, bila yang dipilih tugas non-poli, kolom jam hilang, dokter boleh kosong, dan keterlambatan tidak dihitung. Laporannya tetap masuk Laporan Harian.
2. **Jenis kelamin Poli Exclusive**: bila judul kolom tidak dikenali, aplikasi membaca dari isi kolom (L/LK/Laki-laki atau P/PR/Perempuan). Bila masih "–", kirim judul kolom Spreadsheet-nya.
3. **Rekap Laporan**: PDF (A4 landscape) dan Excel kini berformat Laporan Harian (kolom poli, dokter, jam, keterangan, daftar, datang, baru, lama, L, P, tunai, BPJS, asuransi, rawat luka, PRB, iter; plus baris Poli Exclusive dan Vaksin) untuk rentang tanggal yang dipilih, maksimal 62 hari. Bila disaring per poli/dokter/petugas, Poli Exclusive, Vaksin, dan Rehab tidak ikut.
4. **IKI**: di menu Penilaian IKI tab "Uraian sasaran" ada tombol **Samakan dengan lembar IKI** (16 uraian dan bobot 10/5/5/5/5/10/5/5/5/5/5/5/10/5/5/10; nilai lama aman). Aspek kemampuan mengikuti lembar. Pengaturan kini memuat nama, NIP, jabatan pejabat penilai dan atasannya (bisa diganti), dan data Petugas punya kolom NIP. Tombol **PDF lembar** mencetak lembar IKI A4 dua halaman. Nilai SKI dihitung dari rumus (rata-rata tertimbang), tanpa angka ketikan.

## Laki-laki/Perempuan Poli Exclusive (v2.9.5)

Kolom jenis kelamin di Spreadsheet Poli Exclusive kini dibaca lebih longgar: nama kolom JK, L/P, Jenis Kelamin, Gender, atau Jns Kelamin, dengan isi L / LK / Laki-laki / Pria atau P / PR / Perempuan / Wanita. Angka Laki-laki dan Perempuan di Laporan Harian terisi dari situ. Vaksin dibiarkan "–" karena Spreadsheet-nya tidak punya kolom jenis kelamin. Bila masih "–", kirim nama kolom dan contoh isinya.

## Vaksin semua tunai (v2.9.4)

Di Laporan Harian, baris Vaksin Internasional kini menghitung semua pasien sebagai **tunai** (BPJS dan asuransi 0), selain semua pasien tetap dihitung baru. Total di bawah ikut menjumlahkan angka ini. Tidak ada perubahan di Kode.gs.

## Laporan Harian & PDF Poli Exclusive/Vaksin (v2.9.3)

1. **Baris Poli Exclusive dan Vaksin di Laporan Harian kini berisi rincian.** Daftar, datang, baru, lama, tunai, BPJS, dan asuransi dihitung dari data Spreadsheet (pasien Batal tidak dihitung sebagai datang). Penjamin "Umum" dihitung tunai, "BPJS" dihitung BPJS, dan penjamin lain (BRILIFE, ADMEDIKA, INHEALTH, dst.) dihitung asuransi. Vaksin: semua pasien dihitung baru. Kolom L/P terisi hanya bila Spreadsheet memiliki kolom jenis kelamin (JK / Jenis Kelamin / Gender); bila tidak ada, tetap "–". Total di bawah ikut menjumlahkan baris ini.
2. **Kolom Keterangan.** Bila dokter terlambat, kolom berisi catatan yang diisi di laporan (bila catatan kosong, tampil "Terlambat +n mnt"). Bila tepat waktu tetap "Tepat waktu".
3. **PDF Poli Exclusive dan Vaksin memakai nomor urut 1, 2, 3, …** Hanya di PDF. Tampilan layar dan Excel tetap memakai nomor asli.

## PIN staf bersama, jadwal lantai, impor surat sakit (v2.9.2)

1. **PIN staf satu untuk semua.** Saat staf menerbitkan Surat Istirahat, Ijin Cuti Dokter, atau Ijin Perubahan Jadwal, layar hanya meminta PIN (tanpa memilih nama petugas). Kepala Poli membuat PIN di **Pengaturan → PIN staf** (4–8 angka), lalu membagikannya ke staf. PIN tersimpan sebagai hash di server, tidak pernah dikirim ke browser. Salah 5 kali terkunci 15 menit untuk semua staf. Sebelum PIN staf dibuat, PIN petugas lama masih diterima supaya tidak ada gangguan.
2. **Layanan non-poli di Jadwal per Lantai.** Baris layanan (MCU, tensi, ECG, dan sejenisnya) tetap tampil di bawah dokter pada lantainya. Lantai diambil dari isian lantai, jika kosong dari lantai poli, dan jika keduanya kosong masuk kelompok "-". Form jam praktik meminta lantai atau poli untuk layanan baru.
3. **Impor PDF surat sakit selalu berformat baku.** Apa pun bentuk PDF dari Zicare (A4 portrait, A5 landscape, tata letak berbeda), aplikasi membaca isinya lalu menyusun ulang halaman dengan ukuran dan tata letak yang sama dengan contoh resmi: A5 landscape, pita hijau dan logo RS di kanan. Tanda tangan dokter diambil dari PDF asli, QR ditambahkan di area kosong kiri bawah. Data yang Anda perbaiki di layar "Periksa data" ikut masuk ke PDF final. Catatan: font memakai Helvetica (mirip Arial), jadi bentuk huruf bisa sedikit berbeda dari cetakan Zicare. Diagnosa yang sangat panjang diperkecil, dan di atas dua baris akan dipotong.
   Bila teks tidak bisa dibaca (PDF hasil foto/scan), impor ditolak seperti sebelumnya. Bila penyusunan ulang gagal karena sebab lain, PDF asli dipakai apa adanya.

## Laporan Harian lengkap, jadwal per hari, IKI lengkap (v2.9.0)

Yang diganti: **Chief.gs** (deploy sebagai *Versi baru*) dan **ZIP web**. `Kode.gs` tidak berubah.

- **Toleransi keterlambatan dokter = 60 menit.** Nilai lama (30) dimigrasi otomatis satu kali; setelah itu bisa diubah lagi di Pengaturan.
- **Hanya poli spesialis yang dihitung terlambat.** Poli berjenis *tugas/layanan* dan *exclusive* tidak dihitung (dashboard, rekap, Ketepatan Dokter, indikator mutu). Nama layanan tampil apa adanya di laporan.
- **Menu baru "Laporan Harian"** (Kepala & PJ): satu gambar per tanggal berisi jam praktik, jam datang, Tepat waktu (hijau) / Terlambat (merah), seluruh angka pasien tiap poli, Poli Exclusive dan Vaksin (jumlah pasien saja, tanpa dokter/petugas), rehab medik, dan **total di bawah** tanpa tanda tangan. Tombol **Kirim JPG ke grup** memakai menu bagikan HP; bila perangkat tak mendukung, gambar diunduh.
- **Rehab medik** muncul di: Dashboard (kartu Rehab Medik Harian), Kunjungan Bulanan, dan kini di Laporan Harian. Diisi staf lewat menu *Rehab Medik Harian*.
- **IKI → tab "Laporan lengkap"**: setiap petugas, setiap uraian sasaran dan nilainya, disiplin, 10 aspek kemampuan, nilai akhir, status, serta catatan penilai. Ada PDF dan Excel.
- **Jadwal Mingguan**: tombol *Susun jadwal per hari*. Satu hari disusun lengkap (poli, dokter, jam, petugas), dapat diisi otomatis dari jadwal dokter, lalu **Simpan sekali**.
- **Form laporan staf**: asisten maksimal 2 orang, dengan kolom cari nama (dan nama lain yang diketik dihitung dalam batas 2).

## Simpan & buka menu lebih cepat (v2.8.0, tahap C audit kecepatan)

Yang diganti: **Chief.gs** (deploy sebagai *Versi baru*) dan **ZIP web**. `Kode.gs` tidak berubah sejak v2.7.1.

- **Simpan data master = 1 panggilan.** Poli, Petugas, Ruangan, Jam praktik, dan Libur/pengganti kini disimpan lewat `chSaveMaster`. Balasannya sudah membawa daftar terbaru dan data rujukan (dropdown), jadi layar tidak perlu memuat ulang. Sebelumnya: simpan + muat rujukan + muat daftar (3 panggilan berurutan, ±9 dtk).
- **Data Master & Pengaturan dibuka dengan 1 panggilan** (`chBatch`) saat rujukan belum ada. Pindah antar tab master tidak lagi memuat ulang rujukan; hanya dimuat ulang setelah ada perubahan master atau impor.
- `chBatch` hanya menerima aksi **baca** (maks. 6). Hak akses Kepala Poli tetap diperiksa untuk setiap aksi di dalamnya. Aksi tulis ditolak.
- Perkiraan dari ukuran Anda (`Perf.table()`): simpan master ±9 dtk → ±4 dtk, buka menu ±4 dtk → ±2 dtk. Ini **perkiraan, belum diukur di aplikasi asli**.
- Setelah dipasang, buka Data Master, simpan satu poli, lalu jalankan `Perf.table()` di Console dan kirim hasilnya agar bisa dibandingkan.

## Kecepatan & ketahanan (v2.7.1, tahap A audit)
- **Kunci sibuk tidak lagi membuat pengguna menunggu 20 detik lalu gagal.** Server menolak cepat (±8 detik) dengan pesan "Server sedang sibuk. Mencoba ulang otomatis…", dan aplikasi mengulang sendiri sampai 2 kali. Aman karena pada saat itu belum ada data yang tertulis.
- **Simpan satu data lebih hemat:** pembacaan sheet saat simpan turun dari 4 menjadi 2 (header sheet tidak dibaca ulang).
- **Pengukur kecepatan:** setiap jawaban server membawa waktu kerjanya (`ms`) dan versi (`v`). Di browser buka konsol (F12) lalu ketik `Perf.table()` untuk melihat tiap panggilan: *total* (lama di layar), *server* (kerja server), *jaringan* (selisih: cold start, redirect, koneksi). Panggilan server di atas 5 detik dicatat di Eksekusi Apps Script sebagai "LAMBAT".
- Setelah memasang, kirim hasil `Perf.table()` ke saya bila ingin menentukan tahap B/C berdasarkan angka asli.

## Penyesuaian jadwal per lantai & kehadiran (v2.7.0)
- **Kehadiran petugas dihapus** dari aplikasi (memakai absensi rumah sakit). Menu menjadi **Ketepatan Dokter** (khusus Kepala Poli) yang hanya menampilkan ketepatan jam praktik dokter dari laporan harian. Catatan: pelanggaran disiplin petugas tidak bisa dicatat lagi, jadi skor disiplin di IKI tetap penuh kecuali Anda isi manual.
- **Gambar Jadwal per Lantai:** kolom pertama berjudul **LANTAI**, "POLITER" menjadi **RUANG**, dan kolom kuning kini **JAM** dan **ASISTEN** (hari dan tanggal sudah ada di judul gambar).
- **Nama asisten diambil dari Jadwal Mingguan** (sesi dengan dokter, poli, dan jam yang sama; nama panggilan dipakai bila ada). Bila tidak ada sesi yang cocok di jadwal mingguan, dipakai isian Petugas di Jam Praktik. Jadi isi petugas di **Jadwal Mingguan**; tombol "Isi dari jadwal dokter" membuat sesinya.
- **Jadwal Mingguan:** nama dokter yang cuti dicoret merah disertai keterangan "CUTI s.d. … • pengganti: …".

## Perbaikan "Batas waktu penguncian habis" (v2.6.3)
Pesan itu muncul bila satu proses (mis. impor atau hapus massal) menahan kunci data lebih dari 20 detik sehingga permintaan lain gagal. Penyebabnya: ubah/hapus massal dulu dilakukan baris demi baris. Kini impor yang memperbarui baris, **Gabungkan poli kembar**, dan **Hapus baris ganda** menulis ke sheet satu kali saja (jauh lebih cepat). Bila pesan masih muncul: tunggu semenit tanpa menekan tombol berulang, lalu ulangi satu kali; jangan buka beberapa tab impor sekaligus.

## Impor jam praktik dua kali tidak lagi menggandakan (v2.6.2)
- Impor jam praktik kini mencocokkan baris yang sudah ada (dokter + poli + hari + jam mulai; untuk baris layanan ditambah lantai). Baris yang cocok **diperbarui** (lantai, ruang, petugas, jam selesai terisi dari berkas), bukan ditambah. Tanggal berlaku lama dipertahankan kecuali berkas punya kolom `berlaku_mulai`. Pratinjau menandainya "Sudah ada → diperbarui". Jadi impor ulang dengan berkas yang sudah dilengkapi aman dilakukan.
- Data ganda hasil impor sebelumnya: di **Data Master → Jam praktik dokter** muncul kotak kuning "baris jam praktik ganda" dengan tombol **Hapus baris ganda**. Yang dipertahankan baris dengan tanggal berlaku terbaru dan paling lengkap; lantai/ruang/petugas yang kosong diisi dari baris ganda, dan tanda libur dipindahkan. Tidak bisa dibatalkan, dicatat di Log.

## Poli tanpa lantai + gabung poli kembar (v2.6.1)
- Pilihan **Poli / layanan** di laporan staf dan Laporan Harian tidak lagi menampilkan "(Lt …)". Lantai hanya ada di Jam Praktik dan gambar Jadwal per Lantai.
- Bila ada poli yang namanya sama tetapi tersimpan dua kali (mis. satu per lantai), di **Data Master → Poli & layanan** muncul kotak kuning berisi daftarnya dan tombol **Gabungkan poli kembar**. Poli dengan laporan terbanyak dipertahankan; jadwal, laporan, dan komplain dari poli kembar dipindahkan ke sana. Lantai lama disalin ke baris Jam Praktik yang lantainya masih kosong, jadi Jadwal per Lantai tetap benar. Proses ini tidak bisa dibatalkan dan dicatat di Log.
- Mulai sekarang poli dengan nama sama (huruf besar/kecil, spasi, atau tanda baca berbeda dianggap sama) tidak bisa dibuat lagi, dan impor Excel mencocokkan poli menurut nama tanpa melihat lantai. Isi lantai di kolom `lantai` pada jam praktik.

## Jadwal Dokter per Lantai + tanda cuti (v2.6.0)
Menu baru: **Jadwal & Kehadiran → Jadwal per Lantai** (Kepala Poli & PJ). Menghasilkan **gambar** jadwal satu hari, dibagi per lantai (G, 2, 3, 4) seperti jadwal Excel Kepala Poli, siap dikirim ke grup.
- **Tombol "Bagikan ke grup"** membuka menu bagikan perangkat (HP) dan mengirim gambarnya; bila perangkat tidak mendukung, gambar PNG diunduh lalu dikirim manual ke grup WA. **"Unduh gambar"** selalu mengunduh PNG. Bisa pilih satu lantai saja.
- **Data Master → Jam Praktik** kini punya kolom baru: **Lantai**, **Ruang (POLITER)**, **Petugas**, dan isian **Nama layanan** untuk baris non-dokter (MCU PAGI/SORE, TENSI, ECG, TREADMILL, CSSD, EEG, MRI, HOMECARE, EXCLUSIVE, dll). Baris layanan tidak muncul sebagai dokter di Laporan Harian.
- **Impor jam praktik** (template diperbarui): `nama_dokter, poli, hari, jam_mulai, jam_selesai, lantai, ruang, petugas, jenis`. Isi `jenis` = `layanan` untuk baris non-dokter (poli boleh kosong bila lantai diisi). Kolom lama tetap diterima; kolom baru boleh kosong.
- **Dokter cuti tetap tampil dan dicoret merah** dengan keterangan "CUTI s.d. … • pengganti: …". Cuti dibaca otomatis dari menu **Ijin Cuti** (surat yang belum ditarik). Pencocokan nama toleran terhadap gelar/titik/nama terpotong (mis. "DR.DIAN SARAS" cocok dengan "dr. Dian Saraswati, Sp.A"). Libur satu hari bisa juga ditandai manual lewat Data Master → Libur/Pengganti.
- Lantai suatu baris diambil dari kolom Lantai; bila kosong memakai "politer" milik poli.
- Setelah menempel `Chief.gs` baru: **Deploy → Manage deployments → Edit → New version**; kolom baru ditambahkan otomatis ke sheet JadwalDokter.

## Menu Poli Exclusive & Vaksin Internasional (v2.5.0)
Menu **Poli Exclusive** (khusus Kepala Poli) dibuat ulang mengikuti tampilan aplikasi Poli Exclusive:
- Dua modul: **Poli Exclusive** dan **Vaksin Internasional**; masing-masing punya tab **Laporan & Grafik** dan **Data Pendaftaran**.
- **Data Pendaftaran**: filter Dari/Sampai tanggal, Dokter, Penjamin, Sasa/Lama, Status, Cari (Nama/RM), tombol cepat *Hari ini* / *Bulan ini*, penanda Terdaftar / WA Booking / Batal, dan unduhan **Excel** serta **PDF** (kop biru tua + garis emas, ringkasan Total/Baru/Lama/Batal, nomor halaman).
- **Laporan & Grafik**: ringkasan, pasien per hari, per dokter, per penjamin, Sasa/Lama (Vaksin: per paket & per vaksin). Tab ini saya susun sendiri karena tampilan aslinya belum saya lihat — kirim tangkapan layarnya bila ingin disamakan.
- Nama pasien & No. RM kini **tampil penuh** (sama seperti di tautan, hanya untuk Kepala Poli). Centang *Samarkan nama & No. RM* bila dilihat di depan orang lain. NIK, No. HP, alamat, dan catatan **tidak pernah** dikirim ke layar. Unduhan Excel/PDF dicatat di log.
- Sumber data tetap spreadsheet Poli Exclusive (tab `gid=1386743217`). Kolom dicocokkan menurut judul: Tanggal, Jam (atau Pagi/Sore), Nama Pasien, No RM, Sasa/Lama, Jenis Pasien, Nama Dokter, Status. *WA Booking* dihitung dari kolom Onsite/Appointment (Appointment) atau Status/Sumber yang memuat "booking"/"WA"; *Batal* dari Status yang memuat "batal".
- **Vaksin Internasional** membaca tab yang namanya memuat kata "vaksin" di spreadsheet yang sama. Bila datanya di tab/spreadsheet lain, isi Script Properties `VK_GID` (gid tab) dan/atau `VK_SHEET_ID`. Kolom: Tanggal, Jam, Nama, Paket, Vaksin/batch.
- Pasang: ganti `Chief.gs`, Deploy versi baru, push ZIP. Penanda versi 2.5.0.

## Dokter laporan, impor petugas, dokter per poli (v2.4.1)
- **Nama dokter di Laporan Harian** kini hanya dokter dari **jadwal dokter yang diimpor** (bukan daftar dokter untuk surat). Nama yang tersimpan di laporan = nama dari impor.
- **Pilihan dokter mengikuti poli**: di Laporan Harian dan form Jadwal Mingguan, dokter yang tampil hanya dokter pada poli yang dipilih. Pilih poli dulu, baru dokter. Filter dokter di menu Laporan juga memakai nama dari impor.
- **Impor petugas cukup nama saja**: kolom tunggal `nama_lengkap`. Nomor SIP, masa berlaku SIP, No. WA, jabatan, dsb. bisa diisi kapan saja lewat Data Master → Petugas → ubah.
- Pasang: ganti `Chief.gs`, Deploy versi baru, push ZIP.

## Impor jadwal dokter (perbaikan)
Impor jadwal tidak lagi menolak dokter/poli yang belum ada di Data Master: **poli baru dibuat otomatis** (ditandai "Poli baru akan dibuat" di pratinjau) dan dokter yang belum ada tetap diimpor menurut nama (cocok juga bila beda titik/spasi). Hanya jam salah, hari salah, atau baris ganda yang masih ditolak. Cukup ganti `Chief.gs` dan Deploy versi baru.

## Poli Exclusive dibaca langsung dari Spreadsheet (v2.4.0)
Menu **Poli Exclusive** kini membaca **langsung dari Google Spreadsheet Poli Exclusive** (tanpa tautan laporan dan **tanpa memakai kuota UrlFetch**), sehingga galat "Tautan laporan tidak berlaku" dan "urlfetch" tidak muncul lagi di menu ini.
- Ganti **`Chief.gs`** (Kode.gs tidak berubah dari v2.3.1; bila belum, ganti juga) → Deploy versi baru → push ZIP.
- **Wajib:** spreadsheet Poli Exclusive harus **dibagikan (minimal Penampil)** ke akun Google pemilik script ini (akun yang men-deploy). Tanpa itu muncul pesan "Spreadsheet Poli Exclusive tidak bisa dibuka".
- Bawaan: spreadsheet `1iYPjud4VU5kcML3aWOFWN9lDcMaH7TeW4vyR6pUwjpg`, tab dengan `gid=1386743217`. Bila berubah, isi Script Properties `PX_SHEET_ID` dan/atau `PX_GID`.
- Sistem mencari baris judul (yang memuat kolom **Tanggal** dan **Nama …**) di 15 baris pertama tab itu, lalu menyesuaikan kolom berdasarkan nama judul — urutan kolom bebas. Format tanggal yang dikenali: tanggal Sheets, `2026-12-05`, `05/12/2026`.
- Privasi tetap: nama pasien disamarkan di layar, No. WA/HP/alamat/NIK dikosongkan, No. RM ditutup. "Unduh lengkap (rahasia)" hanya Kepala Poli dan dicatat di log.
- Cara lama (lewat tautan laporan) masih ada sebagai cadangan: isi `PX_MODE` = `api` beserta `PX_URL` dan `PX_KODE`.
- Catatan jujur: struktur kolom spreadsheet itu belum bisa saya buka sendiri, jadi kecocokan judul kolom perlu dicek sekali di aplikasi. Bila ada kolom/angka yang tidak sesuai, kirim judul kolomnya, nanti saya sesuaikan.

## Perbaikan kuota UrlFetch (v2.3.1)
Pesan "Layanan terlalu sering diminta di hari yang sama: urlfetch" berarti jatah panggilan keluar Google (±20.000/hari akun biasa) habis. Penyebab utama: **layar TV antrean Zicare** menarik data tiap 4 detik, sehingga satu TV yang menyala 24 jam sudah memakai ±21.000 panggilan. Selama kuota habis, Poli Exclusive, antrean TV, dan kirim WhatsApp (Fonnte) ikut berhenti. Kuota pulih otomatis ±15.00 WIB.
- Ganti **`Kode.gs`** dan **`Chief.gs`** lalu Deploy versi baru; push ZIP (layar TV kini menarik tiap 6 detik).
- Server kini memakai cache 12 detik, hanya aktif **06:00–20:00 WIB**, dan berhenti 10 menit bila kuota habis. Dapat diatur di tabel Pengaturan (config): `antrianJam` (contoh `06:00-20:00`), `antrianCache` (detik, 5–60), `antrianOn` = `off` untuk mematikan antrean TV.
- Matikan juga tab/TV yang tidak dipakai.

## Yang berubah di v2.3.0
- **Laporan Harian Poli:** isi *Pasien baru* saja; *Pasien lama* terhitung otomatis (= datang − baru). Pasien baru tidak boleh melebihi jumlah datang.
- **Asisten/Perawat:** pilih dari daftar petugas (Data Master → Petugas) **dan/atau** ketik nama manual (pisahkan koma). Daftar tidak muncul bila Data Master → Petugas masih kosong; nama manual tetap bisa dipakai.
- **Jadwal Rehab:** riwayat dokumen kini ada di bawah form untuk staf, PJ, dan Kepala (lihat, unduh PDF, ubah). Catatan privasi: riwayat memuat nama & No. RM pasien rehab, jadi terlihat oleh siapa pun yang memegang tautan staf.
- **Floating pill (layar ≤900px/HP):** bilah navigasi melayang di bawah; tombol Menu membuka semua menu sesuai peran. Di layar lebar, sidebar tetap seperti biasa.

## D. Yang perlu Anda isi/putuskan (sengaja tidak ditebak)
| Item | Keadaan sekarang |
|---|---|
| 16 uraian sasaran IKI | Placeholder bobot rata (6,25); ganti di menu IKI → Uraian |
| Target/numerator/denominator indikator mutu | Kosong; isi di Indikator Mutu |
| 10 aspek kemampuan IKI | Nama sementara; ubah sesuai ketentuan RS |
| Format respons API Poli Exclusive | Belum diuji dengan layanan asli; sesuaikan bila beda |
| Lama penyimpanan data | Default 365 hari (Pengaturan) |
| Data pasien & privasi | Hanya Kepala Poli; sebaiknya konfirmasi ke manajemen/TI |

## E. Catatan penting
- **PIN petugas bukan kata sandi login.** PIN dipakai staf saat menerbitkan surat istirahat/cuti dokter; terkunci setelah 5× salah.
- Stempel QR surat **cuti dokter** ada di kanan-bawah halaman 1 (ukuran mengikuti pengaturan QR admin).
- Rekap Excel memuat pustaka SheetJS dari CDN; PDF rekap lewat dialog cetak peramban (pilih *Simpan sebagai PDF*).
- Pembaruan ini **sudah diuji** pada simulator (backend ±100 uji, peramban Chromium) tetapi **belum** di lingkungan asli Anda (Apps Script, Fonnte, Drive). Uji dulu satu alur tiap peran sebelum diumumkan.
- Menu lama (Surat Istirahat, Ijin Cuti, Layar TV, Rapat) tetap ada.
