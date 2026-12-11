// แผนผังช็อป IE แบบสด วาดด้วย SVG ตามผังจริง (img/layout.jpg)
// แถวบน: เครื่องกลึง 2 แถว แถวละ 6 · กลาง: ทางเดินหลักสีเหลือง · ล่าง: ห้องวัตถุดิบ + ตู้เชื่อม 6 ตู้
// เครื่องตามลำดับใน config: กลึงตัวที่ 1-6 แถวบน, 7-12 แถวล่าง, ตู้เชื่อมเรียงซ้ายไปขวา
// ดึงคิววันนี้ทุก 30 วินาที คลิกเครื่องไปหน้าจอง (/?book=<id>)
{
  const $ = (s) => document.querySelector(s);
  const t = L.t;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hh = (h) => String(h).padStart(2, '0') + ':00';
  const timeStr = (d) => d.toLocaleTimeString(t('locale'), { hour: '2-digit', minute: '2-digit' });
  const STS = ['free', 'booked', 'inuse', 'down'];
  let CFG = null, list = [], at = null;

  // ผังอาคาร (หน่วยใน viewBox): ผนัง x 10-990, y 10-440
  const ZL = { x: 10, y: 10, w: 640, h: 215 };   // โซนกลึง
  const WALK = { y: 225, h: 65 };                // ทางเดินหลัก
  const ZW = { x: 260, y: 290, w: 730, h: 150 }; // ตู้เชื่อม

  const icon = (type, x, y, w, h) => (ICON[type] || ICON.lathe).replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
  const txt = (x, y, s, cls = 'mz') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="middle">${esc(s)}</text>`;

  // เครื่อง 1 เครื่อง: กรอบสีตามสถานะ + ชื่อ + ไอคอน + คิวถัดไป
  function machine(m, x, y, w, h, now) {
    const { st, next } = machineStatus(m, list, now);
    const sub = st === 'down' ? t('bs_down') : next ? t('mNext', hh(next.hour)) : t('mNone');
    const label = `${L.mc(m)} · ${t('bs_' + st)} · ${sub}`;
    const welder = m.type === 'welder';
    const iw = welder ? 70 : 54, ih = iw * 44 / 64;
    const inner = `<rect class="tile" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>
      ${welder ? `<rect class="curtain" x="${x + 4}" y="${y + 4}" width="9" height="${h - 8}" rx="2"/>` : ''}
      ${txt(x + w / 2, y + 17, L.mc(m), 'mn')}
      ${icon(m.type, x + (w - iw) / 2, y + (welder ? 32 : 24), iw, ih)}
      ${txt(x + w / 2, y + h - 9, sub, 'ms')}
      <title>${esc(label)}</title>`;
    return st === 'down'
      ? `<g class="mp s-down" role="img" aria-label="${esc(label)}">${inner}</g>`
      : `<a class="mp s-${st}" href="./?book=${encodeURIComponent(m.id)}" aria-label="${esc(label)}">${inner}</a>`;
  }

  function render() {
    const now = new Date();
    $('#clock').textContent = t('clock', timeStr(now));
    if (!CFG) return;
    const lathes = CFG.machines.filter((m) => m.type !== 'welder');
    const welders = CFG.machines.filter((m) => m.type === 'welder');

    let s = `<svg class="floor" viewBox="0 -24 1100 498" role="group" aria-label="${esc(t('mapTitle'))}">
      <defs>
        <pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="14" fill="#f5ab28" opacity=".55"/></pattern>
        <pattern id="down" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="10" fill="#000000" opacity=".06"/></pattern>
      </defs>
      <rect class="wall" x="10" y="10" width="980" height="430" rx="4"/>
      <rect class="hatch" x="650" y="10" width="45" height="215"/>
      <line class="part" x1="850" y1="10" x2="850" y2="225"/><line class="part" x1="850" y1="125" x2="990" y2="125"/>
      <line class="part" x1="260" y1="290" x2="260" y2="440"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<rect class="cab" x="${703 + i * 23}" y="16" width="20" height="16" rx="2"/>`).join('')}
      ${txt(772, 48, t('z_tools'), 'mz sm')}
      ${txt(772, 125, t('z_wip1'))}${txt(772, 143, t('z_wip2'))}
      ${txt(920, 72, t('z_office'))}${txt(920, 180, t('z_goods'))}
      ${txt(135, 370, t('z_raw'))}
      <line class="dash" x1="${ZL.x + 6}" y1="118" x2="${ZL.x + ZL.w - 6}" y2="118"/>
      <rect class="walk" x="10" y="${WALK.y}" width="980" height="${WALK.h}"/>
      <rect class="hatch" x="10" y="${WALK.y}" width="44" height="${WALK.h}"/><rect class="hatch" x="946" y="${WALK.y}" width="44" height="${WALK.h}"/>
      <line class="edge" x1="10" y1="${WALK.y + 2}" x2="990" y2="${WALK.y + 2}"/><line class="edge" x1="10" y1="${WALK.y + WALK.h - 2}" x2="990" y2="${WALK.y + WALK.h - 2}"/>
      ${txt(500, WALK.y + WALK.h / 2 + 6, t('z_walk'), 'mz walk-t')}
      <path class="arrow" d="M120 257h50M120 257l12-9M120 257l12 9"/><path class="arrow" d="M880 257h-50M880 257l-12-9M880 257l-12 9"/>
      <rect class="door" x="984" y="${WALK.y + 8}" width="12" height="${WALK.h - 16}"/>
      ${txt(1045, WALK.y + 30, t('z_exit'), 'mz sm')}<path class="arrow" d="M1004 ${WALK.y + 42}h40l-8-6M1044 ${WALK.y + 42}l-8 6"/>
      ${txt(ZL.x + ZL.w / 2, -4, t('z_lathe'), 'mz zt')}${txt(ZW.x + ZW.w / 2, 466, t('z_weld'), 'mz zt')}`;

    // เครื่องกลึง 2 แถว แถวละ 6
    const cw = ZL.w / 6;
    lathes.forEach((m, i) => {
      const r = Math.floor(i / 6), c = i % 6;
      if (r > 1) return;
      s += machine(m, ZL.x + c * cw + 7, ZL.y + 8 + r * 107, cw - 14, 94, now);
    });
    // ตู้เชื่อม เรียงซ้ายไปขวา
    const bw = ZW.w / Math.max(welders.length, 6);
    welders.forEach((m, i) => {
      s += `<line class="part" x1="${ZW.x + i * bw}" y1="${ZW.y}" x2="${ZW.x + i * bw}" y2="${ZW.y + ZW.h}"/>`;
      s += machine(m, ZW.x + i * bw + 6, ZW.y + 8, bw - 12, ZW.h - 16, now);
    });
    s += '</svg>';
    $('#map').innerHTML = s;

    // คำอธิบายสี + จำนวนเครื่องแต่ละสถานะ
    const n = Object.fromEntries(STS.map((k) => [k, 0]));
    CFG.machines.forEach((m) => { n[machineStatus(m, list, now).st]++; });
    $('#legend').innerHTML = STS.map((k) => `<span><i class="sw s-${k}"></i><b>${esc(t('bs_' + k))}</b> ${n[k]}</span>`).join('')
      + `<span class="small">${esc(t('mapHint'))}</span>`;
    $('#upd').textContent = at ? t('bUpd', timeStr(at)) : '';
  }

  async function load() {
    try {
      CFG = await (await fetch('/api/config')).json();
      list = await (await fetch('/api/bookings?date=' + CFG.today)).json();
      at = new Date();
      render();
    } catch {
      $('#map').innerHTML = `<p>${esc(t('serverDown'))}</p>`;
    }
  }

  $('#lang').addEventListener('click', () => { L.toggle(); render(); });
  L.apply();
  load();
  setInterval(load, 30000);
}
