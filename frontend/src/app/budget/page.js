"use client";
import { useState } from "react";

export default function BudgetPage() {
  const [days,setDays]=useState("5");
  const [people,setPeople]=useState("2");
  const [currency,setCurrency]=useState("IDR");
  const [reserve,setReserve]=useState("10");
  const [costs,setCosts]=useState({transport:"0",stay:"0",food:"0",activities:"0",other:"0"});
  const fields=[["transport","Transport pulang pergi / orang"],["stay","Penginapan / malam (total)"],["food","Makanan / orang / hari"],["activities","Aktivitas / orang / hari"],["other","Biaya lain (total)"]];
  const valid=(v,max)=>v!==""&&Number.isFinite(Number(v))&&Number(v)>=0&&Number(v)<=max;
  const ok=valid(days,365)&&Number(days)>=1&&Number.isInteger(Number(days))&&valid(people,100)&&Number(people)>=1&&Number.isInteger(Number(people))&&Object.values(costs).every(v=>valid(v,1e12))&&valid(reserve,100);
  const d=Number(days),p=Number(people);
  const items=[Number(costs.transport)*p,Number(costs.stay)*Math.max(0,d-1),Number(costs.food)*p*d,Number(costs.activities)*p*d,Number(costs.other)];
  const subtotal=items.reduce((a,b)=>a+b,0);
  const contingency=subtotal*Number(reserve)/100;
  const total=subtotal+contingency;
  const money=v=>new Intl.NumberFormat("id-ID",{style:"currency",currency,maximumFractionDigits:currency==="IDR"?0:2}).format(v);
  return <main className="mx-auto max-w-5xl px-6 pb-20 pt-28"><h1 className="text-4xl font-bold text-[#0B1426]">IGNAVORA Budget</h1><p className="mt-3 text-slate-600">Hitung anggaran perjalanan berdasarkan biaya yang Anda masukkan. Bukan harga langsung dari mitra.</p><div className="mt-8 grid gap-8 md:grid-cols-2"><section className="space-y-4 rounded-2xl border p-6"><label className="block">Mata uang<select className="mt-1 block w-full rounded border p-3" value={currency} onChange={e=>setCurrency(e.target.value)}>{["IDR","USD","EUR","SGD","THB","MYR"].map(c=><option key={c}>{c}</option>)}</select></label><p className="text-sm text-slate-600">Mengganti mata uang tidak mengonversi nominal.</p>{[["Durasi (hari)",days,setDays,365],["Jumlah wisatawan",people,setPeople,100]].map(([label,value,set,max])=><label key={label} className="block">{label}<input className="mt-1 block w-full rounded border p-3" type="number" min="1" max={max} step="1" value={value} onChange={e=>set(e.target.value)}/></label>)}{fields.map(([key,label])=><label key={key} className="block">{label}<input className="mt-1 block w-full rounded border p-3" type="number" min="0" max="1000000000000" step="any" value={costs[key]} onChange={e=>setCosts(prev=>({...prev,[key]:e.target.value}))}/></label>)}<label className="block">Cadangan (%)<input className="mt-1 block w-full rounded border p-3" type="number" min="0" max="100" step="any" value={reserve} onChange={e=>setReserve(e.target.value)}/></label></section><section aria-live="polite" className="h-fit rounded-2xl bg-[#0B1426] p-6 text-white"><h2 className="text-xl font-bold">Estimasi anggaran</h2>{ok?<><dl className="mt-5 space-y-3">{fields.map(([key,label],i)=><div key={key} className="flex justify-between gap-4"><dt>{label.split(" /")[0]}</dt><dd>{money(items[i])}</dd></div>)}<div className="flex justify-between"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div><div className="flex justify-between"><dt>Cadangan {reserve}%</dt><dd>{money(contingency)}</dd></div></dl><p className="mt-6 text-3xl font-bold text-[#D4AF37]">{money(total)}</p><p className="mt-2">{money(total/p)} per wisatawan</p><p>{money(total/d)} per hari (rombongan)</p></>:<p className="mt-4">Masukkan durasi, jumlah wisatawan dan biaya yang valid.</p>}<a href="/planner" className="mt-6 inline-block rounded-lg bg-[#D4AF37] px-5 py-3 font-bold text-[#0B1426]">Buat itinerary</a></section></div></main>;
}
