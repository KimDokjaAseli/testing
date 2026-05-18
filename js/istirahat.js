// ===== ISTIRAHAT PAGE =====
if (!api.requireAuth()) throw new Error('unauth');
initSidebar();

let timerSec = 0, timerInterval = null;
const display = document.getElementById('timerDisplay');

document.getElementById('btnStart').addEventListener('click', () => {
  if (timerInterval) return;
  timerInterval = setInterval(() => { timerSec++; display.textContent = timerStr(timerSec); }, 1000);
  document.getElementById('btnStart').disabled = true;
  document.getElementById('btnStop').disabled = false;
});

document.getElementById('btnStop').addEventListener('click', async () => {
  clearInterval(timerInterval); timerInterval = null;
  if (timerSec < 5) { showAlert('Durasi terlalu singkat'); return; }
  const res = await api.post('/istirahat', { durasi: timerSec, tanggal: today() });
  if (res.ok) {
    showAlert(`✅ Istirahat ${formatDurasi(timerSec)} disimpan!`, 'success');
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

document.getElementById('tanggalManual').value = today();

document.getElementById('istirahatForm').addEventListener('submit', async e => {
  e.preventDefault();
  const menit = parseInt(document.getElementById('durasiManual').value);
  const res = await api.post('/istirahat', { durasi: menit * 60, tanggal: document.getElementById('tanggalManual').value });
  if (res.ok) {
    showAlert('✅ Istirahat disimpan!', 'success');
    e.target.reset();
    document.getElementById('tanggalManual').value = today();
    loadRiwayat();
  } else showAlert(res.data.message || 'Gagal menyimpan');
});

async function hapus(id) {
  if (!confirm('Hapus sesi ini?')) return;
  const res = await api.del(`/istirahat/${id}`);
  if (res.ok) { showAlert('Dihapus', 'success'); loadRiwayat(); }
}

async function loadRiwayat() {
  const res = await api.get(`/istirahat/tanggal/${today()}`);
  const el = document.getElementById('riwayatIstirahat');
  const totalEl = document.getElementById('totalIstirahat');
  if (!res.ok || !res.data.data) { el.innerHTML = '<p class="empty-state">Belum ada sesi istirahat hari ini.</p>'; return; }
  const { list, total_durasi } = res.data.data;
  totalEl.textContent = formatJam(total_durasi || 0);
  if (!list || list.length === 0) { el.innerHTML = '<p class="empty-state">Belum ada sesi istirahat hari ini.</p>'; return; }
  el.innerHTML = list.map(i => `
    <div class="riwayat-item">
      <div class="riwayat-info">
        <div class="riwayat-title">😴 Istirahat — ${i.tanggal}</div>
        <div class="riwayat-sub">⏱ ${formatDurasi(i.durasi)}</div>
      </div>
      <button class="btn-icon" onclick="hapus(${i.id_istirahat})">🗑️</button>
    </div>
  `).join('');
}

loadRiwayat();
