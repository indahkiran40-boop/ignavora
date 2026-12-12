"use client";

import Link from "next/link";
import { useState } from "react";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const links = [["Destinasi","/explore"],["Trip Planner","/planner"],["Perjalanan Saya","/my-trips"],["Tentang","/about"]];
  return (
    <header className="fixed inset-x-0 top-0 z-50 h-[72px] border-b border-slate-200 bg-white">
      <nav className="mx-auto flex h-full max-w-7xl items-center justify-between px-6" aria-label="Navigasi utama">
        <Link href="/" className="flex items-center gap-3 text-slate-950"><span className="grid h-9 w-9 place-items-center rounded-lg bg-amber-500 text-sm font-black">I</span><span className="text-lg font-bold">IGNAVORA</span></Link>
        <div className="hidden items-center gap-6 md:flex">
          {links.map(([label,href]) => <Link key={href} href={href} className="text-sm font-medium text-slate-700">{label}</Link>)}
          <Link href="/login" className="rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-bold text-white">Masuk</Link>
        </div>
        <button type="button" className="rounded-lg border border-slate-300 px-3 py-2 text-sm md:hidden" aria-expanded={open} onClick={() => setOpen((value)=>!value)}>Menu</button>
      </nav>
      {open && <div className="fixed inset-x-0 top-[72px] min-h-[calc(100vh-72px)] bg-white p-6 md:hidden"><div className="flex flex-col gap-2">{links.map(([label,href]) => <Link key={href} href={href} className="border-b border-slate-100 py-4 text-base font-semibold" onClick={()=>setOpen(false)}>{label}</Link>)}<Link href="/login" className="mt-4 rounded-lg bg-slate-950 px-4 py-3 text-center font-bold text-white" onClick={()=>setOpen(false)}>Masuk</Link></div></div>}
    </header>
  );
}
