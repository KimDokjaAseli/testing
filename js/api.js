// ===== API HELPER =====
const API_BASE = 'http://localhost:8080/api';

const api = {
  getToken() { return localStorage.getItem('momcare_token'); },
  getUser()  { return JSON.parse(localStorage.getItem('momcare_user') || 'null'); },
  setAuth(token, user) {
    localStorage.setItem('momcare_token', token);
    localStorage.setItem('momcare_user', JSON.stringify(user));
  },
  clearAuth() {
    localStorage.removeItem('momcare_token');
    localStorage.removeItem('momcare_user');
  },
  requireAuth() {
    if (!this.getToken()) { window.location.href = 'index.html'; return false; }
    return true;
  },

  async request(method, path, body = null) {
    const headers = { 'Content-Type': 'application/json' };
    const token = this.getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const opts = { method, headers };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(API_BASE + path, opts);
    const data = await res.json();
    if (res.status === 401) { this.clearAuth(); window.location.href = 'index.html'; }
    return { ok: res.ok, status: res.status, data };
  },

  get(path)         { return this.request('GET', path); },
  post(path, body)  { return this.request('POST', path, body); },
  put(path, body)   { return this.request('PUT', path, body); },
  patch(path, body) { return this.request('PATCH', path, body); },
  del(path)         { return this.request('DELETE', path); },
};

// ===== UI HELPERS =====
function showAlert(msg, type = 'error') {
  const el = document.getElementById('alertBox');
  if (!el) return;
  el.className = `alert alert-${type}`;
  el.textContent = msg;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 4000);
}

function setLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  const text = btn.querySelector('.btn-text');
  const loader = btn.querySelector('.btn-loader');
  btn.disabled = loading;
  if (text) text.classList.toggle('hidden', loading);
  if (loader) loader.classList.toggle('hidden', !loading);
}

function formatDurasi(detik) {
  const h = Math.floor(detik / 3600);
  const m = Math.floor((detik % 3600) / 60);
  const s = detik % 60;
  if (h > 0) return `${h} jam ${m} menit`;
  if (m > 0) return `${m} menit ${s} detik`;
  return `${s} detik`;
}

function formatJam(detik) {
  const h = Math.floor(detik / 3600);
  const m = Math.floor((detik % 3600) / 60);
  return `${h} jam ${m} menit`;
}

function today() {
  return new Date().toISOString().split('T')[0];
}

function nowTime() {
  return new Date().toTimeString().slice(0, 5);
}

function padTwo(n) {
  return String(n).padStart(2, '0');
}

function timerStr(sec) {
  return `${padTwo(Math.floor(sec/3600))}:${padTwo(Math.floor((sec%3600)/60))}:${padTwo(sec%60)}`;
}

// ===== SIDEBAR =====
function initSidebar() {
  const hamburger = document.getElementById('hamburger');
  const sidebar = document.getElementById('sidebar');
  if (hamburger && sidebar) {
    hamburger.addEventListener('click', () => sidebar.classList.toggle('open'));
    document.addEventListener('click', e => {
      if (!sidebar.contains(e.target) && e.target !== hamburger) sidebar.classList.remove('open');
    });
  }
  // Show username
  const user = api.getUser();
  const el = document.getElementById('userName');
  if (el && user) el.textContent = user.nama || user.email;

  // Logout
  ['logoutBtn','logoutBtnMain'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', () => {
      api.clearAuth();
      window.location.href = 'index.html';
    });
  });
}
