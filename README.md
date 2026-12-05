# Celik Ilmu FinTrack - Tuition Accounting, Auto-Invoicing & Receipt System

## Student & Project Information
- **Student Name:** Mior Muhammad Firdaus Bin Muhamad Fadzli
- **Student ID:** 2024626416
- **Course:** IMS566 - Advanced Web Design Development and Content Management
- **Assessment:** Individual Project (20%)
- **System Theme:** Pusat Tuisyen Celik Ilmu MA & Mior (Nilai, Negeri Sembilan)
- **Live Website (GitHub Pages):** [https://miormayo.github.io/Celik-Ilmu-Fintrack/](https://miormayo.github.io/Celik-Ilmu-Fintrack/)
- **GitHub Repository:** [https://github.com/miormayo/Celik-Ilmu-Fintrack](https://github.com/miormayo/Celik-Ilmu-Fintrack)

---

## 1. Project Overview
**Celik Ilmu FinTrack** is a web application interface developed for **Pusat Tuisyen Celik Ilmu MA & Mior** to manage monthly student fees (*Yuran*, *Tuisyen*, and *Overtime*), supporting document uploads, automated monthly invoice and receipt sequences, and operating utility expenses. It also includes an instant **BM | EN** language toggle across all pages.

---

## 2. Main Features
1. **Authentication & Session Protection (`index.html`, `register.html`):**
   - Staff login with input validation alerts, password visibility toggle, new account registration, and session protection.
2. **Instant Bilingual Toggle (`BM | EN` via `js/lang.js`):**
   - Switch between Bahasa Melayu and English on any page without reloading; updates menus, tables, modals, and Chart.js labels while saving the user's preference in `localStorage`.
3. **Automated Monthly Dashboard & 1st-of-Month (`1hb`) Rollover (`dashboard.html`):**
   - Displays **Total Students**, **Paid Students**, **Unpaid Students**, and monthly utility/meal statuses (*Bil Elektrik, Bil Air, Bil Internet, Perbelanjaan Makanan*) calculated directly from system records.
   - Automatically starts a new monthly cycle on the **1st of each month (`1hb`)** and archives previous months at the bottom.
4. **Data Visualisation (`Chart.js`):**
   - **Bar Chart:** 6-month comparison between Completed Fee Collection and Utility & Transit Meal Costs.
   - **Line Chart:** 6-month TNB electricity and premise utility bill trend.
5. **Student Fees, Mandatory `Edit Detail`, `Jana Invois` & `Jana Resit` (`invoices.html`):**
   - Student registration, live search, status/month filters, and mandatory `Edit Detail` validation (parent details, fee breakdown, and supporting document upload) before generating documents.
   - **Monthly Running Sequences:** Auto-generates `Yuran/<Bulan>/001` for invoices and `Resit/<Bulan>/001` for official receipts, resetting to `001` every new month, formatted for A4 PDF printing in Google Chrome.
6. **Operating Expenses & Receipt Vault (`expenses.html`):**
   - Tracks operational bills and tutor salaries with camera/image receipt uploads stored via HTML5 Canvas compression, `localStorage`, and `IndexedDB`.

---

## 3. Instructions to Test Login
1. Open [https://miormayo.github.io/Celik-Ilmu-Fintrack/](https://miormayo.github.io/Celik-Ilmu-Fintrack/) (or `index.html`) in **Google Chrome**.
2. Sign in using the default administrator account:
   - **Username:** `admin@123`
   - **Password:** `admin@123`
3. Use the **BM | EN** toggle at the top right to test live language switching.

---

## 4. Frameworks & Libraries Used
- **Bootstrap 5.3.3** & **Bootstrap Icons 1.11.3**
- **Chart.js 4.4.3**
- **Google Fonts (`Plus Jakarta Sans`)**
- **HTML5, CSS3 (`@media print` A4 rules) & Vanilla JavaScript (`localStorage` + `IndexedDB`)**
