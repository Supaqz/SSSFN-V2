import { useMemo, useState } from 'react';
import {
  Activity, ArrowDownLeft, ArrowUpRight, Bell, BookOpen, CalendarDays,
  CheckCircle2, ChevronDown, CircleHelp, Coins, FileText, Home, Menu,
  Package, Search, Settings, ShieldCheck, Users, Wallet, X
} from 'lucide-react';

type ModuleKey = 'overview' | 'finance' | 'activity-expenses' | 'activities' | 'points' | 'documents' | 'students' | 'audit' | 'settings';

const navigation: { key: ModuleKey; label: string; group: string; icon: typeof Home }[] = [
  { key: 'overview', label: 'ภาพรวมระบบ', group: 'เมนูหลัก', icon: Home },
  { key: 'finance', label: 'การเงินห้อง', group: 'จัดการห้องเรียน', icon: Wallet },
  { key: 'activity-expenses', label: 'ค่าใช้จ่ายกิจกรรม', group: 'จัดการห้องเรียน', icon: Coins },
  { key: 'activities', label: 'กิจกรรมและเช็กชื่อ', group: 'กิจกรรม', icon: CalendarDays },
  { key: 'points', label: 'คะแนนและ Point Shop', group: 'กิจกรรม', icon: Package },
  { key: 'documents', label: 'คลังเอกสาร', group: 'ข้อมูลการเรียน', icon: BookOpen },
  { key: 'students', label: 'จัดการนักศึกษา', group: 'ผู้ดูแลระบบ', icon: Users },
  { key: 'audit', label: 'ประวัติการตรวจสอบ', group: 'ผู้ดูแลระบบ', icon: ShieldCheck },
  { key: 'settings', label: 'ตั้งค่าระบบ', group: 'ผู้ดูแลระบบ', icon: Settings }
];

const demoStats = [
  { label: 'ยอดเงินกองกลาง', value: '฿ 24,850.00', note: 'ข้อมูลตัวอย่าง', icon: Wallet, trend: 'ยอดคงเหลือปัจจุบัน' },
  { label: 'รายการรอตรวจสอบ', value: '08', note: 'ข้อมูลตัวอย่าง', icon: FileText, trend: 'สลิปและรายการชำระ' },
  { label: 'กิจกรรมที่กำลังเปิด', value: '03', note: 'ข้อมูลตัวอย่าง', icon: Activity, trend: 'ลงทะเบียน / เช็กชื่อ' },
  { label: 'นักศึกษาในระบบ', value: '42', note: 'ข้อมูลตัวอย่าง', icon: Users, trend: 'สมาชิกทุกห้อง' }
];

const descriptions: Record<ModuleKey, string> = {
  overview: 'ภาพรวมข้อมูลสำคัญและสถานะการทำงานของระบบ',
  finance: 'จัดการรอบเรียกเก็บ การชำระ เงินฝากส่วนบุคคล และสลิป',
  'activity-expenses': 'บันทึกและตรวจสอบค่าใช้จ่ายกิจกรรมจากเงินกองกลาง',
  activities: 'จัดการกิจกรรม การลงทะเบียน QR เช็กชื่อ และ Geofence',
  points: 'จัดการคะแนน คำขอแลกรางวัล และการแจกโดยผู้ดูแล',
  documents: 'คลังเอกสารรายวิชา พร้อมระบบตรวจสอบก่อนเผยแพร่',
  students: 'จัดการข้อมูลนักศึกษา ห้องเรียน และสิทธิ์ผู้ใช้งาน',
  audit: 'ตรวจสอบประวัติการเปลี่ยนแปลงข้อมูลและธุรกรรม',
  settings: 'ตั้งค่าระบบ การเชื่อมต่อ และการใช้ทรัพยากร Free Tier'
};

function App() {
  const [active, setActive] = useState<ModuleKey>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');
  const activeItem = navigation.find(item => item.key === active)!;
  const groups = useMemo(() => {
    const filtered = navigation.filter(item => item.label.toLowerCase().includes(search.toLowerCase()));
    return [...new Set(filtered.map(item => item.group))].map(group => ({
      group,
      items: filtered.filter(item => item.group === group)
    }));
  }, [search]);

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="mobile-scrim" aria-label="ปิดเมนู" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">S</div>
          <div><strong>SSSFN <span>V2</span></strong><small>ระบบบริการนักศึกษา</small></div>
          <button className="icon-button sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="ปิดเมนู"><X size={18}/></button>
        </div>
        <div className="workspace"><div className="workspace-avatar">FN</div><div><b>พื้นที่จัดการระบบ</b><small>Independent workspace</small></div><ChevronDown size={15}/></div>
        <div className="nav-search"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="ค้นหาเมนู..." /></div>
        <nav className="navigation">
          {groups.map(group => <section className="nav-group" key={group.group}>
            <p>{group.group}</p>
            {group.items.map(item => {
              const Icon = item.icon;
              return <button key={item.key} className={`nav-item ${active === item.key ? 'active' : ''}`} onClick={() => { setActive(item.key); setSidebarOpen(false); }}>
                <Icon size={18}/><span>{item.label}</span>
              </button>;
            })}
          </section>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="free-tier"><div className="free-icon"><ShieldCheck size={17}/></div><div><b>Free Tier Mode</b><small>ป้องกันค่าใช้จ่ายอัตโนมัติ</small></div><span className="status-dot"/></div>
          <div className="profile"><div className="profile-avatar">AD</div><div><b>ผู้ดูแลระบบตัวอย่าง</b><small>Demo mode · ยังไม่เชื่อมบัญชี</small></div><button className="icon-button" aria-label="ช่วยเหลือ"><CircleHelp size={17}/></button></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="เปิดเมนู"><Menu size={20}/></button><div className="breadcrumbs">SSSFN V2 <span>/</span> {activeItem.label}</div></div>
          <div className="topbar-right"><span className="environment"><i/> ระบบทดสอบ</span><button className="icon-button notification" aria-label="การแจ้งเตือน"><Bell size={19}/><i/></button><div className="top-avatar">AD</div></div>
        </header>
        <div className="page-content">
          <div className="page-heading"><div><div className="eyebrow">STUDENT SERVICE MANAGEMENT</div><h1>{activeItem.label}</h1><p>{descriptions[active]}</p></div><div className="heading-actions"><button className="secondary-button"><CalendarDays size={16}/> 29 ธ.ค. 2569</button><button className="primary-button" onClick={() => setActive('finance')}>ไปที่การเงิน <ArrowUpRight size={16}/></button></div></div>
          {active === 'overview' ? <>
            <div className="notice"><div className="notice-icon"><ShieldCheck size={18}/></div><div><b>โหมดทดลอง — ยังไม่เชื่อมต่อฐานข้อมูลจริง</b><p>ตัวเลขทั้งหมดเป็นข้อมูลตัวอย่าง ไม่มีการบันทึกธุรกรรมหรือส่งอีเมลจริง</p></div><span>SAFE PREVIEW</span></div>
            <div className="stats-grid">{demoStats.map(stat => { const Icon = stat.icon; return <article className="stat-card" key={stat.label}><div className="stat-top"><span>{stat.label}</span><div className="stat-icon"><Icon size={18}/></div></div><strong>{stat.value}</strong><small>{stat.note}</small><div className="stat-foot">{stat.trend}</div></article>; })}</div>
            <div className="content-grid">
              <section className="panel main-panel"><div className="panel-heading"><div><h2>รายการที่ต้องดำเนินการ</h2><p>ตัวอย่างรายการสำหรับหน้าแดชบอร์ด</p></div><button className="text-button" onClick={() => setActive('finance')}>ดูทั้งหมด <ArrowUpRight size={14}/></button></div>
                <div className="task-list">
                  <div className="task-row"><div className="task-icon amber"><FileText size={18}/></div><div className="task-copy"><b>ตรวจสอบสลิปการชำระเงิน</b><small>รายการรอตรวจสอบ 5 รายการ</small></div><span className="pill pending">รอตรวจสอบ</span></div>
                  <div className="task-row"><div className="task-icon blue"><Coins size={18}/></div><div className="task-copy"><b>อนุมัติค่าใช้จ่ายกิจกรรม</b><small>รอผู้อนุมัติ 2 รายการ</small></div><span className="pill review">รออนุมัติ</span></div>
                  <div className="task-row"><div className="task-icon violet"><BookOpen size={18}/></div><div className="task-copy"><b>ตรวจสอบเอกสารรายวิชา</b><small>เอกสารใหม่ 1 รายการ</small></div><span className="pill pending">รอตรวจสอบ</span></div>
                </div>
              </section>
              <section className="panel"><div className="panel-heading"><div><h2>กิจกรรมล่าสุด</h2><p>ภาพรวมระบบตัวอย่าง</p></div></div>
                <div className="activity-list"><div className="activity-entry"><span className="timeline-dot green"/><div><b>เตรียมพื้นที่ระบบใหม่</b><small>แยกจาก Production เดิม</small><time>ขั้นตอน Foundation</time></div></div><div className="activity-entry"><span className="timeline-dot blue"/><div><b>กำหนดนโยบาย Free Tier</b><small>ป้องกันการเกิดค่าใช้จ่ายเอง</small><time>ยืนยันแล้ว</time></div></div><div className="activity-entry"><span className="timeline-dot violet"/><div><b>กำหนดการเก็บสลิปถาวร</b><small>Private object storage</small><time>ยืนยันแล้ว</time></div></div></div>
              </section>
            </div>
            <section className="panel quick-panel"><div className="panel-heading"><div><h2>เข้าถึงโมดูล</h2><p>เลือกส่วนที่ต้องการตรวจสอบ</p></div></div><div className="quick-grid">{navigation.filter(item => item.key !== 'overview').slice(0,6).map(item => {const Icon=item.icon;return <button className="quick-link" key={item.key} onClick={()=>setActive(item.key)}><span><Icon size={18}/></span><b>{item.label}</b><ArrowUpRight size={15}/></button>;})}</div></section>
          </> : <section className="module-placeholder panel"><div className="placeholder-icon"><activeItem.icon size={28}/></div><h2>{activeItem.label}</h2><p>พื้นที่โมดูลนี้ถูกเตรียมไว้ในโครงสร้าง SSSFN V2 แล้ว ขั้นตอนถัดไปจะพัฒนาหน้าจอและ API ตาม Technical Specification โดยใช้ฐานข้อมูลทดสอบแยกต่างหาก</p><div className="placeholder-tags"><span>แยกจาก Production</span><span>Free Tier</span><span>ยังไม่เชื่อมข้อมูลจริง</span></div><button className="secondary-button" onClick={()=>setActive('overview')}>กลับภาพรวม</button></section>}
          <footer className="page-footer"><span>SSSFN V2 · Independent System</span><span>Build preview · Demo data only</span></footer>
        </div>
      </main>
    </div>
  );
}

export default App;