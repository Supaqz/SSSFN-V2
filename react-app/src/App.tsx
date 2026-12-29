import { useState } from "react";

export default function App() {
  const [legacyLoaded, setLegacyLoaded] = useState(false);

  return (
    <main className="relative h-[100dvh] min-h-[480px] w-full overflow-hidden bg-slate-100">
      {!legacyLoaded && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-slate-50 px-6 text-center">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-700" aria-hidden="true" />
          <h1 className="text-base font-semibold text-slate-800">กำลังเปิดระบบบริการนักศึกษา SSSFN</h1>
          <p className="max-w-md text-sm leading-6 text-slate-500">
            กำลังโหลดระบบหลักและเชื่อมต่อบริการเดิม โดยใช้ข้อมูลและสิทธิ์จากระบบต้นทาง
          </p>
          <a
            className="text-sm font-medium text-emerald-700 underline underline-offset-4"
            href="/legacy/index.html"
            target="_blank"
            rel="noreferrer"
          >
            เปิดระบบในแท็บใหม่
          </a>
        </div>
      )}
      <iframe
        title="ระบบบริการนักศึกษา SSSFN"
        src="/legacy/index.html"
        className="h-full w-full border-0 bg-white"
        allow="camera; geolocation; clipboard-read; clipboard-write; fullscreen; identity-credentials-get"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={() => setLegacyLoaded(true)}
      />
    </main>
  );
}
