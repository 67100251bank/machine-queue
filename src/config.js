// ค่าตั้งต้นของระบบ แก้ให้ตรงกับช็อป IE จริงได้ที่ไฟล์นี้ไฟล์เดียว
module.exports = {
  PORT: Number(process.env.PORT) || 3000,

  // รายชื่อเครื่องจักร (id ใช้ในระบบและในลิงก์ QR, name แสดงผล, photo รูปเครื่องใน public/)
  // ลำดับตรงกับแผนผังช็อป (map.html): กลึงแถวบน 01-06 แถวล่าง 07-12, ตู้เชื่อม 01-06
  // down: true = ปิดซ่อม จองไม่ได้ และบอร์ดสถานะแสดง "ปิดซ่อม"
  MACHINES: [
    { id: 'L01', name: 'เครื่องกลึง 01', type: 'lathe', photo: 'img/lathe.jpg', down: false },
    { id: 'L02', name: 'เครื่องกลึง 02', type: 'lathe', photo: 'img/lathe2.jpg', down: false },
    { id: 'L03', name: 'เครื่องกลึง 03', type: 'lathe', photo: 'img/lathe.jpg', down: false },
    { id: 'L04', name: 'เครื่องกลึง 04', type: 'lathe', photo: 'img/lathe2.jpg', down: false },
    { id: 'L05', name: 'เครื่องกลึง 05', type: 'lathe', photo: 'img/lathe.jpg', down: false },
    { id: 'L06', name: 'เครื่องกลึง 06', type: 'lathe', photo: 'img/lathe2.jpg', down: false },
    { id: 'L07', name: 'เครื่องกลึง 07', type: 'lathe', photo: 'img/lathe.jpg', down: false },
    { id: 'L08', name: 'เครื่องกลึง 08', type: 'lathe', photo: 'img/lathe2.jpg', down: false },
    { id: 'L09', name: 'เครื่องกลึง 09', type: 'lathe', photo: 'img/lathe.jpg', down: false },
    { id: 'L10', name: 'เครื่องกลึง 10', type: 'lathe', photo: 'img/lathe2.jpg', down: false },
    { id: 'L11', name: 'เครื่องกลึง 11', type: 'lathe', photo: 'img/lathe.jpg', down: false },
    { id: 'L12', name: 'เครื่องกลึง 12', type: 'lathe', photo: 'img/lathe2.jpg', down: false },
    { id: 'W01', name: 'ตู้เชื่อม 01', type: 'welder', down: false },
    { id: 'W02', name: 'ตู้เชื่อม 02', type: 'welder', down: false },
    { id: 'W03', name: 'ตู้เชื่อม 03', type: 'welder', down: false },
    { id: 'W04', name: 'ตู้เชื่อม 04', type: 'welder', down: false },
    { id: 'W05', name: 'ตู้เชื่อม 05', type: 'welder', down: false },
    { id: 'W06', name: 'ตู้เชื่อม 06', type: 'welder', down: false },
  ],

  // ชั่วโมงเริ่มของแต่ละช่วง (ช่วงละ 1 ชั่วโมง) 8 = 08:00-09:00 ... 15 = 15:00-16:00
  HOURS: [8, 9, 10, 11, 12, 13, 14, 15],

  MAX_HOURS_PER_DAY: 2, // จองได้ไม่เกินกี่ชั่วโมงต่อคนต่อวัน
  ADVANCE_DAYS: 7,      // จองล่วงหน้าได้กี่วัน (รวมวันนี้)
  GRACE_MIN: 15,        // ต้องเช็กอินภายในกี่นาทีหลังเวลาเริ่ม ไม่งั้นปล่อยคิว
  EARLY_MIN: 10,        // เช็กอินได้ก่อนเวลาเริ่มกี่นาที

  // รหัสสำหรับหน้าเจ้าหน้าที่ ตั้งค่าจริงผ่าน environment variable STAFF_PIN
  STAFF_PIN: process.env.STAFF_PIN || '1234',
};
