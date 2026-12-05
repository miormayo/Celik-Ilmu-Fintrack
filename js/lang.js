// lang.js - Enjin Penukaran Bahasa Dwibahasa (BM | EN)
// Menyimpan pilihan bahasa dalam localStorage dan mengemas kini antaramuka serta carta secara langsung

const TRANSLATIONS = {
    bm: {
        // Tajuk Tab Halaman
        title_login: 'Log Masuk | Celik Ilmu FinTrack',
        title_register: 'Daftar Akaun | Celik Ilmu FinTrack',
        title_dashboard: 'Papan Pemuka | Celik Ilmu FinTrack',
        title_invoices: 'Invois & Murid | Celik Ilmu FinTrack',
        title_expenses: 'Perbelanjaan & Resit | Celik Ilmu FinTrack',

        // Navigasi Sidebar & Umum
        nav_section_main: 'Menu Pengurusan',
        nav_dash_title: 'Papan Pemuka',
        nav_dash_sub: 'Ringkasan & Kitaran 1hb',
        nav_inv_title: 'Invois & Murid',
        nav_inv_sub: 'Murid, Invois & Resit',
        nav_exp_title: 'Perbelanjaan & Resit',
        nav_exp_sub: 'Belanja Operasi & Baucar',
        btn_logout: 'Log Keluar',
        footer_dev_by: 'Dibangunkan oleh:',
        badge_chrome: 'Serasi Google Chrome • IMS566',

        // Halaman Log Masuk & Daftar
        login_badge: 'SISTEM PENGURUSAN YURAN & AKAUN',
        login_brand_desc: 'Sistem pengurusan kutipan yuran transit dan tuisyen, penjanaan invois serta resit rasmi bulanan, dan rekod perbelanjaan operasi.',
        login_feat_1: '<strong>Auto-Tukar Setiap 1hb:</strong> Papan pemuka dikemaskini automatik setiap awal bulan baru dengan arkib bulan lepas di bawah.',
        login_feat_2: '<strong>Auto-Jana Invois &amp; Resit:</strong> Penomboran automatik mengikut jujukan bulanan (Yuran/Bulan/001 &amp; Resit/Bulan/001).',
        login_feat_3: '<strong>Simpanan Dokumen &amp; Resit:</strong> Muat naik dokumen sokongan murid serta gambar resit bil operasi.',
        login_heading: 'Log Masuk Pentadbir',
        login_subheading: 'Sila masukkan ID Pengguna dan Kata Laluan untuk mengakses sistem.',
        lbl_username: 'ID Pengguna',
        ph_username: 'Masukkan ID Pengguna',
        lbl_password: 'Kata Laluan',
        btn_signin: 'Log Masuk ke Sistem',
        login_no_acc: 'Belum mempunyai akaun staf?',
        login_link_reg: 'Daftar Akaun Baru',
        err_login_empty: 'Sila lengkapkan ruangan ID Pengguna dan Kata Laluan.',
        err_login_invalid: 'ID Pengguna atau Kata Laluan tidak sah! Sila semak semula.',

        reg_heading: 'Daftar Akaun Staf',
        lbl_fullname: 'Nama Penuh',
        ph_fullname: 'Contoh: Cikgu Mior Ahmad',
        ph_reg_user: 'Contoh: staf@celikilmu',
        ph_reg_pass: 'Minimum 6 aksara',
        lbl_confirm_pass: 'Sahkan Kata Laluan',
        ph_confirm_pass: 'Ulang kata laluan',
        btn_create_acc: 'Daftar Akaun',
        reg_have_acc: 'Sudah mempunyai akaun?',
        reg_link_login: 'Kembali ke Log Masuk',
        err_reg_empty: 'Sila isi semua maklumat wajib.',
        err_reg_short: 'Kata laluan mestilah sekurang-kurangnya 6 aksara.',
        err_reg_mismatch: 'Pengesahan kata laluan tidak sepadan!',
        err_reg_exists: 'ID Pengguna tersebut telah didaftarkan. Sila pilih ID lain.',
        msg_reg_success: 'Akaun berjaya didaftarkan! Mengalihkan ke halaman Log Masuk...',

        // Papan Pemuka (Dashboard)
        dash_heading: 'Papan Pemuka Kewangan',
        dash_subheading: 'Paparan ringkasan automatik setiap 1hb bulan baru • Dikira terus daripada rekod Invois & Perbelanjaan',
        dash_badge_rollover: 'Auto-Rollover Setiap 1hb',
        dash_rollover_alert: '<strong>Kitaran 1hb Bulan Baru Aktif:</strong> Papan pemuka di bawah memaparkan bulan semasa yang baharu. Rekod bulan sebelumnya telah disimpan secara automatik di bahagian bawah halaman.',
        dash_cycle_prefix: 'Kitaran Semasa 1hb',
        dash_collected_lbl: 'Kutipan Yuran Diterima',
        dash_pending_lbl: 'Yuran Belum Dijelaskan',
        dash_util_total_lbl: 'Jumlah Bil Utiliti & Makanan',
        kpi_total_students: 'Jumlah Pelajar',
        kpi_total_students_sub: 'Jumlah murid berdaftar bulan semasa',
        btn_manage_students: 'Urus Murid →',
        kpi_paid_students: '✅ Pelajar Selesai Bayar',
        kpi_paid_pct_suffix: '% selesai bayar bulan ini',
        badge_paid: 'Selesai Bayar',
        kpi_unpaid_students: '❌ Pelajar Belum Bayar',
        kpi_unpaid_sub: 'Menunggu jelaskan bayaran yuran',
        badge_unpaid: 'Belum Bayar',
        dash_exp_title: 'Status Perbelanjaan Operasi Bulan Semasa (Tick ✅ & Pangkah ❌)',
        dash_exp_desc_html: 'Status dikemaskini secara automatik berdasarkan rekod pada halaman <a href="expenses.html" class="fw-semibold text-decoration-none">Perbelanjaan &amp; Resit</a>.',
        th_exp_cat: 'Kategori Perbelanjaan',
        th_exp_ref: 'Rujukan / Catatan Semasa',
        th_exp_amt: 'Amaun Semasa (RM)',
        th_exp_status: 'Status Bayaran',
        status_done_pill: '✅ Selesai',
        status_pending_pill: '❌ Belum',
        checklist_done_Badge: 'Selesai',
        chart1_title: 'Aliran Kutipan Yuran vs Kos Operasi (6 Bulan)',
        chart1_sub: 'Perbandingan kutipan yuran selesai dan kos utiliti/makanan (Chart.js)',
        badge_real_data: 'Data Sebenar',
        chart2_title: 'Trend Bil Elektrik TNB & Utiliti Premis',
        chart2_sub: 'Berdasarkan sejarah bil premis Jalan BBN 5/3B',
        link_view_receipts: 'Lihat Resit →',
        chart_lbl_collected: 'Kutipan Yuran Selesai (RM)',
        chart_lbl_expense: 'Kos Utiliti & Makanan Transit (RM)',
        chart_lbl_tnb: 'Bil Elektrik TNB (RM)',
        chart_lbl_water_net: 'Bil Air + Internet (RM)',
        arch_title: 'Rekod Bulan-Bulan Sebelumnya',
        arch_desc_html: 'Setiap kali masuk <strong>1hb bulan baru</strong>, rekod bulan lepas disimpan secara automatik di bahagian bawah ini.',
        arch_count_suffix: 'Bulan Sebelumnya',
        arch_empty: 'Tiada rekod bulan sebelumnya lagi.',
        arch_all_paid: 'Semua Bil Selesai ✅',
        arch_has_unpaid: 'Ada Bil Tertunggak ❌',
        arch_total_bills: 'Jumlah Bil Utiliti & Makanan:',
        arch_stu_total: 'Jumlah Pelajar:',
        arch_stu_paid: '✅ Bayar:',
        arch_stu_unpaid: '❌ Belum:',

        // Halaman Invois & Murid
        inv_heading: 'Invois & Senarai Murid',
        inv_subheading_html: 'Isi lengkap semua maklumat mandatori dalam <strong>Edit Detail</strong> sebelum klik <strong>Jana Invois</strong> atau <strong>Jana Resit</strong>',
        btn_combined_inv: 'Invois Gabungan',
        btn_reg_student: 'Daftar Nama Murid',
        inv_kpi_shown: 'Murid Dipaparkan',
        inv_kpi_shown_sub: 'Senarai berdaftar',
        inv_kpi_total_charges: 'Jumlah Keseluruhan Caj',
        inv_kpi_total_sub: 'Yuran + Tuisyen + Overtime',
        inv_kpi_paid: '✅ Selesai Bayar',
        inv_kpi_unpaid: '❌ Belum Bayar',
        stu_unit: 'Murid',
        stu_paid_sub_suffix: 'murid selesai bayar',
        stu_unpaid_sub_suffix: 'murid belum bayar',
        ph_search_stu: 'Cari nama murid, penjaga, Yuran/Bulan/001, atau Resit/Bulan/001...',
        opt_all_status: 'Semua Status Bayaran',
        opt_paid_only: '✅ Selesai Bayar',
        opt_unpaid_only: '❌ Belum Bayar',
        opt_all_months: 'Semua Bulan',
        th_stu_info: 'Nama Murid & Rujukan Invois / Resit',
        th_stu_fees: 'Pecahan Caj (Yuran / Tuisyen / Overtime)',
        th_stu_total: 'Jumlah (RM)',
        th_stu_status: 'Status Bayaran',
        th_stu_actions: 'Tindakan (Edit Detail / Jana Invois / Jana Resit)',
        msg_no_students_html: 'Tiada rekod murid ditemui. Klik <strong>+ Daftar Nama Murid</strong> untuk mula.',
        badge_detail_complete: 'Detail Lengkap',
        badge_detail_incomplete: 'Detail Belum Lengkap',
        btn_view_doc: 'Lihat Dokumen',
        lbl_guardian_short: 'Penjaga:',
        lbl_phone_short: 'Tel:',
        msg_addr_empty: 'Alamat belum diisi',
        pill_yuran: 'Yuran',
        pill_tuisyen: 'Tuisyen',
        pill_ot: 'Overtime',
        lbl_month_short: 'Bulan:',
        lbl_paid_on: 'Bayar:',
        btn_edit_detail: 'Edit Detail',
        btn_gen_invoice: 'Jana Invois',
        btn_gen_receipt: 'Jana Resit',

        // Modal Daftar & Edit Detail Murid
        mdl_reg_stu_title: 'Daftar Nama Murid Baru',
        lbl_stu_fullname: 'Nama Penuh Murid',
        ph_stu_fullname: 'Contoh: Muhammad Adam bin Ali',
        lbl_reg_month: 'Bulan Yuran / Pendaftaran',
        mdl_reg_stu_note_html: 'Selepas mendaftar nama murid, tetingkap <strong>Edit Detail</strong> akan dibuka untuk mengisi maklumat penjaga, yuran, tuisyen, overtime, dan dokumen sokongan.',
        btn_cancel: 'Batal',
        btn_close: 'Tutup',
        btn_reg_and_edit: 'Daftar & Buka Edit Detail',

        mdl_ed_title: 'Edit Detail Murid & Bayaran (Semua Mandatori)',
        mdl_ed_sub_html: 'Semua ruangan bertanda <span class="text-danger">*</span> wajib dilengkapkan sebelum boleh klik <strong>Jana Invois</strong> atau <strong>Jana Resit</strong>.',
        sec_a_guardian: 'A. Maklumat Murid & Bapa / Ibu / Penjaga (Mandatori)',
        lbl_stu_name: 'Nama Murid',
        lbl_guardian_name: 'Nama Bapa / Ibu / Penjaga',
        lbl_phone_num: 'Nombor Telefon',
        lbl_full_address: 'Alamat Lengkap',
        ph_full_address: 'No. Rumah, Jalan, Taman, Poskod & Bandar',
        sec_b_fees: 'B. Pecahan Caj: Yuran, Tuisyen & Overtime (Mandatori)',
        lbl_fee_yuran: '1. Yuran (RM)',
        hint_fee_yuran: 'Isi 0 jika tiada caj yuran asas.',
        lbl_fee_tuisyen: '2. Tuisyen (RM)',
        ph_tuition_subj: 'Subjek tuisyen (cth: Tuisyen Jawi)',
        lbl_fee_ot: '3. Overtime (RM)',
        hint_fee_ot: 'Isi 0 jika tiada caj overtime.',
        lbl_grand_total_banner: 'Jumlah Keseluruhan (Yuran + Tuisyen + Overtime)',
        lbl_upload_support: 'Upload Dokumen Sokongan (Imej / PDF)',
        msg_doc_ready: 'Dokumen tersedia:',
        msg_doc_required: 'Wajib muat naik dokumen sokongan sebelum boleh jana invois atau resit.',
        lbl_record_month: 'Bulan Rekod',
        lbl_issue_date: 'Tarikh Keluar Invois',
        lbl_session_day: 'Hari / Sesi',
        lbl_pay_status: 'Status Bayaran',
        lbl_paid_date: 'Tarikh Terima Bayaran',
        lbl_pay_method: 'Kaedah Bayaran',
        btn_save_edit_detail: 'Simpan Edit Detail',

        mdl_rcp_confirm_title: 'Pengesahan Bayaran Untuk Jana Resit',
        btn_confirm_and_rcp: 'Sahkan Bayaran & Jana Resit',
        btn_print_pdf: 'Cetak / Simpan PDF (Google Chrome)',
        mdl_support_doc_title: 'Dokumen Sokongan',

        alert_mandatory_prefix: 'Semua detail adalah mandatori! Sila lengkapkan: ',
        alert_cannot_inv: 'Tidak boleh jana invois lagi! Semua maklumat dalam "Edit Detail" adalah mandatori.\n\nSila lengkapkan dahulu:\n• ',
        alert_cannot_rcp: 'Tidak boleh jana resit lagi! Semua maklumat dalam "Edit Detail" adalah mandatori.\n\nSila lengkapkan dahulu:\n• ',
        confirm_del_stu: 'Padam rekod murid ini?',
        preview_inv_title: 'Pratonton Invois Rasmi',
        preview_rcp_title: 'Pratonton Resit Rasmi',

        // Halaman Perbelanjaan & Resit
        exp_heading: 'Perbelanjaan Operasi & Simpanan Resit',
        exp_subheading: 'Rekod tarikh keluar perbelanjaan bil api, air, internet, makanan, sewa, gaji & snap gambar resit',
        btn_add_expense: 'Rekod Belanja & Snap Resit',
        exp_kpi_shown: 'Jumlah Perbelanjaan Dipaparkan',
        exp_kpi_paid: '✅ Perbelanjaan Selesai Dibayar',
        exp_kpi_unpaid: '❌ Bil Belum Dijelaskan',
        ph_search_exp: 'Cari vendor (cth: TNB), no. bil/invois, atau nota...',
        opt_all_cat: 'Semua Kategori',
        cat_elec: 'Bil Elektrik',
        cat_water: 'Bil Air',
        cat_internet: 'Bil Internet',
        cat_food: 'Perbelanjaan Makanan',
        cat_rent: 'Sewa Premis',
        cat_salary: 'Gaji Tutor',
        cat_other: 'Lain-lain',
        th_exp_date: 'Tarikh Bil / Belanja',
        th_exp_cat_col: 'Kategori',
        th_exp_vendor: 'Vendor & No. Rujukan',
        th_exp_amount: 'Amaun (RM)',
        th_exp_status_toggle: 'Status (Klik Tukar)',
        th_exp_vault: 'Simpanan Resit',
        th_exp_act: 'Tindakan',
        msg_no_exp: 'Tiada rekod perbelanjaan ditemui.',
        lbl_bill_ref: 'No. Bil/Resit:',
        lbl_paid_at: 'Dibayar:',
        btn_tnb_ebill: 'e-Bil TNB',
        btn_voucher: 'Baucar',
        btn_edit: 'Edit',
        mdl_exp_add_title: 'Rekod Perbelanjaan Operasi & Simpan Resit',
        mdl_exp_edit_prefix: 'Kemaskini Perbelanjaan & Resit',
        lbl_exp_date: 'Tarikh Bil / Keluar Belanja',
        lbl_exp_cat: 'Kategori Operasi',
        lbl_exp_amt: 'Amaun (RM)',
        lbl_exp_vendor: 'Nama Penerima / Syarikat / Vendor',
        lbl_exp_ref: 'No. Invois / No. Resit',
        lbl_exp_notes: 'Catatan Tambahan',
        ph_exp_notes: 'Butiran penggunaan / tempoh bil...',
        lbl_snap_receipt: 'Snap Gambar Resit / Muat Naik Fail Imej (JPG, PNG)',
        hint_snap_receipt: 'Di telefon pintar, klik untuk terus ambil gambar menggunakan kamera; di komputer Chrome, pilih gambar resit daripada folder.',
        badge_img_ready: 'Gambar Resit Sedia Disimpan',
        btn_remove_img: 'Buang Gambar',
        btn_save_exp: 'Simpan Rekod & Resit',
        mdl_vault_title: 'Simpanan Resit & Baucar Perbelanjaan',
        btn_print_receipt_copy: 'Cetak Salinan Resit',
        confirm_del_exp: 'Padam rekod perbelanjaan dan resit ini?'
    },

    en: {
        // Page Titles
        title_login: 'Staff Login | Celik Ilmu FinTrack',
        title_register: 'Staff Registration | Celik Ilmu FinTrack',
        title_dashboard: 'Financial Dashboard | Celik Ilmu FinTrack',
        title_invoices: 'Invoices & Students | Celik Ilmu FinTrack',
        title_expenses: 'Expenses & Receipts | Celik Ilmu FinTrack',

        // Sidebar & Common
        nav_section_main: 'Management Menu',
        nav_dash_title: 'Dashboard',
        nav_dash_sub: 'Summary & 1st-Month Cycle',
        nav_inv_title: 'Invoices & Students',
        nav_inv_sub: 'Students, Invoices & Receipts',
        nav_exp_title: 'Expenses & Receipts',
        nav_exp_sub: 'Operating Costs & Vouchers',
        btn_logout: 'Logout',
        footer_dev_by: 'Developed by:',
        badge_chrome: 'Google Chrome Compatible • IMS566',

        // Login & Register Pages
        login_badge: 'TUITION FEE & ACCOUNTING PORTAL',
        login_brand_desc: 'Integrated management system for student transit/tuition fees, automated monthly invoices and official receipts, and operating expense tracking.',
        login_feat_1: '<strong>Auto-Rollover Every 1st:</strong> Dashboard refreshes automatically each new month while archiving previous months below.',
        login_feat_2: '<strong>Auto Invoice &amp; Receipt:</strong> Sequential monthly numbering (Yuran/Month/001 &amp; Resit/Month/001).',
        login_feat_3: '<strong>Document &amp; Receipt Vault:</strong> Upload student supporting documents and snap utility bill receipts.',
        login_heading: 'Administrator Login',
        login_subheading: 'Please enter your Username and Password to access the system.',
        lbl_username: 'Username',
        ph_username: 'Enter Username',
        lbl_password: 'Password',
        btn_signin: 'Sign In to System',
        login_no_acc: 'Need a staff account?',
        login_link_reg: 'Register New Account',
        err_login_empty: 'Please fill in both Username and Password fields.',
        err_login_invalid: 'Invalid Username or Password! Please try again.',

        reg_heading: 'Staff Account Registration',
        lbl_fullname: 'Full Name',
        ph_fullname: 'Example: Teacher Mior Ahmad',
        ph_reg_user: 'Example: staff@celikilmu',
        ph_reg_pass: 'Minimum 6 characters',
        lbl_confirm_pass: 'Confirm Password',
        ph_confirm_pass: 'Re-enter password',
        btn_create_acc: 'Create Account',
        reg_have_acc: 'Already have an account?',
        reg_link_login: 'Back to Login',
        err_reg_empty: 'Please complete all required fields.',
        err_reg_short: 'Password must be at least 6 characters long.',
        err_reg_mismatch: 'Password confirmation does not match!',
        err_reg_exists: 'This Username is already registered. Please choose another.',
        msg_reg_success: 'Account registered successfully! Redirecting to Login...',

        // Dashboard
        dash_heading: 'Financial Dashboard',
        dash_subheading: 'Automated monthly summary on the 1st of every month • Calculated live from Invoices & Expenses',
        dash_badge_rollover: 'Auto-Rollover Every 1st',
        dash_rollover_alert: '<strong>New 1st-of-Month Cycle Active:</strong> The dashboard below displays the current month. Previous months have been archived automatically at the bottom.',
        dash_cycle_prefix: 'Active 1st-Month Cycle',
        dash_collected_lbl: 'Collected Tuition Fees',
        dash_pending_lbl: 'Outstanding Tuition Fees',
        dash_util_total_lbl: 'Total Utility & Meal Bills',
        kpi_total_students: 'Total Students',
        kpi_total_students_sub: 'Registered students this month',
        btn_manage_students: 'Manage Students →',
        kpi_paid_students: '✅ Paid Students',
        kpi_paid_pct_suffix: '% paid this month',
        badge_paid: 'Paid',
        kpi_unpaid_students: '❌ Unpaid Students',
        kpi_unpaid_sub: 'Awaiting fee settlement',
        badge_unpaid: 'Unpaid',
        dash_exp_title: 'Current Month Operating Expense Status (Tick ✅ & Cross ❌)',
        dash_exp_desc_html: 'Statuses update automatically from records on the <a href="expenses.html" class="fw-semibold text-decoration-none">Expenses &amp; Receipts</a> page.',
        th_exp_cat: 'Expense Category',
        th_exp_ref: 'Reference / Current Note',
        th_exp_amt: 'Current Amount (RM)',
        th_exp_status: 'Payment Status',
        status_done_pill: '✅ Paid',
        status_pending_pill: '❌ Pending',
        checklist_done_Badge: 'Completed',
        chart1_title: 'Tuition Collection vs Operating Costs (6 Months)',
        chart1_sub: 'Comparison of completed fee collection vs utility & meal costs (Chart.js)',
        badge_real_data: 'Live Data',
        chart2_title: 'TNB Electricity & Premise Utility Trend',
        chart2_sub: 'Based on Jalan BBN 5/3B premise utility bill history',
        link_view_receipts: 'View Receipts →',
        chart_lbl_collected: 'Completed Fee Collection (RM)',
        chart_lbl_expense: 'Utility & Transit Meal Costs (RM)',
        chart_lbl_tnb: 'TNB Electricity Bill (RM)',
        chart_lbl_water_net: 'Water + Internet Bills (RM)',
        arch_title: 'Previous Months Archive',
        arch_desc_html: 'On the <strong>1st of every new month</strong>, the previous month record is automatically archived below.',
        arch_count_suffix: 'Archived Months',
        arch_empty: 'No archived months yet.',
        arch_all_paid: 'All Bills Paid ✅',
        arch_has_unpaid: 'Pending Bills ❌',
        arch_total_bills: 'Total Utility & Meal Bills:',
        arch_stu_total: 'Total Students:',
        arch_stu_paid: '✅ Paid:',
        arch_stu_unpaid: '❌ Unpaid:',

        // Invoices & Students Page
        inv_heading: 'Student Fees, Invoices & Receipts',
        inv_subheading_html: 'Complete all mandatory fields in <strong>Edit Details</strong> before clicking <strong>Generate Invoice</strong> or <strong>Generate Receipt</strong>',
        btn_combined_inv: 'Combined Invoice',
        btn_reg_student: 'Register Student',
        inv_kpi_shown: 'Displayed Students',
        inv_kpi_shown_sub: 'Registered records',
        inv_kpi_total_charges: 'Total Fee Charges',
        inv_kpi_total_sub: 'Base Fee + Tuition + Overtime',
        inv_kpi_paid: '✅ Paid Amount',
        inv_kpi_unpaid: '❌ Unpaid Balance',
        stu_unit: 'Students',
        stu_paid_sub_suffix: 'students paid',
        stu_unpaid_sub_suffix: 'students unpaid',
        ph_search_stu: 'Search student, parent, Yuran/Month/001, or Resit/Month/001...',
        opt_all_status: 'All Payment Statuses',
        opt_paid_only: '✅ Paid',
        opt_unpaid_only: '❌ Unpaid',
        opt_all_months: 'All Months',
        th_stu_info: 'Student Name & Invoice / Receipt Ref',
        th_stu_fees: 'Fee Breakdown (Base / Tuition / Overtime)',
        th_stu_total: 'Total (RM)',
        th_stu_status: 'Payment Status',
        th_stu_actions: 'Actions (Edit Details / Invoice / Receipt)',
        msg_no_students_html: 'No student records found. Click <strong>+ Register Student</strong> to begin.',
        badge_detail_complete: 'Details Complete',
        badge_detail_incomplete: 'Incomplete Details',
        btn_view_doc: 'View Document',
        lbl_guardian_short: 'Parent:',
        lbl_phone_short: 'Tel:',
        msg_addr_empty: 'Address not filled yet',
        pill_yuran: 'Base Fee',
        pill_tuisyen: 'Tuition',
        pill_ot: 'Overtime',
        lbl_month_short: 'Month:',
        lbl_paid_on: 'Paid:',
        btn_edit_detail: 'Edit Details',
        btn_gen_invoice: 'Generate Invoice',
        btn_gen_receipt: 'Generate Receipt',

        // Student Modals
        mdl_reg_stu_title: 'Register New Student',
        lbl_stu_fullname: 'Student Full Name',
        ph_stu_fullname: 'Example: Muhammad Adam bin Ali',
        lbl_reg_month: 'Enrollment / Billing Month',
        mdl_reg_stu_note_html: 'After registering the student name, the <strong>Edit Details</strong> window will open to complete parent info, fees, and supporting document.',
        btn_cancel: 'Cancel',
        btn_close: 'Close',
        btn_reg_and_edit: 'Register & Open Edit Details',

        mdl_ed_title: 'Edit Student & Fee Details (All Mandatory)',
        mdl_ed_sub_html: 'All fields marked <span class="text-danger">*</span> must be completed before clicking <strong>Generate Invoice</strong> or <strong>Generate Receipt</strong>.',
        sec_a_guardian: 'A. Student & Parent / Guardian Details (Mandatory)',
        lbl_stu_name: 'Student Name',
        lbl_guardian_name: 'Father / Mother / Guardian Name',
        lbl_phone_num: 'Phone Number',
        lbl_full_address: 'Full Address',
        ph_full_address: 'House No., Street, Postcode & Town',
        sec_b_fees: 'B. Fee Breakdown: Base Fee, Tuition & Overtime (Mandatory)',
        lbl_fee_yuran: '1. Base / Transit Fee (RM)',
        hint_fee_yuran: 'Enter 0 if no base transit fee applies.',
        lbl_fee_tuisyen: '2. Tuition Fee (RM)',
        ph_tuition_subj: 'Tuition subject (e.g. Jawi / Mathematics)',
        lbl_fee_ot: '3. Overtime Fee (RM)',
        hint_fee_ot: 'Enter 0 if no overtime charge applies.',
        lbl_grand_total_banner: 'Grand Total (Base Fee + Tuition + Overtime)',
        lbl_upload_support: 'Upload Supporting Document (Image / PDF)',
        msg_doc_ready: 'Document uploaded:',
        msg_doc_required: 'Supporting document upload is required before generating an invoice or receipt.',
        lbl_record_month: 'Billing Month',
        lbl_issue_date: 'Invoice Issue Date',
        lbl_session_day: 'Day / Session',
        lbl_pay_status: 'Payment Status',
        lbl_paid_date: 'Payment Received Date',
        lbl_pay_method: 'Payment Method',
        btn_save_edit_detail: 'Save Student Details',

        mdl_rcp_confirm_title: 'Confirm Payment to Generate Official Receipt',
        btn_confirm_and_rcp: 'Confirm Payment & Generate Receipt',
        btn_print_pdf: 'Print / Save PDF (Google Chrome)',
        mdl_support_doc_title: 'Supporting Document',

        alert_mandatory_prefix: 'All details are mandatory! Please complete: ',
        alert_cannot_inv: 'Cannot generate invoice yet! All fields in "Edit Details" are mandatory.\n\nPlease complete:\n• ',
        alert_cannot_rcp: 'Cannot generate receipt yet! All fields in "Edit Details" are mandatory.\n\nPlease complete:\n• ',
        confirm_del_stu: 'Delete this student record?',
        preview_inv_title: 'Official Invoice Preview',
        preview_rcp_title: 'Official Receipt Preview',

        // Expenses & Receipts Page
        exp_heading: 'Operating Expenses & Receipt Vault',
        exp_subheading: 'Record payment dates for electricity, water, internet, meals, rent, tutor salaries & snap receipt photos',
        btn_add_expense: 'Add Expense & Snap Receipt',
        exp_kpi_shown: 'Displayed Total Expenses',
        exp_kpi_paid: '✅ Paid Operating Expenses',
        exp_kpi_unpaid: '❌ Unpaid Bills',
        ph_search_exp: 'Search vendor (e.g. TNB), bill/invoice no., or notes...',
        opt_all_cat: 'All Categories',
        cat_elec: 'Electricity Bill',
        cat_water: 'Water Bill',
        cat_internet: 'Internet Bill',
        cat_food: 'Meals Expense',
        cat_rent: 'Premise Rent',
        cat_salary: 'Tutor Salary',
        cat_other: 'Other Expenses',
        th_exp_date: 'Bill / Expense Date',
        th_exp_cat_col: 'Category',
        th_exp_vendor: 'Vendor & Reference No.',
        th_exp_amount: 'Amount (RM)',
        th_exp_status_toggle: 'Status (Click to Toggle)',
        th_exp_vault: 'Stored Receipt',
        th_exp_act: 'Actions',
        msg_no_exp: 'No matching expense records found.',
        lbl_bill_ref: 'Bill/Receipt No.:',
        lbl_paid_at: 'Paid on:',
        btn_tnb_ebill: 'TNB e-Bill',
        btn_voucher: 'Voucher',
        btn_edit: 'Edit',
        mdl_exp_add_title: 'Record Operating Expense & Save Receipt',
        mdl_exp_edit_prefix: 'Update Expense & Receipt',
        lbl_exp_date: 'Bill / Expense Date',
        lbl_exp_cat: 'Operating Category',
        lbl_exp_amt: 'Amount (RM)',
        lbl_exp_vendor: 'Payee / Company / Vendor Name',
        lbl_exp_ref: 'Invoice / Receipt No.',
        lbl_exp_notes: 'Additional Notes',
        ph_exp_notes: 'Usage details / billing period...',
        lbl_snap_receipt: 'Snap Receipt Photo / Upload Image File (JPG, PNG)',
        hint_snap_receipt: 'On mobile, tap to capture directly with your camera; on desktop Chrome, choose a receipt image file.',
        badge_img_ready: 'Receipt Image Ready to Save',
        btn_remove_img: 'Remove Image',
        btn_save_exp: 'Save Expense & Receipt',
        mdl_vault_title: 'Stored Receipt & Payment Voucher',
        btn_print_receipt_copy: 'Print Receipt Copy',
        confirm_del_exp: 'Delete this expense record and receipt?'
    }
};

function getCurrentLang() {
    const saved = storageGet(STORAGE_KEYS.LANG, 'bm');
    return saved === 'en' ? 'en' : 'bm';
}

function t(key) {
    const lang = getCurrentLang();
    if (TRANSLATIONS[lang] && TRANSLATIONS[lang][key] !== undefined) {
        return TRANSLATIONS[lang][key];
    }
    if (TRANSLATIONS.bm && TRANSLATIONS.bm[key] !== undefined) {
        return TRANSLATIONS.bm[key];
    }
    return key;
}

function translateCategory(rawCategory) {
    const map = {
        'Bil Elektrik': 'cat_elec',
        'Bil Air': 'cat_water',
        'Bil Internet': 'cat_internet',
        'Perbelanjaan Makanan': 'cat_food',
        'Sewa Premis': 'cat_rent',
        'Gaji Tutor': 'cat_salary',
        'Lain-lain': 'cat_other'
    };
    const key = map[rawCategory];
    return key ? t(key) : rawCategory;
}

function applyTranslationsToDOM(lang) {
    document.documentElement.lang = (lang === 'en') ? 'en' : 'ms';

    const titleKey = document.body ? document.body.getAttribute('data-title-key') : '';
    if (titleKey) {
        document.title = t(titleKey);
    }

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
        const key = el.getAttribute('data-i18n');
        if (key) el.textContent = t(key);
    });

    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
        const key = el.getAttribute('data-i18n-html');
        if (key) el.innerHTML = t(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
        const key = el.getAttribute('data-i18n-placeholder');
        if (key) el.placeholder = t(key);
    });

    document.querySelectorAll('.js-lang-btn').forEach(function (btn) {
        const isActive = btn.getAttribute('data-lang') === lang;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
}

function setLanguage(lang) {
    const cleanLang = (lang === 'en') ? 'en' : 'bm';
    storageSet(STORAGE_KEYS.LANG, cleanLang);
    applyTranslationsToDOM(cleanLang);
    window.dispatchEvent(new CustomEvent('langChanged', { detail: { lang: cleanLang } }));
}

document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.js-lang-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            setLanguage(this.getAttribute('data-lang'));
        });
    });
    applyTranslationsToDOM(getCurrentLang());
});
