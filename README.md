# Celik Ilmu FinTrack — Tuition Accounting, Auto-Invoicing & Receipt Management System

## Student & Project Information
- **Student Name:** Mior Muhammad Firdaus Bin Muhamad Fadzli
- **Student ID:** 2024626416
- **Course:** IMS566 — Advanced Web Design Development and Content Management
- **Assessment:** Individual Project (20%)
- **Organisation Theme:** Pusat Tuisyen Celik Ilmu MA & Mior (Nilai, Negeri Sembilan)
- **Live Website (GitHub Pages):** [https://miormayo.github.io/Celik-Ilmu-Fintrack/](https://miormayo.github.io/Celik-Ilmu-Fintrack/)
- **GitHub Repository:** [https://github.com/miormayo/Celik-Ilmu-Fintrack](https://github.com/miormayo/Celik-Ilmu-Fintrack)

---

## 1. Project Title & Description
**Celik Ilmu FinTrack** is a bilingual (Bahasa Melayu / English) financial and content management web application prototype developed for **Pusat Tuisyen Celik Ilmu MA & Mior**. The system streamlines student fee registration, monthly fee breakdowns (*Yuran*, *Tuisyen*, and *Overtime*), mandatory supporting document uploads, automated monthly running sequences for official invoices and receipts, utility bill monitoring, and digital receipt archiving.

---

## 2. Features Included
1. **Authentication & Session Guard (`index.html`, `register.html`):**
   - Administrator login simulation using hardcoded credentials with clear validation alerts for empty or invalid inputs, password visibility toggle, new staff account registration, and session protection across internal pages.
2. **Automated Monthly Dashboard & 1st-of-Month (`1hb`) Rollover (`dashboard.html`):**
   - Automatically calculates and displays **Total Students (*Jumlah Pelajar*)**, **Paid Students (*Pelajar Selesai Bayar*)**, **Unpaid Students (*Pelajar Belum Bayar*)**, and monthly operating expense statuses (*Bil Elektrik, Bil Air, Bil Internet, Perbelanjaan Makanan*) directly from system records.
   - Automatically transitions to a fresh monthly workspace on every **1st of a new month (`1hb`)** while preserving previous months in the **Previous Months Archive** section at the bottom.
3. **Interactive Data Visualisation (`Chart.js`):**
   - **Bar Chart:** 6-month comparison between Completed Fee Collection and Transit Utility & Meal Expenditure.
   - **Line Chart:** Actual 6-month TNB electricity and premise utility bill trend for Pusat Tuisyen Celik Ilmu MA & Mior.
4. **Data View Page 1 — Student Fees, Mandatory `Edit Detail`, `Jana Invois` & `Jana Resit` (`invoices.html`):**
   - Student registration (`Daftar Nama Murid`), live search, month/status filtering, payment status toggling, and record deletion.
   - **Combined `Edit Detail` Modal (All Mandatory):** Enforces completion of *Nama Murid, Nama Bapa/Ibu/Penjaga, Nombor Telefon, Alamat, Yuran, Tuisyen, Overtime,* and *Upload Dokumen Sokongan (Image/PDF)* before allowing invoice or receipt generation.
   - **Automated Monthly Running Numbers:**
     - **Generate Invoice (`Jana Invois`):** Auto-generates sequential monthly references (`Yuran/<Bulan>/001`, `002`...) that reset to `001` each new month.
     - **Generate Official Receipt (`Jana Resit`):** Auto-generates sequential monthly references (`Resit/<Bulan>/001`, `002`...) that reset to `001` each new month.
   - Clean A4 PDF print formatting tailored for **Google Chrome** (`@media print`).
5. **Data View Page 2 — Operating Expenses & Snap Receipt Vault (`expenses.html`):**
   - Tracks operational expenses across *Bil Elektrik, Bil Air, Bil Internet, Perbelanjaan Makanan, Sewa Premis,* and *Gaji Tutor* with camera/file receipt photo uploads backed by HTML5 Canvas compression, `localStorage`, and `IndexedDB`.

---

## 3. Instructions to Test Login
1. Open the live website in **Google Chrome**: [https://miormayo.github.io/Celik-Ilmu-Fintrack/](https://miormayo.github.io/Celik-Ilmu-Fintrack/)
2. Enter the default administrator credentials:
   - **Username:** `admin@123`
   - **Password:** `admin@123`
3. Click **Log Masuk ke Sistem / Sign In** to access the financial dashboard.
4. *(Optional)* Try entering an invalid password first to test the authentication error feedback alert, or register a new staff account via `register.html`.

---

## 4. Frameworks & Libraries Used
- **Bootstrap 5.3.3** — Responsive front-end layout grid, Corporate Navy Blue offcanvas sidebar navigation, KPI cards, tables, and scrollable modals.
- **Bootstrap Icons 1.11.3** — UI iconography.
- **Chart.js 4.4.3** — Interactive bar and line data visualisations.
- **Google Fonts (`Plus Jakarta Sans`)** — Modern corporate typography.
- **HTML5, CSS3 (`@media print` A4 rules) & Vanilla JavaScript (`localStorage` + `IndexedDB`)**.kewangan interaktif.
- **Google Fonts (`Plus Jakarta Sans`)** — Tipografi moden dan jelas dibaca.
- **HTML5, CSS3 (`@media print` A4 Chrome Print) & Vanilla JavaScript (`localStorage` + `IndexedDB`)**.
