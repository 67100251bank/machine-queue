// ทดสอบกติกา Poka-Yoke: รันด้วย npm test
const test = require('node:test');
const assert = require('node:assert');
const R = require('../src/rules');

const now = new Date(2026, 11, 10, 9, 30); // 10 ธ.ค. 2026 09:30
const tomorrow = '2026-12-11';
const ok = { name: 'สมชาย ใจดี', sid: '66012345', date: tomorrow, machine: 'L01', hour: 9 };

test('จองถูกต้อง ผ่าน', () => {
  assert.deepStrictEqual(R.validateBooking(ok, [], now).err, []);
});

test('รหัสนิสิตไม่ครบ 8 หลัก จองไม่ได้', () => {
  assert.ok(R.validateBooking({ ...ok, sid: '6601' }, [], now).err.length);
});

test('ช่วงที่มีคนจองแล้ว จองซ้อนไม่ได้', () => {
  const list = [{ ...ok, sid: '66099999', status: 'booked' }];
  assert.ok(R.validateBooking(ok, list, now).err.includes('ช่วงนี้มีคนจองแล้ว'));
});

test('เกิน 2 ชั่วโมงต่อวัน จองไม่ได้', () => {
  const list = [{ ...ok, hour: 10, status: 'booked' }, { ...ok, hour: 11, status: 'booked' }];
  assert.ok(R.validateBooking(ok, list, now).err.length);
});

test('จองสองเครื่องเวลาเดียวกันไม่ได้', () => {
  const list = [{ ...ok, machine: 'W01', status: 'booked' }];
  assert.ok(R.validateBooking(ok, list, now).err.length);
});

test('ช่วงที่เลยเวลาแล้ว จองไม่ได้', () => {
  assert.ok(R.validateBooking({ ...ok, date: '2026-12-10', hour: 8 }, [], now).err.includes('ช่วงเวลานี้เลยมาแล้ว'));
});

test('ช่วงที่เต็ม เข้าคิวรอได้ ช่วงที่ว่างเข้าคิวรอไม่ได้', () => {
  const list = [{ ...ok, sid: '66099999', status: 'booked' }];
  assert.deepStrictEqual(R.validateWaitlist(ok, list, now).err, []);
  assert.ok(R.validateWaitlist(ok, [], now).err.length);
});

test('อยู่ในคิวรอช่วงเดียวกันซ้ำไม่ได้', () => {
  const list = [{ ...ok, sid: '66099999', status: 'booked' }, { ...ok, status: 'wait' }];
  assert.ok(R.validateWaitlist(ok, list, now).err.length);
});

test('ยกเลิกคิวแล้ว คนแรกในคิวรอได้คิวอัตโนมัติ', () => {
  const b = { ...ok, sid: '66099999', status: 'cancelled' };
  const w1 = { ...ok, sid: '66011111', status: 'wait' };
  const w2 = { ...ok, sid: '66022222', status: 'wait' };
  const list = [b, w1, w2];
  assert.strictEqual(R.promote(list, b, now), w1);
  assert.strictEqual(w1.status, 'booked');
  assert.strictEqual(w2.status, 'wait');
});

test('คนในคิวรอที่จองครบชั่วโมงแล้ว ถูกข้ามไปคนถัดไป', () => {
  const b = { ...ok, sid: '66099999', status: 'cancelled' };
  const full = [{ ...ok, sid: '66011111', hour: 10, status: 'booked' }, { ...ok, sid: '66011111', hour: 11, status: 'booked' }];
  const w1 = { ...ok, sid: '66011111', status: 'wait' };
  const w2 = { ...ok, sid: '66022222', status: 'wait' };
  const list = [b, ...full, w1, w2];
  assert.strictEqual(R.promote(list, b, now), w2);
  assert.strictEqual(w1.status, 'wait');
});

test('ไม่มาเช็กอิน ปล่อยคิวแล้วให้คิวรอ และได้เวลาเช็กอินนับจากตอนได้คิว', () => {
  const b = { ...ok, date: '2026-12-10', hour: 9, status: 'booked' };
  const w = { ...ok, date: '2026-12-10', hour: 9, sid: '66022222', status: 'wait' };
  const list = [b, w];
  const t = new Date(2026, 11, 10, 9, 20);
  R.sweep(list, t);
  assert.strictEqual(b.status, 'released');
  assert.strictEqual(w.status, 'booked');
  assert.strictEqual(R.checkinWindow(w, new Date(2026, 11, 10, 9, 30)), 'ok');
  R.sweep(list, new Date(2026, 11, 10, 9, 30));
  assert.strictEqual(w.status, 'booked');
});

test('คิวรอของช่วงที่จบแล้ว หมดเวลารอ', () => {
  const list = [{ ...ok, date: '2026-12-10', hour: 8, status: 'wait' }];
  R.sweep(list, now);
  assert.strictEqual(list[0].status, 'expired');
});

test('ให้คะแนนได้หลังเช็กอิน 1-5 ดาว ครั้งเดียว', () => {
  const b = { ...ok, status: 'in' };
  assert.strictEqual(R.validateRating(b, ok.sid, 5), '');
  assert.ok(R.validateRating(b, ok.sid, 6));
  assert.ok(R.validateRating(b, '66099999', 4));
  assert.ok(R.validateRating({ ...b, status: 'booked' }, ok.sid, 4));
  assert.ok(R.validateRating({ ...b, rating: 3 }, ok.sid, 4));
});

test('ไม่เช็กอินภายใน 15 นาที ระบบปล่อยคิว', () => {
  const list = [{ ...ok, date: '2026-12-10', hour: 9, status: 'booked' }];
  R.sweep(list, new Date(2026, 11, 10, 9, 16));
  assert.strictEqual(list[0].status, 'released');
});

test('เครื่องปิดซ่อม จองและเข้าคิวรอไม่ได้', () => {
  const C = require('../src/config');
  C.MACHINES[0].down = true;
  try {
    assert.ok(R.validateBooking(ok, [], now).err.includes('เครื่องนี้ปิดซ่อม'));
    assert.ok(R.validateWaitlist(ok, [{ ...ok, id: 'x', status: 'booked', sid: '66099999' }], now).err.includes('เครื่องนี้ปิดซ่อม'));
  } finally { C.MACHINES[0].down = false; }
});
