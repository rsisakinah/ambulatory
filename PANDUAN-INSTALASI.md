# Panduan Pindah AMBULATORY DEPT ke GitHub Pages

Setelah pindah: **tampilan** ada di GitHub Pages, **data dan logika** tetap di Apps Script + Google Sheets yang sekarang. Tidak ada data yang dipindah.

## A. Backend (Apps Script) – 5 menit
1. Buka proyek Apps Script AMBULATORY DEPT yang sekarang.
2. Ganti seluruh isi **Kode.gs** dengan file `Kode.gs` dari paket ini. File HTML lain (Index, JS_*, dst.) biarkan: tautan lama tetap hidup selama masa transisi.
3. **Deploy → Kelola deployment → ikon pensil → Versi: Versi baru → Deploy.** Pakai deployment yang sama agar URL `/exec` tidak berubah. Pastikan *Jalankan sebagai: Saya* dan *Akses: Siapa saja*.
4. Salin URL `/exec`.

## B. Frontend (GitHub Pages)
1. Ekstrak `ambulatory-dept-web.zip`. **Folder hasil ekstraksi itulah yang di-`git init`** (di dalamnya langsung ada `index.html`, `css/`, `js/`).
2. Buka `js/config.js`, ganti `ISI_URL_EXEC_DI_SINI` dengan URL `/exec` tadi.
3. Buat repository **Public** di github.com (tanpa README). Contoh nama: `ambulatory`.
4. Di PowerShell, dari dalam folder itu:
```
dir
git init
git add .
git commit -m "Upload pertama"
git branch -M main
git remote add origin https://github.com/USERNAME/ambulatory.git
git push -u origin main
```
   `dir` harus menampilkan `index.html` di barisnya. Saat diminta password, tempel **Personal Access Token** (github.com/settings/tokens, centang `repo`). Layar kosong saat menempel itu normal.
5. Repo → **Settings → Pages** → Deploy from a branch → `main` / `(root)` → Save → centang *Enforce HTTPS*.
6. Situs aktif di `https://USERNAME.github.io/ambulatory/`.

Update berikutnya: `git add .` → `git commit -m "ubah"` → `git push`, lalu Ctrl+Shift+R.

## C. Setelah situs hidup
1. Buka alamat GitHub Pages, login seperti biasa.
2. **Pengaturan → alamat blog**: isi `https://USERNAME.github.io/ambulatory`. Link absensi rapat dan link layar TV yang dibuat sesudahnya memakai alamat ini. Tautan `?a=`, `?t=` dan `?v=` otomatis diteruskan oleh `index.html`.
3. **Surat Istirahat → Pengaturan WhatsApp & QR → Alamat dasar QR**: isi alamat yang sama. QR pada surat baru akan membuka halaman verifikasi di GitHub. QR pada surat lama (alamat Apps Script) tetap berfungsi.
4. Ambil ulang link layar TV dari menu pengaturannya, pasang di TV.

## D. Cutover aman
- Uji dulu: login, 1 pengajuan, layar TV, absensi, 1 surat SDR.
- Link lama (Blogger/`/exec`) tetap jalan sampai Anda menghentikannya. Beritahu pengguna alamat baru, lalu kosongkan halaman Blogger.

## E. Batasan yang perlu diketahui
- Sesi lama tidak ikut: pengguna login ulang sekali.
- Pembaca PDF/QR pada menu SDR dimuat dari CDN (butuh internet).
- `SignPad` dan `AbsenPage` asli tidak saya miliki; versi di paket ini sederhana tetapi setara fungsi.
- Seperti sebelumnya, setiap aksi tetap lewat Apps Script (±1 detik). Layar TV memanggil server tiap beberapa detik; tidak ada perubahan beban dibanding sebelumnya.
