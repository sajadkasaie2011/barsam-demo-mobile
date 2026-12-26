/* ==========================================================================
   BARSAM | برسام — Unified Login / Register Interaction (Frontend Only)
   NOTE: No passwords are stored in localStorage. Prepared for backend API.
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.auth-tab');
  const panes = document.querySelectorAll('.auth-pane');
  const switchLinks = document.querySelectorAll('[data-switch-tab]');

  function activateTab(tabName) {
    tabs.forEach(t => {
      const active = t.dataset.tab === tabName;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });
    panes.forEach(p => p.classList.toggle('active', p.id === `${tabName}Pane`));
  }

  tabs.forEach(t => t.addEventListener('click', () => activateTab(t.dataset.tab)));
  switchLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      activateTab(link.dataset.switchTab);
    });
  });

  // Password visibility toggles
  document.querySelectorAll('.password-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      if (!input) return;
      const isPwd = input.type === 'password';
      input.type = isPwd ? 'text' : 'password';
      btn.setAttribute('aria-label', isPwd ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور');
    });
  });

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Demo staff login routing. Production must use server-side authentication.
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const username = document.getElementById('loginUser').value.trim().toLowerCase();
      const password = document.getElementById('loginPass').value;
      const alertBox = document.getElementById('loginAlert');
      const userErr = document.getElementById('loginUserErr');
      const passErr = document.getElementById('loginPassErr');
      userErr.textContent = '';
      passErr.textContent = '';
      alertBox.classList.remove('show');

      if (!username) userErr.textContent = 'نام کاربری را وارد کنید.';
      if (!password) passErr.textContent = 'رمز عبور را وارد کنید.';
      if (!username || !password) return;

      const adminAccounts = Array.isArray(window.BARSAM_ADMIN_ACCOUNTS)
        ? window.BARSAM_ADMIN_ACCOUNTS
        : [];
      const developerAccounts = Array.isArray(window.BARSAM_DEVELOPER_ACCOUNTS)
        ? window.BARSAM_DEVELOPER_ACCOUNTS
        : [];
      const staffAccount = [...adminAccounts, ...developerAccounts].find(
        account => account.username.toLowerCase() === username && account.password === password
      );
      const session = staffAccount ? {
        role: staffAccount.role,
        username: staffAccount.username,
        name: staffAccount.name,
        specialty: staffAccount.specialty || '',
        initial: staffAccount.initial || '',
        loginAt: Date.now()
      } : null;

      if (!session) {
        alertBox.textContent = 'نام کاربری یا رمز عبور اشتباه است.';
        alertBox.classList.add('show');
        return;
      }

      try {
        localStorage.setItem('barsam-portal-session', JSON.stringify(session));
      } catch (err) {
        alertBox.textContent = 'ذخیره نشست در این مرورگر امکان‌پذیر نیست.';
        alertBox.classList.add('show');
        return;
      }
      window.location.href = session.role === 'admin' ? 'admin.html' : 'developer.html';
    });
  }

  // Register Validation
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('regName');
      const email = document.getElementById('regEmail');
      const pass = document.getElementById('regPass');
      const confirm = document.getElementById('regConfirm');
      const terms = document.getElementById('regTerms');
      const alertBox = document.getElementById('regAlert');
      let valid = true;

      ['regNameErr', 'regEmailErr', 'regPassErr', 'regConfirmErr', 'regTermsErr'].forEach(id => {
        document.getElementById(id).textContent = '';
      });
      alertBox.classList.remove('show');

      if (!name.value.trim()) {
        document.getElementById('regNameErr').textContent = 'نام و نام خانوادگی الزامی است.';
        valid = false;
      }
      if (!emailRegex.test(email.value.trim())) {
        document.getElementById('regEmailErr').textContent = 'لطفاً یک ایمیل معتبر وارد کنید.';
        valid = false;
      }
      if (pass.value.length < 8) {
        document.getElementById('regPassErr').textContent = 'رمز عبور باید حداقل ۸ کاراکتر باشد.';
        valid = false;
      }
      if (confirm.value !== pass.value) {
        document.getElementById('regConfirmErr').textContent = 'تکرار رمز عبور با رمز عبور مطابقت ندارد.';
        valid = false;
      }
      if (!terms.checked) {
        document.getElementById('regTermsErr').textContent = 'پذیرش قوانین و مقررات الزامی است.';
        valid = false;
      }

      if (valid) {
        alertBox.textContent = 'اطلاعات فرم ثبت‌نام مشتری بررسی شد. در این نسخه نمایشی حساب مشتری روی سرور ایجاد نمی‌شود؛ برای ثبت‌نام واقعی باید این فرم به سامانه کاربران متصل شود.';
        alertBox.classList.add('show');
      }
    });
  }
});
