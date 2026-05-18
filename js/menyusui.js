// ===== MENYUSUI PAGE =====
if (!api.requireAuth()) throw new Error('unauth');
initSidebar();

let timerSec = 0, timerInterval = null, activeSisi = 'kiri';
const display = document.getElementById('timerDisplay');

// Sisi selector
document.querySelectorAll('.sisi-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sisi-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeSisi = btn.dataset.sisi;
  });
});

document.getElementById('btnStart').addEventListener('click', () => {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    timerSec++;
    display.textContent = timerStr(timerSec);
  }, 1000);
  document.getElementById('btnStart').disabled = true;
  document.getElementById('btnStop').disabled = false;
});

document.getElementById('btnStop').addEventListener('click', async () => {
  clearInterval(timerInterval); timerInterval = null;
  if (timerSec < 5) { showAlert('Durasi terlalu singkat'); return; }
  const now = new Date();
  const res = await api.post('/menyusui', {
    sisi: activeSisi,
    durasi: timerSec,
    waktu: now.toTimeString().slice(0, 5),
    tanggal: today(),
  });
  if (res.ok) {
    showAlert(`✅ Sesi menyusui ${formatDurasi(timerSec)} disimpan!`, 'success');
    timerSec = 0; display.textContent = '00:00:00';
    document.getElementById('btnStart').disabled = false;
    document.getElementById('btnStop').disabled = true;
    loadRiwayat();
  } else showAlert(res.data.message || 'Gagal menyimpan');
});

document.getElementById('btnReset').addEventListener('click', () => {
  clearInterval(timerInterval); timerInterval = null;
  timerSec = 0; display.textContent = '00:00:00';
  document.getElementById('btnStart').disabled = false;
  document.getElementById('btnStop').disabled = true;
});

// Set defaults for manual
document.getElementById('waktuManual').value = nowTime();
document.getElementById('tanggalManual').value = today();

// Manual form
document.getElementById('menyusuiForm').addEventListener('submit', async e => {
  e.preventDefault();
  const durMenit = parseInt(document.getElementById('durasiManual').value);
  const res = await api.post('/menyusui', {
    sisi: document.getElementById('sisiManual').value,
    durasi: durMenit * 60,
    waktu: document.getElementById('waktuManual').value,
    tanggal: document.getElementById('tanggalManual').value,
  });
  if (res.ok) {
    showAlert('✅ Sesi menyusui disimpan!', 'success');
    e.target.reset();
    document.getElementById('waktuManual').value = nowTime();
    document.getElementById('tanggalManual').value = today();
    loadRiwayat();
  } else showAlert(res.data.message || 'Gagal menyimpan');
});

function sisiIcon(s) {
  return s === 'kiri' ? '👈' : s === 'kanan' ? '👉' : '🤱';
}

async function loadRiwayat() {
  const res = await api.get(`/menyusui/tanggal/${today()}`);
  const el = document.getElementById('riwayatMenyusui');
  if (!res.ok || !res.data.data || res.data.data.length === 0) {
    el.innerHTML = '<p class="empty-state">Belum ada sesi menyusui hari ini.</p>'; return;
  }
  el.innerHTML = res.data.data.map(m => `
    <div class="riwayat-item">
      <div class="riwayat-info">
        <div class="riwayat-title">${sisiIcon(m.sisi)} Sisi ${m.sisi} — ${m.waktu}</div>
        <div class="riwayat-sub">⏱ ${formatDurasi(m.durasi)}</div>
      </div>
      <button class="btn-icon" onclick="hapus(${m.id_menyusui})">🗑️</button>
    </div>
  `).join('');
}

async function hapus(id) {
  if (!confirm('Hapus sesi ini?')) return;
  const res = await api.del(`/menyusui/${id}`);
  if (res.ok) { showAlert('Dihapus', 'success'); loadRiwayat(); }
}

loadRiwayat();
