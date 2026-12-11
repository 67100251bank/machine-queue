// เซิร์ฟเวอร์หลัก: ให้บริการหน้าเว็บ (public/) และ API (/api/...)
const express = require('express');
const path = require('path');
const C = require('./src/config');
const store = require('./src/store');
const R = require('./src/rules');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// โหลดข้อมูล + ปล่อยคิวที่หมดเวลา ก่อนตอบทุกคำขอ API
function db() {
  const list = store.load();
  if (R.sweep(list, new Date())) store.save(list);
  return list;
}
const machineName = (id) => (C.MACHINES.find((m) => m.id === id) || {}).name || id;
const newId = () => 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
// ลำดับในคิวรอของช่วงนั้น (1 = คนถัดไป)
const waitPos = (all, b) => (b.status === 'wait' ? all.filter((x) => x.status === 'wait' && R.sameSlot(x, b)).indexOf(b) + 1 : undefined);

// ค่าตั้งต้นที่หน้าเว็บต้องใช้
app.get('/api/config', (req, res) => {
  const now = new Date();
  res.json({
    machines: C.MACHINES, hours: C.HOURS, maxHours: C.MAX_HOURS_PER_DAY,
    graceMin: C.GRACE_MIN, earlyMin: C.EARLY_MIN,
    dates: R.bookableDates(now), today: R.ymd(now), now: now.toISOString(),
  });
});

// รายการจอง: ?date=YYYY-MM-DD หรือ ?sid=66012345
// หน้าสาธารณะเห็นแค่ชื่อต้น ไม่เห็นรหัสนิสิตของคนอื่น
app.get('/api/bookings', (req, res) => {
  const { date, sid } = req.query;
  const all = db();
  let list = all;
  if (date) list = list.filter((b) => b.date === date);
  if (sid) list = list.filter((b) => b.sid === sid && b.date >= R.ymd(new Date()));
  res.json(list.map((b) => ({
    id: b.id, date: b.date, machine: b.machine, hour: b.hour, status: b.status,
    name: sid ? b.name : b.name.split(' ')[0],
    sid: sid ? b.sid : undefined,
    rating: sid ? b.rating : undefined,
    promoted: sid ? !!b.promotedAt : undefined,
    pos: waitPos(all, b),
  })));
});

// จองคิว
app.post('/api/bookings', (req, res) => {
  const list = db();
  const { err, clean } = R.validateBooking(req.body || {}, list, new Date());
  if (err.length) return res.status(400).json({ errors: err });
  const b = { id: newId(), ...clean, status: 'booked', createdAt: new Date().toISOString() };
  list.push(b);
  store.save(list);
  res.status(201).json({ ok: true, booking: b, message: 'จองสำเร็จ: ' + machineName(b.machine) + ' ' + b.date + ' ' + b.hour + ':00 น.' });
});

// เข้าคิวรอช่วงที่เต็ม ถ้ามีคนยกเลิกหรือไม่มา ระบบให้คิวคนแรกอัตโนมัติ
app.post('/api/waitlist', (req, res) => {
  const list = db();
  const { err, clean } = R.validateWaitlist(req.body || {}, list, new Date());
  if (err.length) return res.status(400).json({ errors: err });
  const w = { id: newId(), ...clean, status: 'wait', createdAt: new Date().toISOString() };
  list.push(w);
  store.save(list);
  res.status(201).json({ ok: true, entry: w, pos: waitPos(list, w) });
});

// นิสิตยกเลิกคิวของตัวเอง หรือออกจากคิวรอ (ต้องส่งรหัสนิสิตที่ตรงกัน)
app.post('/api/bookings/:id/cancel', (req, res) => {
  const list = db();
  const b = list.find((x) => x.id === req.params.id);
  if (!b || b.sid !== String((req.body || {}).sid)) return res.status(404).json({ errors: ['ไม่พบคิวนี้'] });
  if (b.status !== 'booked' && b.status !== 'wait') return res.status(400).json({ errors: ['ยกเลิกคิวนี้ไม่ได้แล้ว'] });
  const was = b.status;
  b.status = 'cancelled';
  if (was === 'booked') R.promote(list, b, new Date());
  store.save(list);
  res.json({ ok: true });
});

// ให้คะแนนเครื่อง 1-5 ดาว หลังเช็กอินใช้เครื่องแล้ว
app.post('/api/bookings/:id/rate', (req, res) => {
  const list = db();
  const b = list.find((x) => x.id === req.params.id);
  const { sid, stars } = req.body || {};
  const e = R.validateRating(b, sid, stars);
  if (e) return res.status(400).json({ errors: [e] });
  b.rating = stars;
  store.save(list);
  res.json({ ok: true });
});

// เช็กอินด้วย QR ที่เครื่อง: QR พาไปที่ /?checkin=L1 แล้วนิสิตกรอกรหัส
app.post('/api/checkin', (req, res) => {
  const { sid, machine } = req.body || {};
  const list = db();
  const now = new Date();
  const b = list.find((x) => x.status === 'booked' && x.sid === String(sid) && x.machine === machine && x.date === R.ymd(now)
    && R.checkinWindow(x, now) !== 'late');
  if (!b) return res.status(404).json({ errors: ['ไม่พบคิวของคุณที่เครื่องนี้ในช่วงเวลานี้'] });
  const w = R.checkinWindow(b, now);
  if (w === 'early') return res.status(400).json({ errors: ['ยังไม่ถึงเวลา เช็กอินได้ก่อนเริ่มคิว ' + C.EARLY_MIN + ' นาที'] });
  b.status = 'in';
  b.checkinAt = now.toISOString();
  store.save(list);
  res.json({ ok: true, message: 'เช็กอินสำเร็จ เริ่มใช้ ' + machineName(b.machine) + ' ได้เลย' });
});

// ---------- เจ้าหน้าที่ (ต้องส่ง header x-staff-pin) ----------
function staffOnly(req, res, next) {
  if (req.get('x-staff-pin') !== C.STAFF_PIN) return res.status(401).json({ errors: ['รหัสเจ้าหน้าที่ไม่ถูกต้อง'] });
  next();
}
app.get('/api/staff/bookings', staffOnly, (req, res) => {
  const date = req.query.date || R.ymd(new Date());
  const all = db();
  res.json(all.filter((b) => b.date === date).sort((a, b) => a.hour - b.hour).map((b) => ({ ...b, pos: waitPos(all, b) })));
});
app.post('/api/staff/bookings/:id/cancel', staffOnly, (req, res) => {
  const list = db();
  const b = list.find((x) => x.id === req.params.id);
  if (!b) return res.status(404).json({ errors: ['ไม่พบคิวนี้'] });
  const was = R.isActive(b);
  b.status = 'cancelled';
  b.cancelledBy = 'staff';
  if (was) R.promote(list, b, new Date());
  store.save(list);
  res.json({ ok: true });
});
app.get('/api/staff/summary', staffOnly, (req, res) => {
  const all = db();
  const list = all.filter((b) => b.status !== 'wait' && b.status !== 'expired');
  const count = (s, l = list) => l.filter((b) => b.status === s).length;
  const avg = (l) => { const r = l.filter((b) => b.rating); return { avg: r.length ? Math.round((r.reduce((s, b) => s + b.rating, 0) / r.length) * 10) / 10 : null, n: r.length }; };
  res.json({
    total: list.length, used: count('in'), released: count('released'), cancelled: count('cancelled'), waiting: count('booked'),
    waitlist: count('wait', all), rating: avg(list),
    // ใช้วาดกราฟหน้าเจ้าหน้าที่
    machines: C.MACHINES.map((m) => { const l = list.filter((b) => b.machine === m.id); return { id: m.id, used: count('in', l), released: count('released', l), booked: count('booked', l), ...avg(l) }; }),
    hours: C.HOURS.map((h) => ({ hour: h, n: list.filter((b) => b.hour === h && b.status !== 'cancelled').length })),
  });
});

app.listen(C.PORT, () => {
  console.log('ระบบจองคิวเครื่องจักร ช็อป IE: http://localhost:' + C.PORT);
  console.log('เวลาเซิร์ฟเวอร์: ' + new Date().toString());
});
