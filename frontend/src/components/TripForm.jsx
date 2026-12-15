"use client";

import { useState, useEffect } from "react";
import ItineraryView from "./ItineraryView";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const cities = {"Indonesia":["Jakarta","Bandung","Yogyakarta","Surabaya","Denpasar","Ubud","Lombok","Labuan Bajo","Medan","Makassar","Semarang","Malang","Padang","Manado","Balikpapan","Banyuwangi","Solo","Bogor","Batu","Pontianak","Banjarmasin","Ambon","Jayapura","Sorong","Kupang","Banda Aceh","Palembang","Pekanbaru","Ternate"],"Japan":["Tokyo","Kyoto","Osaka","Sapporo","Fukuoka"],"Thailand":["Bangkok","Chiang Mai","Phuket","Krabi"],"Cambodia":["Phnom Penh","Siem Reap","Battambang"],"Malaysia":["Kuala Lumpur","Penang","Malacca"],"Singapore":["Singapore"],"Vietnam":["Hanoi","Ho Chi Minh City","Da Nang","Hoi An"],"South Korea":["Seoul","Busan","Jeju"],"Australia":["Sydney","Melbourne","Perth"],"France":["Paris","Lyon","Nice"],"Italy":["Rome","Florence","Venice"],"United Kingdom":["London","Edinburgh"],"United States":["New York","Los Angeles","San Francisco"],"United Arab Emirates":["Dubai","Abu Dhabi"],"Turkey":["Istanbul","Antalya"],"India":["Delhi","Mumbai","Jaipur","Goa"],"China":["Beijing","Shanghai","Chengdu"],"Taiwan":["Taipei","Kaohsiung"],"Philippines":["Manila","Cebu","Palawan"],"Germany":["Berlin","Munich","Hamburg"],"Spain":["Madrid","Barcelona","Seville"],"Netherlands":["Amsterdam","Rotterdam"],"New Zealand":["Auckland","Queenstown"],"Canada":["Toronto","Vancouver","Montreal"],"Egypt":["Cairo","Luxor"],"Morocco":["Marrakech","Fez"],"Portugal":["Lisbon","Porto"],"Switzerland":["Zurich","Geneva"],"Greece":["Athens","Thessaloniki"]};

function localPlan(form) {
  const themes = ["Orientasi kota","Budaya dan sejarah","Alam dan rekreasi","Kuliner lokal"];
  const activities = [["Pusat kota","Pasar lokal","Ruang publik"],["Museum","Kawasan bersejarah","Galeri"],["Taman","Wisata alam","Jalur pejalan kaki"],["Sarapan lokal","Pasar makanan","Restoran lokal"]];
  const budgetTip = form.budget === "Ekonomis" ? "Prioritaskan kegiatan gratis dan transportasi umum." : form.budget === "Premium" ? "Pertimbangkan tur privat dan transportasi nyaman." : "Seimbangkan aktivitas gratis dan berbayar.";
  const pace = form.travelStyle === "Keluarga" ? "Sediakan jeda istirahat keluarga." : form.travelStyle === "Pasangan" ? "Sisihkan waktu santai berdua." : form.travelStyle === "Solo" ? "Pilih tempat publik dan rute yang mudah." : "Sesuaikan tempo dengan kondisi Anda.";
  const offset = Math.max(0, ["Santai","Budaya","Petualangan","Kuliner"].indexOf(form.travelStyle));
  return {trip_title: form.destination+" — Demo non-AI",destination_summary:form.travelStyle+" · "+form.budget+" · "+form.travelers+" wisatawan. Contoh kategori aktivitas, bukan lokasi terverifikasi.",currency:"",estimated_total_cost:"Harga belum diverifikasi",daily_itinerary:Array.from({length:form.durationDays},(_,i)=>({day:i+1,theme:themes[(i+offset)%4],activities:activities[(i+offset)%4].map((place,j)=>({time_slot:["Pagi","Siang","Sore"][j],place_name:place,description:"Cari pilihan di "+form.destination+" sesuai anggaran dan minat.",estimated_cost:"Belum diverifikasi",transport_tip:budgetTip+" "+pace+" Periksa rute dan jam buka. Alternatif: pilih "+activities[(i+offset+1)%4][j]+" jika kegiatan utama tidak tersedia."}))})),hotel_recommendations:[],disclaimer:"DEMO NON-AI lokal. Tidak ada pemesanan, harga atau lokasi terverifikasi. Data hanya disimpan di browser."};
}

export default function TripForm({ compact=false }) {
  const [form,setForm] = useState({destination:"",startDate:"",durationDays:3,travelers:2,budget:"Sedang",travelStyle:"Santai",language:"id"});
  useEffect(() => { const destination = new URLSearchParams(window.location.search).get("destination"); if(destination) setForm(current=>({...current,destination:destination.slice(0,150)})); }, []);
  const [country,setCountry] = useState("Indonesia");
  const [countrySearch,setCountrySearch] = useState("");
  const filteredCountries = Object.keys(cities).filter(c => c.toLowerCase().includes(countrySearch.trim().toLowerCase()) || c === country);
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
      let token; try { token = localStorage.getItem("ignavora_token"); } catch { /* guest mode */ }
      const response=await fetch(`${API_URL}/api/plan`,{method:"POST",signal:AbortSignal.timeout(75000),headers:{ "Content-Type":"application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },body:JSON.stringify(form)});
      const data=await response.json().catch(()=>null);
      if(!data) throw new Error("Server mengirim respons tidak valid. Gunakan demo lokal atau coba lagi.");
      if(!response.ok) throw new Error(data.error||"Rencana perjalanan gagal dibuat");
      setResult(data);
    } catch(requestError) { setError(requestError instanceof TypeError || requestError.name === "TimeoutError" ? "Layanan itinerary belum dapat dihubungi. Silakan coba lagi nanti." : requestError.message); }
    finally { setLoading(false); }
  }
  function demo() {
    if (!form.destination.trim() || !Number.isInteger(form.durationDays) || form.durationDays<1 || form.durationDays>30 || !Number.isInteger(form.travelers) || form.travelers<1 || form.travelers>20) { setError("Isi destinasi, durasi 1–30 hari dan wisatawan 1–20."); return; }
    const plan=localPlan(form); setResult(plan); setError("");
    try { localStorage.setItem("ignavora_demo_trip",JSON.stringify(plan)); } catch { setError("Penyimpanan browser tidak tersedia; rencana tetap ditampilkan."); }
  }
  function restoreDemo() {
    try {
      const saved = JSON.parse(localStorage.getItem("ignavora_demo_trip") || "null");
      if (!saved || !Array.isArray(saved.daily_itinerary) || typeof saved.trip_title !== "string") { setError("Belum ada itinerary demo tersimpan."); return; }
      setResult(saved); setError("");
    } catch { setError("Itinerary lokal tidak dapat dibuka."); }
  }
  return (
    <div>
      <form onSubmit={submit} className={`grid gap-4 rounded-2xl bg-white p-5 text-slate-950 shadow-xl ring-1 ring-slate-200 ${compact?"grid-cols-1":"md:grid-cols-2"}`}>
        <div className={compact?"":"md:col-span-2"}><label htmlFor="destination" className="mb-2 block text-sm font-bold">Destinasi</label><input id="destination" name="destination" value={form.destination} onChange={update} required maxLength={150} list="destination-options" placeholder="Cari kota atau ketik manual" className="h-12 w-full rounded-lg border border-slate-300 px-4"/><label htmlFor="country" className="mt-2 block text-sm">Negara (filter pilihan kota)</label><input aria-label="Cari negara" value={countrySearch} onChange={e=>setCountrySearch(e.target.value)} placeholder="Cari negara..." className="mb-2 w-full rounded-lg border p-2"/><select id="country" value={country} onChange={e=>setCountry(e.target.value)} className="w-full rounded-lg border p-2">{filteredCountries.map(c=><option key={c}>{c}</option>)}</select><datalist id="destination-options">{cities[country].map(c=><option key={c} value={c+", "+country}/>)}</datalist></div>
        {!compact && <>
          <div><label htmlFor="startDate" className="mb-2 block text-sm font-bold">Tanggal mulai</label><input id="startDate" name="startDate" type="date" value={form.startDate} onChange={update} className="h-12 w-full rounded-lg border border-slate-300 px-4"/></div>
          <div><label htmlFor="durationDays" className="mb-2 block text-sm font-bold">Durasi hari</label><input id="durationDays" name="durationDays" type="number" min="1" max="30" value={form.durationDays} onChange={update} className="h-12 w-full rounded-lg border border-slate-300 px-4"/></div>
          <div><label htmlFor="travelers" className="mb-2 block text-sm font-bold">Jumlah wisatawan</label><input id="travelers" name="travelers" type="number" min="1" max="20" value={form.travelers} onChange={update} className="h-12 w-full rounded-lg border border-slate-300 px-4"/></div>
          <div><label htmlFor="budget" className="mb-2 block text-sm font-bold">Anggaran</label><select id="budget" name="budget" value={form.budget} onChange={update} className="h-12 w-full rounded-lg border border-slate-300 px-4"><option>Ekonomis</option><option>Sedang</option><option>Premium</option></select></div>
          <div><label htmlFor="travelStyle" className="mb-2 block text-sm font-bold">Gaya perjalanan</label><select id="travelStyle" name="travelStyle" value={form.travelStyle} onChange={update} className="h-12 w-full rounded-lg border border-slate-300 px-4"><option>Santai</option><option>Budaya</option><option>Solo</option><option>Pasangan</option><option>Petualangan</option><option>Keluarga</option><option>Fotografi</option><option>Kuliner</option></select></div>
          <div><label htmlFor="language" className="mb-2 block text-sm font-bold">Bahasa itinerary</label><select id="language" name="language" value={form.language} onChange={update} className="h-12 w-full rounded-lg border border-slate-300 px-4"><option value="id">Bahasa Indonesia</option><option value="en">English</option></select></div>
        </>}
        <button type="submit" disabled={loading} className="h-12 rounded-lg bg-amber-500 px-5 font-bold text-slate-950 disabled:opacity-60 md:self-end">{loading?"Menyusun...":"Buat itinerary"}</button>
      </form>
      <button type="button" disabled={loading} onClick={demo} className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-3 font-bold text-slate-900">Coba demo lokal non-AI</button>
      <button type="button" disabled={loading} onClick={restoreDemo} className="ml-2 mt-4 rounded-lg border border-slate-300 bg-white px-4 py-3 font-bold text-slate-900">Buka demo tersimpan</button>
      {error && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {result && <ItineraryView itinerary={result}/>}
    </div>
  );
}
