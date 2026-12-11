// อนิเมชันตอนเปิดหน้า: ใส่คลาส intro ไว้ 1.6 วินาที แล้วเอาออก
// (หน้ารีเฟรชข้อมูลทุก 30 วิ จะได้ไม่เด้งซ้ำทุกรอบ)
document.documentElement.classList.add('intro');
setTimeout(() => document.documentElement.classList.remove('intro'), 1600);
