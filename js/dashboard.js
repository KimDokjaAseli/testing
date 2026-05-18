// ===== DASHBOARD =====
if (!api.requireAuth()) throw new Error('unauth');
initSidebar();

const badgeMap = {
  nyeri:    { ringan:'badge-green', sedang:'badge-yellow', berat:'badge-red' },
  perdarahan:{ normal:'badge-green', banyak:'badge-red', tidak_ada:'badge-green' },
  luka:     { baik:'badge-green', bengkak:'badge-yellow', bernanah:'badge-red' },
  emosional:{ baik:'badge-green', cemas:'badge-yellow', sedih:'badge-yellow', depresi:'badge-red' },
};

function getBadge(type, val) {
  const cls = (badgeMap[type] || {})[val] || 'badge-green';
  return `<span class="badge ${cls}">${val}</span>`;
}

async function loadDashboard() {
  const res = await api.get('/dashboard');
  if (!res.ok) return;
  const d = res.data.data;

  document.getElementById('greetName').textContent = api.getUser()?.nama?.split(' ')[0] || 'Bunda';
  document.getElementById('hariNifas').textContent = d.hari_nifas;
  document.getElementById('statHari').textContent = `${d.hari_nifas} hari`;
  document.getElementById('statMenyusui').textContent = `${d.jumlah_menyusui} sesi`;
  document.getElementById('statIstirahat').textContent = formatJam(d.total_istirahat);

  // Kondisi status
  const k = d.kondisi_terbaru;
  document.getElementById('statKondisi').textContent = k ? k.emosional : 'Belum dicatat';

  // Warning
  if (d.has_warning && d.warning_messages.length > 0) {
    const banner = document.getElementById('warningBanner');
    document.getElementById('warningText').innerHTML =
      `<strong>Perhatian!</strong> ` + d.warning_messages.join(' | ');
    banner.classList.remove('hidden');
  }

  // Kondisi card
  const card = document.getElementById('kondisiCard');
  if (k) {
    card.innerHTML = `
      <div class="kondisi-grid">
        <div class="kondisi-item"><div class="kondisi-item-label">Nyeri</div><div class="kondisi-item-val">${getBadge('nyeri', k.nyeri)}</div></div>
        <div class="kondisi-item"><div class="kondisi-item-label">Perdarahan</div><div class="kondisi-item-val">${getBadge('perdarahan', k.perdarahan)}</div></div>
        <div class="kondisi-item"><div class="kondisi-item-label">Suhu</div><div class="kondisi-item-val">${k.suhu}°C</div></div>
        <div class="kondisi-item"><div class="kondisi-item-label">Luka</div><div class="kondisi-item-val">${getBadge('luka', k.kondisi_luka)}</div></div>
        <div class="kondisi-item"><div class="kondisi-item-label">Emosional</div><div class="kondisi-item-val">${getBadge('emosional', k.emosional)}</div></div>
        <div class="kondisi-item"><div class="kondisi-item-label">Tanggal</div><div class="kondisi-item-val">${k.tanggal}</div></div>
      </div>
      ${k.catatan ? `<p style="margin-top:12px;font-size:13px;color:var(--gray-600)">📝 ${k.catatan}</p>` : ''}
    `;
  } else {
    card.innerHTML = `<p class="empty-state">Belum ada data kondisi. <a href="kondisi.html" class="link-pink">Catat sekarang →</a></p>`;
  }
}

loadDashboard();
