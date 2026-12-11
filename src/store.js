// เก็บข้อมูลการจองเป็นไฟล์ JSON (data/bookings.json)
// เซิร์ฟเวอร์ทำงานทีละคำขอ (single process) จึงรับประกันได้ว่าใครกดก่อนได้ก่อน
// ถ้าระบบโตขึ้นค่อยเปลี่ยนเป็นฐานข้อมูลจริง เช่น SQLite หรือ MySQL
const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '..', 'data', 'bookings.json');

function load() {
  try {
    const list = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function save(list) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(list, null, 2));
  fs.renameSync(tmp, FILE); // เขียนไฟล์ใหม่ทั้งก้อน ไฟล์ไม่พังถ้าไฟดับกลางคัน
}

module.exports = { load, save, FILE };
