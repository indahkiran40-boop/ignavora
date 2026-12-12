"use client";
import { useEffect,useState } from "react";
const API_URL=process.env.NEXT_PUBLIC_API_URL||"http://localhost:4000";
export default function AdminPage(){
 const [stats,setStats]=useState(null);
 const [error,setError]=useState(()=>typeof window==="undefined" ? "" : localStorage.getItem("ignavora_token") ? "" : "Masuk dengan akun admin untuk membuka dashboard.");
 useEffect(()=>{
   const token=typeof window!=="undefined"?localStorage.getItem("ignavora_token"):null;
   if(!token) return;
   fetch(`${API_URL}/api/admin/stats`,{headers:{Authorization:`Bearer ${token}`}})
     .then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"Gagal memuat statistik");return d})
     .then(setStats)
     .catch(e=>setError(e.message));
 },[]);
 return <main id="top" className="mx-auto min-h-[700px] max-w-6xl px-6 pb-20 pt-32"><p className="text-sm font-bold text-amber-700">ADMIN</p><h1 className="mt-3 text-4xl font-bold">Dashboard affiliate</h1>{error?<p className="mt-8 rounded-lg border border-slate-200 bg-white p-5 text-slate-600">{error}</p>:stats&&<div className="mt-8 grid gap-5 md:grid-cols-3"><article className="rounded-2xl bg-slate-950 p-6 text-white"><p className="text-sm text-slate-300">Itinerary dibuat</p><p className="mt-3 text-4xl font-bold">{stats.totalItineraries}</p></article>{stats.partnerClicks.map(partner=><article key={partner.id} className="rounded-2xl border border-slate-200 bg-white p-6"><p className="text-sm text-slate-500">{partner.category}</p><h2 className="mt-2 text-xl font-bold">{partner.name}</h2><p className="mt-4 text-3xl font-bold text-amber-700">{partner.clicks} klik</p></article>)}</div>}</main>
}
