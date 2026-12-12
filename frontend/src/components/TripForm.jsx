"use client";

import { useState } from "react";
import ItineraryView from "./ItineraryView";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function TripForm({ compact=false }) {
  const [form,setForm] = useState({destination:"",startDate:"",durationDays:3,travelers:2,budget:"Sedang",travelStyle:"Santai",language:"id"});
  const [result,setResult] = useState(null);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");

  function update(event) {
    const {name,value} = event.target;
    setForm((current)=>({...current,[name]:name==="durationDays"||name==="travelers"?Number(value):value}));
  }
  async function submit(event) {
    event.preventDefault(); setLoading(true); setError(""); setResult(null);
    try {
      const token = localStorage.getItem("ignavora_token");
      const response=await fetch(`${API_URL}/api/plan`,{method:"POST",headers:{ "Content-Type":"application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },body:JSON.stringify(form)});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||"Rencana perjalanan gagal dibuat");
      setResult(data);
    } catch(requestError) { setError(requestError instanceof TypeError ? "Layanan itinerary belum dapat dihubungi. Silakan coba lagi nanti." : requestError.message); }
    finally { setLoading(false); }
  }
  return (
    <div>
      <form onSubmit={submit} className={`grid gap-4 rounded-2xl bg-white p-5 shadow-xl ring-1 ring-slate-200 ${compact?"md:grid-cols-5":"md:grid-cols-2"}`}>
        <div className={compact?"":"md:col-span-2"}><label htmlFor="destination" className="mb-2 block text-sm font-bold">Destinasi</label><input id="destination" name="destination" value={form.destination} onChange={update} required placeholder="Bali, Yogyakarta, Tokyo" className="h-12 w-full rounded-lg border border-slate-300 px-4"/></div>
        {!compact && <>
          <div><label htmlFor="startDate" className="mb-2 block text-sm font-bold">Tanggal mulai</label><input id="startDate" name="startDate" type="date" value={form.startDate} onChange={update} className="h-12 w-full rounded-lg border border-slate-300 px-4"/></div>
          <div><label htmlFor="durationDays" className="mb-2 block text-sm font-bold">Durasi hari</label><input id="durationDays" name="durationDays" type="number" min="1" max="30" value={form.durationDays} onChange={update} className="h-12 w-full rounded-lg border border-slate-300 px-4"/></div>
          <div><label htmlFor="travelers" className="mb-2 block text-sm font-bold">Jumlah wisatawan</label><input id="travelers" name="travelers" type="number" min="1" max="20" value={form.travelers} onChange={update} className="h-12 w-full rounded-lg border border-slate-300 px-4"/></div>
          <div><label htmlFor="budget" className="mb-2 block text-sm font-bold">Anggaran</label><select id="budget" name="budget" value={form.budget} onChange={update} className="h-12 w-full rounded-lg border border-slate-300 px-4"><option>Ekonomis</option><option>Sedang</option><option>Premium</option></select></div>
          <div><label htmlFor="travelStyle" className="mb-2 block text-sm font-bold">Gaya perjalanan</label><select id="travelStyle" name="travelStyle" value={form.travelStyle} onChange={update} className="h-12 w-full rounded-lg border border-slate-300 px-4"><option>Santai</option><option>Petualangan</option><option>Keluarga</option><option>Fotografi</option><option>Kuliner</option></select></div>
          <div><label htmlFor="language" className="mb-2 block text-sm font-bold">Bahasa itinerary</label><select id="language" name="language" value={form.language} onChange={update} className="h-12 w-full rounded-lg border border-slate-300 px-4"><option value="id">Bahasa Indonesia</option><option value="en">English</option></select></div>
        </>}
        <button type="submit" disabled={loading} className="h-12 rounded-lg bg-amber-500 px-5 font-bold text-slate-950 disabled:opacity-60 md:self-end">{loading?"Menyusun...":"Buat itinerary"}</button>
      </form>
      {error && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {result && <ItineraryView itinerary={result}/>}
    </div>
  );
}
