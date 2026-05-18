// ===== KONDISI PAGE =====
if (!api.requireAuth()) throw new Error('unauth');
initSidebar();

// Set default date
document.getElementById('tanggal').value = today();

const labelMap = {
  nyeri:    { ringan:'😊 Ringan', sedang:'😐 Sedang', berat:'😣 Berat' },
  perdarahan:{ normal:'🟢 Normal', banyak:'🔴 Banyak', tidak_ada:'⚪ Tidak Ada' },
  kondisi_luka:{ baik:'🟢 Baik', bengkak:'🟡 Bengkak', bernanah:'🔴 Bernanah' },
  emosional:{ baik:'😊 Baik', cemas:'😟 Cemas', sedih:'😢 Sedih', depresi:'😰 Depresi' },
};

function badgeCls(val) {
  if (['berat','banyak','bernanah','depresi'].includes(val)) return 'badge-red';
  if (['sedang','bengkak','cemas','sedih'].includes(val)) return 'badge-yellow';
  return 'badge-green';
}

function renderRiwayat(list) {
  const el = document.getElementById('riwayatList');
  if (!list || list.length === 0) {
    el.innerHTML = `<p class="empty-state">Belum ada riwayat kondisi.</p>`; return;
  }
  el.innerHTML = list.map(k => `
    <div class="riwayat-item">
      <div class="riwayat-info">
        <div class="riwayat-title">📅 ${k.tanggal} — Suhu: ${k.suhu}°C</div>
        <div class="riwayat-sub" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
          <span class="badge ${badgeCls(k.nyeri)}">${labelMap.nyeri[k.nyeri]||k.nyeri}</span>
          <span class="badge ${badgeCls(k.perdarahan)}">${labelMap.perdarahan[k.perdarahan]||k.perdarahan}</span>
          <span class="badge ${badgeCls(k.kondisi_luka)}">${labelMap.kondisi_luka[k.kondisi_luka]||k.kondisi_luka}</span>
          <span class="badge ${badgeCls(k.emosional)}">${labelMap.emosional[k.emosional]||k.emosional}</span>
        </div>
        ${k.catatan ? `<div style="margin-top:6px;font-size:12px;color:var(--gray-400)">📝 ${k.catatan}</div>` : ''}
      </div>
      <button class="btn-icon" onclick="hapusKondisi(${k.id_kondisi})" title="Hapus">🗑️</button>
    </div>
  `).join('');
}

async function loadRiwayat() {
  const res = await api.get('/kondisi');
  if (res.ok) renderRiwayat(res.data.data);
}

async function hapusKondisi(id) {
  if (!confirm('Hapus data kondisi ini?')) return;
  const res = await api.del(`/kondisi/${id}`);
  if (res.ok) { showAlert('Data dihapus', 'success'); loadRiwayat(); }
  else showAlert(res.data.message);
}

document.getElementById('kondisiForm').addEventListener('submit', async e => {
  e.preventDefault();
  setLoading('submitBtn', true);
  const res = await api.post('/kondisi', {
    nyeri: document.getElementById('nyeri').value,
    perdarahan: document.getElementById('perdarahan').value,
    suhu: parseFloat(document.getElementById('suhu').value),
    kondisi_luka: document.getElementById('kondisiLuka').value,
    emosional: document.getElementById('emosional').value,
    catatan: document.getElementById('catatan').value,
    tanggal: document.getElementById('tanggal').value,
  });
  setLoading('submitBtn', false);
  if (res.ok) {
    showAlert('Kondisi berhasil disimpan! 💕', 'success');
    e.target.reset();
    document.getElementById('tanggal').value = today();
    loadRiwayat();
  } else {
    showAlert(res.data.message || 'Gagal menyimpan');
  }
});

loadRiwayat();
