// expenses.js - Rekod perbelanjaan operasi, muat naik gambar resit & baucar simpanan

let pendingExpenseReceipt = {
    docId: '',
    dataUrl: ''
};

document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('expensesRoot')) return;

    ensureMonthlyRollover();
    renderExpensesTable();

    window.addEventListener('langChanged', function () {
        renderExpensesTable();
    });

    document.getElementById('expSearchInput').addEventListener('input', renderExpensesTable);
    document.getElementById('expCategoryFilter').addEventListener('change', renderExpensesTable);
    document.getElementById('expStatusFilter').addEventListener('change', renderExpensesTable);

    document.getElementById('btnOpenNewExpense').addEventListener('click', function () {
        document.getElementById('expenseForm').reset();
        document.getElementById('editExpenseId').value = '';
        document.getElementById('expenseModalTitle').textContent = t('mdl_exp_add_title');
        const todayIso = new Date().toISOString().slice(0, 10);
        document.getElementById('expDate').value = todayIso;
        document.getElementById('expStatus').value = 'paid';
        document.getElementById('expPaidDate').value = todayIso;
        pendingExpenseReceipt = { docId: '', dataUrl: '' };
        updateReceiptFormPreview('');
        toggleExpPaidDate();

        new bootstrap.Modal(document.getElementById('expenseFormModal')).show();
    });

    document.getElementById('expStatus').addEventListener('change', toggleExpPaidDate);

    const receiptFileInput = document.getElementById('expReceiptInput');
    if (receiptFileInput) {
        receiptFileInput.addEventListener('change', function (e) {
            const file = e.target.files && e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function (ev) {
                compressImageDataUrl(ev.target.result, 850, 0.72, function (compressedUrl) {
                    pendingExpenseReceipt = {
                        docId: 'EXPIMG-' + Date.now(),
                        dataUrl: compressedUrl
                    };
                    updateReceiptFormPreview(compressedUrl);
                });
            };
            reader.readAsDataURL(file);
        });
    }

    document.getElementById('btnClearReceiptImg').addEventListener('click', function () {
        pendingExpenseReceipt = { docId: '', dataUrl: '' };
        document.getElementById('expReceiptInput').value = '';
        updateReceiptFormPreview('');
    });

    document.getElementById('expenseForm').addEventListener('submit', function (e) {
        e.preventDefault();
        saveExpenseRecord();
    });

    document.getElementById('btnPrintReceiptChrome').addEventListener('click', function () {
        const content = document.getElementById('receiptVaultModalBody').innerHTML;
        const printBox = document.getElementById('chromePrintContainer');
        printBox.innerHTML = '<div class="invoice-paper">' + content + '</div>';
        document.body.classList.add('is-printing-doc');
        window.print();
        setTimeout(function () {
            document.body.classList.remove('is-printing-doc');
        }, 500);
    });
});

function escapeExp(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function toggleExpPaidDate() {
    const isPaid = document.getElementById('expStatus').value === 'paid';
    const wrap = document.getElementById('expPaidDateWrap');
    if (isPaid) {
        wrap.classList.remove('d-none');
        if (!document.getElementById('expPaidDate').value) {
            document.getElementById('expPaidDate').value = new Date().toISOString().slice(0, 10);
        }
    } else {
        wrap.classList.add('d-none');
    }
}

function compressImageDataUrl(srcDataUrl, maxWidth, quality, callback) {
    const img = new Image();
    img.onload = function () {
        let w = img.width;
        let h = img.height;
        if (w > maxWidth) {
            h = Math.round((h * maxWidth) / w);
            w = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        callback(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = function () {
        callback(srcDataUrl);
    };
    img.src = srcDataUrl;
}

function updateReceiptFormPreview(dataUrl) {
    const wrap = document.getElementById('receiptPreviewWrap');
    const img = document.getElementById('receiptPreviewImg');
    if (dataUrl) {
        img.src = dataUrl;
        wrap.classList.remove('d-none');
    } else {
        img.src = '';
        wrap.classList.add('d-none');
    }
}

async function saveExpenseRecord() {
    const editId = document.getElementById('editExpenseId').value;
    const expenseDate = document.getElementById('expDate').value;
    const category = document.getElementById('expCategory').value;
    const vendor = document.getElementById('expVendor').value.trim();
    const refNo = document.getElementById('expRefNo').value.trim();
    const amount = parseFloat(document.getElementById('expAmount').value) || 0;
    const status = document.getElementById('expStatus').value;
    const paidDate = status === 'paid' ? document.getElementById('expPaidDate').value : '';
    const notes = document.getElementById('expNotes').value.trim();
    const monthKey = expenseDate ? expenseDate.slice(0, 7) : getActiveCalendarMonthKey();

    if (pendingExpenseReceipt.docId && pendingExpenseReceipt.dataUrl) {
        await saveAttachmentBlob(
            pendingExpenseReceipt.docId,
            'Resit_' + category + '.jpg',
            'image/jpeg',
            pendingExpenseReceipt.dataUrl
        );
    }

    const expenses = storageGet(STORAGE_KEYS.EXPENSES, []);

    if (editId) {
        const idx = expenses.findIndex(function (x) { return x.id === editId; });
        if (idx !== -1) {
            expenses[idx] = {
                id: expenses[idx].id,
                expenseDate: expenseDate,
                monthKey: monthKey,
                category: category,
                vendor: vendor,
                refNo: refNo,
                amount: amount,
                status: status,
                paidDate: paidDate,
                notes: notes,
                receiptDocId: pendingExpenseReceipt.docId || expenses[idx].receiptDocId || '',
                receiptImage: pendingExpenseReceipt.dataUrl,
                isTnbSample: expenses[idx].isTnbSample || false
            };
        }
    } else {
        expenses.unshift({
            id: 'EXP-' + Date.now(),
            expenseDate: expenseDate,
            monthKey: monthKey,
            category: category,
            vendor: vendor,
            refNo: refNo,
            amount: amount,
            status: status,
            paidDate: paidDate,
            notes: notes,
            receiptDocId: pendingExpenseReceipt.docId || '',
            receiptImage: pendingExpenseReceipt.dataUrl
        });
    }

    storageSet(STORAGE_KEYS.EXPENSES, expenses);

    const mInst = bootstrap.Modal.getInstance(document.getElementById('expenseFormModal'));
    if (mInst) mInst.hide();
    renderExpensesTable();
}

function renderExpensesTable() {
    const expenses = storageGet(STORAGE_KEYS.EXPENSES, []);
    const q = (document.getElementById('expSearchInput').value || '').toLowerCase().trim();
    const catFilter = document.getElementById('expCategoryFilter').value;
    const stFilter = document.getElementById('expStatusFilter').value;

    const filtered = expenses.filter(function (ex) {
        const matchQ = !q ||
            String(ex.vendor || '').toLowerCase().indexOf(q) !== -1 ||
            String(ex.refNo || '').toLowerCase().indexOf(q) !== -1 ||
            String(ex.notes || '').toLowerCase().indexOf(q) !== -1 ||
            String(ex.category || '').toLowerCase().indexOf(q) !== -1 ||
            String(translateCategory(ex.category) || '').toLowerCase().indexOf(q) !== -1;
        const matchCat = catFilter === 'all' || ex.category === catFilter;
        const matchSt = stFilter === 'all' || ex.status === stFilter;
        return matchQ && matchCat && matchSt;
    });

    const totalAll = filtered.reduce(function (s, x) { return s + (parseFloat(x.amount) || 0); }, 0);
    const totalPaid = filtered.filter(function (x) { return x.status === 'paid'; }).reduce(function (s, x) { return s + (parseFloat(x.amount) || 0); }, 0);
    const totalUnpaid = filtered.filter(function (x) { return x.status !== 'paid'; }).reduce(function (s, x) { return s + (parseFloat(x.amount) || 0); }, 0);

    document.getElementById('expKpiTotal').textContent = formatCurrency(totalAll);
    document.getElementById('expKpiPaid').textContent = formatCurrency(totalPaid);
    document.getElementById('expKpiUnpaid').textContent = formatCurrency(totalUnpaid);

    const tbody = document.getElementById('expensesTableBody');
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">' + t('msg_no_exp') + '</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(function (ex) {
        const isPaid = ex.status === 'paid';
        const toggleBtn = isPaid
            ? '<button type="button" class="status-toggle-btn is-done py-1 px-2" style="min-width:125px;font-size:0.8rem;" onclick="quickToggleExpense(\'' + ex.id + '\')">' + t('status_done_pill') + '</button>'
            : '<button type="button" class="status-toggle-btn is-pending py-1 px-2" style="min-width:125px;font-size:0.8rem;" onclick="quickToggleExpense(\'' + ex.id + '\')">' + t('status_pending_pill') + '</button>';

        const receiptThumbHtml = ex.receiptImage
            ? '<img src="' + ex.receiptImage + '" alt="Resit" class="receipt-thumb" onclick="viewReceiptVault(\'' + ex.id + '\')">'
            : '<button type="button" class="btn btn-sm btn-outline-primary" onclick="viewReceiptVault(\'' + ex.id + '\')">' +
                 '<i class="bi bi-receipt me-1"></i>' + (ex.isTnbSample ? t('btn_tnb_ebill') : t('btn_voucher')) +
              '</button>';

        return '<tr>' +
            '<td>' +
                '<div class="fw-semibold">' + formatDateDisplay(ex.expenseDate) + '</div>' +
                '<small class="text-muted">' + escapeExp(formatMonthLabel(ex.monthKey)) + '</small>' +
            '</td>' +
            '<td><span class="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1">' + escapeExp(translateCategory(ex.category)) + '</span></td>' +
            '<td>' +
                '<div class="fw-bold text-dark">' + escapeExp(ex.vendor) + '</div>' +
                '<small class="text-muted d-block">' + t('lbl_bill_ref') + ' <strong>' + escapeExp(ex.refNo || '-') + '</strong></small>' +
            '</td>' +
            '<td class="fw-bold text-dark">' + formatCurrency(ex.amount) + '</td>' +
            '<td>' +
                toggleBtn +
                (isPaid && ex.paidDate ? '<small class="d-block text-muted mt-1">' + t('lbl_paid_at') + ' ' + formatDateDisplay(ex.paidDate) + '</small>' : '') +
            '</td>' +
            '<td class="text-center">' + receiptThumbHtml + '</td>' +
            '<td class="text-end">' +
                '<div class="btn-group btn-group-sm">' +
                    '<button type="button" class="btn btn-outline-secondary" onclick="editExpense(\'' + ex.id + '\')">' +
                        '<i class="bi bi-camera me-1"></i>' + t('btn_edit') +
                    '</button>' +
                    '<button type="button" class="btn btn-outline-danger" onclick="deleteExpense(\'' + ex.id + '\')">' +
                        '<i class="bi bi-trash"></i>' +
                    '</button>' +
                '</div>' +
            '</td>' +
        '</tr>';
    }).join('');
}

window.quickToggleExpense = function (id) {
    const expenses = storageGet(STORAGE_KEYS.EXPENSES, []);
    const target = expenses.find(function (x) { return x.id === id; });
    if (!target) return;

    target.status = target.status === 'paid' ? 'unpaid' : 'paid';
    target.paidDate = target.status === 'paid' ? new Date().toISOString().slice(0, 10) : '';
    storageSet(STORAGE_KEYS.EXPENSES, expenses);
    renderExpensesTable();
};

window.editExpense = function (id) {
    const expenses = storageGet(STORAGE_KEYS.EXPENSES, []);
    const ex = expenses.find(function (x) { return x.id === id; });
    if (!ex) return;

    document.getElementById('editExpenseId').value = ex.id;
    document.getElementById('expenseModalTitle').textContent = t('mdl_exp_edit_prefix') + ' (' + (ex.refNo || translateCategory(ex.category)) + ')';
    document.getElementById('expDate').value = ex.expenseDate;
    document.getElementById('expCategory').value = ex.category;
    document.getElementById('expVendor').value = ex.vendor;
    document.getElementById('expRefNo').value = ex.refNo || '';
    document.getElementById('expAmount').value = Number(ex.amount || 0).toFixed(2);
    document.getElementById('expStatus').value = ex.status;
    document.getElementById('expPaidDate').value = ex.paidDate || '';
    document.getElementById('expNotes').value = ex.notes || '';

    pendingExpenseReceipt = {
        docId: ex.receiptDocId || '',
        dataUrl: ex.receiptImage || ''
    };
    document.getElementById('expReceiptInput').value = '';
    updateReceiptFormPreview(pendingExpenseReceipt.dataUrl);
    toggleExpPaidDate();

    new bootstrap.Modal(document.getElementById('expenseFormModal')).show();
};

window.deleteExpense = function (id) {
    if (!confirm(t('confirm_del_exp'))) return;
    let expenses = storageGet(STORAGE_KEYS.EXPENSES, []);
    expenses = expenses.filter(function (x) { return x.id !== id; });
    storageSet(STORAGE_KEYS.EXPENSES, expenses);
    renderExpensesTable();
};

window.viewReceiptVault = async function (id) {
    const expenses = storageGet(STORAGE_KEYS.EXPENSES, []);
    const ex = expenses.find(function (x) { return x.id === id; });
    if (!ex) return;

    let imgUrl = ex.receiptImage;
    if (!imgUrl && ex.receiptDocId) {
        const rec = await loadAttachmentBlob(ex.receiptDocId);
        if (rec && rec.dataUrl) imgUrl = rec.dataUrl;
    }

    const isEn = getCurrentLang() === 'en';
    const body = document.getElementById('receiptVaultModalBody');
    const statusText = ex.status === 'paid'
        ? '<span class="badge bg-success">✅ ' + (isEn ? 'PAID' : 'SELESAI DIBAYAR') + ' (' + formatDateDisplay(ex.paidDate) + ')</span>'
        : '<span class="badge bg-danger">❌ ' + (isEn ? 'UNPAID' : 'BELUM DIBAYAR') + '</span>';

    let photoSection = '';
    if (imgUrl) {
        photoSection = '<div class="text-center my-3 p-2 bg-light border rounded">' +
            '<div class="small fw-bold text-muted mb-2">' + (isEn ? 'UPLOADED RECEIPT PHOTO:' : 'GAMBAR RESIT DISIMPAN:') + '</div>' +
            '<img src="' + imgUrl + '" alt="Gambar Resit" class="img-fluid rounded shadow-sm" style="max-height: 460px;">' +
        '</div>';
    } else if (ex.isTnbSample) {
        photoSection = '<div class="my-3 p-3 border border-primary rounded bg-light small">' +
            '<div class="d-flex justify-content-between align-items-center border-bottom pb-2 mb-2">' +
                '<div>' +
                    '<strong class="text-primary fs-6">TENAGA NASIONAL BERHAD — e-INVOIS</strong>' +
                    '<div>Premis: Jalan BBN 5/3B, Taman Desa Jasmin, 71800 Nilai</div>' +
                '</div>' +
                '<div class="text-end">' +
                    '<div><strong>JomPAY Biller Code:</strong> 5454</div>' +
                    '<div><strong>No. Akaun:</strong> 2204376449XX</div>' +
                '</div>' +
            '</div>' +
            '<div class="row g-2">' +
                '<div class="col-sm-6"><strong>No. Invois TNB:</strong> 006986660385</div>' +
                '<div class="col-sm-6"><strong>Tempoh Bil:</strong> 09.10.2026 - 08.11.2026 (31 Hari)</div>' +
                '<div class="col-sm-6"><strong>Bacaan Meter:</strong> 45,824 &rarr; 46,010 (186 kWh)</div>' +
                '<div class="col-sm-6"><strong>Bayar Sebelum:</strong> 08 Dis 2026</div>' +
            '</div>' +
        '</div>';
    } else {
        photoSection = '<div class="alert alert-secondary small my-3">' +
            '<i class="bi bi-camera me-1"></i>' +
            (isEn
                ? 'No physical photo uploaded yet. Click <strong>Edit</strong> in the table to snap or upload a receipt image.'
                : 'Tiada gambar fizikal dimuat naik lagi. Klik butang <strong>Edit</strong> pada jadual untuk snap atau muat naik gambar resit.') +
        '</div>';
    }

    body.innerHTML =
        '<div class="border-bottom pb-2 mb-3 d-flex justify-content-between align-items-start">' +
            '<div>' +
                '<h6 class="fw-bold mb-0 text-dark">' + BUSINESS_PROFILE.name + '</h6>' +
                '<small class="text-muted">' + (isEn ? 'PAYMENT VOUCHER & RECEIPT RECORD' : 'REKOD BAUCAR PERBELANJAAN & SIMPANAN RESIT') + '</small>' +
            '</div>' +
            '<div>' + statusText + '</div>' +
        '</div>' +
        '<div class="row g-2 small mb-2">' +
            '<div class="col-sm-6"><strong>' + (isEn ? 'Category:' : 'Kategori:') + '</strong> ' + escapeExp(translateCategory(ex.category)) + '</div>' +
            '<div class="col-sm-6"><strong>' + (isEn ? 'Date:' : 'Tarikh Rekod:') + '</strong> ' + formatDateDisplay(ex.expenseDate) + '</div>' +
            '<div class="col-sm-6"><strong>' + (isEn ? 'Vendor:' : 'Penerima / Vendor:') + '</strong> ' + escapeExp(ex.vendor) + '</div>' +
            '<div class="col-sm-6"><strong>' + (isEn ? 'Ref No.:' : 'No. Resit / Rujukan:') + '</strong> ' + escapeExp(ex.refNo || '-') + '</div>' +
            '<div class="col-sm-12"><strong>' + (isEn ? 'Total Amount:' : 'Jumlah Perbelanjaan:') + '</strong> <span class="fs-6 fw-bold text-primary">' + formatCurrency(ex.amount) + '</span></div>' +
            '<div class="col-sm-12"><strong>' + (isEn ? 'Notes:' : 'Catatan Operasi:') + '</strong> ' + escapeExp(ex.notes || '-') + '</div>' +
        '</div>' +
        photoSection;

    new bootstrap.Modal(document.getElementById('receiptVaultModal')).show();
};
