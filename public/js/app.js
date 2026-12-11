// หน้าเว็บ: เรียก API ของ server.js แล้ววาดหน้าจอ
// หน้าเว็บตรวจกติกาเบื้องต้นให้กดผิดไม่ได้ (Poka-Yoke) ส่วนเซิร์ฟเวอร์ตรวจซ้ำก่อนบันทึกเสมอ
// ข้อความทั้งหมดอยู่ใน js/i18n.js (เรียกผ่าน t)
{
  const $ = (s) => document.querySelector(s);
  const t = L.t;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmtD = (s) => { const d = pd(s); return t('days')[d.getDay()] + ' ' + d.getDate() + ' ' + t('months')[d.getMonth()]; };
  const hh = (h) => String(h).padStart(2, '0') + ':00';
  const isPast = (date, h) => { const s = pd(date); s.setHours(h, 0, 0, 0); return s <= new Date(); };
  const ACT = (b) => b.status === 'booked' || b.status === 'in';
  const ST = { booked: 'wait', in: 'ok', released: 'x', cancelled: 'x', wait: 'wait', expired: 'x' };
  const stTag = (b) => `<span class="tag ${ST[b.status]}">${esc(t('st_' + b.status, b.pos))}</span>`;
  const code = (id) => '#' + String(id).slice(-6).toUpperCase();
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  let CFG = null;
  const S = { date: null, machine: null, hour: null, day: [], week: {} };

  async function api(url, opt = {}) {
    const res = await fetch(url, { ...opt, headers: { 'Content-Type': 'application/json', ...(opt.headers || {}) }, body: opt.body ? JSON.stringify(opt.body) : undefined });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((data.errors || [t('genericErr')]).map(L.srv).join(', '));
    return data;
  }
  const M = (id) => { const m = CFG.machines.find((x) => x.id === id) || { id, name: id, type: 'lathe' }; return { ...m, name: L.mc(m) }; };
  let tt;
  const toast = (msg, bad) => { const el = $('#toast'); el.textContent = msg; el.className = 'toast show' + (bad ? ' bad' : ''); clearTimeout(tt); tt = setTimeout(() => { el.className = 'toast'; }, 3500); };

  // เอฟเฟกต์ตอนจองสำเร็จ (ปิดเองถ้าผู้ใช้ตั้งลดการเคลื่อนไหว)
  function celebrate() {
    if (!window.confetti || reduceMotion()) return;
    window.confetti({ particleCount: 140, spread: 75, startVelocity: 38, origin: { y: 0.6 }, colors: ['#f5ab28', '#ffc65c', '#3fbf7f', '#f1f1ef'], zIndex: 60, disableForReducedMotion: true });
  }
  // เสียงบี๊ปสั้น + สั่น ตอนเช็กอินสำเร็จ
  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain(), now = ctx.currentTime;
      o.type = 'sine';
      o.frequency.setValueAtTime(880, now);
      o.frequency.setValueAtTime(1320, now + 0.09);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.25, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      o.connect(g).connect(ctx.destination);
      o.start(now);
      o.stop(now + 0.24);
      o.onended = () => ctx.close();
    } catch { /* ไม่มีเสียงก็ไม่เป็นไร */ }
    try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch { /* ไม่รองรับ */ }
  }

  // ---------- แท็บจองคิว ----------
  const freeOn = (list, date, machine) => (machine && M(machine).down ? 0 : CFG.hours.filter((h) => !isPast(date, h) && !list.some((b) => ACT(b) && b.hour === h && (!machine || b.machine === machine))).length);
  const freeDay = (date) => { const list = S.week[date] || []; return CFG.machines.reduce((n, m) => n + freeOn(list, date, m.id), 0); };
  const isFull = () => S.hour != null && S.day.some((b) => ACT(b) && b.machine === S.machine && b.hour === S.hour);

  function renderForm() {
    $('#days').innerHTML = CFG.dates.map((d) => {
      const f = freeDay(d), dt = pd(d);
      return `<button type="button" class="day" aria-pressed="${d === S.date}" data-d="${d}"><span class="dn">${esc(d === CFG.today ? t('today') : t('days')[dt.getDay()])}</span><span class="dd">${dt.getDate()}</span><span class="df${f ? '' : ' none'}">${esc(f ? t('dayFree', f) : t('full'))}</span></button>`;
    }).join('');
    // แยกหมวด: เครื่องกลึง / ตู้เชื่อม
    const card = (m) => {
      const f = freeOn(S.day, S.date, m.id);
      return `<button type="button" class="mc" aria-pressed="${m.id === S.machine}" data-m="${esc(m.id)}">${ICON[m.type] || ICON.lathe}<span><b>${esc(L.mc(m))}</b><span>${esc(m.down ? t('bs_down') : f ? t('mcFree', f) : t('mcFull'))}</span></span></button>`;
    };
    $('#mcs').innerHTML = [['lathe', 'grp_lathe'], ['welder', 'grp_welder']].map(([ty, key]) => {
      const list = CFG.machines.filter((m) => (m.type === 'welder' ? 'welder' : 'lathe') === ty);
      return list.length ? `<div class="mgrp ${ty}"><span>${esc(t(key))}</span><em>${list.length}</em></div>` + list.map(card).join('') : '';
    }).join('');
    // ช่วงที่เต็มยังกดได้ เพื่อเข้าคิวรอ
    $('#slots').innerHTML = CFG.hours.map((h) => {
      const tk = S.day.find((b) => ACT(b) && b.machine === S.machine && b.hour === h), past = isPast(S.date, h);
      const nw = S.day.filter((b) => b.status === 'wait' && b.machine === S.machine && b.hour === h).length;
      const down = M(S.machine).down, lbl = down ? t('bs_down') : past ? t('slotPast') : tk ? t('slotWait', nw) : t('slotFree');
      return `<button type="button" class="slot${tk && !past ? ' full' : ''}" aria-pressed="${S.hour === h}" data-h="${h}" ${past || down ? 'disabled' : ''}><b>${hh(h)}</b><small>${esc(lbl)}</small></button>`;
    }).join('');

    const go = $('#go');
    go.disabled = S.hour == null;
    go.textContent = t(isFull() ? 'joinWait' : 'confirm');
  }

  async function loadDay() {
    const lists = await Promise.all(CFG.dates.map((d) => api('/api/bookings?date=' + d)));
    CFG.dates.forEach((d, i) => { S.week[d] = lists[i]; });
    S.day = S.week[S.date] || [];
    renderForm();
  }

  $('#f').addEventListener('click', (e) => {
    const b = e.target.closest('[data-d],[data-m],[data-h]');
    if (!b) return;
    if (b.dataset.d) { S.date = b.dataset.d; S.hour = null; S.day = S.week[S.date] || []; }
    if (b.dataset.m) { S.machine = b.dataset.m; S.hour = null; }
    if (b.dataset.h) S.hour = Number(b.dataset.h);
    renderForm();
  });

  const ticketHTML = (b, extra, more) => `<div class="ticket st-${b.status}">
      <div class="t-top"><span class="t-mc">${esc(M(b.machine).name)}</span>${stTag(b)}</div>
      <div class="t-time">${hh(b.hour)} – ${hh(b.hour + 1)}</div>
      <div class="t-date">${esc(fmtD(b.date))}${b.sid ? ' · ' + esc(b.name) : ''}${b.promoted ? ` · <span class="promo">${esc(t('fromWait'))}</span>` : ''}</div>
      <div class="t-foot"><span class="code">${code(b.id)}</span>${extra || ''}</div>${more || ''}
    </div>`;

  $('#go').addEventListener('click', async () => {
    const btn = $('#go'), full = isFull();
    btn.disabled = true; btn.textContent = t('sending');
    const body = { name: USER.name, sid: USER.sid, date: S.date, machine: S.machine, hour: S.hour };
    try {
      if (full) {
        const r = await api('/api/waitlist', { method: 'POST', body });
        toast(t('waitJoined', r.pos));
      } else {
        const r = await api('/api/bookings', { method: 'POST', body });
        const b = r.booking;
        $('#mbody').innerHTML = `<div class="t-mc">${esc(M(b.machine).name)}</div><div class="t-time">${hh(b.hour)} – ${hh(b.hour + 1)}</div><div class="t-date">${esc(fmtD(b.date))} · ${esc(b.name)}</div><div class="t-foot"><span class="code">${esc(t('qcode'))} ${code(b.id)}</span></div><div class="hint">${esc(t('hintArrive', M(b.machine).name, CFG.graceMin))}</div>`;
        $('#modal').hidden = false;
        $('#mclose').focus();
        celebrate();
      }
      S.hour = null;
    } catch (err) {
      toast(t('bookFail') + err.message, true);
    }
    await loadDay();
  });
  const closeModal = () => { $('#modal').hidden = true; };
  $('#mclose').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  // ---------- แท็บคิวของฉัน ----------
  const starsStatic = (n) => `<span class="stars-static" aria-label="${esc(t('star', n))}">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
  function mineExtra(b) {
    if (b.status === 'booked') return `<button class="ghost" data-cancel="${esc(b.id)}">${esc(t('cancelQ'))}</button>`;
    if (b.status === 'wait') return `<button class="ghost" data-cancel="${esc(b.id)}">${esc(t('leaveWait'))}</button>`;
    if (b.status === 'in' && b.rating) return starsStatic(b.rating);
    return '';
  }
  // ให้คะแนนได้หลังเช็กอินใช้เครื่องแล้ว
  const rateHTML = (b) => (b.status === 'in' && !b.rating
    ? `<div class="rate"><span class="small">${esc(t('rateQ'))}</span><div class="stars" role="group" aria-label="${esc(t('rateQ'))}">${[5, 4, 3, 2, 1].map((n) => `<button type="button" data-rate="${esc(b.id)}" data-s="${n}" aria-label="${esc(t('star', n))}">★</button>`).join('')}</div></div>`
    : '');
  async function loadMine() {
    const sid = $('#msid').value.trim();
    if (!/^\d{8}$/.test(sid)) { $('#mlist').innerHTML = `<p class="empty-state">${esc(t('mineEmpty'))}</p>`; return; }
    const list = (await api('/api/bookings?sid=' + sid)).sort((a, b) => (a.date + hh(a.hour)).localeCompare(b.date + hh(b.hour)));
    $('#mlist').innerHTML = list.length ? list.map((b) => ticketHTML(b, mineExtra(b), rateHTML(b))).join('') : `<p class="empty-state">${esc(t('mineNone'))}</p>`;
  }
  $('#msid').addEventListener('input', () => { $('#msid').value = $('#msid').value.replace(/\D/g, ''); loadMine(); });
  $('#mlist').addEventListener('click', async (e) => {
    const c = e.target.closest('[data-cancel]'), r = e.target.closest('[data-rate]');
    if (!c && !r) return;
    try {
      if (c) { await api('/api/bookings/' + c.dataset.cancel + '/cancel', { method: 'POST', body: { sid: $('#msid').value.trim() } }); toast(t('cancelled')); }
      else { await api('/api/bookings/' + r.dataset.rate + '/rate', { method: 'POST', body: { sid: $('#msid').value.trim(), stars: Number(r.dataset.s) } }); toast(t('rated')); }
    } catch (err) { toast(err.message, true); }
    loadMine(); loadDay();
  });

  // ---------- แท็บเช็กอิน ----------
  let CM = null;
  const renderCM = () => { $('#cmcs').innerHTML = CFG.machines.map((m) => `<button type="button" class="mc" aria-pressed="${m.id === CM}" data-cm="${esc(m.id)}">${ICON[m.type] || ICON.lathe}<span><b>${esc(L.mc(m))}</b></span></button>`).join(''); };
  $('#cmcs').addEventListener('click', (e) => { const b = e.target.closest('[data-cm]'); if (b) { CM = b.dataset.cm; renderCM(); } });
  $('#csid').addEventListener('input', () => { $('#csid').value = $('#csid').value.replace(/\D/g, ''); });
  $('#cgo').addEventListener('click', async () => {
    const res = $('#cres');
    try {
      await api('/api/checkin', { method: 'POST', body: { sid: $('#csid').value.trim(), machine: CM } });
      res.className = 'result show ok'; res.innerHTML = `<b>✓</b><span>${esc(t('checkOk', M(CM).name))}</span>`;
      beep();
    } catch (err) { res.className = 'result show bad'; res.innerHTML = `<b>!</b><span>${esc(err.message)}</span>`; }
    loadDay();
  });

  // ---------- แท็บเจ้าหน้าที่ ----------
  const staffHdr = () => ({ 'x-staff-pin': $('#pin').value });
  let CH = [];
  // กราฟ: การใช้งานแต่ละเครื่อง (ซ้อนตามสถานะ) และช่วงเวลาที่คนจองมากที่สุด
  function drawCharts(sum) {
    if (!window.Chart) return;
    CH.forEach((c) => c.destroy());
    const css = getComputedStyle(document.documentElement), v = (k) => css.getPropertyValue(k).trim();
    Chart.defaults.color = v('--mute');
    Chart.defaults.borderColor = v('--line');
    Chart.defaults.font.family = '"IBM Plex Sans Thai", system-ui, sans-serif';
    const base = { responsive: true, maintainAspectRatio: false, animation: reduceMotion() ? false : undefined };
    const ms = sum.machines, top = Math.max(...sum.hours.map((h) => h.n));
    CH = [
      new Chart($('#chMc'), {
        type: 'bar',
        data: {
          labels: ms.map((m) => (m.avg != null ? [M(m.id).name, '★ ' + m.avg] : M(m.id).name)),
          datasets: [
            { label: t('chUsed'), data: ms.map((m) => m.used), backgroundColor: v('--ok'), borderRadius: 4 },
            { label: t('chNoshow'), data: ms.map((m) => m.released), backgroundColor: v('--bad'), borderRadius: 4 },
            { label: t('chUpcoming'), data: ms.map((m) => m.booked), backgroundColor: v('--acc'), borderRadius: 4 },
          ],
        },
        options: { ...base, plugins: { legend: { labels: { boxWidth: 12 } } }, scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, beginAtZero: true, ticks: { precision: 0 } } } },
      }),
      new Chart($('#chHr'), {
        type: 'bar',
        data: {
          labels: sum.hours.map((h) => hh(h.hour)),
          datasets: [{ label: t('chBookings'), data: sum.hours.map((h) => h.n), backgroundColor: sum.hours.map((h) => (top && h.n === top ? v('--acc') : v('--panel2'))), borderRadius: 6 }],
        },
        options: { ...base, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { beginAtZero: true, ticks: { precision: 0 } } } },
      }),
    ];
  }
  async function loadStaff() {
    if (!$('#pin').value) return;
    try {
      const [list, sum] = await Promise.all([
        api('/api/staff/bookings?date=' + $('#sdate').value, { headers: staffHdr() }),
        api('/api/staff/summary', { headers: staffHdr() }),
      ]);
      const tile = (n, k, cls = '') => `<div class="stat ${cls}"><b>${n}</b><span class="small">${esc(t(k))}</span></div>`;
      const rt = sum.rating.avg != null ? `<div class="stat"><b>${sum.rating.avg}<small class="star"> ★</small></b><span class="small">${esc(t('stRating'))} · ${esc(t('ratingsN', sum.rating.n))}</span></div>` : `<div class="stat"><b>–</b><span class="small">${esc(t('noRating'))}</span></div>`;
      $('#sstats').innerHTML = tile(sum.total, 'stTotal') + tile(sum.waiting, 'stWaiting') + tile(sum.used, 'stUsed', 'hl') + tile(sum.released, 'stReleased') + tile(sum.cancelled, 'stCancelled') + tile(sum.waitlist, 'stWaitlist') + rt;
      drawCharts(sum);
      $('#slist').innerHTML = list.length ? `<table><thead><tr><th>${esc(t('thTime'))}</th><th>${esc(t('thMc'))}</th><th>${esc(t('thName'))}</th><th>${esc(t('thSid'))}</th><th>${esc(t('thStatus'))}</th><th>${esc(t('thRating'))}</th><th></th></tr></thead><tbody>${list.map((b) => `<tr><td>${hh(b.hour)}</td><td>${esc(M(b.machine).name)}</td><td>${esc(b.name)}</td><td>${esc(b.sid)}</td><td>${stTag(b)}</td><td>${b.rating ? starsStatic(b.rating) : ''}</td><td>${ACT(b) ? `<button class="ghost" data-staff="${esc(b.id)}">${esc(t('staffCancel'))}</button>` : ''}</td></tr>`).join('')}</tbody></table>` : `<p class="small">${esc(t('noBookings'))}</p>`;
    } catch (err) { $('#slist').innerHTML = `<p class="small" style="color:var(--bad)">${esc(err.message)}</p>`; $('#sstats').innerHTML = ''; }
  }
  $('#sgo').addEventListener('click', loadStaff);
  $('#pin').addEventListener('keydown', (e) => { if (e.key === 'Enter') loadStaff(); });
  $('#sdate').addEventListener('input', loadStaff);
  $('#slist').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-staff]');
    if (!b) return;
    try { await api('/api/staff/bookings/' + b.dataset.staff + '/cancel', { method: 'POST', headers: staffHdr() }); toast(t('cancelled')); }
    catch (err) { toast(err.message, true); }
    loadStaff(); loadDay();
  });

  // ---------- สลับแท็บ ----------
  const tabs = [...document.querySelectorAll('[role=tab]')];
  function openTab(tab) {
    tabs.forEach((x) => x.setAttribute('aria-selected', x.dataset.t === tab));
    for (const p of ['book', 'mine', 'check', 'staff']) $('#p-' + p).hidden = p !== tab;
    if (tab === 'mine') loadMine();
    window.scrollTo({ top: 0 });
  }
  tabs.forEach((x) => x.addEventListener('click', () => openTab(x.dataset.t)));

  // ---------- เข้าสู่ระบบ ----------
  // นิสิต: เก็บชื่อ/รหัสใน localStorage · เจ้าหน้าที่: เก็บ PIN ใน sessionStorage (หายเมื่อปิดเบราว์เซอร์)
  const UK = 'mq-user', PK = 'mq-staff-pin';
  const get = (st, k) => { try { return st.getItem(k); } catch { return null; } };
  const set = (st, k, v) => { try { v == null ? st.removeItem(k) : st.setItem(k, v); } catch { /* ไม่มีที่เก็บก็ใช้ต่อได้ */ } };
  let USER = null, QR = false;
  try { USER = JSON.parse(get(localStorage, UK)); } catch { USER = null; }
  if (get(sessionStorage, PK)) USER = { role: 'staff', pin: get(sessionStorage, PK) };
  const okName = (s) => s.trim().split(/\s+/).filter(Boolean).length >= 2;
  const lerr = (msg) => { const r = $('#lres'); r.className = msg ? 'result show bad' : 'result'; r.innerHTML = msg ? `<b>!</b><span>${esc(msg)}</span>` : ''; };

  function enter() {
    const staff = USER.role === 'staff';
    $('#p-login').hidden = true;
    $('#tabs').hidden = $('#who').hidden = false;
    tabs.forEach((x) => { x.hidden = staff ? x.dataset.t !== 'staff' : x.dataset.t === 'staff'; });
    $('#whoname').textContent = staff ? t('staff') : USER.name;
    if (staff) {
      $('#pin').value = USER.pin;
      $('#pin').closest('.field').hidden = true;
      openTab('staff');
      loadStaff();
      return;
    }
    $('#msid').value = $('#csid').value = USER.sid;
    ['#msid', '#csid'].forEach((k) => { $(k).readOnly = true; });
    renderForm();
    openTab(QR ? 'check' : 'book');
  }

  $('#lseg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-lm]');
    if (!b) return;
    $('#lseg').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    $('#lstu').hidden = b.dataset.lm !== 'student';
    $('#lstf').hidden = b.dataset.lm !== 'staff';
    lerr('');
    (b.dataset.lm === 'staff' ? $('#lpin') : $('#lnm')).focus();
  });
  ['#lnm', '#lsid'].forEach((k) => $(k).addEventListener('input', () => {
    $('#lsid').value = $('#lsid').value.replace(/\D/g, '');
    $('#lsidc').textContent = $('#lsid').value.length + '/8';
    const v = $(k).value, ok = k === '#lnm' ? okName(v) : /^\d{8}$/.test(v);
    $(k).className = v ? (ok ? 'good' : 'bad') : '';
  }));
  $('#lstu').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#lnm').value.trim().replace(/\s+/g, ' '), sid = $('#lsid').value.trim();
    const err = !okName(name) ? t('errName') : !/^\d{8}$/.test(sid) ? t('errSid') : '';
    if (err) return lerr(err);
    USER = { role: 'student', name, sid };
    set(localStorage, UK, JSON.stringify(USER));
    enter();
  });
  $('#lstf').addEventListener('submit', async (e) => {
    e.preventDefault();
    const pin = $('#lpin').value, btn = $('#lstf .go');
    if (!pin) return lerr(t('errPin'));
    btn.disabled = true;
    try { await api('/api/staff/summary', { headers: { 'x-staff-pin': pin } }); }
    catch (err) { btn.disabled = false; return lerr(err.message); }
    btn.disabled = false;
    USER = { role: 'staff', pin };
    set(sessionStorage, PK, pin);
    enter();
  });
  $('#logout').addEventListener('click', () => { set(localStorage, UK, null); set(sessionStorage, PK, null); location.reload(); });

  // ---------- ภาษา ----------
  const tick = () => { $('#clock').textContent = t('clock', new Date().toLocaleString(t('locale'), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })); };
  function renderText() {
    tick();
    if (!CFG) return;
    $('#checkp').textContent = t('checkP', CFG.earlyMin, CFG.graceMin);
    if (USER && USER.role === 'staff') $('#whoname').textContent = t('staff');
  }
  $('#lang').addEventListener('click', () => {
    L.toggle();
    renderText();
    lerr('');
    if (!CFG) return;
    renderForm(); renderCM();
    if (!$('#p-mine').hidden) loadMine();
    if (!$('#p-staff').hidden) loadStaff();
  });

  // ---------- เริ่มต้น ----------
  L.apply();
  tick();
  (async () => {
    try { CFG = await api('/api/config'); }
    catch (err) { document.querySelector('main').innerHTML = `<p class="panel narrow" style="margin-top:40px">${esc(t('serverDown'))}</p>`; return; }
    // ถ้าวันนี้ไม่มีช่วงว่างแล้ว เริ่มที่พรุ่งนี้
    S.date = CFG.dates.find((d) => CFG.hours.some((h) => !isPast(d, h))) || CFG.dates[0];
    S.machine = CM = CFG.machines[0].id;
    $('#sdate').value = CFG.today;
    renderText();
    // ลิงก์จาก QR ที่เครื่อง เช่น http://.../?checkin=L1
    const qr = new URLSearchParams(location.search).get('checkin');
    if (qr && CFG.machines.some((m) => m.id === qr)) { CM = qr; QR = true; }
    // ลิงก์จากแผนผัง เช่น /?book=L05 เลือกเครื่องนั้นในหน้าจองให้เลย
    const bk = new URLSearchParams(location.search).get('book');
    if (bk && CFG.machines.some((m) => m.id === bk && !m.down)) S.machine = bk;
    renderCM();
    if (USER && (USER.role === 'staff' ? USER.pin : okName(USER.name || '') && /^\d{8}$/.test(USER.sid || ''))) enter();
    else { USER = null; $('#p-login').hidden = false; }
    setInterval(() => { tick(); loadDay(); }, 30000);
    await loadDay();
  })();
}
