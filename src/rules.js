// กติกาการจองทั้งหมด (Poka-Yoke) อยู่ที่นี่ ฝั่งเซิร์ฟเวอร์ตรวจทุกครั้งก่อนบันทึก
const C = require('./config');

const ACTIVE = ['booked', 'in'];
const isActive = (b) => ACTIVE.includes(b.status);

// วันที่แบบ YYYY-MM-DD ตามเวลาเครื่อง (ตั้ง TZ=Asia/Bangkok ตอนรัน)
function ymd(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function startOf(date, hour) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d, hour, 0, 0, 0);
}
const endOf = (b) => new Date(startOf(b.date, b.hour).getTime() + 3600000);
const sameSlot = (a, b) => a.date === b.date && a.machine === b.machine && a.hour === b.hour;
// เริ่มนับเวลาผ่อนผันเช็กอิน: ปกตินับจากเวลาเริ่ม ถ้าได้คิวจากคิวรอหลังเวลาเริ่ม นับจากเวลาที่ได้คิว
function graceBase(b) {
  const s = startOf(b.date, b.hour);
  const p = b.promotedAt ? new Date(b.promotedAt) : null;
  return p && p > s ? p : s;
}
function bookableDates(now) {
  const out = [];
  for (let i = 0; i < C.ADVANCE_DAYS; i++) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + i);
    out.push(ymd(d));
  }
  return out;
}

// คิวที่ไม่มาเช็กอินภายใน GRACE_MIN นาที -> ปล่อยคิว แล้วให้คนแรกในคิวรอ
// คิวรอของช่วงที่จบไปแล้ว -> หมดเวลารอ
function sweep(list, now) {
  let changed = false;
  for (const b of list) {
    if (b.status === 'booked' && now - graceBase(b) > C.GRACE_MIN * 60000) {
      b.status = 'released';
      changed = true;
      promote(list, b, now);
    }
  }
  for (const b of list) {
    if (b.status === 'wait' && now >= endOf(b)) {
      b.status = 'expired';
      changed = true;
    }
  }
  return changed;
}

// ช่วงว่างลง (ยกเลิก/ปล่อยคิว) -> ให้คิวคนแรกในคิวรอที่ยังจองได้ตามกติกา
// ต้องเหลือเวลาใช้เครื่องอย่างน้อย GRACE_MIN นาที คืนค่าคิวที่ได้ หรือ null
function promote(list, slot, now) {
  if (now >= endOf(slot) - C.GRACE_MIN * 60000) return null;
  if (list.some((b) => isActive(b) && sameSlot(b, slot))) return null;
  for (const w of list.filter((b) => b.status === 'wait' && sameSlot(b, slot))) {
    const mine = list.filter((b) => isActive(b) && b.sid === w.sid && b.date === w.date);
    if (mine.length >= C.MAX_HOURS_PER_DAY || mine.some((b) => b.hour === w.hour)) continue;
    w.status = 'booked';
    w.promotedAt = now.toISOString();
    return w;
  }
  return null;
}

// ตรวจคำขอจอง คืนค่ารายการข้อผิดพลาด (ว่าง = จองได้)
function validateBooking(input, list, now) {
  const err = [];
  const name = String(input.name || '').trim().replace(/\s+/g, ' ');
  const sid = String(input.sid || '').trim();
  const hour = Number(input.hour);
  const { date, machine } = input;

  if (name.split(' ').length < 2) err.push('กรอกชื่อและนามสกุลให้ครบ');
  if (!/^\d{8}$/.test(sid)) err.push('รหัสนิสิตต้องเป็นตัวเลข 8 หลัก');
  if (!bookableDates(now).includes(date)) err.push('จองได้เฉพาะ ' + C.ADVANCE_DAYS + ' วันนับจากวันนี้');
  if (!C.MACHINES.some((m) => m.id === machine)) err.push('ไม่พบเครื่องจักรนี้');
  if (!C.HOURS.includes(hour)) err.push('ช่วงเวลาไม่ถูกต้อง');
  if (err.length) return { err };

  if (C.MACHINES.find((m) => m.id === machine).down) err.push('เครื่องนี้ปิดซ่อม');
  if (startOf(date, hour) <= now) err.push('ช่วงเวลานี้เลยมาแล้ว');
  if (list.some((b) => isActive(b) && b.date === date && b.machine === machine && b.hour === hour))
    err.push('ช่วงนี้มีคนจองแล้ว');
  const mine = list.filter((b) => isActive(b) && b.sid === sid && b.date === date);
  if (mine.length >= C.MAX_HOURS_PER_DAY) err.push('วันนี้คุณจองครบ ' + C.MAX_HOURS_PER_DAY + ' ชั่วโมงแล้ว');
  if (mine.some((b) => b.hour === hour)) err.push('คุณจองเครื่องอื่นในเวลาเดียวกันไว้แล้ว');

  return { err, clean: { name, sid, date, machine, hour } };
}

// ตรวจคำขอเข้าคิวรอ: ผ่านกติกาเหมือนจอง ยกเว้นช่วงนั้นต้องเต็มอยู่
const TAKEN = 'ช่วงนี้มีคนจองแล้ว';
function validateWaitlist(input, list, now) {
  const { err, clean } = validateBooking(input, list, now);
  if (!clean) return { err };
  const other = err.filter((e) => e !== TAKEN);
  if (other.length) return { err: other };
  if (!err.includes(TAKEN)) return { err: ['ช่วงนี้ยังว่าง จองได้เลย'] };
  if (list.some((b) => b.status === 'wait' && b.sid === clean.sid && sameSlot(b, clean))) return { err: ['คุณอยู่ในคิวรอช่วงนี้แล้ว'] };
  return { err: [], clean };
}

// ตรวจการให้คะแนนเครื่อง 1-5 ดาว (ต้องเช็กอินใช้เครื่องแล้ว ให้ได้ครั้งเดียว)
function validateRating(b, sid, stars) {
  if (!b || b.sid !== String(sid)) return 'ไม่พบคิวนี้';
  if (b.status !== 'in') return 'ให้คะแนนได้หลังเช็กอินใช้เครื่องแล้ว';
  if (b.rating) return 'ให้คะแนนไปแล้ว';
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) return 'คะแนนต้องเป็น 1-5 ดาว';
  return '';
}

// ตรวจการเช็กอิน: ต้องอยู่ในช่วง EARLY_MIN นาทีก่อนเริ่ม ถึง GRACE_MIN นาทีหลังเริ่ม
function checkinWindow(b, now) {
  const diffMin = (now - startOf(b.date, b.hour)) / 60000;
  if (diffMin < -C.EARLY_MIN) return 'early';
  if ((now - graceBase(b)) / 60000 > C.GRACE_MIN) return 'late';
  return 'ok';
}

module.exports = { ymd, startOf, bookableDates, sweep, promote, sameSlot, validateBooking, validateWaitlist, validateRating, checkinWindow, isActive };
