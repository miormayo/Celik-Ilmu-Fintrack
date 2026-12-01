# Celik Ilmu FinTrack — Tuition Accounting, Auto-Invoicing & Receipt Management System

## Maklumat Pelajar / Student Information
- **Nama Pelajar / Student Name:** Mior Muhammad Firdaus Bin Muhamad Fadzli
- **No. Pelajar / Student ID:** 2024626416
- **Kod & Nama Kursus / Course:** IMS566 — Advanced Web Design Development and Content Management
- **Jenis Tugasan / Assessment:** Individual Assignment
- **Organisasi Tema / System Theme:** Pusat Tuisyen Celik Ilmu MA & Mior (Nilai, Negeri Sembilan)
- **Pelayar Sasaran / Target Browser:** Google Chrome (Desktop & Mobile Responsive)
- **Live Website (GitHub Pages):** [https://miormayo.github.io/Celik-Ilmu-Fintrack/](https://miormayo.github.io/Celik-Ilmu-Fintrack/)
- **GitHub Repository:** [https://github.com/miormayo/Celik-Ilmu-Fintrack](https://github.com/miormayo/Celik-Ilmu-Fintrack)

---

## 1. Project Title & Description
**Celik Ilmu FinTrack** ialah prototaip aplikasi web pengurusan kewangan dwibahasa (Bahasa Melayu / Bahasa Inggeris) yang dibangunkan khas untuk **Pusat Tuisyen Celik Ilmu MA & Mior**. Sistem ini memudahkan urusan pendaftaran murid, pengesanan bayaran yuran bulanan (Yuran Asas, Tuisyen, dan Overtime), muat naik dokumen sokongan mandatori, penjanaan automatik **Invois** serta **Resit Rasmi** mengikut siri jujukan bulanan, dan penyimpanan gambar resit perbelanjaan operasi.

---

## 2. Features Included
1. **Authentication & Session Protection (`index.html`, `register.html`):**
   - Simulasi log masuk pentadbir berserta mesej maklum balas ralat yang jelas jika ID Pengguna atau Kata Laluan kosong/tidak sah, fungsi lihat kata laluan, pendaftaran staf baharu, dan kawalan sesi (*session guard*).
2. **Automated Monthly Dashboard & 1st-of-Month (`1hb`) Rollover (`dashboard.html`):**
   - Memaparkan secara automatik **Jumlah Pelajar**, **Pelajar Selesai Bayar (✅)**, **Pelajar Belum Bayar (❌)**, serta jadual status perbelanjaan operasi bulan semasa (*Bil Elektrik, Bil Air, Bil Internet, Perbelanjaan Makanan*) tanpa memerlukan suntingan manual pada papan pemuka.
   - Bertukar secara automatik setiap **1hb bulan baharu** dan menyimpan rekod bulan-bulan lepas di bahagian **Arkib Bulanan** di bawah halaman.
3. **Interactive Data Visualisation (`Chart.js`):**
   - **Carta Palang (Bar Chart):** Perbandingan 6 bulan antara Kutipan Yuran Selesai dengan Kos Utiliti & Makanan Transit.
   - **Carta Garisan (Line Chart):** Trend sebenar 6 bulan bil elektrik TNB dan utiliti premis Pusat Tuisyen Celik Ilmu MA & Mior.
4. **Data View Page 1 — Senarai Murid, `Edit Detail` Mandatori, `Jana Invois` & `Jana Resit` (`invoices.html`):**
   - Fungsi **Daftar Nama Murid**, carian pintar, tapisan mengikut bulan/status, tukar status bayaran, dan padam rekod.
   - **Tetingkap Gabungan `Edit Detail` (Semua Mandatori):** Mewajibkan pengisian lengkap *Nama Murid, Nama Bapa/Ibu/Penjaga, Nombor Telefon, Alamat, Yuran, Tuisyen, Overtime,* serta **Upload Dokumen Sokongan (Imej/PDF)** sebelum pengguna dibenarkan menjana invois atau resit.
   - **Penomboran Jujukan Bulanan Automatik:**
     - **Jana Invois:** Menjana nombor siri `Yuran/<Bulan>/001` (contoh: `Yuran/Disember/001`, `002`...) dan bermula semula daripada `001` apabila masuk bulan baharu.
     - **Jana Resit:** Menjana nombor siri `Resit/<Bulan>/001` (contoh: `Resit/Disember/001`, `002`...) dan bermula semula daripada `001` apabila masuk bulan baharu.
   - Cetakan terus format A4 bersih untuk simpanan PDF dalam Google Chrome (`@media print`).
5. **Data View Page 2 — Perbelanjaan Operasi & Simpanan Gambar Resit (`expenses.html`):**
   - Rekod keluar duit mengikut kategori (*Bil Elektrik, Bil Air, Bil Internet, Perbelanjaan Makanan, Sewa Premis, Gaji Tutor*) lengkap dengan fungsi **Snap Kamera / Muat Naik Gambar Resit** menggunakan mampatan HTML5 Canvas dan storan hibrid `IndexedDB` + `localStorage`.

---

## 3. Instructions to Test Login
1. Buka pautan **GitHub Pages** (atau buka fail `index.html`) menggunakan pelayar **Google Chrome**.
2. Masukkan maklumat log masuk pentadbir berikut:
   - **ID Pengguna / Username:** `admin@123`
   - **Kata Laluan / Password:** `admin@123`
3. Klik butang **Log Masuk ke Sistem / Sign In** untuk masuk ke `dashboard.html`.

---

## 4. Frameworks & Libraries Used
- **Bootstrap 5.3.3** — Rangka kerja CSS hadapan untuk susun atur grid responsif, navigasi *Offcanvas Sidebar*, kad KPI, jadual, dan tetingkap *Modal* boleh tatal (*scrollable*).
- **Bootstrap Icons 1.11.3** — Ikonografi antaramuka pengguna.
- **Chart.js 4.4.3** — Komponen visualisasi carta kewangan interaktif.
- **Google Fonts (`Plus Jakarta Sans`)** — Tipografi moden dan jelas dibaca.
- **HTML5, CSS3 (`@media print` A4 Chrome Print) & Vanilla JavaScript (`localStorage` + `IndexedDB`)**.
