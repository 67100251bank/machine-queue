// บอร์ดสถานะเครื่องจักร: การ์ดใหญ่ 1 ใบต่อเครื่อง ดึงคิววันนี้จาก /api/bookings ทุก 30 วินาที
// สถานะคำนวณใน js/status.js
{
  const $ = (s) => document.querySelector(s);
  const t = L.t;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hh = (h) => String(h).padStart(2, '0') + ':00';
  const timeStr = (d) => d.toLocaleTimeString(t('locale'), { hour: '2-digit', minute: '2-digit' });
  let CFG = null, list = [], at = null;

  function render() {
    const now = new Date(), h = now.getHours();
    $('#clock').textContent = timeStr(now);
    if (!CFG) return;
    $('#grid').innerHTML = CFG.machines.map((m) => {
      const { st, cur, next } = machineStatus(m, list, now);
      const end = new Date(now); end.setHours(h + 1, 0, 0, 0);
      const left = Math.max(1, Math.ceil((end - now) / 60000));
      const who = cur
        ? `<b>${esc(cur.name)}</b><span>${esc(cur.status === 'in' ? t('bLeft', left) : t('bWaitIn') + ' · ' + t('bLeft', left))}</span>`
        : '<b>–</b>';
      const nx = next ? `<b>${hh(next.hour)}</b><span>${esc(next.name)}</span>` : `<span>${esc(t('bNone'))}</span>`;
      return `<article class="bcard s-${st}">
        <div class="bhead"><h2>${esc(L.mc(m))}</h2><span class="bid">${esc(m.id)}</span></div>
        <div class="bstatus">${esc(t('bs_' + st))}</div>
        <div class="brow2"><span class="small">${esc(t('bNow'))}</span><div class="bval">${who}</div></div>
        <div class="brow2"><span class="small">${esc(t('bNext'))}</span><div class="bval">${nx}</div></div>
      </article>`;
    }).join('');
    $('#upd').textContent = at ? t('bUpd', timeStr(at)) : '';
    fit();
  }

  // จำนวนคอลัมน์ที่ทำให้การ์ดใหญ่ที่สุดเต็มจอ (4 เครื่อง = 2x2, 18 เครื่อง = 6x3)
  function fit() {
    const g = $('#grid'), n = CFG.machines.length, W = g.clientWidth, H = g.clientHeight || innerHeight;
    let best = 1, size = 0;
    for (let c = 1; c <= n; c++) {
      const s = Math.min(W / c, (H / Math.ceil(n / c)) * 1.2);
      if (s > size) { size = s; best = c; }
    }
    g.style.setProperty('--cols', best);
  }
  addEventListener('resize', () => CFG && fit());

  async function load() {
    try {
      CFG = await (await fetch('/api/config')).json(); // ดึงทุกรอบ: วันเปลี่ยนตอนเที่ยงคืน และสถานะปิดซ่อม
      list = await (await fetch('/api/bookings?date=' + CFG.today)).json();
      at = new Date();
      render();
    } catch {
      $('#grid').innerHTML = `<p class="panel">${esc(t('serverDown'))}</p>`;
    }
  }

  $('#lang').addEventListener('click', () => { L.toggle(); render(); });
  $('#fs').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  });
  L.apply();
  load();
  setInterval(load, 30000);
  setInterval(render, 1000 * 15); // นับเวลาที่เหลือระหว่างรอรอบดึงข้อมูล
}
