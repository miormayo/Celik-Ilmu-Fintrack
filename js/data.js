/* ==========================================================================
   data.js - Central Data Store, IndexedDB File Vault & Monthly Sequences
   System: Celik Ilmu FinTrack v6 (Pusat Tuisyen Celik Ilmu MA & Mior)
   Developer: Mior Muhammad Firdaus Bin Muhamad Fadzli (2024626416)
   Course: IMS566 Individual Assignment
   ========================================================================== */

const STORAGE_KEYS = {
    USERS: 'cift_users_v6',
    SESSION: 'cift_session_v6',
    MONTHLY_BOARDS: 'cift_monthly_boards_v6',
    INVOICES: 'cift_students_invoices_v6',
    EXPENSES: 'cift_expenses_v6',
    LAST_SEEN_MONTH: 'cift_last_seen_month_v6'
};

const BUSINESS_PROFILE = {
    name: 'PUSAT TUISYEN CELIK ILMU MA & MIOR',
    addressLine1: 'PT8054 JALAN BBN 5/3B DESA JASMIN AVENUE SHOP',
    addressLine2: '71800 NILAI, NEGERI SEMBILAN',
    bankName: 'BANK RAKYAT',
    bankAccount: '2235253078',
    contactPerson: '013-6643436 (MIOR)'
};

const MONTH_NAMES_BM = [
    'Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun',
    'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'
];

const MONTH_NAMES_EN = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

// Safe Wrapper for Chrome LocalStorage (works on both GitHub Pages https:// and local file://)
const memoryFallback = {};

function storageGet(key, fallbackVal) {
    try {
        const raw = window.localStorage.getItem(key);
        if (raw === null || raw === undefined) {
            return memoryFallback[key] !== undefined ? memoryFallback[key] : fallbackVal;
        }
        return JSON.parse(raw);
    } catch (err) {
        return memoryFallback[key] !== undefined ? memoryFallback[key] : fallbackVal;
    }
}

function storageSet(key, val) {
    memoryFallback[key] = val;
    try {
        window.localStorage.setItem(key, JSON.stringify(val));
        return true;
    } catch (err) {
        console.warn('LocalStorage quota warning, using fallback/IndexedDB:', err);
        return false;
    }
}

function storageRemove(key) {
    delete memoryFallback[key];
    try {
        window.localStorage.removeItem(key);
    } catch (err) {}
}

// ---------------- IndexedDB Large Document & Receipt Vault ----------------
const IDB_NAME = 'CelikIlmuVaultDB_v6';
const IDB_STORE = 'attachments';

function openAttachmentDB() {
    return new Promise(function (resolve) {
        if (!window.indexedDB) {
            resolve(null);
            return;
        }
        try {
            const req = window.indexedDB.open(IDB_NAME, 1);
            req.onupgradeneeded = function (e) {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(IDB_STORE)) {
                    db.createObjectStore(IDB_STORE, { keyPath: 'id' });
                }
            };
            req.onsuccess = function (e) {
                resolve(e.target.result);
            };
            req.onerror = function () {
                resolve(null);
            };
        } catch (err) {
            resolve(null);
        }
    });
}

async function saveAttachmentBlob(docId, fileName, mimeType, dataUrl) {
    const db = await openAttachmentDB();
    if (!db) return false;
    return new Promise(function (resolve) {
        try {
            const tx = db.transaction(IDB_STORE, 'readwrite');
            const store = tx.objectStore(IDB_STORE);
            store.put({
                id: docId,
                fileName: fileName,
                mimeType: mimeType || 'application/octet-stream',
                dataUrl: dataUrl,
                savedAt: new Date().toISOString()
            });
            tx.oncomplete = function () { resolve(true); };
            tx.onerror = function () { resolve(false); };
        } catch (err) {
            resolve(false);
        }
    });
}

async function loadAttachmentBlob(docId) {
    if (!docId) return null;
    const db = await openAttachmentDB();
    if (!db) return null;
    return new Promise(function (resolve) {
        try {
            const tx = db.transaction(IDB_STORE, 'readonly');
            const store = tx.objectStore(IDB_STORE);
            const req = store.get(docId);
            req.onsuccess = function () {
                resolve(req.result || null);
            };
            req.onerror = function () {
                resolve(null);
            };
        } catch (err) {
            resolve(null);
        }
    });
}

// ---------------- Formatting & Calendar Helpers ----------------
function getMonthNameBm(monthKey) {
    const parts = String(monthKey || '').split('-');
    const mIdx = parseInt(parts[1], 10) - 1;
    return (mIdx >= 0 && mIdx < 12) ? MONTH_NAMES_BM[mIdx] : 'Bulan';
}

function formatMonthLabel(monthKey) {
    const parts = String(monthKey || '').split('-');
    const year = parseInt(parts[0], 10);
    const mIdx = parseInt(parts[1], 10) - 1;
    if (isNaN(year) || mIdx < 0 || mIdx > 11) return monthKey;
    return MONTH_NAMES_BM[mIdx] + ' ' + year + ' (' + MONTH_NAMES_EN[mIdx] + ')';
}

function formatShortMonth(monthKey) {
    const parts = String(monthKey || '').split('-');
    const year = String(parts[0] || '').slice(2);
    const mIdx = parseInt(parts[1], 10) - 1;
    const shortBm = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
    return (shortBm[mIdx] || parts[1]) + " '" + year;
}

function formatCurrency(num) {
    const val = parseFloat(num) || 0;
    return 'RM ' + val.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDateDisplay(isoDate) {
    if (!isoDate) return '-';
    const parts = String(isoDate).split('-');
    if (parts.length !== 3) return isoDate;
    return parts[2] + '/' + parts[1] + '/' + parts[0];
}

// Active YYYY-MM based strictly on real system calendar (automatically switches every 1st of month!)
function getActiveCalendarMonthKey() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    return yyyy + '-' + mm;
}

/**
 * Auto-Generate Monthly Running Sequence for INVOICES:
 * Format: Yuran/<NamaBulanBM>/001 (e.g., Yuran/Disember/001, Yuran/Disember/002)
 * Automatically resets back to 001 when entering a new month!
 */
function getNextMonthlyInvoiceNo(monthKey) {
    const targetMonth = monthKey || getActiveCalendarMonthKey();
    const monthBm = getMonthNameBm(targetMonth);
    const prefix = 'Yuran/' + monthBm + '/';
    const prefixLower = prefix.toLowerCase();
    const students = storageGet(STORAGE_KEYS.INVOICES, []);

    let maxSeq = 0;
    students.forEach(function (stu) {
        const val = String(stu.invoiceNo || '').trim();
        if (val.toLowerCase().indexOf(prefixLower) === 0) {
            const numPart = parseInt(val.slice(prefix.length), 10);
            if (!isNaN(numPart) && numPart > maxSeq) {
                maxSeq = numPart;
            }
        }
    });

    return prefix + String(maxSeq + 1).padStart(3, '0');
}

/**
 * Auto-Generate Monthly Running Sequence for RECEIPTS:
 * Format: Resit/<NamaBulanBM>/001 (e.g., Resit/Disember/001, Resit/Disember/002)
 * Automatically resets back to 001 when entering a new month!
 */
function getNextMonthlyReceiptNo(monthKey) {
    const targetMonth = monthKey || getActiveCalendarMonthKey();
    const monthBm = getMonthNameBm(targetMonth);
    const prefix = 'Resit/' + monthBm + '/';
    const prefixLower = prefix.toLowerCase();
    const students = storageGet(STORAGE_KEYS.INVOICES, []);

    let maxSeq = 0;
    students.forEach(function (stu) {
        const val = String(stu.receiptNo || '').trim();
        if (val.toLowerCase().indexOf(prefixLower) === 0) {
            const numPart = parseInt(val.slice(prefix.length), 10);
            if (!isNaN(numPart) && numPart > maxSeq) {
                maxSeq = numPart;
            }
        }
    });

    return prefix + String(maxSeq + 1).padStart(3, '0');
}

function createFreshChecklist() {
    return [
        {
            id: 'elec',
            category: 'Bil Elektrik',
            labelBm: 'Bil Elektrik (TNB)',
            labelEn: 'Electricity Bill',
            icon: 'bi-lightning-charge-fill',
            color: 'text-warning',
            amount: 0.00,
            done: false,
            note: 'Menunggu rekod bil elektrik bulan semasa'
        },
        {
            id: 'water',
            category: 'Bil Air',
            labelBm: 'Bil Air (SAINS)',
            labelEn: 'Water Bill',
            icon: 'bi-droplet-fill',
            color: 'text-info',
            amount: 0.00,
            done: false,
            note: 'Menunggu rekod bil air bulan semasa'
        },
        {
            id: 'internet',
            category: 'Bil Internet',
            labelBm: 'Bil Internet',
            labelEn: 'Internet / Broadband Bill',
            icon: 'bi-router-fill',
            color: 'text-primary',
            amount: 0.00,
            done: false,
            note: 'Menunggu rekod bil internet bulan semasa'
        },
        {
            id: 'food',
            category: 'Perbelanjaan Makanan',
            labelBm: 'Perbelanjaan Makanan',
            labelEn: 'Transit Meals Expense',
            icon: 'bi-egg-fried',
            color: 'text-success',
            amount: 0.00,
            done: false,
            note: 'Menunggu rekod perbelanjaan makanan bulan semasa'
        }
    ];
}

// Seed Monthly Boards: Active December 2026 + 6 Archived Months (Jun-Nov 2026)
function getSeedMonthlyBoards() {
    return [
        {
            monthKey: '2026-12',
            totalStudents: 6,
            paidStudents: 4,
            unpaidStudents: 2,
            checklist: [
                { id: 'elec', category: 'Bil Elektrik', labelBm: 'Bil Elektrik (TNB)', labelEn: 'Electricity Bill', icon: 'bi-lightning-charge-fill', color: 'text-warning', amount: 101.70, done: false, note: 'Inv TNB 006986660385 (Bayar sebelum 08 Dis 2026)' },
                { id: 'water', category: 'Bil Air', labelBm: 'Bil Air (SAINS)', labelEn: 'Water Bill', icon: 'bi-droplet-fill', color: 'text-info', amount: 44.20, done: true, note: 'Selesai JomPAY 01/12/2026' },
                { id: 'internet', category: 'Bil Internet', labelBm: 'Bil Internet', labelEn: 'Internet Bill', icon: 'bi-router-fill', color: 'text-primary', amount: 139.00, done: true, note: 'Auto-debit Unifi Biz 01/12/2026' },
                { id: 'food', category: 'Perbelanjaan Makanan', labelBm: 'Perbelanjaan Makanan', labelEn: 'Transit Meals Expense', icon: 'bi-egg-fried', color: 'text-success', amount: 920.00, done: false, note: 'Bajet makanan pelajar transit Disember' }
            ]
        },
        {
            monthKey: '2026-11',
            totalStudents: 5,
            paidStudents: 5,
            unpaidStudents: 0,
            checklist: [
                { id: 'elec', category: 'Bil Elektrik', labelBm: 'Bil Elektrik (TNB)', labelEn: 'Electricity Bill', icon: 'bi-lightning-charge-fill', color: 'text-warning', amount: 101.70, done: true, note: 'Bacaan Sebenar 186 kWh - Selesai' },
                { id: 'water', category: 'Bil Air', labelBm: 'Bil Air (SAINS)', labelEn: 'Water Bill', icon: 'bi-droplet-fill', color: 'text-info', amount: 44.20, done: true, note: 'Selesai JomPAY 12/11/2026' },
                { id: 'internet', category: 'Bil Internet', labelBm: 'Bil Internet', labelEn: 'Internet Bill', icon: 'bi-router-fill', color: 'text-primary', amount: 139.00, done: true, note: 'Auto-debit Unifi Biz 15/11/2026' },
                { id: 'food', category: 'Perbelanjaan Makanan', labelBm: 'Perbelanjaan Makanan', labelEn: 'Transit Meals Expense', icon: 'bi-egg-fried', color: 'text-success', amount: 910.00, done: true, note: 'Selesai bayaran katering November' }
            ]
        },
        {
            monthKey: '2026-10',
            totalStudents: 6,
            paidStudents: 6,
            unpaidStudents: 0,
            checklist: [
                { id: 'elec', category: 'Bil Elektrik', labelBm: 'Bil Elektrik (TNB)', labelEn: 'Electricity Bill', icon: 'bi-lightning-charge-fill', color: 'text-warning', amount: 89.15, done: true, note: 'Dibayar 09/10/2026 (RM88.35 + pelarasan)' },
                { id: 'water', category: 'Bil Air', labelBm: 'Bil Air (SAINS)', labelEn: 'Water Bill', icon: 'bi-droplet-fill', color: 'text-info', amount: 41.80, done: true, note: 'Selesai bayar 11/10/2026' },
                { id: 'internet', category: 'Bil Internet', labelBm: 'Bil Internet', labelEn: 'Internet Bill', icon: 'bi-router-fill', color: 'text-primary', amount: 139.00, done: true, note: 'Selesai Unifi Biz 15/10/2026' },
                { id: 'food', category: 'Perbelanjaan Makanan', labelBm: 'Perbelanjaan Makanan', labelEn: 'Transit Meals Expense', icon: 'bi-egg-fried', color: 'text-success', amount: 890.00, done: true, note: 'Selesai semua resit barang dapur' }
            ]
        },
        {
            monthKey: '2026-09',
            totalStudents: 6,
            paidStudents: 6,
            unpaidStudents: 0,
            checklist: [
                { id: 'elec', category: 'Bil Elektrik', labelBm: 'Bil Elektrik (TNB)', labelEn: 'Electricity Bill', icon: 'bi-lightning-charge-fill', color: 'text-warning', amount: 140.50, done: true, note: 'Bacaan Sebenar 218 kWh - Selesai' },
                { id: 'water', category: 'Bil Air', labelBm: 'Bil Air (SAINS)', labelEn: 'Water Bill', icon: 'bi-droplet-fill', color: 'text-info', amount: 45.00, done: true, note: 'Selesai bayar' },
                { id: 'internet', category: 'Bil Internet', labelBm: 'Bil Internet', labelEn: 'Internet Bill', icon: 'bi-router-fill', color: 'text-primary', amount: 139.00, done: true, note: 'Selesai Unifi Biz' },
                { id: 'food', category: 'Perbelanjaan Makanan', labelBm: 'Perbelanjaan Makanan', labelEn: 'Transit Meals Expense', icon: 'bi-egg-fried', color: 'text-success', amount: 875.00, done: true, note: 'Selesai penuh' }
            ]
        },
        {
            monthKey: '2026-08',
            totalStudents: 6,
            paidStudents: 5,
            unpaidStudents: 1,
            checklist: [
                { id: 'elec', category: 'Bil Elektrik', labelBm: 'Bil Elektrik (TNB)', labelEn: 'Electricity Bill', icon: 'bi-lightning-charge-fill', color: 'text-warning', amount: 179.70, done: true, note: 'Bacaan Sebenar 287 kWh - Selesai' },
                { id: 'water', category: 'Bil Air', labelBm: 'Bil Air (SAINS)', labelEn: 'Water Bill', icon: 'bi-droplet-fill', color: 'text-info', amount: 46.50, done: true, note: 'Selesai bayar' },
                { id: 'internet', category: 'Bil Internet', labelBm: 'Bil Internet', labelEn: 'Internet Bill', icon: 'bi-router-fill', color: 'text-primary', amount: 139.00, done: true, note: 'Selesai Unifi Biz' },
                { id: 'food', category: 'Perbelanjaan Makanan', labelBm: 'Perbelanjaan Makanan', labelEn: 'Transit Meals Expense', icon: 'bi-egg-fried', color: 'text-success', amount: 910.00, done: true, note: 'Selesai penuh' }
            ]
        },
        {
            monthKey: '2026-07',
            totalStudents: 6,
            paidStudents: 6,
            unpaidStudents: 0,
            checklist: [
                { id: 'elec', category: 'Bil Elektrik', labelBm: 'Bil Elektrik (TNB)', labelEn: 'Electricity Bill', icon: 'bi-lightning-charge-fill', color: 'text-warning', amount: 103.85, done: true, note: 'Bacaan Sebenar 189 kWh - Selesai' },
                { id: 'water', category: 'Bil Air', labelBm: 'Bil Air (SAINS)', labelEn: 'Water Bill', icon: 'bi-droplet-fill', color: 'text-info', amount: 39.90, done: true, note: 'Selesai bayar' },
                { id: 'internet', category: 'Bil Internet', labelBm: 'Bil Internet', labelEn: 'Internet Bill', icon: 'bi-router-fill', color: 'text-primary', amount: 139.00, done: true, note: 'Selesai Unifi Biz' },
                { id: 'food', category: 'Perbelanjaan Makanan', labelBm: 'Perbelanjaan Makanan', labelEn: 'Transit Meals Expense', icon: 'bi-egg-fried', color: 'text-success', amount: 840.00, done: true, note: 'Selesai penuh' }
            ]
        },
        {
            monthKey: '2026-06',
            totalStudents: 5,
            paidStudents: 5,
            unpaidStudents: 0,
            checklist: [
                { id: 'elec', category: 'Bil Elektrik', labelBm: 'Bil Elektrik (TNB)', labelEn: 'Electricity Bill', icon: 'bi-lightning-charge-fill', color: 'text-warning', amount: 98.85, done: true, note: 'Bacaan Sebenar 186 kWh - Selesai' },
                { id: 'water', category: 'Bil Air', labelBm: 'Bil Air (SAINS)', labelEn: 'Water Bill', icon: 'bi-droplet-fill', color: 'text-info', amount: 38.40, done: true, note: 'Selesai bayar' },
                { id: 'internet', category: 'Bil Internet', labelBm: 'Bil Internet', labelEn: 'Internet Bill', icon: 'bi-router-fill', color: 'text-primary', amount: 139.00, done: true, note: 'Selesai Unifi Biz' },
                { id: 'food', category: 'Perbelanjaan Makanan', labelBm: 'Perbelanjaan Makanan', labelEn: 'Transit Meals Expense', icon: 'bi-egg-fried', color: 'text-success', amount: 825.00, done: true, note: 'Selesai penuh' }
            ]
        }
    ];
}

function makeSeedDocDataUrl(studentName, guardianName) {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="520" height="300">' +
        '<rect width="100%" height="100%" fill="#f8fafc" stroke="#1d4ed8" stroke-width="4"/>' +
        '<rect x="0" y="0" width="520" height="52" fill="#0f2942"/>' +
        '<text x="24" y="33" fill="#ffffff" font-family="Arial" font-size="16" font-weight="bold">DOKUMEN SOKONGAN PENDAFTARAN MURID</text>' +
        '<text x="24" y="95" fill="#0f172a" font-family="Arial" font-size="15" font-weight="bold">Pusat Tuisyen Celik Ilmu MA &amp; Mior</text>' +
        '<text x="24" y="135" fill="#334155" font-family="Arial" font-size="14">Nama Murid: ' + studentName + '</text>' +
        '<text x="24" y="165" fill="#334155" font-family="Arial" font-size="14">Penjaga: ' + guardianName + '</text>' +
        '<text x="24" y="205" fill="#15803d" font-family="Arial" font-size="13" font-weight="bold">Status Pengesahan: Salinan MyKid &amp; Borang Pendaftaran Disahkan</text>' +
        '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// Seed Student Invoices & Receipts for Active December 2026 + November 2026 (Demonstrating Monthly 001 Reset!)
function getSeedInvoices() {
    return [
        // --- DISEMBER 2026 (Bulan Semasa - Bermula Semula Yuran/Disember/001 & Resit/Disember/001) ---
        {
            id: 'STU-1201',
            invoiceNo: 'Yuran/Disember/001',
            receiptNo: 'Resit/Disember/001',
            studentName: 'Muaz',
            guardianName: 'En. Ahmad / Pn. Siti',
            phone: '019-2837465',
            address: 'No. 35 Jalan Nilai Perdana 11, Taman Nilai Perdana, 71800 Nilai',
            issueDate: '2026-12-01',
            monthKey: '2026-12',
            sessionLabel: 'Sebulan',
            yuranFee: 270.00,
            tuitionFee: 50.00,
            tuitionNote: 'Tuisyen Jawi',
            overtimeFee: 40.00,
            totalAmount: 360.00,
            status: 'paid',
            paidDate: '2026-12-01',
            paymentMethod: 'Online Transfer - Bank Rakyat',
            supportDocId: '',
            supportDocName: 'Borang_Daftar_Muaz.svg',
            supportDocData: makeSeedDocDataUrl('Muaz', 'En. Ahmad / Pn. Siti')
        },
        {
            id: 'STU-1202',
            invoiceNo: 'Yuran/Disember/002',
            receiptNo: 'Resit/Disember/002',
            studentName: 'Syifa',
            guardianName: 'En. Ahmad / Pn. Siti',
            phone: '019-2837465',
            address: 'No. 35 Jalan Nilai Perdana 11, Taman Nilai Perdana, 71800 Nilai',
            issueDate: '2026-12-01',
            monthKey: '2026-12',
            sessionLabel: 'Sebulan',
            yuranFee: 270.00,
            tuitionFee: 0.00,
            tuitionNote: '-',
            overtimeFee: 40.00,
            totalAmount: 310.00,
            status: 'paid',
            paidDate: '2026-12-01',
            paymentMethod: 'Online Transfer - Bank Rakyat',
            supportDocId: '',
            supportDocName: 'Borang_Daftar_Syifa.svg',
            supportDocData: makeSeedDocDataUrl('Syifa', 'En. Ahmad / Pn. Siti')
        },
        {
            id: 'STU-1203',
            invoiceNo: 'Yuran/Disember/003',
            receiptNo: 'Resit/Disember/003',
            studentName: 'Humaira',
            guardianName: 'En. Ahmad / Pn. Siti',
            phone: '019-2837465',
            address: 'No. 35 Jalan Nilai Perdana 11, Taman Nilai Perdana, 71800 Nilai',
            issueDate: '2026-12-01',
            monthKey: '2026-12',
            sessionLabel: 'Sebulan',
            yuranFee: 270.00,
            tuitionFee: 0.00,
            tuitionNote: '-',
            overtimeFee: 40.00,
            totalAmount: 310.00,
            status: 'paid',
            paidDate: '2026-12-01',
            paymentMethod: 'Online Transfer - Bank Rakyat',
            supportDocId: '',
            supportDocName: 'Borang_Daftar_Humaira.svg',
            supportDocData: makeSeedDocDataUrl('Humaira', 'En. Ahmad / Pn. Siti')
        },
        {
            id: 'STU-1204',
            invoiceNo: 'Yuran/Disember/004',
            receiptNo: 'Resit/Disember/004',
            studentName: 'Aisyah Humaira',
            guardianName: 'Pn. Noraini',
            phone: '012-6678123',
            address: 'No. 18 Jalan Desa Jasmin 2/4, Taman Desa Jasmin, 71800 Nilai',
            issueDate: '2026-12-01',
            monthKey: '2026-12',
            sessionLabel: 'Sebulan',
            yuranFee: 270.00,
            tuitionFee: 120.00,
            tuitionNote: 'Tuisyen Matematik & Sains',
            overtimeFee: 40.00,
            totalAmount: 430.00,
            status: 'paid',
            paidDate: '2026-12-01',
            paymentMethod: 'DuitNow QR / FPX',
            supportDocId: '',
            supportDocName: 'MyKid_Aisyah.svg',
            supportDocData: makeSeedDocDataUrl('Aisyah Humaira', 'Pn. Noraini')
        },
        {
            id: 'STU-1205',
            invoiceNo: 'Yuran/Disember/005',
            receiptNo: '',
            studentName: 'Nurul Iman',
            guardianName: 'En. Zulkifli',
            phone: '013-8892311',
            address: 'No. 42 Jalan Desa Kolej 3, Taman Desa Kolej, 71800 Nilai',
            issueDate: '2026-12-01',
            monthKey: '2026-12',
            sessionLabel: 'Sebulan',
            yuranFee: 270.00,
            tuitionFee: 80.00,
            tuitionNote: 'Tuisyen Bahasa Inggeris',
            overtimeFee: 40.00,
            totalAmount: 390.00,
            status: 'unpaid',
            paidDate: '',
            paymentMethod: '-',
            supportDocId: '',
            supportDocName: 'Dokumen_Nurul_Iman.svg',
            supportDocData: makeSeedDocDataUrl('Nurul Iman', 'En. Zulkifli')
        },
        {
            id: 'STU-1206',
            invoiceNo: '',
            receiptNo: '',
            studentName: 'Putri Qalesya Damia',
            guardianName: '',
            phone: '',
            address: '',
            issueDate: '2026-12-01',
            monthKey: '2026-12',
            sessionLabel: 'Sebulan',
            yuranFee: '',
            tuitionFee: '',
            tuitionNote: '',
            overtimeFee: '',
            totalAmount: 0.00,
            status: 'unpaid',
            paidDate: '',
            paymentMethod: '-',
            supportDocId: '',
            supportDocName: '',
            supportDocData: ''
        },

        // --- NOVEMBER 2026 (Rekod Bulan Sebelumnya) ---
        {
            id: 'STU-1101',
            invoiceNo: 'Yuran/November/001',
            receiptNo: 'Resit/November/001',
            studentName: 'Muaz',
            guardianName: 'En. Ahmad / Pn. Siti',
            phone: '019-2837465',
            address: 'No. 35 Jalan Nilai Perdana 11, Taman Nilai Perdana, 71800 Nilai',
            issueDate: '2026-11-05',
            monthKey: '2026-11',
            sessionLabel: 'Sebulan',
            yuranFee: 270.00,
            tuitionFee: 50.00,
            tuitionNote: 'Tuisyen Jawi',
            overtimeFee: 40.00,
            totalAmount: 360.00,
            status: 'paid',
            paidDate: '2026-11-07',
            paymentMethod: 'Online Transfer - Bank Rakyat',
            supportDocId: '',
            supportDocName: 'Borang_Daftar_Muaz.svg',
            supportDocData: makeSeedDocDataUrl('Muaz', 'En. Ahmad / Pn. Siti')
        },
        {
            id: 'STU-1102',
            invoiceNo: 'Yuran/November/002',
            receiptNo: 'Resit/November/002',
            studentName: 'Syifa',
            guardianName: 'En. Ahmad / Pn. Siti',
            phone: '019-2837465',
            address: 'No. 35 Jalan Nilai Perdana 11, Taman Nilai Perdana, 71800 Nilai',
            issueDate: '2026-11-05',
            monthKey: '2026-11',
            sessionLabel: 'Sebulan',
            yuranFee: 270.00,
            tuitionFee: 0.00,
            tuitionNote: '-',
            overtimeFee: 40.00,
            totalAmount: 310.00,
            status: 'paid',
            paidDate: '2026-11-07',
            paymentMethod: 'Online Transfer - Bank Rakyat',
            supportDocId: '',
            supportDocName: 'Borang_Daftar_Syifa.svg',
            supportDocData: makeSeedDocDataUrl('Syifa', 'En. Ahmad / Pn. Siti')
        },
        {
            id: 'STU-1103',
            invoiceNo: 'Yuran/November/003',
            receiptNo: 'Resit/November/003',
            studentName: 'Humaira',
            guardianName: 'En. Ahmad / Pn. Siti',
            phone: '019-2837465',
            address: 'No. 35 Jalan Nilai Perdana 11, Taman Nilai Perdana, 71800 Nilai',
            issueDate: '2026-11-05',
            monthKey: '2026-11',
            sessionLabel: 'Sebulan',
            yuranFee: 270.00,
            tuitionFee: 0.00,
            tuitionNote: '-',
            overtimeFee: 40.00,
            totalAmount: 310.00,
            status: 'paid',
            paidDate: '2026-11-07',
            paymentMethod: 'Online Transfer - Bank Rakyat',
            supportDocId: '',
            supportDocName: 'Borang_Daftar_Humaira.svg',
            supportDocData: makeSeedDocDataUrl('Humaira', 'En. Ahmad / Pn. Siti')
        },
        {
            id: 'STU-1104',
            invoiceNo: 'Yuran/November/004',
            receiptNo: 'Resit/November/004',
            studentName: 'Aisyah Humaira',
            guardianName: 'Pn. Noraini',
            phone: '012-6678123',
            address: 'No. 18 Jalan Desa Jasmin 2/4, Taman Desa Jasmin, 71800 Nilai',
            issueDate: '2026-11-03',
            monthKey: '2026-11',
            sessionLabel: 'Sebulan',
            yuranFee: 270.00,
            tuitionFee: 120.00,
            tuitionNote: 'Tuisyen Matematik & Sains',
            overtimeFee: 40.00,
            totalAmount: 430.00,
            status: 'paid',
            paidDate: '2026-11-05',
            paymentMethod: 'Online Transfer - Bank Rakyat',
            supportDocId: '',
            supportDocName: 'MyKid_Aisyah.svg',
            supportDocData: makeSeedDocDataUrl('Aisyah Humaira', 'Pn. Noraini')
        },
        {
            id: 'STU-1105',
            invoiceNo: 'Yuran/November/005',
            receiptNo: 'Resit/November/005',
            studentName: 'Nurul Iman',
            guardianName: 'En. Zulkifli',
            phone: '013-8892311',
            address: 'No. 42 Jalan Desa Kolej 3, Taman Desa Kolej, 71800 Nilai',
            issueDate: '2026-11-08',
            monthKey: '2026-11',
            sessionLabel: 'Sebulan',
            yuranFee: 270.00,
            tuitionFee: 80.00,
            tuitionNote: 'Tuisyen Bahasa Inggeris',
            overtimeFee: 40.00,
            totalAmount: 390.00,
            status: 'paid',
            paidDate: '2026-11-12',
            paymentMethod: 'Online Transfer - Bank Rakyat',
            supportDocId: '',
            supportDocName: 'Dokumen_Nurul_Iman.svg',
            supportDocData: makeSeedDocDataUrl('Nurul Iman', 'En. Zulkifli')
        }
    ];
}

function getSeedExpenses() {
    return [
        {
            id: 'EXP-2001',
            expenseDate: '2026-12-01',
            monthKey: '2026-12',
            category: 'Bil Elektrik',
            vendor: 'Tenaga Nasional Berhad (TNB)',
            refNo: '006986660385',
            amount: 101.70,
            status: 'unpaid',
            paidDate: '',
            notes: 'Akaun: 2204376449XX | Tempoh: 09.10.2026-08.11.2026 (186 kWh, Meter 45824-46010). Tarikh akhir bayar: 08 Dis 2026.',
            receiptDocId: '',
            receiptImage: '',
            isTnbSample: true
        },
        {
            id: 'EXP-2002',
            expenseDate: '2026-12-01',
            monthKey: '2026-12',
            category: 'Bil Air',
            vendor: 'Syarikat Air Negeri Sembilan (SAINS)',
            refNo: 'SAINS-DIS26-904',
            amount: 44.20,
            status: 'paid',
            paidDate: '2026-12-01',
            notes: 'Bayaran bil air premis transit Jalan BBN 5/3B melalui JomPAY.',
            receiptDocId: '',
            receiptImage: ''
        },
        {
            id: 'EXP-2003',
            expenseDate: '2026-12-01',
            monthKey: '2026-12',
            category: 'Bil Internet',
            vendor: 'TM Unifi Business',
            refNo: 'UNIFI-1204992',
            amount: 139.00,
            status: 'paid',
            paidDate: '2026-12-01',
            notes: 'Pakej internet 300Mbps kegunaan kelas & pentadbiran Disember.',
            receiptDocId: '',
            receiptImage: ''
        },
        {
            id: 'EXP-2004',
            expenseDate: '2026-12-01',
            monthKey: '2026-12',
            category: 'Perbelanjaan Makanan',
            vendor: 'Pasaraya Zemart Nilai & Katering Transit',
            refNo: 'BAJET-MKN-1226',
            amount: 920.00,
            status: 'unpaid',
            paidDate: '',
            notes: 'Peruntukan makanan tengah hari & minum petang pelajar transit Disember.',
            receiptDocId: '',
            receiptImage: ''
        },
        {
            id: 'EXP-2005',
            expenseDate: '2026-12-01',
            monthKey: '2026-12',
            category: 'Sewa Premis',
            vendor: 'Pengurusan Desa Jasmin Avenue Shop',
            refNo: 'SEWA-DIS-2026',
            amount: 1400.00,
            status: 'paid',
            paidDate: '2026-12-01',
            notes: 'Sewa bulanan premis PT8054 Jalan BBN 5/3B.',
            receiptDocId: '',
            receiptImage: ''
        },
        {
            id: 'EXP-2006',
            expenseDate: '2026-11-28',
            monthKey: '2026-11',
            category: 'Gaji Tutor',
            vendor: 'Elaun Guru Tuisyen & Pembantu Transit',
            refNo: 'GAJI-NOV-2026',
            amount: 2200.00,
            status: 'paid',
            paidDate: '2026-11-28',
            notes: 'Bayaran gaji bulanan staf transit & guru Tuisyen Jawi/Akademik.',
            receiptDocId: '',
            receiptImage: ''
        },
        {
            id: 'EXP-2007',
            expenseDate: '2026-10-09',
            monthKey: '2026-10',
            category: 'Bil Elektrik',
            vendor: 'Tenaga Nasional Berhad (TNB)',
            refNo: 'JOMPAY-5454-OKT26',
            amount: 88.35,
            status: 'paid',
            paidDate: '2026-10-09',
            notes: 'Bayaran bil elektrik Oktober (Rekod rasmi penyata TNB Akaun 2204376449XX).',
            receiptDocId: '',
            receiptImage: ''
        }
    ];
}

function initDataStore() {
    if (!storageGet(STORAGE_KEYS.USERS, null)) {
        storageSet(STORAGE_KEYS.USERS, [
            {
                username: 'admin@123',
                password: 'admin@123',
                fullName: 'Pentadbir Celik Ilmu (MA & Mior)',
                role: 'Pengurus Akaun / Admin'
            }
        ]);
    }
    if (!storageGet(STORAGE_KEYS.MONTHLY_BOARDS, null)) {
        storageSet(STORAGE_KEYS.MONTHLY_BOARDS, getSeedMonthlyBoards());
    }
    if (!storageGet(STORAGE_KEYS.INVOICES, null)) {
        storageSet(STORAGE_KEYS.INVOICES, getSeedInvoices());
    }
    if (!storageGet(STORAGE_KEYS.EXPENSES, null)) {
        storageSet(STORAGE_KEYS.EXPENSES, getSeedExpenses());
    }
}

/**
 * Automatic 1st-of-the-Month Rollover Engine (1hb)
 */
function ensureMonthlyRollover() {
    initDataStore();
    const boards = storageGet(STORAGE_KEYS.MONTHLY_BOARDS, []);
    const allStudents = storageGet(STORAGE_KEYS.INVOICES, []);
    boards.sort(function (a, b) { return b.monthKey.localeCompare(a.monthKey); });

    const targetMonthKey = getActiveCalendarMonthKey();
    const lastSeen = storageGet(STORAGE_KEYS.LAST_SEEN_MONTH, targetMonthKey);
    let newlyCreated = false;
    let studentsUpdated = false;

    if (boards.length === 0) {
        boards.push({
            monthKey: targetMonthKey,
            totalStudents: 0,
            paidStudents: 0,
            unpaidStudents: 0,
            checklist: createFreshChecklist()
        });
        newlyCreated = true;
    } else {
        let latestKey = boards[0].monthKey;
        let safetyCounter = 0;
        while (latestKey < targetMonthKey && safetyCounter < 24) {
            const prevMonthKey = latestKey;
            const parts = latestKey.split('-');
            const nextDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10), 1);
            const nextKey = nextDate.getFullYear() + '-' + String(nextDate.getMonth() + 1).padStart(2, '0');

            const existingInNext = allStudents.filter(function (s) { return s.monthKey === nextKey; });
            if (existingInNext.length === 0) {
                const prevStudents = allStudents.filter(function (s) { return s.monthKey === prevMonthKey; });
                prevStudents.forEach(function (stu, idx) {
                    allStudents.unshift({
                        id: 'STU-' + Date.now() + '-' + idx + '-' + safetyCounter,
                        invoiceNo: '',
                        receiptNo: '',
                        studentName: stu.studentName,
                        guardianName: stu.guardianName,
                        phone: stu.phone,
                        address: stu.address,
                        issueDate: nextKey + '-01',
                        monthKey: nextKey,
                        sessionLabel: stu.sessionLabel || 'Sebulan',
                        yuranFee: stu.yuranFee,
                        tuitionFee: stu.tuitionFee,
                        tuitionNote: stu.tuitionNote,
                        overtimeFee: stu.overtimeFee,
                        totalAmount: stu.totalAmount,
                        status: 'unpaid',
                        paidDate: '',
                        paymentMethod: '-',
                        supportDocId: stu.supportDocId || '',
                        supportDocName: stu.supportDocName || '',
                        supportDocData: stu.supportDocData || ''
                    });
                    studentsUpdated = true;
                });
            }

            const countCarried = allStudents.filter(function (s) { return s.monthKey === nextKey; }).length;
            boards.unshift({
                monthKey: nextKey,
                totalStudents: countCarried,
                paidStudents: 0,
                unpaidStudents: countCarried,
                checklist: createFreshChecklist()
            });
            latestKey = nextKey;
            newlyCreated = true;
            safetyCounter++;
        }
    }

    boards.sort(function (a, b) { return b.monthKey.localeCompare(a.monthKey); });
    storageSet(STORAGE_KEYS.MONTHLY_BOARDS, boards);
    if (studentsUpdated) {
        storageSet(STORAGE_KEYS.INVOICES, allStudents);
    }
    storageSet(STORAGE_KEYS.LAST_SEEN_MONTH, targetMonthKey);

    return {
        activeMonthKey: targetMonthKey,
        boards: boards,
        rolledOver: newlyCreated || (lastSeen !== targetMonthKey)
    };
}
