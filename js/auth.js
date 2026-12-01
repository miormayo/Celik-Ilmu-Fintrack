/* ==========================================================================
   auth.js - Authentication, Session Guard & User Registration Logic
   Default Admin Credentials: Username: admin@123 | Password: admin@123
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
    initDataStore();

    const pageType = document.body.getAttribute('data-page');

    if (pageType === 'protected') {
        const session = storageGet(STORAGE_KEYS.SESSION, null);
        if (!session || !session.username) {
            window.location.href = 'index.html';
            return;
        }
        document.querySelectorAll('.js-user-name').forEach(function (el) {
            el.textContent = session.fullName || session.username;
        });
        document.querySelectorAll('.js-user-id').forEach(function (el) {
            el.textContent = session.username;
        });

        document.querySelectorAll('.js-logout-btn').forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                storageRemove(STORAGE_KEYS.SESSION);
                window.location.href = 'index.html';
            });
        });
    }

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        const errorBox = document.getElementById('loginErrorAlert');
        const errorText = document.getElementById('loginErrorText');
        const togglePwdBtn = document.getElementById('togglePasswordBtn');
        const pwdInput = document.getElementById('loginPassword');

        if (togglePwdBtn && pwdInput) {
            togglePwdBtn.addEventListener('click', function () {
                const isPwd = pwdInput.type === 'password';
                pwdInput.type = isPwd ? 'text' : 'password';
                togglePwdBtn.innerHTML = isPwd ? '<i class="bi bi-eye-slash"></i>' : '<i class="bi bi-eye"></i>';
            });
        }

        loginForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const username = document.getElementById('loginUsername').value.trim();
            const password = document.getElementById('loginPassword').value;

            if (!username || !password) {
                errorText.textContent = 'Sila lengkapkan ruangan ID Pengguna dan Kata Laluan. / Please enter both username and password.';
                errorBox.classList.remove('d-none');
                return;
            }

            const users = storageGet(STORAGE_KEYS.USERS, []);
            const matched = users.find(function (u) {
                return u.username.toLowerCase() === username.toLowerCase() && u.password === password;
            });

            if (!matched) {
                errorText.textContent = 'ID Pengguna atau Kata Laluan tidak sah! Sila semak semula. / Invalid username or password.';
                errorBox.classList.remove('d-none');
                return;
            }

            errorBox.classList.add('d-none');
            storageSet(STORAGE_KEYS.SESSION, {
                username: matched.username,
                fullName: matched.fullName,
                role: matched.role,
                loginTime: new Date().toISOString()
            });
            window.location.href = 'dashboard.html';
        });
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        const regAlert = document.getElementById('registerAlert');

        function showRegAlert(type, msg) {
            regAlert.className = 'alert alert-' + type + ' d-flex align-items-center gap-2 small';
            const icon = type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill';
            regAlert.innerHTML = '<i class="bi ' + icon + '"></i><span>' + msg + '</span>';
            regAlert.classList.remove('d-none');
        }

        registerForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const fullName = document.getElementById('regFullName').value.trim();
            const username = document.getElementById('regUsername').value.trim();
            const password = document.getElementById('regPassword').value;
            const confirmPwd = document.getElementById('regConfirmPassword').value;

            if (!fullName || !username || !password) {
                showRegAlert('danger', 'Sila isi semua maklumat wajib. / Please fill in all required fields.');
                return;
            }

            if (password.length < 6) {
                showRegAlert('danger', 'Kata laluan mestilah sekurang-kurangnya 6 aksara. / Password must be at least 6 characters.');
                return;
            }

            if (password !== confirmPwd) {
                showRegAlert('danger', 'Pengesahan kata laluan tidak sepadan! / Passwords do not match!');
                return;
            }

            const users = storageGet(STORAGE_KEYS.USERS, []);
            const exists = users.some(function (u) {
                return u.username.toLowerCase() === username.toLowerCase();
            });
            if (exists) {
                showRegAlert('danger', 'ID Pengguna tersebut telah didaftarkan. Sila pilih ID lain.');
                return;
            }

            users.push({
                username: username,
                password: password,
                fullName: fullName,
                role: 'Staf Pentadbiran'
            });
            storageSet(STORAGE_KEYS.USERS, users);
            showRegAlert('success', 'Akaun berjaya didaftarkan! Mengalihkan ke halaman Log Masuk...');

            setTimeout(function () {
                window.location.href = 'index.html';
            }, 1200);
        });
    }
});
