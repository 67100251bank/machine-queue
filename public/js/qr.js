// หน้าพิมพ์ QR ประจำเครื่อง ใช้ข้อความจาก js/i18n.js
{
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let machines = [];

  function render() {
    const base = ($('#base').value.trim() || location.origin).replace(/\/+$/, '');
    // QR หน้าแรก (หน้าเข้าสู่ระบบ) อยู่ใบแรก
    const home = base + '/', hq = qrcode(0, 'M'); hq.addData(home); hq.make();
    const homeCard = `<div class="qr-card qr-home">
        <div class="qr-mc">${esc(L.t('qrHome'))}</div>
        <div class="qr-id">${esc(L.t('qrHomeSub'))}</div>
        <div class="qr-img">${hq.createSvgTag({ cellSize: 8, margin: 2, scalable: true, alt: home })}</div>
        <div class="qr-scan">${esc(L.t('qrHomeScan'))}</div>
        <div class="qr-url">${esc(home)}</div>
      </div>`;
    $('#grid').innerHTML = homeCard + machines.map((m) => {
      const url = base + '/?checkin=' + encodeURIComponent(m.id);
      const q = qrcode(0, 'M');
      q.addData(url);
      q.make();
      return `<div class="qr-card">
        <div class="qr-mc">${esc(L.mc(m))}</div>
        <div class="qr-id">${esc(m.id)}</div>
        <div class="qr-img">${q.createSvgTag({ cellSize: 8, margin: 2, scalable: true, alt: url })}</div>
        <div class="qr-scan">${esc(L.t('qrScan'))}</div>
        <div class="qr-url">${esc(url)}</div>
      </div>`;
    }).join('');
  }

  $('#base').value = location.origin;
  $('#base').addEventListener('input', render);
  $('#print').addEventListener('click', () => window.print());
  $('#lang').addEventListener('click', () => { L.toggle(); render(); });
  L.apply();
  fetch('/api/config').then((r) => r.json()).then((c) => { machines = c.machines; render(); })
    .catch(() => { $('#grid').innerHTML = `<p class="panel">${esc(L.t('serverDown'))}</p>`; });
}
