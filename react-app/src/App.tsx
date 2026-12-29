import { useState } from "react";

export default function App() {
  const [active, setActive] = useState("ภาพรวม");
  const sections = ["ภาพรวม", "กิจกรรม", "การเงินห้อง", "คลังเอกสาร", "จัดการระบบ"];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 md:flex">
      <aside className="w-full shrink-0 bg-slate-900 p-5 text-white md:sticky md:top-0 md:h-screen md:w-64">
        <div className="mb-8">
          <p className="text-xs font-semibold tracking-[0.2em] text-sky-300">SSSFN</p>
          <h1 className="mt-1 text-xl font-bold">ระบบบริการนักศึกษา</h1>
          <p className="mt-1 text-xs text-slate-400">React migration scaffold</p>
        </div>
        <nav className="flex gap-2 overflow-x-auto md:flex-col">
          {sections.map((section) => (
            <button key={section} onClick={() => setActive(section)} className={`whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm transition ${active === section ? "bg-sky-500 text-white" : "text-slate-300 hover:bg-slate-800"}`}>
              {section}
            </button>
          ))}
        </nav>
        <div className="mt-8 hidden border-t border-slate-700 pt-4 text-xs text-slate-400 md:block">โครงสร้างใหม่แยกจากระบบเดิม</div>
      </aside>
      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-6 py-4 backdrop-blur">
          <p className="text-sm text-slate-500">SSSFN V2 / Migration</p>
          <h2 className="text-lg font-semibold">{active}</h2>
        </header>
        <section className="p-6">
          <div className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">Scaffold only</span>
            <h3 className="mt-4 text-2xl font-bold">เตรียมโครงสร้าง React + Vite + TypeScript</h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">หน้านี้เป็นจุดเริ่มต้นสำหรับทยอยย้ายโมดูลจากระบบเดิม โดยยังไม่เชื่อมต่อ Backend, Firebase, Pusher หรือข้อมูล Production</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {["React + TypeScript", "Vite build", "Tailwind CSS", "แยกโฟลเดอร์จากระบบเดิม", "ยังไม่เรียก API", "ยังไม่ Deploy"].map((item) => <div key={item} className="rounded-xl bg-slate-50 p-4 text-sm font-medium text-slate-700">{item}</div>)}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
