import { useMemo, useState } from 'react';
import {
  Activity, ArrowDownToLine, ArrowUpRight, Bell, BookOpen, CalendarDays,
  Check, ChevronDown, CircleHelp, Clock3, Coins, FileCheck2, FileText,
  Home, Menu, Package, Plus, Search, Settings, ShieldCheck, Users, Wallet, X
} from 'lucide-react';

type ModuleKey = 'overview'|'finance'|'activity-expenses'|'activities'|'points'|'documents'|'students'|'audit'|'settings';
type Row = { id:string; title:string; detail:string; amount?:string; status:string; date:string };
const nav:{key:ModuleKey;label:string;group:string;icon:any}[]=[
 {key:'overview',label:'ภาพรวมระบบ',group:'เมนูหลัก',icon:Home},
 {key:'finance',label:'การเงินห้อง',group:'จัดการห้องเรียน',icon:Wallet},
 {key:'activity-expenses',label:'ค่าใช้จ่ายกิจกรรม',group:'จัดการห้องเรียน',icon:Coins},
 {key:'activities',label:'กิจกรรมและเช็กชื่อ',group:'กิจกรรม',icon:CalendarDays},
 {key:'points',label:'คะแนนและ Point Shop',group:'กิจกรรม',icon:Package},
 {key:'documents',label:'คลังเอกสาร',group:'ข้อมูลการเรียน',icon:BookOpen},
 {key:'students',label:'จัดการนักศึกษา',group:'ผู้ดูแลระบบ',icon:Users},
 {key:'audit',label:'ประวัติการตรวจสอบ',group:'ผู้ดูแลระบบ',icon:ShieldCheck},
 {key:'settings',label:'ตั้งค่าระบบ',group:'ผู้ดูแลระบบ',icon:Settings}
];
const descriptions:Record<ModuleKey,string>={
 overview:'ภาพรวมข้อมูลสำคัญและสถานะการทำงานของระบบ',
 finance:'รอบเรียกเก็บ ยอดชำระ เงินฝากส่วนบุคคล และตรวจสอบสลิป',
 'activity-expenses':'บันทึกค่าใช้จ่ายจากเงินกองกลางและแสดงยอดเฉลี่ยต่อคน',
 activities:'จัดการกิจกรรม การลงทะเบียน QR เช็กชื่อ และ Geofence',
 points:'จัดการคะแนน คำขอแลกรางวัล และการแจกโดยผู้ดูแล',
 documents:'คลังเอกสารรายวิชา พร้อมระบบตรวจสอบก่อนเผยแพร่',
 students:'จัดการข้อมูลนักศึกษา ห้องเรียน และสิทธิ์ผู้ใช้งาน',
 audit:'ตรวจสอบประวัติการเปลี่ยนแปลงข้อมูลและธุรกรรม',
 settings:'ตั้งค่าระบบ การเชื่อมต่อ และการใช้ทรัพยากร Free Tier'
};
const seed:Record<Exclude<ModuleKey,'overview'|'settings'|'audit'>,Row[]>={
 finance:[
  {id:'FIN-001',title:'ค่าห้อง รอบ 1',detail:'FN A · นักศึกษา 38 คน',amount:'฿ 3,800.00',status:'รอตรวจสอบ',date:'29 ธ.ค. 2569'},
  {id:'FIN-002',title:'ค่าห้อง รอบ 2',detail:'FN B · นักศึกษา 42 คน',amount:'฿ 4,200.00',status:'จ่ายแล้ว',date:'28 ธ.ค. 2569'},
  {id:'FIN-003',title:'เงินฝากส่วนตัว',detail:'รหัส 6601001 · ทดสอบ',amount:'฿ 150.00',status:'บันทึกแล้ว',date:'27 ธ.ค. 2569'}
 ],
 'activity-expenses':[
  {id:'EXP-001',title:'วัสดุจัดกิจกรรมปฐมนิเทศ',detail:'สมาชิก ณ วันที่จัดกิจกรรม 42 คน · เฉลี่ย ฿ 25/คน',amount:'฿ 1,050.00',status:'รออนุมัติ',date:'28 ธ.ค. 2569'},
  {id:'EXP-002',title:'อุปกรณ์ทำความสะอาดห้อง',detail:'สมาชิก ณ วันที่จัดกิจกรรม 40 คน · เฉลี่ย ฿ 12.50/คน',amount:'฿ 500.00',status:'อนุมัติแล้ว',date:'20 ธ.ค. 2569'}
 ],
 activities:[
  {id:'ACT-001',title:'กิจกรรมปฐมนิเทศนักศึกษา',detail:'เปิดลงทะเบียน · เช็กชื่อด้วย QR',status:'กำลังเปิด',date:'30 ธ.ค. 2569'},
  {id:'ACT-002',title:'กิจกรรมจิตอาสา',detail:'อนุมัติแล้ว · ยังไม่แสดงต่อนักศึกษา',status:'ซ่อนอยู่',date:'05 ม.ค. 2570'}
 ],
 points:[
  {id:'PTS-001',title:'ขอแลกรางวัลสมุด',detail:'6601001 · หักคะแนนแบบ Hold',amount:'120 คะแนน',status:'รอดำเนินการ',date:'29 ธ.ค. 2569'},
  {id:'PTS-002',title:'แจกคะแนนกิจกรรม',detail:'ผู้ดูแลระบบเป็นผู้แจก',amount:'50 คะแนน',status:'สำเร็จ',date:'28 ธ.ค. 2569'}
 ],
 documents:[
  {id:'DOC-001',title:'เอกสารประกอบการเรียน บทที่ 1',detail:'วิชา Database · PDF 2.4 MB',status:'รออนุมัติ',date:'29 ธ.ค. 2569'},
  {id:'DOC-002',title:'แบบฝึกหัดระบบสารสนเทศ',detail:'วิชา Information System · DOCX',status:'เผยแพร่แล้ว',date:'27 ธ.ค. 2569'}
 ],
 students:[
  {id:'6601001',title:'นักศึกษาทดสอบ 01',detail:'ห้อง FN A · นักศึกษา',status:'ใช้งาน',date:'29 ธ.ค. 2569'},
  {id:'6601002',title:'นักศึกษาทดสอบ 02',detail:'ห้อง FN A · นักศึกษา',status:'ใช้งาน',date:'29 ธ.ค. 2569'},
  {id:'6601003',title:'เจ้าหน้าที่ทดสอบ',detail:'ห้อง FN B · Treasurer',status:'ใช้งาน',date:'28 ธ.ค. 2569'}
 ]
};
const statusClass=(s:string)=>s.includes('รอ')?'wait':s.includes('จ่าย')||s.includes('สำเร็จ')||s.includes('เผยแพร่')||s==='ใช้งาน'||s==='อนุมัติแล้ว'?'good':'neutral';
function App(){
 const [active,setActive]=useState<ModuleKey>('overview');
 const [mobile,setMobile]=useState(false);
 const [query,setQuery]=useState('');
 const [filter,setFilter]=useState('ทั้งหมด');
 const [modal,setModal]=useState(false);
 const [rows,setRows]=useState(seed);
 const [formTitle,setFormTitle]=useState('');
 const [formAmount,setFormAmount]=useState('');
 const [toast,setToast]=useState('');
 const item=nav.find(n=>n.key===active)!;
 const dataset=active in rows?rows[active as keyof typeof rows]:[];
 const filtered=useMemo(()=>dataset.filter(r=>(r.title+' '+r.detail+' '+r.id).toLowerCase().includes(query.toLowerCase())&&(filter==='ทั้งหมด'||r.status===filter)),[dataset,query,filter]);
 const showToast=(msg:string)=>{setToast(msg);window.setTimeout(()=>setToast(''),2600)};
 const addRow=()=>{
  if(!formTitle.trim())return;
  if(active in rows){
   const key=active as keyof typeof rows;
   setRows(prev=>({...prev,[key]:[{id:key.toUpperCase()+'-'+String(prev[key].length+1).padStart(3,'0'),title:formTitle,detail:'รายการตัวอย่างที่เพิ่มใน Demo',amount:formAmount||undefined,status:'รอตรวจสอบ',date:'29 ธ.ค. 2569'},...prev[key]]}));
  }
  setModal(false);setFormTitle('');setFormAmount('');showToast('เพิ่มรายการตัวอย่างแล้ว (ยังไม่บันทึกลงฐานข้อมูล)');
 };
 const groups=[...new Set(nav.map(n=>n.group))];
 return <div className="app-shell">
  {mobile&&<button className="mobile-scrim" onClick={()=>setMobile(false)} aria-label="ปิดเมนู"/>}
  <aside className={'sidebar '+(mobile?'sidebar-open':'')}>
   <div className="brand"><div className="brand-mark">S</div><div><strong>SSSFN <span>V2</span></strong><small>ระบบบริการนักศึกษา</small></div><button className="icon-button sidebar-close" onClick={()=>setMobile(false)}><X size={18}/></button></div>
   <div className="workspace"><div className="workspace-avatar">FN</div><div><b>พื้นที่จัดการระบบ</b><small>Independent workspace</small></div><ChevronDown size={15}/></div>
   <div className="nav-search"><Search size={16}/><input placeholder="ค้นหาเมนู..." value={query} onChange={e=>setQuery(e.target.value)}/></div>
   <nav className="navigation">{groups.map(g=><section className="nav-group" key={g}><p>{g}</p>{nav.filter(n=>n.group===g&&n.label.toLowerCase().includes(query.toLowerCase())).map(n=>{const I=n.icon;return <button key={n.key} className={'nav-item '+(active===n.key?'active':'')} onClick={()=>{setActive(n.key);setMobile(false);setQuery('');setFilter('ทั้งหมด')}}><I size={18}/><span>{n.label}</span></button>})}</section>)}</nav>
   <div className="sidebar-bottom"><div className="free-tier"><div className="free-icon"><ShieldCheck size={17}/></div><div><b>Free Tier Mode</b><small>จำกัดการใช้ทรัพยากร</small></div><span className="status-dot"/></div><div className="profile"><div className="profile-avatar">AD</div><div><b>ผู้ดูแลระบบตัวอย่าง</b><small>Demo mode · ไม่ได้เข้าสู่ระบบ</small></div><button className="icon-button"><CircleHelp size={17}/></button></div></div>
  </aside>
  <main className="main-area">
   <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={()=>setMobile(true)}><Menu size={20}/></button><div className="breadcrumbs">SSSFN V2 <span>/</span> {item.label}</div></div><div className="topbar-right"><span className="environment"><i/> ระบบทดลองแยก</span><button className="icon-button notification" onClick={()=>showToast('ไม่มีการแจ้งเตือนใหม่ใน Demo')}><Bell size={19}/></button><div className="top-avatar">AD</div></div></header>
   <div className="page-content">
    <div className="page-heading"><div><div className="eyebrow">STUDENT SERVICE MANAGEMENT</div><h1>{item.label}</h1><p>{descriptions[active]}</p></div><div className="heading-actions"><button className="secondary-button"><CalendarDays size={16}/> 29 ธ.ค. 2569</button>{active!=='overview'&&active!=='audit'&&active!=='settings'&&<button className="primary-button" onClick={()=>setModal(true)}><Plus size={16}/> เพิ่มรายการ</button>}</div></div>
    <div className="notice"><div className="notice-icon"><ShieldCheck size={18}/></div><div><b>เว็บทดสอบแยก — Demo Mode</b><p>ข้อมูลทั้งหมดเป็นข้อมูลจำลอง การเพิ่ม/เปลี่ยนสถานะยังไม่ส่งผลต่อฐานข้อมูลหรือธุรกรรมจริง</p></div><span>SAFE PREVIEW</span></div>
    {active==='overview'?<>
     <div className="stats-grid">{[{l:'เงินกองกลางตัวอย่าง',v:'฿ 24,850.00',i:Wallet,n:'ยอดจำลองเท่านั้น'},{l:'รายการรอตรวจสอบ',v:'08',i:FileCheck2,n:'สลิปและรายการชำระ'},{l:'กิจกรรมที่เปิดอยู่',v:'03',i:Activity,n:'ลงทะเบียน / เช็กชื่อ'},{l:'นักศึกษาในระบบ',v:'42',i:Users,n:'สมาชิกตัวอย่าง'}].map(s=>{const I=s.i;return <article className="stat-card" key={s.l}><div className="stat-top"><span>{s.l}</span><div className="stat-icon"><I size={18}/></div></div><strong>{s.v}</strong><small>{s.n}</small><div className="stat-foot">ข้อมูลตัวอย่าง · ไม่ใช่ยอดจริง</div></article>})}</div>
     <div className="content-grid"><section className="panel"><div className="panel-heading"><div><h2>รายการที่ต้องดำเนินการ</h2><p>รายการตัวอย่างเพื่อทดลองหน้าจอ</p></div><button className="text-button" onClick={()=>setActive('finance')}>ดูการเงิน <ArrowUpRight size={14}/></button></div>{[['ตรวจสอบสลิปการชำระเงิน','รอตรวจสอบ 5 รายการ','finance'],['อนุมัติค่าใช้จ่ายกิจกรรม','รอผู้อนุมัติ 2 รายการ','activity-expenses'],['ตรวจสอบเอกสารรายวิชา','เอกสารใหม่ 1 รายการ','documents']].map(([a,b,k])=><button className="task-row task-button" key={k} onClick={()=>setActive(k as ModuleKey)}><div className="task-icon amber"><FileText size={18}/></div><div className="task-copy"><b>{a}</b><small>{b}</small></div><span className="pill wait">เปิดดู</span></button>)}</section><section className="panel"><div className="panel-heading"><div><h2>สถานะระบบ</h2><p>สภาพแวดล้อมทดสอบ</p></div></div><div className="system-row"><span>Frontend</span><b className="online">พร้อมใช้งาน</b></div><div className="system-row"><span>ฐานข้อมูล</span><b className="offline">ยังไม่เชื่อมต่อ</b></div><div className="system-row"><span>จัดเก็บสลิป R2</span><b className="offline">ยังไม่เชื่อมต่อ</b></div><div className="system-row"><span>อีเมล Resend</span><b className="offline">ยังไม่เชื่อมต่อ</b></div><div className="system-row"><span>Google OAuth</span><b className="offline">ยังไม่เชื่อมต่อ</b></div></section></div>
     <section className="panel"><div className="panel-heading"><div><h2>เข้าถึงโมดูล</h2><p>เปิดดูหน้าจอตัวอย่างแต่ละส่วน</p></div></div><div className="quick-grid">{nav.filter(n=>n.key!=='overview').map(n=>{const I=n.icon;return <button className="quick-link" key={n.key} onClick={()=>setActive(n.key)}><span><I size={18}/></span><b>{n.label}</b><ArrowUpRight size={15}/></button>})}</div></section>
    </>:active==='settings'?<section className="panel settings-panel"><div className="panel-heading"><div><h2>การเชื่อมต่อบริการ</h2><p>สถานะทรัพยากรของระบบ V2 แยกจาก Production</p></div></div>{[['Supabase PostgreSQL','ฐานข้อมูลหลัก','ยังไม่ตั้งค่า'],['Cloudflare R2','จัดเก็บสลิปถาวร','ยังไม่ตั้งค่า'],['Resend','ส่งอีเมลแจ้งเตือน','ยังไม่ตั้งค่า'],['Google OAuth','เข้าสู่ระบบบัญชีมหาวิทยาลัย','ยังไม่ตั้งค่า'],['Cloudflare Workers','API และการตรวจสอบสิทธิ์','ยังไม่ตั้งค่า']].map(x=><div className="setting-row" key={x[0]}><div><b>{x[0]}</b><small>{x[1]}</small></div><span className="pill neutral">{x[2]}</span></div>)}</section>:active==='audit'?<section className="panel"><div className="panel-heading"><div><h2>Audit Log</h2><p>ตัวอย่างการเปลี่ยนแปลงที่ระบบจะบันทึก</p></div></div>{[['ระบบ','สร้างสภาพแวดล้อม V2','29 ธ.ค. 2569 22:10'],['ผู้ดูแลระบบ','กำหนดนโยบาย Free Tier','29 ธ.ค. 2569 22:15'],['ระบบ','เปิดใช้ Demo Mode','29 ธ.ค. 2569 22:20']].map(x=><div className="audit-row" key={x[1]}><ShieldCheck size={17}/><div><b>{x[1]}</b><small>{x[0]} · {x[2]}</small></div></div>)}</section>:<section className="panel table-panel"><div className="panel-heading"><div><h2>{item.label}</h2><p>{filtered.length} รายการในชุดข้อมูลตัวอย่าง</p></div><div className="table-tools"><label className="table-search"><Search size={15}/><input placeholder="ค้นหารายการ..." value={query} onChange={e=>setQuery(e.target.value)}/></label><select value={filter} onChange={e=>setFilter(e.target.value)}><option>ทั้งหมด</option>{[...new Set(dataset.map(r=>r.status))].map(s=><option key={s}>{s}</option>)}</select></div></div><div className="table-wrap"><table><thead><tr><th>รายการ</th><th>รายละเอียด</th><th>จำนวนเงิน / คะแนน</th><th>สถานะ</th><th>วันที่</th><th></th></tr></thead><tbody>{filtered.map(r=><tr key={r.id}><td><b>{r.title}</b><small>{r.id}</small></td><td>{r.detail}</td><td>{r.amount||'—'}</td><td><span className={'pill '+statusClass(r.status)}>{r.status}</span></td><td>{r.date}</td><td><button className="text-button" onClick={()=>showToast('ข้อมูลนี้เป็นรายการตัวอย่าง ไม่สามารถอนุมัติธุรกรรมจริงได้')}>รายละเอียด</button></td></tr>)}</tbody></table>{filtered.length===0&&<div className="empty-state">ไม่พบรายการที่ค้นหา</div>}</div></section>}
    <footer className="page-footer"><span>SSSFN V2 · Independent System</span><span>Demo data only · No production connection</span></footer>
   </div>
  </main>
  {modal&&<div className="modal-backdrop" onClick={()=>setModal(false)}><section className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><h2>เพิ่มรายการตัวอย่าง</h2><p>{item.label} · Demo mode</p></div><button className="icon-button" onClick={()=>setModal(false)}><X size={18}/></button></div><label>ชื่อรายการ<input value={formTitle} onChange={e=>setFormTitle(e.target.value)} placeholder="ระบุชื่อรายการ"/></label><label>จำนวนเงิน / คะแนน (ถ้ามี)<input value={formAmount} onChange={e=>setFormAmount(e.target.value)} placeholder="เช่น ฿ 500.00"/></label><div className="modal-note">รายการนี้จะเพิ่มเฉพาะในข้อมูลตัวอย่างบนหน้าจอเท่านั้น ไม่สร้างธุรกรรมหรือส่งข้อมูลไปบริการภายนอก</div><div className="modal-actions"><button className="secondary-button" onClick={()=>setModal(false)}>ยกเลิก</button><button className="primary-button" onClick={addRow}><Check size={16}/> เพิ่มรายการ</button></div></section></div>}
  {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
 </div>
}
export default App;
