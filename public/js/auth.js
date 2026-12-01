// ============================================================================
// QUIZMASTER - AUTHENTICATION SCRIPT (login.html & register.html)
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
  // If already logged in and visiting login or register, redirect to home
  const user = getCurrentUser();
  const path = window.location.pathname;

  if (user && (path.endsWith('login.html') || path.endsWith('register.html'))) {
    window.location.href = 'index.html';
    return;
  }

  // 1. LOGIN FORM
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      const submitBtn = loginForm.querySelector('button[type="submit"]');

      if (!email || !password) {
        showToast('Please enter both email and password.', 'error');
        return;
      }

      const originalBtnText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Signing in...</span>`;

      try {
        const response = await apiFetch('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });

        if (response.success) {
          setAuthSession(response.token, response.user);
          showToast(`Welcome back, ${response.user.full_name}!`, 'success');
          setTimeout(() => {
            if (response.user.role === 'admin') {
              window.location.href = 'admin.html';
            } else {
              window.location.href = 'index.html';
            }
          }, 800);
        }
      } catch (err) {
        showToast(err.message || 'Login failed. Please check credentials.', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    });

    // Quick Demo Credentials Buttons
    window.fillDemoCredentials = (role) => {
      const emailInput = document.getElementById('login-email');
      const passInput = document.getElementById('login-password');
      if (role === 'admin') {
        emailInput.value = 'admin@quizmaster.edu';
        passInput.value = 'password123';
        showToast('Filled Admin credentials (Professor Wayne).', 'info');
      } else {
        emailInput.value = 'student@quizmaster.edu';
        passInput.value = 'password123';
        showToast('Filled Student credentials (Alex Johnson).', 'info');
      }
    };
  }

  // 2. REGISTRATION FORM
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fullName = document.getElementById('reg-fullname').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-password').value;
      const confirmPassword = document.getElementById('reg-confirm-password').value;
      const roleElem = document.getElementById('reg-role');
      const role = roleElem ? roleElem.value : 'student';
      const submitBtn = registerForm.querySelector('button[type="submit"]');

      if (!fullName || !email || !password) {
        showToast('Please complete all required fields.', 'error');
        return;
      }

      if (password !== confirmPassword) {
        showToast('Passwords do not match.', 'error');
        return;
      }

      if (password.length < 6) {
        showToast('Password must be at least 6 characters.', 'error');
        return;
      }

      const originalBtnText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Creating Account...</span>`;

      try {
        const response = await apiFetch('/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            full_name: fullName,
            email,
            password,
            role
          })
        });

        if (response.success) {
          if (response.token) {
            setAuthSession(response.token, response.user);
            showToast('Account created successfully! Welcome to QuizMaster.', 'success');
            setTimeout(() => {
              window.location.href = 'index.html';
            }, 800);
          } else {
            showToast(response.message || 'Account created! Please verify your email before signing in.', 'info');
            setTimeout(() => {
              window.location.href = 'login.html';
            }, 1500);
          }
        }
      } catch (err) {
        showToast(err.message || 'Registration failed.', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    });
  }

  // 3. Password visibility toggle
  const toggleButtons = document.querySelectorAll('.toggle-password');
  toggleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.parentElement.querySelector('input');
      if (input.type === 'password') {
        input.type = 'text';
        btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;
      } else {
        input.type = 'password';
        btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
      }
    });
  });
});
