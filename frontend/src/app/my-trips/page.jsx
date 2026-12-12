"use client";
import { useEffect,useState } from "react";
const API_URL=process.env.NEXT_PUBLIC_API_URL||"http://localhost:4000";
export default function MyTripsPage(){
 const [trips,setTrips]=useState([]);
 const [error,setError]=useState(()=>typeof window==="undefined" ? "" : localStorage.getItem("ignavora_token") ? "" : "Masuk untuk melihat perjalanan yang tersimpan.");
 useEffect(()=>{
   const token=typeof window!=="undefined"?localStorage.getItem("ignavora_token"):null;
   if(!token) return;
   fetch(`${API_URL}/api/user/trips`,{headers:{Authorization:`Bearer ${token}`}})
     .then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"Gagal memuat perjalanan");return d})
     .then(setTrips)
     .catch(e=>setError(e.message));
 },[]);
 return <main id="top" className="mx-auto min-h-[700px] max-w-6xl px-6 pb-20 pt-32"><p className="text-sm font-bold text-amber-700">AKUN SAYA</p><h1 className="mt-3 text-4xl font-bold">Perjalanan tersimpan</h1>{error?<div className="mt-8 rounded-xl border border-slate-200 bg-white p-6"><p className="text-slate-600">{error}</p><a href="/login" className="mt-4 inline-block rounded-lg bg-slate-950 px-4 py-3 text-sm font-bold text-white">Masuk ke akun</a></div>:<div className="mt-8 grid gap-5 md:grid-cols-2">{trips.map(trip=>{let ai=typeof trip.ai_response_json==="string"?JSON.parse(trip.ai_response_json):trip.ai_response_json;return <article key={trip.id} className="rounded-2xl border border-slate-200 bg-white p-6"><p className="text-sm text-slate-500">{trip.duration_days} hari · {trip.travelers} wisatawan</p><h2 className="mt-2 text-2xl font-bold">{trip.destination}</h2><p className="mt-3 leading-7 text-slate-600">{ai?.trip_title||"Itinerary perjalanan"}</p></article>})}</div>}</main>
}
