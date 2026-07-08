export interface TranslationDict {
  appName: string;
  appDescription: string;
  roleDelivery: string;
  roleWarehouse: string;
  roleManager: string;
  signIn: string;
  signUp: string;
  signOut: string;
  email: string;
  password: string;
  fullName: string;
  authHeaderTitle: string;
  authHeaderSubtitle: string;
  authNoAccount: string;
  authHasAccount: string;
  authRegisterNow: string;
  authLoginNow: string;
  authPrefillNotice: string;
  authPrefillDesc: string;
  fieldRequired: string;
  invalidEmail: string;
  shortPassword: string;
  authErrorInvalid: string;
  authErrorExists: string;
  authSuccessLogin: string;
  authSuccessRegister: string;
  
  // Delivery Dashboard
  deliveryFormTitle: string;
  deliveryFormDesc: string;
  recipientLabel: string;
  recipientPlaceholder: string;
  itemNoteLabel: string;
  itemNotePlaceholder: string;
  submitNote: string;
  submitting: string;
  deliverySuccess: string;
  mySentHistory: string;
  noSentHistory: string;
  searchPlaceholder: string;
  statusPending: string;
  statusAcknowledged: string;
  timestampLabel: string;
  toLabel: string;
  fromLabel: string;
  clicksCount: string; // "Click 1 of 3" etc
  
  // Warehouse Dashboard
  warehouseFeedTitle: string;
  warehouseFeedDesc: string;
  incomingPendingTitle: string;
  historicalAcknowledgedTitle: string;
  btnAcknowledge: string;
  btnAcknowledging: string;
  noPendingItems: string;
  noAcknowledgedItems: string;
  acknowledgedBy: string;
  acknowledgedAt: string;
  simulatorTitle: string;
  simulatorDesc: string;
  btnSimulate: string;
  simulationNote: string;
  
  // Manager Dashboard
  managerConsoleTitle: string;
  managerConsoleDesc: string;
  searchFiltersTitle: string;
  filterByStatus: string;
  filterBySender: string;
  filterByReceiver: string;
  allStatus: string;
  allSenders: string;
  allReceivers: string;
  clearFilters: string;
  btnExportCSV: string;
  colNoteId: string;
  colSender: string;
  colReceiver: string;
  colDetails: string;
  colStatus: string;
  colCreatedTime: string;
  colAckTime: string;
  colAckBy: string;
  showingRecords: string;
  noAuditLogs: string;
  copiedToClipboard: string;
}

export const translations: Record<'TH' | 'EN', TranslationDict> = {
  TH: {
    appName: "Proof Note Manager",
    appDescription: "ระบบบันทึกหลักฐานการส่งมอบสิ่งของและสถานะรับทราบภายในทีมแบบเรียลไทม์",
    roleDelivery: "พนักงานจัดส่งภายใน (Delivery)",
    roleWarehouse: "เจ้าหน้าที่คลังย่อย (Warehouse)",
    roleManager: "ผู้จัดการ/หัวหน้างาน (Manager)",
    signIn: "เข้าสู่ระบบ",
    signUp: "ลงทะเบียนใหม่",
    signOut: "ออกจากระบบ",
    email: "อีเมล",
    password: "รหัสผ่าน",
    fullName: "ชื่อ-นามสกุลจริง",
    authHeaderTitle: "ระบบ Proof Note Manager",
    authHeaderSubtitle: "บันทึกและตรวจสอบสถานะการส่งมอบพัสดุปิดช่องโหว่ของหาย",
    authNoAccount: "ยังไม่มีบัญชีใช้งาน?",
    authHasAccount: "มีบัญชีอยู่แล้ว?",
    authRegisterNow: "ลงทะเบียนตอนนี้",
    authLoginNow: "เข้าสู่ระบบตรงนี้",
    authPrefillNotice: "ข้อมูลทดสอบระบบถูกใส่ให้โดยอัตโนมัติ",
    authPrefillDesc: "คุณสามารถแก้ไขอีเมลและรหัสผ่านเหล่านี้เพื่อจำลองการเข้าระบบด้วยข้อมูลของคุณเองได้",
    fieldRequired: "กรุณากรอกข้อมูลในช่องนี้",
    invalidEmail: "กรุณากรอกอีเมลให้ถูกต้องตามรูปแบบ",
    shortPassword: "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร",
    authErrorInvalid: "อีเมลหรือรหัสผ่านไม่ถูกต้อง หรือบทบาทไม่ตรงกับข้อมูลในระบบ",
    authErrorExists: "อีเมลนี้ได้รับการลงทะเบียนในระบบแล้ว",
    authSuccessLogin: "เข้าสู่ระบบสำเร็จ ยินดีต้อนรับกลับมา!",
    authSuccessRegister: "ลงทะเบียนเสร็จสิ้น! บัญชีของคุณพร้อมใช้งานแล้ว",
    
    // Delivery Dashboard
    deliveryFormTitle: "บันทึกหลักฐานการส่งของ",
    deliveryFormDesc: "กรอกข้อมูลอย่างรวดเร็วภายใน 3 คลิกเพื่อยืนยันการส่งของของคุณ",
    recipientLabel: "เลือกผู้รับ / คลังย่อยปลายทาง",
    recipientPlaceholder: "แตะเพื่อเลือกจุดรับส่งมอบ...",
    itemNoteLabel: "รายละเอียดสิ่งของ / หมายเหตุ",
    itemNotePlaceholder: "ตัวอย่างเช่น: กล่องพัสดุขนาดใหญ่ A-12, เอกสารสัญญาด่วน...",
    submitNote: "ส่งมอบหลักฐาน (บันทึก)",
    submitting: "กำลังบันทึกข้อมูล...",
    deliverySuccess: "บันทึกหลักฐานการส่งของสำเร็จแล้ว!",
    mySentHistory: "ประวัติการส่งของของฉันวันนี้",
    noSentHistory: "คุณยังไม่มีประวัติการส่งของในกะนี้",
    searchPlaceholder: "ค้นหาด้วยคำสำคัญ...",
    statusPending: "รอรับของ",
    statusAcknowledged: "รับทราบแล้ว",
    timestampLabel: "เวลาส่งมอบ:",
    toLabel: "ถึง:",
    fromLabel: "ผู้ส่ง:",
    clicksCount: "ขั้นตอนที่ {step} จาก 3",
    
    // Warehouse Dashboard
    warehouseFeedTitle: "บอร์ดติดตามพัสดุขาเข้า",
    warehouseFeedDesc: "รายการส่งของเรียลไทม์สำหรับเจ้าหน้าที่คลังย่อยเพื่อกดยืนยันรับทราบพัสดุ",
    incomingPendingTitle: "พัสดุกำลังมาส่ง (รอรับของ)",
    historicalAcknowledgedTitle: "ประวัติรับของในกะ (รับทราบแล้ว)",
    btnAcknowledge: "ยืนยันรับทราบพัสดุ",
    btnAcknowledging: "กำลังยืนยัน...",
    noPendingItems: "ไม่มีพัสดุรอค้างรับส่งมอบในขณะนี้",
    noAcknowledgedItems: "ยังไม่มีรายการที่รับทราบในกะเวลานี้",
    acknowledgedBy: "ยืนยันโดย:",
    acknowledgedAt: "เวลาที่ยืนยัน:",
    simulatorTitle: "ระบบจำลองพัสดุขาเข้า (สำหรับทดสอบ)",
    simulatorDesc: "กดเพื่อจำลองพนักงานส่งของส่งพัสดุเข้ามา เพื่อตรวจสอบการอัปเดตแบบเรียลไทม์",
    btnSimulate: "จำลองรายการส่งพัสดุใหม่",
    simulationNote: "พัสดุจำลอง: {item} ส่งไปที่ {dest}",
    
    // Manager Dashboard
    managerConsoleTitle: "ศูนย์ตรวจสอบและจัดการรายงานคลัง",
    managerConsoleDesc: "ค้นหา คัดกรอง และประมวลผลข้อมูลการรับส่งพัสดุทั้งหมดในองค์กรเพื่อยุติข้อพิพาท",
    searchFiltersTitle: "ตัวกรองและช่องค้นหาขั้นสูง",
    filterByStatus: "กรองสถานะ",
    filterBySender: "กรองผู้ส่ง",
    filterByReceiver: "กรองจุดปลายทาง",
    allStatus: "ทุกสถานะ",
    allSenders: "พนักงานส่งของทุกคน",
    allReceivers: "จุดปลายทางทั้งหมด",
    clearFilters: "ล้างตัวกรอง",
    btnExportCSV: "ดาวน์โหลดรายงานเป็นไฟล์ CSV",
    colNoteId: "รหัสรายการ",
    colSender: "ผู้ส่งมอบ",
    colReceiver: "จุดรับมอบ",
    colDetails: "รายละเอียดพัสดุ",
    colStatus: "สถานะ",
    colCreatedTime: "เวลาส่ง",
    colAckTime: "เวลารับทราบ",
    colAckBy: "ผู้รับทราบ",
    showingRecords: "แสดง {count} รายการข้อมูล",
    noAuditLogs: "ไม่พบข้อมูลที่ตรงกับเงื่อนไขการค้นหาในระบบ",
    copiedToClipboard: "คัดลอกรหัสรายการไปยังคลิปบอร์ดแล้ว"
  },
  EN: {
    appName: "Proof Note Manager",
    appDescription: "Real-time internal delivery proof logging and acknowledgment system",
    roleDelivery: "Internal Delivery Staff",
    roleWarehouse: "Sub-warehouse Staff",
    roleManager: "Operations Manager",
    signIn: "Sign In",
    signUp: "Register Account",
    signOut: "Sign Out",
    email: "Email Address",
    password: "Password",
    fullName: "Full Name",
    authHeaderTitle: "Proof Note Manager",
    authHeaderSubtitle: "Prevent internal delivery losses and resolve disputes instantly",
    authNoAccount: "Don't have an account?",
    authHasAccount: "Already have an account?",
    authRegisterNow: "Register here",
    authLoginNow: "Sign in here",
    authPrefillNotice: "Development credentials automatically prefilled",
    authPrefillDesc: "You can modify these fields freely to simulate logging in with other credentials.",
    fieldRequired: "This field is required",
    invalidEmail: "Please enter a valid email address",
    shortPassword: "Password must be at least 6 characters long",
    authErrorInvalid: "Invalid email, password, or chosen role configuration",
    authErrorExists: "This email address is already registered",
    authSuccessLogin: "Successfully signed in. Welcome back!",
    authSuccessRegister: "Registration completed successfully! Your account is ready.",
    
    // Delivery Dashboard
    deliveryFormTitle: "Record Handover Proof",
    deliveryFormDesc: "Submit delivery details quickly in 3 steps to establish ironclad proof.",
    recipientLabel: "Select Destination / Recipient",
    recipientPlaceholder: "Tap to select destination...",
    itemNoteLabel: "Item Note / Detail",
    itemNotePlaceholder: "E.g., Large package A-12, Urgent contract docs...",
    submitNote: "Submit Proof (Log Handover)",
    submitting: "Saving details...",
    deliverySuccess: "Delivery proof logged successfully!",
    mySentHistory: "My Sent Shipments Today",
    noSentHistory: "No logged shipments in your current shift.",
    searchPlaceholder: "Search keywords...",
    statusPending: "Pending Delivery",
    statusAcknowledged: "Acknowledged",
    timestampLabel: "Logged at:",
    toLabel: "To:",
    fromLabel: "Sender:",
    clicksCount: "Step {step} of 3",
    
    // Warehouse Dashboard
    warehouseFeedTitle: "Incoming Live Monitor",
    warehouseFeedDesc: "Real-time stream for warehouse operators to acknowledge arrived cargo.",
    incomingPendingTitle: "Incoming Shipments (Pending)",
    historicalAcknowledgedTitle: "Shift History (Acknowledged)",
    btnAcknowledge: "Acknowledge Receipt",
    btnAcknowledging: "Updating...",
    noPendingItems: "No incoming packages waiting for acknowledgment.",
    noAcknowledgedItems: "No packages acknowledged in this shift yet.",
    acknowledgedBy: "Ack by:",
    acknowledgedAt: "Ack at:",
    simulatorTitle: "Incoming Stream Simulator",
    simulatorDesc: "Trigger simulated drop-offs from delivery staff to verify live-feed responsiveness.",
    btnSimulate: "Simulate Incoming Package",
    simulationNote: "Simulated: {item} destined for {dest}",
    
    // Manager Dashboard
    managerConsoleTitle: "Operations Central Audit Console",
    managerConsoleDesc: "Audit, search, filter, and export delivery logs to settle disputes instantly.",
    searchFiltersTitle: "Advanced Search & Filters",
    filterByStatus: "Filter Status",
    filterBySender: "Filter Sender",
    filterByReceiver: "Filter Destination",
    allStatus: "All Statuses",
    allSenders: "All Senders",
    allReceivers: "All Destinations",
    clearFilters: "Reset Filters",
    btnExportCSV: "Export Audit Logs to CSV",
    colNoteId: "Note ID",
    colSender: "Sender",
    colReceiver: "Destination",
    colDetails: "Package Details",
    colStatus: "Status",
    colCreatedTime: "Sent At",
    colAckTime: "Ack At",
    colAckBy: "Ack By",
    showingRecords: "Showing {count} logs",
    noAuditLogs: "No audit logs found matching the selected filters.",
    copiedToClipboard: "Note ID copied to clipboard"
  }
};
