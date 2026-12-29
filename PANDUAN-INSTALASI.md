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
