// ============================================================================
// QUIZMASTER - CORE CLIENT APPLICATION SCRIPT
// Global state, API fetch wrapper, Navbar rendering, Toast alerts
// ============================================================================

const API_BASE = '/api';

// Auth State Management
function getAuthToken() {
  return localStorage.getItem('qm_token');
}

function getCurrentUser() {
  const userJson = localStorage.getItem('qm_user');
  if (!userJson) return null;
  try {
    return JSON.parse(userJson);
  } catch (e) {
    return null;
  }
}

function setAuthSession(token, user) {
  if (token) localStorage.setItem('qm_token', token);
  if (user) localStorage.setItem('qm_user', JSON.stringify(user));
}

function clearAuthSession() {
  localStorage.removeItem('qm_token');
  localStorage.removeItem('qm_user');
}

function logout() {
  clearAuthSession();
  showToast('You have been logged out safely.', 'info');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 600);
}

// Global API Fetch Helper
async function apiFetch(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
  const token = getAuthToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 401 && !url.includes('/auth/login') && !url.includes('/auth/register')) {
        // Token expired or invalid
        clearAuthSession();
        if (!window.location.pathname.endsWith('login.html') && !window.location.pathname.endsWith('index.html')) {
          showToast('Session expired. Please log in again.', 'error');
          setTimeout(() => { window.location.href = 'login.html'; }, 1000);
        }
      }
      throw new Error(data.error || `HTTP error ${response.status}`);
    }

    return data;
  } catch (error) {
    throw error;
  }
}

// Toast Notifications
function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const iconSvg = type === 'success'
    ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`
    : type === 'error'
    ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`
    : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;

  toast.innerHTML = `
    <span>${iconSvg}</span>
    <span style="flex-grow: 1;">${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// Dynamic Navbar Renderer
function renderNavbar() {
  const navContainer = document.querySelector('.navbar');
  if (!navContainer) return;

  const user = getCurrentUser();
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';

  const navHtml = `
    <div class="nav-container">
      <a href="index.html" class="brand-logo">
        <div class="brand-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
        </div>
        <span class="brand-text">QuizMaster</span>
        <span class="brand-badge">SaaS</span>
      </a>

      <ul class="nav-links" id="nav-links-menu">
        <li><a href="index.html" class="nav-link ${currentPath === 'index.html' ? 'active' : ''}">Home</a></li>
        <li><a href="index.html#categories" class="nav-link">Categories</a></li>
        <li><a href="leaderboard.html" class="nav-link ${currentPath === 'leaderboard.html' ? 'active' : ''}">Leaderboard</a></li>
        ${user && user.role === 'admin' ? `<li><a href="admin.html" class="nav-link ${currentPath === 'admin.html' ? 'active' : ''}">Admin Portal</a></li>` : ''}
      </ul>

      <div class="nav-actions">
        ${user ? `
          <div class="user-pill" id="user-menu-trigger" title="${user.email}">
            <div class="user-avatar">${user.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}</div>
            <span class="user-name">${user.full_name || 'Student'}</span>
            <span class="role-badge ${user.role}">${user.role}</span>
          </div>
          <button class="btn btn-secondary btn-sm" onclick="logout()" title="Logout">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          </button>
        ` : `
          <a href="login.html" class="btn btn-secondary btn-sm">Login</a>
          <a href="register.html" class="btn btn-primary btn-sm">Sign Up</a>
        `}
        <button class="mobile-menu-btn" id="mobile-toggle" aria-label="Toggle navigation">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>
      </div>
    </div>
  `;

  navContainer.innerHTML = navHtml;

  // Mobile menu listener
  const toggleBtn = document.getElementById('mobile-toggle');
  const navLinksMenu = document.getElementById('nav-links-menu');
  if (toggleBtn && navLinksMenu) {
    toggleBtn.addEventListener('click', () => {
      navLinksMenu.classList.toggle('open');
    });
  }
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  renderNavbar();
});
