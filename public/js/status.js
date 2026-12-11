// ตัวช่วยเรื่องเครื่องจักร ใช้ร่วมกันใน index.html, board.html และ map.html

// ไอคอนเครื่องจักร (วาดด้วย SVG) ใช้ในหน้าจอง เช็กอิน และแผนผัง
const ICON = {
  lathe: '<svg viewBox="0 0 64 44" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="4" y="30" width="56" height="6" rx="1"/><rect x="6" y="10" width="14" height="20" rx="2"/><circle cx="25" cy="20" r="6"/><line x1="31" y1="20" x2="46" y2="20"/><rect x="46" y="14" width="10" height="16" rx="2"/><line x1="12" y1="36" x2="12" y2="42"/><line x1="52" y1="36" x2="52" y2="42"/></svg>',
  welder: '<svg viewBox="0 0 64 44" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><rect x="4" y="12" width="26" height="26" rx="3"/><circle cx="17" cy="23" r="5"/><line x1="11" y1="33" x2="23" y2="33"/><path d="M30 30c10 0 10-14 20-14l6 6"/><path d="M56 22l4 4M54 14l2-4M60 18l3-1"/></svg>',
};

// สถานะเครื่องตอนนี้
// list = คิววันนี้จาก /api/bookings?date=วันนี้
// คืนค่า { st, cur, next }: st = down (ปิดซ่อม) > inuse (เช็กอินแล้ว) > booked (รอเช็กอิน) > free
const machineStatus = (m, list, now) => {
  const h = now.getHours();
  const mine = list.filter((b) => (b.status === 'booked' || b.status === 'in') && b.machine === m.id);
  const cur = mine.find((b) => b.hour === h);
  const next = mine.filter((b) => b.hour > h).sort((a, b) => a.hour - b.hour)[0];
  const st = m.down ? 'down' : !cur ? 'free' : cur.status === 'in' ? 'inuse' : 'booked';
  return { st, cur: m.down ? null : cur, next: m.down ? null : next };
};
