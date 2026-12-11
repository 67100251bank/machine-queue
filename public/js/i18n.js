// ข้อความทั้งหมดของหน้าเว็บ ไทย/อังกฤษ รวมไว้ในออบเจกต์เดียว (I18N)
// ค่าที่เป็นฟังก์ชันคือข้อความที่มีตัวเลขหรือชื่อแทรก
// I18N.srv แปลข้อความผิดพลาดที่เซิร์ฟเวอร์ส่งมาเป็นภาษาไทยให้เป็นอังกฤษ
const I18N = {
  th: {
    title: 'ระบบจองคิวเครื่องจักร ช็อป IE',
    locale: 'th-TH',
    days: ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสฯ', 'ศุกร์', 'เสาร์'],
    months: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'],
    // ส่วนหัว
    brand: 'จองคิวเครื่องจักร',
    brandSub: 'ช็อป IE · วิศวกรรมศาสตร์ ม.พะเยา',
    qrHome: '📱 เข้าเว็บจองคิว', qrHomeSub: 'หน้าเข้าสู่ระบบ', qrHomeScan: 'สแกนเพื่อเปิดโปรแกรม',
    grp_lathe: '🛠️ เครื่องกลึง', grp_welder: '⚡ ตู้เชื่อม',
    mcT_lathe: (n) => 'เครื่องกลึง ' + n, mcT_welder: (n) => 'ตู้เชื่อม ' + n,
    tabBook: 'จองคิว', tabMine: 'คิวของฉัน', tabCheck: 'เช็กอิน', tabStaff: 'เจ้าหน้าที่',
    logout: 'ออกจากระบบ',
    langBtn: 'EN', langLabel: 'Switch to English',
    clock: (s) => s + ' น.',
    // เข้าสู่ระบบ
    login: 'เข้าสู่ระบบ', student: 'นิสิต', staff: 'เจ้าหน้าที่',
    fullName: 'ชื่อ-นามสกุล', namePh: 'สมชาย ใจดี',
    sid: 'รหัสนิสิต', sidPh: '8 หลัก', sidPhLong: 'รหัสนิสิต 8 หลัก',
    staffPin: 'รหัสเจ้าหน้าที่',
    errName: 'กรอกชื่อและนามสกุลให้ครบ',
    errSid: 'รหัสนิสิตต้องเป็นตัวเลข 8 หลัก',
    errPin: 'ใส่รหัสเจ้าหน้าที่',
    // จองคิว
    lgDay: 'เลือกวัน', lgMc: 'เลือกเครื่องจักร', lgTime: 'เลือกช่วงเวลา',
    today: 'วันนี้', dayFree: (n) => 'ว่าง ' + n, full: 'เต็ม',
    mcFree: (n) => `ว่าง ${n} ช่วง`, mcFull: 'เต็มทั้งวัน',
    slotPast: 'เลยเวลา', slotFree: 'ว่าง', slotWait: (n) => (n ? `เต็ม · รอ ${n} คน` : 'เต็ม · ต่อคิวรอ'),
    confirm: 'ยืนยันการจอง', joinWait: 'เข้าคิวรอช่วงนี้', sending: 'กำลังส่ง...',
    waitJoined: (n) => `เข้าคิวรอแล้ว ลำดับที่ ${n}`,
    bookFail: 'จองไม่สำเร็จ: ',
    // ตั๋วคิว
    booked: 'จองสำเร็จ', done: 'เรียบร้อย', qcode: 'รหัสคิว',
    hintArrive: (mc, g) => `มาถึงแล้วสแกน QR ที่${mc} ภายใน ${g} นาทีหลังเวลาเริ่ม ถ้าไม่มา ระบบจะปล่อยคิวให้คนอื่น`,
    st_booked: 'รอใช้', st_in: 'กำลังใช้', st_released: 'ปล่อยคิว (ไม่มา)', st_cancelled: 'ยกเลิกแล้ว',
    st_wait: (n) => `คิวรอ ลำดับ ${n}`, st_expired: 'หมดเวลารอ',
    fromWait: 'ได้คิวจากคิวรอ',
    // คิวของฉัน
    mineTitle: 'คิวของฉัน',
    mineEmpty: 'ใส่รหัสนิสิต 8 หลักเพื่อดูคิวของคุณ',
    mineNone: 'ยังไม่มีคิว ไปที่แท็บจองคิวเพื่อจองเครื่อง',
    cancelQ: 'ยกเลิกคิว', leaveWait: 'ออกจากคิวรอ', cancelled: 'ยกเลิกแล้ว',
    rateQ: 'ให้คะแนนเครื่องนี้', rated: 'ขอบคุณที่ให้คะแนน', star: (n) => `${n} ดาว`,
    // เช็กอิน
    checkTitle: 'เช็กอินที่เครื่อง',
    checkP: (e, g) => `สแกน QR ที่ติดบนเครื่อง แล้วกรอกรหัสนิสิต เช็กอินได้ก่อนเริ่มคิว ${e} นาที ถึงหลังเริ่ม ${g} นาที`,
    checkGo: 'เช็กอินเริ่มใช้เครื่อง',
    checkOk: (mc) => `เช็กอินสำเร็จ เริ่มใช้ ${mc} ได้เลย`,
    // เจ้าหน้าที่
    sdate: 'วันที่', view: 'เปิดดู', printQr: 'พิมพ์ QR ประจำเครื่อง',
    stTotal: 'คิวทั้งหมด', stWaiting: 'รอใช้', stUsed: 'มาใช้จริง', stReleased: 'ไม่มา ปล่อยคิว', stCancelled: 'ยกเลิก', stWaitlist: 'อยู่ในคิวรอ',
    stRating: 'คะแนนเฉลี่ย', noRating: 'ยังไม่มีคะแนน', ratingsN: (n) => `จาก ${n} คะแนน`,
    thTime: 'เวลา', thMc: 'เครื่อง', thName: 'ผู้จอง', thSid: 'รหัสนิสิต', thStatus: 'สถานะ', thRating: 'คะแนน',
    staffCancel: 'ยกเลิกคิวผิดกติกา', noBookings: 'ไม่มีคิวในวันนี้',
    chMc: 'การใช้งานแต่ละเครื่อง (ทั้งหมด)', chHr: 'ช่วงเวลาที่คนจองมากที่สุด (ทั้งหมด)',
    chUsed: 'มาใช้จริง', chNoshow: 'ไม่มา', chUpcoming: 'รอใช้', chBookings: 'จำนวนคิว',
    // อื่น ๆ
    serverDown: 'ติดต่อเซิร์ฟเวอร์ไม่ได้ ตรวจว่ายังรัน npm start อยู่',
    genericErr: 'เกิดข้อผิดพลาด',
    // หน้าพิมพ์ QR
    qrTitle: 'QR เช็กอินประจำเครื่อง',
    qrBase: 'ที่อยู่เซิร์ฟเวอร์ที่มือถือเปิดได้',
    qrHint: 'localhost เปิดได้เฉพาะเครื่องนี้ ก่อนพิมพ์ให้ใส่ IP ของเครื่องเซิร์ฟเวอร์ในวง Wi-Fi เช่น http://192.168.1.20:3000',
    qrPrint: 'พิมพ์', qrScan: 'สแกนเพื่อเช็กอิน', back: 'กลับหน้าหลัก',
    // บอร์ดสถานะ
    boardTitle: 'สถานะเครื่องจักร', boardLink: 'บอร์ดสถานะ', fullscreen: 'เต็มจอ',
    // แผนผังช็อป
    mapTitle: 'แผนผังช็อป IE', mapLink: 'แผนผัง', guideLink: 'คู่มือ', mapHint: 'คลิกเครื่องเพื่อจองคิว',
    mNext: (h) => 'ถัดไป ' + h, mNone: 'ไม่มีคิวถัดไป',
    z_lathe: 'โซนเครื่องกลึง', z_weld: 'โซนงานเชื่อม', z_walk: 'ทางเดินหลัก', z_wip1: 'พื้นที่พักชิ้นงาน', z_wip2: 'ตรวจสอบคุณภาพ',
    z_tools: 'ตู้เครื่องมือ/อะไหล่', z_office: 'สำนักงาน', z_goods: 'สินค้าสำเร็จรูป', z_raw: 'วัตถุดิบ', z_exit: 'ทางเข้า-ออก',
    bs_free: 'ว่าง', bs_booked: 'จองแล้ว', bs_inuse: 'กำลังใช้', bs_down: 'ปิดซ่อม',
    bNow: 'ตอนนี้', bWaitIn: 'รอเช็กอิน', bLeft: (n) => `เหลือ ${n} นาที`,
    bNext: 'คิวถัดไป', bNone: 'ไม่มีคิวถัดไปวันนี้', bUpd: (s) => 'อัปเดต ' + s + ' น.',
  },
  en: {
    title: 'IE Shop Machine Booking',
    locale: 'en-GB',
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    brand: 'Machine Booking',
    brandSub: 'IE Shop · Engineering, Univ. of Phayao',
    qrHome: '📱 Open booking site', qrHomeSub: 'Login page', qrHomeScan: 'Scan to open the app',
    grp_lathe: '🛠️ Lathes', grp_welder: '⚡ Welding booths',
    mcT_lathe: (n) => 'Lathe ' + n, mcT_welder: (n) => 'Welding booth ' + n,
    tabBook: 'Book', tabMine: 'My queue', tabCheck: 'Check in', tabStaff: 'Staff',
    logout: 'Log out',
    langBtn: 'ไทย', langLabel: 'เปลี่ยนเป็นภาษาไทย',
    clock: (s) => s,
    login: 'Log in', student: 'Student', staff: 'Staff',
    fullName: 'Full name', namePh: 'Somchai Jaidee',
    sid: 'Student ID', sidPh: '8 digits', sidPhLong: '8-digit student ID',
    staffPin: 'Staff PIN',
    errName: 'Enter both first and last name',
    errSid: 'Student ID must be 8 digits',
    errPin: 'Enter the staff PIN',
    lgDay: 'Choose a day', lgMc: 'Choose a machine', lgTime: 'Choose a time',
    today: 'Today', dayFree: (n) => n + ' free', full: 'Full',
    mcFree: (n) => `${n} slots free`, mcFull: 'Full all day',
    slotPast: 'Past', slotFree: 'Free', slotWait: (n) => (n ? `Full · ${n} waiting` : 'Full · join waitlist'),
    confirm: 'Confirm booking', joinWait: 'Join the waitlist', sending: 'Sending...',
    waitJoined: (n) => `Joined the waitlist, position ${n}`,
    bookFail: 'Booking failed: ',
    booked: 'Booked!', done: 'Done', qcode: 'Queue code',
    hintArrive: (mc, g) => `When you arrive, scan the QR code on ${mc} within ${g} minutes of the start time, or the slot goes to someone else.`,
    st_booked: 'Upcoming', st_in: 'In use', st_released: 'Released (no-show)', st_cancelled: 'Cancelled',
    st_wait: (n) => `Waitlist #${n}`, st_expired: 'Waitlist expired',
    fromWait: 'From waitlist',
    mineTitle: 'My queue',
    mineEmpty: 'Enter your 8-digit student ID to see your bookings',
    mineNone: 'No bookings yet. Use the Book tab to reserve a machine.',
    cancelQ: 'Cancel', leaveWait: 'Leave waitlist', cancelled: 'Cancelled',
    rateQ: 'Rate this machine', rated: 'Thanks for your rating', star: (n) => `${n} star${n > 1 ? 's' : ''}`,
    checkTitle: 'Check in at the machine',
    checkP: (e, g) => `Scan the QR code on the machine and enter your student ID. Check-in opens ${e} minutes before your slot and closes ${g} minutes after it starts.`,
    checkGo: 'Check in and start',
    checkOk: (mc) => `Checked in. You can start using ${mc}.`,
    sdate: 'Date', view: 'View', printQr: 'Print machine QR codes',
    stTotal: 'Total bookings', stWaiting: 'Upcoming', stUsed: 'Used', stReleased: 'No-shows', stCancelled: 'Cancelled', stWaitlist: 'On waitlist',
    stRating: 'Avg. rating', noRating: 'No ratings yet', ratingsN: (n) => `from ${n} rating${n > 1 ? 's' : ''}`,
    thTime: 'Time', thMc: 'Machine', thName: 'Name', thSid: 'Student ID', thStatus: 'Status', thRating: 'Rating',
    staffCancel: 'Cancel (rule violation)', noBookings: 'No bookings on this day',
    chMc: 'Usage per machine (all time)', chHr: 'Busiest hours (all time)',
    chUsed: 'Used', chNoshow: 'No-show', chUpcoming: 'Upcoming', chBookings: 'Bookings',
    serverDown: 'Cannot reach the server. Check that npm start is still running.',
    genericErr: 'Something went wrong',
    qrTitle: 'Machine check-in QR codes',
    qrBase: 'Server address phones can open',
    qrHint: 'localhost only works on this computer. Before printing, enter the server computer\'s Wi-Fi IP, e.g. http://192.168.1.20:3000',
    qrPrint: 'Print', qrScan: 'Scan to check in', back: 'Back to app',
    boardTitle: 'Machine status', boardLink: 'Status board', fullscreen: 'Fullscreen',
    mapTitle: 'IE shop floor map', mapLink: 'Floor map', guideLink: 'User guide', mapHint: 'Click a machine to book it',
    mNext: (h) => 'Next ' + h, mNone: 'No next booking',
    z_lathe: 'Lathe zone', z_weld: 'Welding zone', z_walk: 'Main walkway', z_wip1: 'Work in progress', z_wip2: 'QC area',
    z_tools: 'Tools & parts', z_office: 'Office', z_goods: 'Finished goods', z_raw: 'Raw material', z_exit: 'Entrance / Exit',
    bs_free: 'Free', bs_booked: 'Booked', bs_inuse: 'In use', bs_down: 'Under repair',
    bNow: 'Now', bWaitIn: 'Awaiting check-in', bLeft: (n) => `${n} min left`,
    bNext: 'Next', bNone: 'No more bookings today', bUpd: (s) => 'Updated ' + s,
  },
  srv: [
    [/^กรอกชื่อและนามสกุลให้ครบ$/, 'Enter both first and last name'],
    [/^รหัสนิสิตต้องเป็นตัวเลข 8 หลัก$/, 'Student ID must be 8 digits'],
    [/^จองได้เฉพาะ (\d+) วันนับจากวันนี้$/, 'You can only book $1 days ahead'],
    [/^ไม่พบเครื่องจักรนี้$/, 'Machine not found'],
    [/^ช่วงเวลาไม่ถูกต้อง$/, 'Invalid time slot'],
    [/^ช่วงเวลานี้เลยมาแล้ว$/, 'This time slot has already passed'],
    [/^ช่วงนี้มีคนจองแล้ว$/, 'This slot is already booked'],
    [/^วันนี้คุณจองครบ (\d+) ชั่วโมงแล้ว$/, 'You already have $1 hours booked that day'],
    [/^คุณจองเครื่องอื่นในเวลาเดียวกันไว้แล้ว$/, 'You already have a booking at this time'],
    [/^ไม่พบคิวนี้$/, 'Booking not found'],
    [/^ยกเลิกคิวนี้ไม่ได้แล้ว$/, 'This booking can no longer be cancelled'],
    [/^ไม่พบคิวของคุณที่เครื่องนี้ในช่วงเวลานี้$/, 'No booking of yours on this machine right now'],
    [/^ยังไม่ถึงเวลา เช็กอินได้ก่อนเริ่มคิว (\d+) นาที$/, 'Too early. Check-in opens $1 minutes before your slot'],
    [/^รหัสเจ้าหน้าที่ไม่ถูกต้อง$/, 'Wrong staff PIN'],
    [/^ช่วงนี้ยังว่าง จองได้เลย$/, 'This slot is free, book it directly'],
    [/^คุณอยู่ในคิวรอช่วงนี้แล้ว$/, 'You are already on the waitlist for this slot'],
    [/^ให้คะแนนได้หลังเช็กอินใช้เครื่องแล้ว$/, 'You can rate after checking in'],
    [/^ให้คะแนนไปแล้ว$/, 'Already rated'],
    [/^คะแนนต้องเป็น 1-5 ดาว$/, 'Rating must be 1-5 stars'],
    [/^เครื่องนี้ปิดซ่อม$/, 'This machine is under repair'],
  ],
};

// ตัวช่วยภาษา ใช้ร่วมกันทั้ง index.html และ qr.html
const L = (() => {
  let lang = 'th';
  try { if (localStorage.getItem('mq-lang') === 'en') lang = 'en'; } catch { /* ใช้ภาษาไทย */ }
  const t = (k, ...a) => { const v = I18N[lang][k] ?? I18N.th[k] ?? k; return typeof v === 'function' ? v(...a) : v; };
  const srv = (msg) => {
    if (lang === 'th') return msg;
    const hit = I18N.srv.find(([re]) => re.test(msg));
    return hit ? msg.replace(hit[0], hit[1]) : msg;
  };
  function apply() {
    document.documentElement.lang = lang;
    document.title = t(document.body.dataset.title || 'title');
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  }
  function toggle() {
    lang = lang === 'th' ? 'en' : 'th';
    try { localStorage.setItem('mq-lang', lang); } catch { /* จำไม่ได้ก็ไม่เป็นไร */ }
    apply();
  }
  // ชื่อเครื่องตามภาษา: ไทยใช้ชื่อจาก config, อังกฤษสร้างจากชนิดเครื่อง + เลขเครื่อง (L05 -> Lathe 05)
  const mc = (m) => { const f = I18N[lang]['mcT_' + m.type]; return lang === 'th' || !f ? m.name : f(m.id.slice(1)); };
  return { t, srv, mc, apply, toggle, get lang() { return lang; } };
})();
