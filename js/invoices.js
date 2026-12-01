/* ==========================================================================
   invoices.js - Daftar Murid, Edit Detail (Mandatori + Upload Dokumen Sokongan),
                 Jana Invois (Yuran/<Bulan>/001) & Jana Resit (Resit/<Bulan>/001)
   System: Celik Ilmu FinTrack v4 (Pusat Tuisyen Celik Ilmu MA & Mior)
   ========================================================================== */

let pendingSupportDoc = {
    docId: '',
    fileName: '',
    mimeType: '',
    fullDataUrl: '',
    inlineThumb: ''
};

document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('invoicesRoot')) return;

    ensureMonthlyRollover();
    populateStudentMonthFilter();
    renderStudentsTable();

    document.getElementById('stuSearchInput').addEventListener('input', renderStudentsTable);
    document.getElementById('stuStatusFilter').addEventListener('change', renderStudentsTable);
    document.getElementById('stuMonthFilter').addEventListener('change', renderStudentsTable);

    const checkAll = document.getElementById('checkAllStudents');
    if (checkAll) {
        checkAll.addEventListener('change', function () {
            document.querySelectorAll('.js-stu-check').forEach(function (cb) {
                if (!cb.disabled) cb.checked = checkAll.checked;
            });
            updateCombinedBtnState();
        });
    }

    // Button: + Daftar Nama Murid
    document.getElementById('btnOpenRegisterStudent').addEventListener('click', function () {
        document.getElementById('registerStudentForm').reset();
        document.getElementById('regStuMonthKey').value = getActiveCalendarMonthKey();
        new bootstrap.Modal(document.getElementById('registerStudentModal')).show();
    });

    // Save Quick Register Student -> immediately open Edit Detail modal
    document.getElementById('registerStudentForm').addEventListener('submit', function (e) {
        e.preventDefault();
        const name = document.getElementById('regStuName').value.trim();
        const monthKey = document.getElementById('regStuMonthKey').value || getActiveCalendarMonthKey();
        if (!name) return;

        const students = storageGet(STORAGE_KEYS.INVOICES, []);
        const newId = 'STU-' + Date.now();
        const todayIso = new Date().toISOString().slice(0, 10);

        students.unshift({
            id: newId,
            invoiceNo: '',
            receiptNo: '',
            studentName: name,
            guardianName: '',
            phone: '',
            address: '',
            issueDate: todayIso,
            monthKey: monthKey,
            sessionLabel: 'Sebulan',
            yuranFee: '',
            tuitionFee: '',
            tuitionNote: '',
            overtimeFee: '',
            totalAmount: 0,
            status: 'unpaid',
            paidDate: '',
            paymentMethod: '-',
            supportDocId: '',
            supportDocName: '',
            supportDocData: ''
        });

        storageSet(STORAGE_KEYS.INVOICES, students);
        const regModal = bootstrap.Modal.getInstance(document.getElementById('registerStudentModal'));
        if (regModal) regModal.hide();

        populateStudentMonthFilter();
        renderStudentsTable();

        setTimeout(function () {
            openEditDetailModal(newId);
        }, 250);
    });

    // Live calculation inside Edit Detail Modal
    ['edYuranFee', 'edTuitionFee', 'edOvertimeFee'].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.addEventListener('input', recalcEditDetailTotal);
    });

    document.getElementById('edStatus').addEventListener('change', toggleEditDetailPaidFields);

    // Supporting Document Upload (Images compressed, PDFs/Large files saved to IndexedDB)
    const docInput = document.getElementById('edSupportDocInput');
    if (docInput) {
        docInput.addEventListener('change', function (e) {
            const file = e.target.files && e.target.files[0];
            if (!file) return;

            if (file.size > 12 * 1024 * 1024) {
                alert('Saiz fail melebihi 12MB. Sila pilih fail imej atau PDF di bawah 12MB.');
                docInput.value = '';
                return;
            }

            const reader = new FileReader();
            reader.onload = function (ev) {
                const rawUrl = ev.target.result;
                const generatedDocId = 'DOC-' + Date.now();

                if (file.type && file.type.indexOf('image/') === 0) {
                    compressSupportImage(rawUrl, 850, 0.72, function (compressedUrl) {
                        pendingSupportDoc = {
                            docId: generatedDocId,
                            fileName: file.name,
                            mimeType: 'image/jpeg',
                            fullDataUrl: compressedUrl,
                            inlineThumb: compressedUrl
                        };
                        renderSupportDocPreview(pendingSupportDoc.fileName, pendingSupportDoc.inlineThumb);
                    });
                } else {
                    pendingSupportDoc = {
                        docId: generatedDocId,
                        fileName: file.name,
                        mimeType: file.type || 'application/pdf',
                        fullDataUrl: rawUrl,
                        inlineThumb: 'stored-in-idb'
                    };
                    renderSupportDocPreview(pendingSupportDoc.fileName, '');
                }
            };
            reader.readAsDataURL(file);
        });
    }

    // Submit Edit Detail Form
    document.getElementById('editDetailForm').addEventListener('submit', function (e) {
        e.preventDefault();
        saveEditDetailForm();
    });

    // Combined Sibling Invoice Button
    document.getElementById('btnGenerateCombinedInvoice').addEventListener('click', function () {
        const checkedIds = Array.from(document.querySelectorAll('.js-stu-check:checked')).map(function (cb) {
            return cb.value;
        });
        if (checkedIds.length === 0) return;
        generateOfficialDocument('invoice', checkedIds);
    });

    // Confirm Receipt Payment Modal Submit
    document.getElementById('receiptPaymentForm').addEventListener('submit', function (e) {
        e.preventDefault();
        const targetId = document.getElementById('rcpTargetStudentId').value;
        const paidDate = document.getElementById('rcpPaidDateInput').value;
        const method = document.getElementById('rcpMethodInput').value;

        const students = storageGet(STORAGE_KEYS.INVOICES, []);
        const stu = students.find(function (s) { return s.id === targetId; });
        if (stu) {
            stu.status = 'paid';
            stu.paidDate = paidDate;
            stu.paymentMethod = method;
            if (!stu.receiptNo) {
                stu.receiptNo = getNextMonthlyReceiptNo(stu.monthKey);
            }
            storageSet(STORAGE_KEYS.INVOICES, students);
        }

        const mInst = bootstrap.Modal.getInstance(document.getElementById('receiptPaymentModal'));
        if (mInst) mInst.hide();
        renderStudentsTable();

        if (stu) {
            generateOfficialDocument('receipt', [stu.id]);
        }
    });

    // Print Invoice / Receipt in Google Chrome
    document.getElementById('btnPrintDocChrome').addEventListener('click', function () {
        const content = document.getElementById('docPreviewContainer').innerHTML;
        const printBox = document.getElementById('chromePrintContainer');
        printBox.innerHTML = content;
        document.body.classList.add('is-printing-doc');
        window.print();
        setTimeout(function () {
            document.body.classList.remove('is-printing-doc');
        }, 500);
    });
});

function escapeAttr(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function isNumericFieldFilled(val) {
    if (val === '' || val === null || val === undefined) return false;
    return !isNaN(parseFloat(val));
}

function hasSupportDocument(stu) {
    return Boolean((stu.supportDocName && (stu.supportDocData || stu.supportDocId)));
}

// Check ALL mandatory fields required before Jana Invois / Jana Resit
function getMissingMandatoryFields(stu) {
    const missing = [];
    if (!stu.studentName || !String(stu.studentName).trim()) missing.push('Nama Murid');
    if (!stu.guardianName || !String(stu.guardianName).trim()) missing.push('Nama Bapa/Ibu/Penjaga');
    if (!stu.phone || !String(stu.phone).trim()) missing.push('Nombor Telefon');
    if (!stu.address || !String(stu.address).trim()) missing.push('Alamat');
    if (!isNumericFieldFilled(stu.yuranFee)) missing.push('Yuran (RM)');
    if (!isNumericFieldFilled(stu.tuitionFee)) missing.push('Tuisyen (RM)');
    if (!isNumericFieldFilled(stu.overtimeFee)) missing.push('Overtime (RM)');
    if (!hasSupportDocument(stu)) missing.push('Upload Dokumen Sokongan');
    return missing;
}

function compressSupportImage(srcDataUrl, maxWidth, quality, callback) {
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

// ---------------- Open Combined "Edit Detail" Modal ----------------
window.openEditDetailModal = function (id) {
    const students = storageGet(STORAGE_KEYS.INVOICES, []);
    const stu = students.find(function (s) { return s.id === id; });
    if (!stu) return;

    const alertBox = document.getElementById('editDetailAlert');
    alertBox.classList.add('d-none');

    document.getElementById('edStudentId').value = stu.id;
    document.getElementById('edStudentName').value = stu.studentName || '';
    document.getElementById('edGuardianName').value = stu.guardianName || '';
    document.getElementById('edPhone').value = stu.phone || '';
    document.getElementById('edAddress').value = stu.address || '';

    document.getElementById('edMonthKey').value = stu.monthKey || getActiveCalendarMonthKey();
    document.getElementById('edIssueDate').value = stu.issueDate || new Date().toISOString().slice(0, 10);
    document.getElementById('edSessionLabel').value = stu.sessionLabel || 'Sebulan';

    document.getElementById('edYuranFee').value = isNumericFieldFilled(stu.yuranFee) ? Number(stu.yuranFee).toFixed(2) : '';
    document.getElementById('edTuitionFee').value = isNumericFieldFilled(stu.tuitionFee) ? Number(stu.tuitionFee).toFixed(2) : '';
    document.getElementById('edTuitionNote').value = stu.tuitionNote || '';
    document.getElementById('edOvertimeFee').value = isNumericFieldFilled(stu.overtimeFee) ? Number(stu.overtimeFee).toFixed(2) : '';

    document.getElementById('edStatus').value = stu.status || 'unpaid';
    document.getElementById('edPaidDate').value = stu.paidDate || '';
    document.getElementById('edPaymentMethod').value =
        stu.paymentMethod && stu.paymentMethod !== '-' ? stu.paymentMethod : 'Online Transfer - Bank Rakyat';

    pendingSupportDoc = {
        docId: stu.supportDocId || '',
        fileName: stu.supportDocName || '',
        mimeType: '',
        fullDataUrl: stu.supportDocData || '',
        inlineThumb: stu.supportDocData || ''
    };
    document.getElementById('edSupportDocInput').value = '';
    renderSupportDocPreview(pendingSupportDoc.fileName, pendingSupportDoc.inlineThumb);

    toggleEditDetailPaidFields();
    recalcEditDetailTotal();

    const modalEl = document.getElementById('editDetailModal');
    const modalInst = bootstrap.Modal.getOrCreateInstance(modalEl);
    modalInst.show();
    setTimeout(function () {
        const bodyEl = document.getElementById('editDetailModalBody');
        if (bodyEl) bodyEl.scrollTop = 0;
    }, 120);
};

function renderSupportDocPreview(docName, previewUrl) {
    const statusBox = document.getElementById('edSupportDocStatus');
    const previewImg = document.getElementById('edSupportDocImg');

    if (docName) {
        statusBox.className = 'mt-2 p-2 rounded bg-success-subtle border border-success-subtle small text-success fw-semibold';
        statusBox.innerHTML = '<i class="bi bi-file-earmark-check-fill me-1"></i>Dokumen tersedia: <strong>' + escapeAttr(docName) + '</strong>';
        if (previewUrl && String(previewUrl).indexOf('data:image/') === 0) {
            previewImg.src = previewUrl;
            previewImg.classList.remove('d-none');
        } else {
            previewImg.classList.add('d-none');
        }
    } else {
        statusBox.className = 'mt-2 p-2 rounded bg-warning-subtle border border-warning-subtle small text-warning-emphasis';
        statusBox.innerHTML = '<i class="bi bi-exclamation-triangle-fill me-1"></i>Wajib muat naik dokumen sokongan sebelum boleh jana invois atau resit.';
        previewImg.classList.add('d-none');
    }
}

function toggleEditDetailPaidFields() {
    const isPaid = document.getElementById('edStatus').value === 'paid';
    const box = document.getElementById('edPaidExtraBox');
    if (isPaid) {
        box.classList.remove('d-none');
        if (!document.getElementById('edPaidDate').value) {
            document.getElementById('edPaidDate').value = new Date().toISOString().slice(0, 10);
        }
    } else {
        box.classList.add('d-none');
    }
}

function recalcEditDetailTotal() {
    const y = parseFloat(document.getElementById('edYuranFee').value) || 0;
    const t = parseFloat(document.getElementById('edTuitionFee').value) || 0;
    const o = parseFloat(document.getElementById('edOvertimeFee').value) || 0;
    document.getElementById('edCalculatedTotal').textContent = formatCurrency(y + t + o);
}

async function saveEditDetailForm() {
    const id = document.getElementById('edStudentId').value;
    const studentName = document.getElementById('edStudentName').value.trim();
    const guardianName = document.getElementById('edGuardianName').value.trim();
    const phone = document.getElementById('edPhone').value.trim();
    const address = document.getElementById('edAddress').value.trim();

    const yuranRaw = document.getElementById('edYuranFee').value.trim();
    const tuitionRaw = document.getElementById('edTuitionFee').value.trim();
    const overtimeRaw = document.getElementById('edOvertimeFee').value.trim();
    const tuitionNote = document.getElementById('edTuitionNote').value.trim();

    const monthKey = document.getElementById('edMonthKey').value || getActiveCalendarMonthKey();
    const issueDate = document.getElementById('edIssueDate').value;
    const sessionLabel = document.getElementById('edSessionLabel').value.trim() || 'Sebulan';
    const status = document.getElementById('edStatus').value;
    const paidDate = status === 'paid' ? document.getElementById('edPaidDate').value : '';
    const paymentMethod = status === 'paid' ? document.getElementById('edPaymentMethod').value : '-';

    const alertBox = document.getElementById('editDetailAlert');
    const missing = [];
    if (!studentName) missing.push('Nama Murid');
    if (!guardianName) missing.push('Nama Bapa/Ibu/Penjaga');
    if (!phone) missing.push('Nombor Telefon');
    if (!address) missing.push('Alamat');
    if (yuranRaw === '' || isNaN(parseFloat(yuranRaw))) missing.push('Yuran (RM)');
    if (tuitionRaw === '' || isNaN(parseFloat(tuitionRaw))) missing.push('Tuisyen (RM)');
    if (overtimeRaw === '' || isNaN(parseFloat(overtimeRaw))) missing.push('Overtime (RM)');
    if (!pendingSupportDoc.fileName) missing.push('Upload Dokumen Sokongan');

    if (missing.length > 0) {
        alertBox.innerHTML = '<i class="bi bi-exclamation-octagon-fill me-2"></i><strong>Semua detail adalah mandatori!</strong> Sila lengkapkan: ' + missing.join(', ') + '.';
        alertBox.classList.remove('d-none');
        const bodyEl = document.getElementById('editDetailModalBody');
        if (bodyEl) bodyEl.scrollTo({ top: 0, behavior: 'smooth' });
        return;
    }

    alertBox.classList.add('d-none');

    // Save attachment into IndexedDB if newly uploaded or large, keeping localStorage lean and fast
    let storedInlineData = pendingSupportDoc.inlineThumb || '';
    if (pendingSupportDoc.fullDataUrl && pendingSupportDoc.docId) {
        await saveAttachmentBlob(
            pendingSupportDoc.docId,
            pendingSupportDoc.fileName,
            pendingSupportDoc.mimeType,
            pendingSupportDoc.fullDataUrl
        );
        // Keep compact images inline too; for huge PDFs keep 'stored-in-idb' marker in localStorage
        if (pendingSupportDoc.fullDataUrl.length > 180000) {
            storedInlineData = 'stored-in-idb';
        } else {
            storedInlineData = pendingSupportDoc.fullDataUrl;
        }
    }

    const yuranFee = Math.max(0, parseFloat(yuranRaw) || 0);
    const tuitionFee = Math.max(0, parseFloat(tuitionRaw) || 0);
    const overtimeFee = Math.max(0, parseFloat(overtimeRaw) || 0);
    const totalAmount = Number((yuranFee + tuitionFee + overtimeFee).toFixed(2));

    const students = storageGet(STORAGE_KEYS.INVOICES, []);
    const idx = students.findIndex(function (s) { return s.id === id; });
    if (idx === -1) return;

    const oldMonth = students[idx].monthKey;
    let invoiceNo = students[idx].invoiceNo || '';
    let receiptNo = students[idx].receiptNo || '';

    // If month changed, reset sequence so the new month receives its own running number
    if (oldMonth !== monthKey) {
        invoiceNo = '';
        receiptNo = '';
    }

    students[idx] = {
        id: students[idx].id,
        studentName: studentName,
        guardianName: guardianName,
        phone: phone,
        address: address,
        monthKey: monthKey,
        issueDate: issueDate,
        sessionLabel: sessionLabel,
        yuranFee: yuranFee,
        tuitionFee: tuitionFee,
        tuitionNote: tuitionNote || (tuitionFee > 0 ? 'Bayaran Tuisyen' : '-'),
        overtimeFee: overtimeFee,
        totalAmount: totalAmount,
        status: status,
        paidDate: paidDate,
        paymentMethod: paymentMethod,
        invoiceNo: invoiceNo,
        receiptNo: receiptNo,
        supportDocId: pendingSupportDoc.docId || students[idx].supportDocId || '',
        supportDocName: pendingSupportDoc.fileName,
        supportDocData: storedInlineData || 'stored-in-idb'
    };

    storageSet(STORAGE_KEYS.INVOICES, students);

    const mInst = bootstrap.Modal.getInstance(document.getElementById('editDetailModal'));
    if (mInst) mInst.hide();

    populateStudentMonthFilter();
    renderStudentsTable();
}

// Preview Uploaded Supporting Document Modal
window.viewStudentSupportDoc = async function (id) {
    const students = storageGet(STORAGE_KEYS.INVOICES, []);
    const stu = students.find(function (s) { return s.id === id; });
    if (!stu || !hasSupportDocument(stu)) return;

    let dataUrl = stu.supportDocData;
    if ((!dataUrl || dataUrl === 'stored-in-idb') && stu.supportDocId) {
        const blobRec = await loadAttachmentBlob(stu.supportDocId);
        if (blobRec && blobRec.dataUrl) {
            dataUrl = blobRec.dataUrl;
        }
    }

    const body = document.getElementById('supportDocPreviewBody');
    document.getElementById('supportDocModalTitle').textContent =
        'Dokumen Sokongan: ' + stu.studentName + ' (' + stu.supportDocName + ')';

    if (dataUrl && String(dataUrl).indexOf('data:image/') === 0) {
        body.innerHTML = '<div class="text-center"><img src="' + dataUrl + '" alt="Dokumen Sokongan" class="img-fluid rounded border shadow-sm" style="max-height:520px;"></div>';
    } else if (dataUrl && String(dataUrl).indexOf('data:application/pdf') === 0) {
        body.innerHTML = '<iframe src="' + dataUrl + '" style="width:100%;height:520px;border:1px solid #cbd5e1;border-radius:8px;" title="Dokumen PDF"></iframe>';
    } else {
        body.innerHTML = '<div class="alert alert-success mb-0"><i class="bi bi-file-earmark-check-fill me-2"></i>Fail dokumen sokongan <strong>' + escapeAttr(stu.supportDocName) + '</strong> telah disahkan dan disimpan dalam sistem.</div>';
    }

    new bootstrap.Modal(document.getElementById('supportDocPreviewModal')).show();
};

window.deleteStudentRecord = function (id) {
    const students = storageGet(STORAGE_KEYS.INVOICES, []);
    const stu = students.find(function (s) { return s.id === id; });
    if (!stu) return;
    if (!confirm('Padam rekod murid "' + stu.studentName + '"?')) return;

    storageSet(STORAGE_KEYS.INVOICES, students.filter(function (s) { return s.id !== id; }));
    populateStudentMonthFilter();
    renderStudentsTable();
};

window.toggleStudentPaymentStatus = function (id) {
    const students = storageGet(STORAGE_KEYS.INVOICES, []);
    const stu = students.find(function (s) { return s.id === id; });
    if (!stu) return;

    if (stu.status === 'paid') {
        stu.status = 'unpaid';
        stu.paidDate = '';
        stu.paymentMethod = '-';
    } else {
        stu.status = 'paid';
        stu.paidDate = new Date().toISOString().slice(0, 10);
        if (!stu.paymentMethod || stu.paymentMethod === '-') {
            stu.paymentMethod = 'Online Transfer - Bank Rakyat';
        }
    }
    storageSet(STORAGE_KEYS.INVOICES, students);
    renderStudentsTable();
};

function populateStudentMonthFilter() {
    const select = document.getElementById('stuMonthFilter');
    const prev = select.value;
    const students = storageGet(STORAGE_KEYS.INVOICES, []);
    const months = Array.from(new Set(students.map(function (s) { return s.monthKey; }))).filter(Boolean).sort().reverse();

    select.innerHTML = '<option value="all">Semua Bulan / All Months</option>' +
        months.map(function (m) {
            return '<option value="' + m + '">' + formatMonthLabel(m) + '</option>';
        }).join('');
    if (months.indexOf(prev) !== -1) select.value = prev;
}

window.updateCombinedBtnState = function () {
    const count = document.querySelectorAll('.js-stu-check:checked').length;
    const btn = document.getElementById('btnGenerateCombinedInvoice');
    const badge = document.getElementById('selectedStudentsCount');
    if (badge) badge.textContent = count;
    if (btn) btn.disabled = count === 0;
};

function renderStudentsTable() {
    const students = storageGet(STORAGE_KEYS.INVOICES, []);
    const q = (document.getElementById('stuSearchInput').value || '').toLowerCase().trim();
    const stFilter = document.getElementById('stuStatusFilter').value;
    const mFilter = document.getElementById('stuMonthFilter').value;

    const filtered = students.filter(function (s) {
        const matchQ = !q ||
            String(s.studentName || '').toLowerCase().indexOf(q) !== -1 ||
            String(s.guardianName || '').toLowerCase().indexOf(q) !== -1 ||
            String(s.invoiceNo || '').toLowerCase().indexOf(q) !== -1 ||
            String(s.receiptNo || '').toLowerCase().indexOf(q) !== -1 ||
            String(s.phone || '').toLowerCase().indexOf(q) !== -1;
        const matchSt = stFilter === 'all' || s.status === stFilter;
        const matchM = mFilter === 'all' || s.monthKey === mFilter;
        return matchQ && matchSt && matchM;
    });

    const totalSum = filtered.reduce(function (acc, s) { return acc + (parseFloat(s.totalAmount) || 0); }, 0);
    const paidList = filtered.filter(function (s) { return s.status === 'paid'; });
    const unpaidList = filtered.filter(function (s) { return s.status !== 'paid'; });

    document.getElementById('stuKpiCount').textContent = filtered.length + ' Murid';
    document.getElementById('stuKpiTotalRm').textContent = formatCurrency(totalSum);
    document.getElementById('stuKpiPaidRm').textContent = formatCurrency(
        paidList.reduce(function (a, s) { return a + (parseFloat(s.totalAmount) || 0); }, 0)
    );
    document.getElementById('stuKpiPaidSub').textContent = paidList.length + ' murid selesai bayar';
    document.getElementById('stuKpiUnpaidRm').textContent = formatCurrency(
        unpaidList.reduce(function (a, s) { return a + (parseFloat(s.totalAmount) || 0); }, 0)
    );
    document.getElementById('stuKpiUnpaidSub').textContent = unpaidList.length + ' murid belum bayar';

    const checkAll = document.getElementById('checkAllStudents');
    if (checkAll) checkAll.checked = false;

    const tbody = document.getElementById('studentsInvoiceTableBody');
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Tiada rekod murid ditemui. Klik <strong>+ Daftar Nama Murid</strong> untuk mula.</td></tr>';
        updateCombinedBtnState();
        return;
    }

    tbody.innerHTML = filtered.map(function (stu) {
        const missingFields = getMissingMandatoryFields(stu);
        const isComplete = missingFields.length === 0;
        const isPaid = stu.status === 'paid';

        const statusBtn = isPaid
            ? '<button type="button" class="status-toggle-btn is-done py-1 px-3" style="min-width:136px;font-size:0.8rem;" onclick="toggleStudentPaymentStatus(\'' + stu.id + '\')">✅ Selesai Bayar</button>'
            : '<button type="button" class="status-toggle-btn is-pending py-1 px-3" style="min-width:136px;font-size:0.8rem;" onclick="toggleStudentPaymentStatus(\'' + stu.id + '\')">❌ Belum Bayar</button>';

        const completenessBadge = isComplete
            ? '<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-check-circle-fill me-1"></i>Detail Lengkap</span>'
            : '<span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle" title="Belum lengkap: ' + escapeAttr(missingFields.join(', ')) + '"><i class="bi bi-exclamation-triangle-fill me-1"></i>Detail Belum Lengkap</span>';

        const docLinkBtn = hasSupportDocument(stu)
            ? '<button type="button" class="btn btn-link btn-sm p-0 text-decoration-none ms-1" onclick="viewStudentSupportDoc(\'' + stu.id + '\')"><i class="bi bi-paperclip"></i> Lihat Dokumen</button>'
            : '';

        const refBadges =
            (stu.invoiceNo ? '<span class="badge bg-primary-subtle text-primary border border-primary-subtle me-1">' + escapeAttr(stu.invoiceNo) + '</span>' : '') +
            (stu.receiptNo ? '<span class="badge bg-success-subtle text-success border border-success-subtle">' + escapeAttr(stu.receiptNo) + '</span>' : '');

        return '<tr>' +
            '<td class="text-center">' +
                '<input type="checkbox" class="form-check-input js-stu-check" value="' + stu.id + '" ' + (!isComplete ? 'disabled title="Lengkapkan Edit Detail dahulu"' : '') + ' onchange="updateCombinedBtnState()">' +
            '</td>' +
            '<td>' +
                '<div class="d-flex flex-wrap align-items-center gap-2">' +
                    '<span class="fw-bold text-dark fs-6">' + escapeAttr(stu.studentName) + '</span>' +
                    completenessBadge +
                    docLinkBtn +
                '</div>' +
                (refBadges ? '<div class="mt-1">' + refBadges + '</div>' : '') +
                '<small class="text-muted d-block mt-1">' +
                    '<strong>Penjaga:</strong> ' + escapeAttr(stu.guardianName || '-') + ' &bull; <strong>Tel:</strong> ' + escapeAttr(stu.phone || '-') +
                '</small>' +
                '<small class="text-muted d-block">' + escapeAttr(stu.address || 'Alamat belum diisi') + '</small>' +
            '</td>' +
            '<td>' +
                '<div class="fee-breakdown-pills">' +
                    '<span class="fee-pill pill-yuran">Yuran: RM' + Number(stu.yuranFee || 0).toFixed(2) + '</span>' +
                    '<span class="fee-pill pill-tuisyen">Tuisyen: RM' + Number(stu.tuitionFee || 0).toFixed(2) + '</span>' +
                    '<span class="fee-pill pill-ot">Overtime: RM' + Number(stu.overtimeFee || 0).toFixed(2) + '</span>' +
                '</div>' +
                '<small class="text-muted d-block mt-1">Bulan: <strong>' + escapeAttr(formatMonthLabel(stu.monthKey)) + '</strong></small>' +
            '</td>' +
            '<td class="fw-extrabold text-dark">' + formatCurrency(stu.totalAmount) + '</td>' +
            '<td>' +
                statusBtn +
                (isPaid && stu.paidDate ? '<small class="d-block text-success mt-1">Bayar: ' + formatDateDisplay(stu.paidDate) + '</small>' : '') +
            '</td>' +
            '<td class="text-end">' +
                '<div class="d-inline-flex flex-wrap gap-1 justify-content-end">' +
                    '<button type="button" class="btn btn-sm ' + (isComplete ? 'btn-outline-primary' : 'btn-warning') + ' fw-bold" onclick="openEditDetailModal(\'' + stu.id + '\')">' +
                        '<i class="bi bi-pencil-square me-1"></i>Edit Detail' +
                    '</button>' +
                    '<button type="button" class="btn btn-sm btn-primary fw-semibold" onclick="handleJanaInvoisClick(\'' + stu.id + '\')" title="' + (isComplete ? 'Jana Invois Bulanan (Yuran/Bulan/001)' : 'Lengkapkan Edit Detail dahulu') + '">' +
                        '<i class="bi bi-file-earmark-text me-1"></i>Jana Invois' +
                    '</button>' +
                    '<button type="button" class="btn btn-sm btn-success fw-semibold" onclick="handleJanaResitClick(\'' + stu.id + '\')" title="' + (isComplete ? 'Jana Resit Rasmi (Resit/Bulan/001)' : 'Lengkapkan Edit Detail dahulu') + '">' +
                        '<i class="bi bi-receipt me-1"></i>Jana Resit' +
                    '</button>' +
                    '<button type="button" class="btn btn-sm btn-outline-danger" onclick="deleteStudentRecord(\'' + stu.id + '\')" title="Padam Murid">' +
                        '<i class="bi bi-trash"></i>' +
                    '</button>' +
                '</div>' +
            '</td>' +
        '</tr>';
    }).join('');

    updateCombinedBtnState();
}

window.handleJanaInvoisClick = function (id) {
    const students = storageGet(STORAGE_KEYS.INVOICES, []);
    const stu = students.find(function (s) { return s.id === id; });
    if (!stu) return;

    const missing = getMissingMandatoryFields(stu);
    if (missing.length > 0) {
        alert('Tidak boleh jana invois lagi! Semua maklumat dalam "Edit Detail" adalah mandatori.\n\nSila lengkapkan dahulu:\n• ' + missing.join('\n• '));
        openEditDetailModal(id);
        return;
    }

    generateOfficialDocument('invoice', [id]);
};

window.handleJanaResitClick = function (id) {
    const students = storageGet(STORAGE_KEYS.INVOICES, []);
    const stu = students.find(function (s) { return s.id === id; });
    if (!stu) return;

    const missing = getMissingMandatoryFields(stu);
    if (missing.length > 0) {
        alert('Tidak boleh jana resit lagi! Semua maklumat dalam "Edit Detail" adalah mandatori.\n\nSila lengkapkan dahulu:\n• ' + missing.join('\n• '));
        openEditDetailModal(id);
        return;
    }

    if (stu.status !== 'paid') {
        document.getElementById('rcpTargetStudentId').value = stu.id;
        document.getElementById('rcpStudentSummary').textContent = stu.studentName + ' — Jumlah Bayaran: ' + formatCurrency(stu.totalAmount);
        document.getElementById('rcpPaidDateInput').value = new Date().toISOString().slice(0, 10);
        document.getElementById('rcpMethodInput').value = 'Online Transfer - Bank Rakyat';
        new bootstrap.Modal(document.getElementById('receiptPaymentModal')).show();
        return;
    }

    generateOfficialDocument('receipt', [id]);
};

function joinNamesNicely(namesArr) {
    if (namesArr.length <= 1) return namesArr[0] || '';
    if (namesArr.length === 2) return namesArr[0] + ' & ' + namesArr[1];
    return namesArr.slice(0, -1).join(', ') + ' & ' + namesArr[namesArr.length - 1];
}

function generateOfficialDocument(docType, idList) {
    const allStudents = storageGet(STORAGE_KEYS.INVOICES, []);
    const selected = idList.map(function (id) {
        return allStudents.find(function (s) { return s.id === id; });
    }).filter(Boolean);
    if (selected.length === 0) return;

    for (let i = 0; i < selected.length; i++) {
        const miss = getMissingMandatoryFields(selected[i]);
        if (miss.length > 0) {
            alert('Rekod "' + selected[i].studentName + '" belum lengkap (' + miss.join(', ') + '). Sila lengkapkan Edit Detail dahulu.');
            return;
        }
    }

    const first = selected[0];
    const targetMonthKey = first.monthKey || getActiveCalendarMonthKey();
    let assignedRefNo = '';

    if (docType === 'invoice') {
        if (selected.length === 1 && first.invoiceNo) {
            assignedRefNo = first.invoiceNo;
        } else {
            assignedRefNo = getNextMonthlyInvoiceNo(targetMonthKey);
            selected.forEach(function (s) {
                const idx = allStudents.findIndex(function (x) { return x.id === s.id; });
                if (idx !== -1 && !allStudents[idx].invoiceNo) {
                    allStudents[idx].invoiceNo = assignedRefNo;
                }
            });
            storageSet(STORAGE_KEYS.INVOICES, allStudents);
        }
    } else {
        if (selected.length === 1 && first.receiptNo) {
            assignedRefNo = first.receiptNo;
        } else {
            assignedRefNo = getNextMonthlyReceiptNo(targetMonthKey);
            selected.forEach(function (s) {
                const idx = allStudents.findIndex(function (x) { return x.id === s.id; });
                if (idx !== -1 && !allStudents[idx].receiptNo) {
                    allStudents[idx].receiptNo = assignedRefNo;
                }
            });
            storageSet(STORAGE_KEYS.INVOICES, allStudents);
        }
    }

    renderStudentsTable();

    const combinedNames = joinNamesNicely(selected.map(function (s) { return s.studentName; }));
    const isReceipt = docType === 'receipt';
    const bannerClass = isReceipt ? 'invoice-doc-banner is-receipt' : 'invoice-doc-banner';
    const bannerTitle = isReceipt ? 'RESIT RASMI / OFFICIAL RECEIPT' : 'INVOIS / INVOICE';
    const refLabel = isReceipt ? 'No. Resit / Receipt No.:' : 'No. Invois / Invoice No.:';
    const docDate = isReceipt ? (first.paidDate || new Date().toISOString().slice(0, 10)) : first.issueDate;

    let grandTotal = 0;
    const rows = [];

    selected.forEach(function (stu) {
        const mParts = String(stu.monthKey || '').split('-');
        const monthNum = mParts[1] ? String(parseInt(mParts[1], 10)) : '-';
        const sessionText = stu.sessionLabel || 'Sebulan';

        const yuran = parseFloat(stu.yuranFee) || 0;
        const tuisyen = parseFloat(stu.tuitionFee) || 0;
        const ot = parseFloat(stu.overtimeFee) || 0;

        if (yuran > 0) {
            grandTotal += yuran;
            rows.push({
                desc: stu.studentName + ' - Yuran Bulanan',
                monthNum: monthNum,
                session: sessionText,
                amount: yuran
            });
        }
        if (tuisyen > 0) {
            grandTotal += tuisyen;
            const tSub = stu.tuitionNote && stu.tuitionNote !== '-' ? ' (' + stu.tuitionNote + ')' : '';
            rows.push({
                desc: stu.studentName + ' - Bayaran Tuisyen' + tSub,
                monthNum: monthNum,
                session: sessionText,
                amount: tuisyen
            });
        }
        if (ot > 0) {
            grandTotal += ot;
            rows.push({
                desc: stu.studentName + ' - Bayaran Overtime (OT)',
                monthNum: monthNum,
                session: sessionText,
                amount: ot
            });
        }
        if (yuran === 0 && tuisyen === 0 && ot === 0) {
            rows.push({
                desc: stu.studentName + ' - Tiada Caj Bulanan (RM0.00)',
                monthNum: monthNum,
                session: sessionText,
                amount: 0
            });
        }
    });

    const rowsHtml = rows.map(function (r) {
        return '<tr>' +
            '<td>' + escapeAttr(r.desc) + '</td>' +
            '<td class="text-center">' + escapeAttr(r.monthNum) + '</td>' +
            '<td class="text-center">' + escapeAttr(r.session) + '</td>' +
            '<td class="text-end fw-semibold">RM' + Number(r.amount || 0).toFixed(2) + '</td>' +
        '</tr>';
    }).join('');

    const receiptStampHtml = isReceipt
        ? '<div class="mt-2 p-2 rounded border border-success bg-success-subtle text-success small fw-bold">' +
             'PENGESAHAN TERIMA BAYARAN: Diterima pada ' + formatDateDisplay(docDate) + ' melalui ' + escapeAttr(first.paymentMethod || 'Online Transfer') + '. Terima kasih.' +
          '</div>'
        : '';

    const html =
    '<div class="invoice-paper">' +
        '<div class="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-3 border-bottom border-2 border-dark">' +
            '<div>' +
                '<div class="invoice-header-title">' + BUSINESS_PROFILE.name + '</div>' +
                '<div class="small fw-semibold mt-1">' + BUSINESS_PROFILE.addressLine1 + '</div>' +
                '<div class="small fw-semibold">' + BUSINESS_PROFILE.addressLine2 + '</div>' +
            '</div>' +
            '<div class="invoice-doc-box">' +
                '<div class="' + bannerClass + '">' + bannerTitle + '</div>' +
                '<div class="p-2 small">' +
                    '<div class="d-flex justify-content-between gap-2 py-1 border-bottom">' +
                        '<span class="fw-bold">Tarikh / Date:</span>' +
                        '<span>' + formatDateDisplay(docDate) + '</span>' +
                    '</div>' +
                    '<div class="d-flex justify-content-between gap-2 py-1">' +
                        '<span class="fw-bold">' + refLabel + '</span>' +
                        '<span class="fw-bold ' + (isReceipt ? 'text-success' : 'text-primary') + '">' + escapeAttr(assignedRefNo) + '</span>' +
                    '</div>' +
                '</div>' +
            '</div>' +
        '</div>' +
        '<div class="mt-3 small">' +
            '<div class="mb-1"><strong>Nama Murid / Student Name:</strong> ' + escapeAttr(combinedNames) + '</div>' +
            '<div class="mb-1"><strong>Nama Bapa / Ibu / Penjaga:</strong> ' + escapeAttr(first.guardianName) + ' &nbsp;|&nbsp; <strong>No. Tel:</strong> ' + escapeAttr(first.phone) + '</div>' +
            '<div><strong>Alamat / Address:</strong> ' + escapeAttr(first.address) + '</div>' +
            receiptStampHtml +
        '</div>' +
        '<table class="invoice-table">' +
            '<thead>' +
                '<tr>' +
                    '<th>Butiran / Description</th>' +
                    '<th class="text-center" style="width: 95px;">Bulan / Month</th>' +
                    '<th class="text-center" style="width: 130px;">Hari/Sesi / Session</th>' +
                    '<th class="text-end" style="width: 145px;">Jumlah / RM</th>' +
                '</tr>' +
            '</thead>' +
            '<tbody>' +
                rowsHtml +
                '<tr>' +
                    '<td colspan="3" class="text-end fw-bold bg-light">JUMLAH KESELURUHAN / GRAND TOTAL (RM)</td>' +
                    '<td class="text-end fw-bold fs-6 bg-light">RM' + Number(grandTotal).toFixed(2) + '</td>' +
                '</tr>' +
            '</tbody>' +
        '</table>' +
        '<div class="mt-3 pt-2 border-top small">' +
            '<div class="fw-bold mb-1">Nota Pembayaran / Payment Instructions:</div>' +
            '<div>Bayaran boleh dibuat melalui <em>online transfer</em> ke akaun rasmi:</div>' +
            '<div class="fw-bold fs-6 my-1 text-dark">' + BUSINESS_PROFILE.bankAccount + ' — ' + BUSINESS_PROFILE.bankName + '</div>' +
            '<div>Salinan resit <em>online transfer</em> mestilah dihantar ke <strong>' + BUSINESS_PROFILE.contactPerson + '</strong> sebagai bukti pembayaran.</div>' +
        '</div>' +
    '</div>';

    document.getElementById('docPreviewModalTitle').innerHTML = isReceipt
        ? '<i class="bi bi-receipt me-2"></i>Pratonton Resit Rasmi (' + escapeAttr(assignedRefNo) + ')'
        : '<i class="bi bi-file-earmark-pdf me-2"></i>Pratonton Invois Rasmi (' + escapeAttr(assignedRefNo) + ')';
    document.getElementById('docPreviewContainer').innerHTML = html;
    new bootstrap.Modal(document.getElementById('docPreviewModal')).show();
}
