BOS DANZ13 - TIKTOK DOWNLOAD FIX (ANDROID)

PERBAIKAN UTAMA:
- Tombol download sekarang meminta browser mengunduh file langsung dari endpoint server.
- Tidak lagi mengambil seluruh video sebagai Blob di memori JavaScript, yang dapat membuat unduhan Android tertahan.
- Endpoint mengirim Content-Disposition: attachment dan melakukan streaming MP4.
- Daftar host CDN TikTok diperluas untuk mendukung beberapa domain media resmi/yang dipakai layanan pemrosesan.
- Pesan error server dibuat lebih jelas jika link video kedaluwarsa atau penyedia gagal.

DEPLOY YANG DIDUKUNG:
Paket ini disiapkan untuk Vercel (sesuai vercel.json dan folder /api).
1. Ekstrak ZIP.
2. Upload seluruh isi folder ke repository GitHub (bukan ZIP sebagai satu file).
3. Deploy repository di Vercel.
4. Framework Preset: Other.
5. Build Command: kosong / None.
6. Output Directory: public.
7. Root Directory: folder utama yang berisi api, public, dan vercel.json.
8. Redeploy setelah semua file ter-upload.

CATATAN ANDROID:
Gunakan Chrome atau browser Android yang mengizinkan unduhan. Setelah menekan tombol Download Video, periksa notifikasi unduhan atau aplikasi File > Download. Setelah tersimpan, video biasanya muncul di Galeri; bila belum, pindahkan ke folder Movies.

KETERGANTUNGAN:
Pemrosesan link memakai layanan pihak ketiga TikWM. Jika layanan tersebut sedang membatasi permintaan, berubah API, atau link TikTok sudah kedaluwarsa, pemrosesan bisa gagal. Gunakan hanya video milik sendiri atau yang diizinkan untuk diunduh.
