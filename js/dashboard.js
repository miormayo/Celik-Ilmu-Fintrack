// dashboard.js - Paparan ringkasan kewangan automatik, carta Chart.js & arkib bulanan

let cashflowChartInstance = null;
let utilityChartInstance = null;

document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('dashboardRoot')) return;

    const rolloverState = ensureMonthlyRollover();
    if (rolloverState.rolledOver) {
        const banner = document.getElementById('rolloverBanner');
        if (banner) banner.classList.remove('d-none');
    }

    renderDashboardAll();

    // Kemas kini keseluruhan teks dan carta apabila pengguna menukar bahasa BM | EN
    window.addEventListener('langChanged', function () {
        renderDashboardAll();
    });

    // Semak setiap 60 saat sekiranya melepasi tengah malam ke 1hb bulan baru
    setInterval(function () {
        const check = ensureMonthlyRollover();
        if (check.rolledOver) {
            const banner = document.getElementById('rolloverBanner');
            if (banner) banner.classList.remove('d-none');
            renderDashboardAll();
        }
    }, 60000);
});

function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function computeLiveMonthSnapshot(board, allStudents, allExpenses, activeMonthKey) {
    const mStudents = allStudents.filter(function (s) { return s.monthKey === board.monthKey; });
    const mExpenses = allExpenses.filter(function (e) { return e.monthKey === board.monthKey; });

    let totalStudents = board.totalStudents;
    let paidStudents = board.paidStudents;
    let unpaidStudents = board.unpaidStudents;

    if (mStudents.length > 0 || board.monthKey >= '2026-11' || board.monthKey === activeMonthKey) {
        totalStudents = mStudents.length;
        paidStudents = mStudents.filter(function (s) { return s.status === 'paid'; }).length;
        unpaidStudents = mStudents.filter(function (s) { return s.status !== 'paid'; }).length;
    }

    const syncedChecklist = (board.checklist || []).map(function (item) {
        const matchingExp = mExpenses.filter(function (e) { return e.category === item.category; });
        if (matchingExp.length > 0) {
            const sumAmt = matchingExp.reduce(function (acc, e) {
                return acc + (parseFloat(e.amount) || 0);
            }, 0);
            const allDone = matchingExp.every(function (e) { return e.status === 'paid'; });
            const refPrefix = getCurrentLang() === 'en' ? 'Ref: ' : 'Rujukan: ';
            const latestRef = matchingExp[0].refNo ? (refPrefix + matchingExp[0].refNo) : item.note;
            return {
                id: item.id,
                category: item.category,
                labelBm: item.labelBm,
                labelEn: item.labelEn,
                icon: item.icon,
                color: item.color,
                amount: sumAmt,
                done: allDone,
                note: latestRef
            };
        }
        return item;
    });

    return {
        monthKey: board.monthKey,
        totalStudents: totalStudents,
        paidStudents: paidStudents,
        unpaidStudents: unpaidStudents,
        checklist: syncedChecklist
    };
}

function renderDashboardAll() {
    const boards = storageGet(STORAGE_KEYS.MONTHLY_BOARDS, []);
    const allStudents = storageGet(STORAGE_KEYS.INVOICES, []);
    const allExpenses = storageGet(STORAGE_KEYS.EXPENSES, []);
    const activeKey = getActiveCalendarMonthKey();

    boards.sort(function (a, b) { return b.monthKey.localeCompare(a.monthKey); });
    if (boards.length === 0) return;

    const syncedBoards = boards.map(function (b) {
        return computeLiveMonthSnapshot(b, allStudents, allExpenses, activeKey);
    });
    const currentBoard = syncedBoards[0];
    const previousBoards = syncedBoards.slice(1);

    document.getElementById('activeMonthTitle').textContent = formatMonthLabel(currentBoard.monthKey);
    document.getElementById('activeMonthCode').textContent = t('dash_cycle_prefix') + ' (' + currentBoard.monthKey + ')';

    document.getElementById('displayTotalStudents').textContent = currentBoard.totalStudents;
    document.getElementById('displayPaidStudents').textContent = currentBoard.paidStudents;
    document.getElementById('displayUnpaidStudents').textContent = currentBoard.unpaidStudents;

    const paidPct = currentBoard.totalStudents > 0
        ? Math.round((currentBoard.paidStudents / currentBoard.totalStudents) * 100)
        : 0;
    document.getElementById('paidProgressText').textContent = paidPct + t('kpi_paid_pct_suffix');
    document.getElementById('paidProgressBar').style.width = Math.min(100, paidPct) + '%';

    const monthInvoices = allStudents.filter(function (inv) { return inv.monthKey === currentBoard.monthKey; });
    const paidInvSum = monthInvoices
        .filter(function (i) { return i.status === 'paid'; })
        .reduce(function (s, i) { return s + (parseFloat(i.totalAmount) || 0); }, 0);
    const unpaidInvSum = monthInvoices
        .filter(function (i) { return i.status !== 'paid'; })
        .reduce(function (s, i) { return s + (parseFloat(i.totalAmount) || 0); }, 0);
    const checklistSum = currentBoard.checklist.reduce(function (s, c) {
        return s + (parseFloat(c.amount) || 0);
    }, 0);

    document.getElementById('statMonthCollected').textContent = formatCurrency(paidInvSum);
    document.getElementById('statMonthPending').textContent = formatCurrency(unpaidInvSum);
    document.getElementById('statMonthChecklistTotal').textContent = formatCurrency(checklistSum);

    renderReadOnlyChecklist(currentBoard);
    renderPreviousMonthsArchive(previousBoards);
    renderCharts(syncedBoards, allStudents);
}

function renderReadOnlyChecklist(board) {
    const tbody = document.getElementById('activeChecklistBody');
    const isEn = getCurrentLang() === 'en';
    const doneCount = board.checklist.filter(function (i) { return i.done; }).length;
    document.getElementById('checklistProgressBadge').textContent =
        doneCount + ' / ' + board.checklist.length + ' ' + t('checklist_done_Badge');

    tbody.innerHTML = board.checklist.map(function (item) {
        const mainTitle = isEn ? (item.labelEn || translateCategory(item.category)) : item.labelBm;
        const subTitle = isEn ? item.labelBm : item.labelEn;
        const statusBadge = item.done
            ? '<span class="status-pill-readonly is-done"><i class="bi bi-check-circle-fill"></i> ' + t('status_done_pill') + '</span>'
            : '<span class="status-pill-readonly is-pending"><i class="bi bi-x-circle-fill"></i> ' + t('status_pending_pill') + '</span>';

        return '<tr>' +
            '<td>' +
                '<div class="d-flex align-items-center gap-2">' +
                    '<span class="fs-5 ' + (item.color || 'text-primary') + '"><i class="bi ' + (item.icon || 'bi-receipt') + '"></i></span>' +
                    '<div>' +
                        '<div class="fw-bold text-dark">' + escapeHtml(mainTitle) + '</div>' +
                        '<small class="text-muted">' + escapeHtml(subTitle) + '</small>' +
                    '</div>' +
                '</div>' +
            '</td>' +
            '<td class="text-muted small">' + escapeHtml(item.note || '-') + '</td>' +
            '<td class="text-end fw-bold text-dark">' + formatCurrency(item.amount) + '</td>' +
            '<td class="text-center">' + statusBadge + '</td>' +
        '</tr>';
    }).join('');
}

function renderPreviousMonthsArchive(previousBoards) {
    const container = document.getElementById('previousMonthsContainer');
    const countBadge = document.getElementById('archiveCountBadge');
    if (countBadge) countBadge.textContent = previousBoards.length + ' ' + t('arch_count_suffix');

    if (previousBoards.length === 0) {
        container.innerHTML = '<div class="text-muted small py-3 text-center">' + t('arch_empty') + '</div>';
        return;
    }

    container.innerHTML = previousBoards.map(function (board) {
        const totalExp = board.checklist.reduce(function (s, c) {
            return s + (parseFloat(c.amount) || 0);
        }, 0);
        const doneAll = board.checklist.every(function (c) { return c.done; });

        const pillsHtml = board.checklist.map(function (c) {
            const sym = c.done ? '✅' : '❌';
            const cls = c.done ? 'done' : 'pending';
            return '<span class="pill-check ' + cls + '">' +
                '<span>' + sym + '</span>' +
                '<span>' + escapeHtml(translateCategory(c.category)) + ': RM ' + Number(c.amount || 0).toFixed(2) + '</span>' +
            '</span>';
        }).join('');

        const headerBadge = doneAll
            ? '<span class="badge bg-success-subtle text-success border border-success-subtle">' + t('arch_all_paid') + '</span>'
            : '<span class="badge bg-danger-subtle text-danger border border-danger-subtle">' + t('arch_has_unpaid') + '</span>';

        return '<div class="archive-month-card p-3 mb-3">' +
            '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2 pb-2 border-bottom">' +
                '<div class="d-flex align-items-center gap-2">' +
                    '<span class="badge bg-dark px-2 py-1">' + escapeHtml(board.monthKey) + '</span>' +
                    '<h6 class="mb-0 fw-bold text-dark">' + escapeHtml(formatMonthLabel(board.monthKey)) + '</h6>' +
                    headerBadge +
                '</div>' +
                '<div class="small text-muted">' +
                    t('arch_total_bills') + ' <strong class="text-dark">' + formatCurrency(totalExp) + '</strong>' +
                '</div>' +
            '</div>' +
            '<div class="row g-2 align-items-center">' +
                '<div class="col-lg-4">' +
                    '<div class="d-flex flex-wrap gap-2 small">' +
                        '<span class="badge bg-light text-dark border px-2 py-1">' + t('arch_stu_total') + ' <strong>' + board.totalStudents + '</strong></span>' +
                        '<span class="badge bg-success-subtle text-success border px-2 py-1">' + t('arch_stu_paid') + ' <strong>' + board.paidStudents + '</strong></span>' +
                        '<span class="badge bg-danger-subtle text-danger border px-2 py-1">' + t('arch_stu_unpaid') + ' <strong>' + board.unpaidStudents + '</strong></span>' +
                    '</div>' +
                '</div>' +
                '<div class="col-lg-8">' +
                    '<div class="d-flex flex-wrap gap-2 justify-content-lg-end">' + pillsHtml + '</div>' +
                '</div>' +
            '</div>' +
        '</div>';
    }).join('');
}

function renderCharts(boards, invoices) {
    const recentSix = boards.slice(0, 6).reverse();
    const labels = recentSix.map(function (b) { return formatShortMonth(b.monthKey); });

    const collectionSeries = recentSix.map(function (b) {
        const mInvs = invoices.filter(function (inv) {
            return inv.monthKey === b.monthKey && inv.status === 'paid';
        });
        const invSum = mInvs.reduce(function (s, i) {
            return s + (parseFloat(i.totalAmount) || 0);
        }, 0);
        if (invSum > 0) return Number(invSum.toFixed(2));
        return Number((b.paidStudents * 340).toFixed(2));
    });

    const expenseSeries = recentSix.map(function (b) {
        const utilSum = b.checklist.reduce(function (s, c) {
            return s + (parseFloat(c.amount) || 0);
        }, 0);
        return Number(utilSum.toFixed(2));
    });

    const elecSeries = recentSix.map(function (b) {
        const elec = b.checklist.find(function (c) { return c.id === 'elec'; });
        return elec ? (parseFloat(elec.amount) || 0) : 0;
    });

    const waterNetSeries = recentSix.map(function (b) {
        const w = b.checklist.find(function (c) { return c.id === 'water'; });
        const n = b.checklist.find(function (c) { return c.id === 'internet'; });
        const sum = (w ? (parseFloat(w.amount) || 0) : 0) + (n ? (parseFloat(n.amount) || 0) : 0);
        return Number(sum.toFixed(2));
    });

    const ctx1 = document.getElementById('cashflowChart');
    if (ctx1 && typeof Chart !== 'undefined') {
        if (cashflowChartInstance) cashflowChartInstance.destroy();
        cashflowChartInstance = new Chart(ctx1, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: t('chart_lbl_collected'),
                        data: collectionSeries,
                        backgroundColor: 'rgba(29, 78, 216, 0.85)',
                        borderRadius: 6
                    },
                    {
                        label: t('chart_lbl_expense'),
                        data: expenseSeries,
                        backgroundColor: 'rgba(239, 68, 68, 0.78)',
                        borderRadius: 6
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { callback: function (val) { return 'RM ' + val; } }
                    }
                }
            }
        });
    }

    const ctx2 = document.getElementById('utilityTrendChart');
    if (ctx2 && typeof Chart !== 'undefined') {
        if (utilityChartInstance) utilityChartInstance.destroy();
        utilityChartInstance = new Chart(ctx2, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: t('chart_lbl_tnb'),
                        data: elecSeries,
                        borderColor: '#f59e0b',
                        backgroundColor: 'rgba(245, 158, 11, 0.16)',
                        borderWidth: 3,
                        tension: 0.35,
                        fill: true,
                        pointRadius: 4
                    },
                    {
                        label: t('chart_lbl_water_net'),
                        data: waterNetSeries,
                        borderColor: '#0ea5e9',
                        backgroundColor: 'rgba(14, 165, 233, 0.1)',
                        borderWidth: 2.5,
                        tension: 0.35,
                        fill: false,
                        pointRadius: 4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { callback: function (val) { return 'RM ' + val; } }
                    }
                }
            }
        });
    }
}
