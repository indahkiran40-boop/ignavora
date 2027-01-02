"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const services = [
  ["flights", "Flights", "Bandingkan rute penerbangan melalui pencarian eksternal."],
  ["stays", "Stays", "Cari area penginapan sesuai destinasi."],
  ["experiences", "Experiences", "Temukan aktivitas di sekitar destinasi."],
  ["transport", "Transport", "Susun rute dari titik awal ke tujuan."],
  ["connect", "Connect", "Perkirakan kebutuhan data internet perjalanan."],
  ["guide", "Guide", "Siapkan daftar pemeriksaan sebelum berangkat."],
  ["maps", "Maps", "Buka pencarian lokasi pada peta."],
];
const checklist = ["Periksa masa berlaku paspor", "Periksa aturan masuk di situs imigrasi resmi", "Periksa advis perjalanan resmi", "Siapkan asuransi dan kontak darurat", "Simpan salinan dokumen dan tiket secara aman", "Periksa cuaca serta kebutuhan kesehatan perjalanan"];

const inputClass = "mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-950 focus-visible:outline-2 focus-visible:outline-teal-700";
const actionClass = "inline-block rounded-lg bg-[#0B1426] px-5 py-3 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";
function External({href, children}) {
  return <a className={actionClass} href={href} target="_blank" rel="noopener noreferrer">{children} (tab baru)</a>;
}

export default function TravelTools() {
  const [destination, setDestination] = useState("");
  const [origin, setOrigin] = useState("");
  const [date, setDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [mode, setMode] = useState("transit");
  const [routeOrigin, setRouteOrigin] = useState("");
  const [routeDestination, setRouteDestination] = useState("");
  const [days, setDays] = useState("7");
  const [daily, setDaily] = useState("1");
  const [completed, setCompleted] = useState([]);
  const [storageFailed, setStorageFailed] = useState(false);
  const [guideLoaded, setGuideLoaded] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = JSON.parse(localStorage.getItem("ignavora-guide-v1") || "[]");
        if (Array.isArray(saved)) setCompleted(checklist.filter(item => saved.includes(item)));
      } catch { setStorageFailed(true); }
      setGuideLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!guideLoaded || storageFailed) return;
    try { localStorage.setItem("ignavora-guide-v1", JSON.stringify(completed)); }
    catch { const timer = window.setTimeout(() => setStorageFailed(true), 0); return () => window.clearTimeout(timer); }
  }, [completed, guideLoaded, storageFailed]);
  const [reserve, setReserve] = useState("20");
  const [devices, setDevices] = useState("1");
  const [comfort, setComfort] = useState("any");
  const [stayType, setStayType] = useState("Hotels");
  const [experience, setExperience] = useState("all");
  const [mapPlace, setMapPlace] = useState("");
  const experienceQueries = { all: "Tourist attractions", culture: "Museums and cultural attractions", nature: "Parks and nature attractions", food: "Local food markets" };
  const dest = destination.trim();
  const from = origin.trim();
  const goodDate = (!date || /^\d{4}-\d{2}-\d{2}$/.test(date)) && (!returnDate || (date && /^\d{4}-\d{2}-\d{2}$/.test(returnDate) && returnDate >= date));
  const mapsSearch = query => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
  const routeFrom = routeOrigin.trim();
  const routeTo = routeDestination.trim();
  const directions = "https://www.google.com/maps/dir/?api=1&origin=" + encodeURIComponent(routeFrom) + "&destination=" + encodeURIComponent(routeTo) + "&travelmode=" + mode;
  const validData = devices !== "" && Number.isInteger(Number(devices)) && Number(devices) >= 1 && Number(devices) <= 20 && days !== "" && daily !== "" && Number.isInteger(Number(days)) && Number(days) >= 1 && Number(days) <= 365 && Number(daily) >= 0.1 && Number(daily) <= 100 && reserve !== "" && Number.isInteger(Number(reserve)) && Number(reserve) >= 0 && Number(reserve) <= 100;
  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-28">
      <Link href="/" className="font-semibold text-teal-800 underline">Beranda</Link>
      <h1 className="mt-4 text-4xl font-bold text-[#0B1426]">Peralatan perjalanan</h1>
      <p className="mt-3 max-w-2xl text-slate-600">Persiapkan perjalanan dan lanjutkan pencarian ke penyedia eksternal. Harga, jadwal, ketersediaan, dan pemesanan tidak diverifikasi oleh IGNAVORA.</p>
      <nav aria-label="Pilih peralatan" className="mt-6 flex flex-wrap gap-2">{services.map(([id,label])=><a key={id} href={"#"+id} className="rounded-full border border-slate-300 px-4 py-2 font-semibold text-teal-800">{label}</a>)}</nav>
      <section aria-label="Detail perjalanan" className="mt-8 grid gap-4 rounded-2xl border bg-slate-50 p-5 sm:grid-cols-2">
        <label>Destinasi atau alamat<input className={inputClass} maxLength={150} value={destination} onChange={e=>setDestination(e.target.value)} placeholder="Tokyo, Jepang"/></label>
        <label>Kota atau alamat asal<input className={inputClass} maxLength={150} value={origin} onChange={e=>setOrigin(e.target.value)} placeholder="Jakarta, Indonesia"/></label>
        <label>Tanggal berangkat (opsional)<input className={inputClass} type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
        <label>Tanggal pulang (opsional)<input className={inputClass} type="date" min={date || undefined} value={returnDate} onChange={e=>setReturnDate(e.target.value)} aria-invalid={!goodDate}/></label>
        {!goodDate && <p role="alert" className="text-sm text-red-700">Tanggal pulang memerlukan tanggal berangkat dan tidak boleh mendahuluinya.</p>}
      </section>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
      {services.map(([id,label,description])=><section key={id} id={id} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-2xl font-bold text-[#0B1426]">{label}</h2><p className="mb-5 mt-2 text-slate-600">{description}</p>
        {id==="flights" && (from && dest && from.toLowerCase()!==dest.toLowerCase() && goodDate ? <External href={"https://www.google.com/search?q="+encodeURIComponent("flights from "+from+" to "+dest+(date?" departing "+date:"")+(returnDate?" returning "+returnDate:""))}>Cari penerbangan</External> : <p className="text-sm text-slate-600">Masukkan asal dan destinasi yang berbeda serta tanggal yang valid.</p>)}
        {id==="experiences" && <label className="mb-4 block">Jenis aktivitas<select className={inputClass} value={experience} onChange={e=>setExperience(e.target.value)}><option value="all">Semua aktivitas</option><option value="culture">Budaya</option><option value="nature">Alam</option><option value="food">Kuliner</option></select></label>}
        {id==="stays" && <label className="mb-4 block">Preferensi kenyamanan<select className={inputClass} value={comfort} onChange={e=>setComfort(e.target.value)}><option value="any">Tanpa preferensi</option><option value="step-free access">Akses tanpa tangga</option><option value="quiet rooms">Kamar tenang</option><option value="near public transit">Dekat transportasi umum</option></select><span className="mt-2 block text-sm text-slate-600">Kata kunci pencarian saja; konfirmasi fasilitas langsung dengan penginapan.</span></label>}
        {id==="stays" && <label className="mb-4 block">Jenis penginapan<select className={inputClass} value={stayType} onChange={e=>setStayType(e.target.value)}><option value="Hotels">Hotel</option><option value="Hostels">Hostel</option><option value="Guest houses">Guest house</option><option value="Apartments">Apartemen</option></select></label>}
        {["stays","experiences"].includes(id) && (dest ? <External href={mapsSearch((id==="stays"?stayType+(comfort==="any"?"":" "+comfort)+" in ":id==="experiences"?experienceQueries[experience]+" in ":"")+dest)}>{id==="maps"?"Buka peta":id==="stays"?"Cari penginapan":"Cari aktivitas"}</External> : <p className="text-sm text-slate-600">Masukkan destinasi terlebih dahulu.</p>)}
        {id==="maps" && <><label>Lokasi atau tempat spesifik<input className={inputClass} maxLength={150} value={mapPlace} onChange={e=>setMapPlace(e.target.value)} placeholder="Museum, stasiun, atau alamat"/></label><div className="mt-4">{dest || mapPlace.trim() ? <External href={mapsSearch([mapPlace.trim(), dest].filter(Boolean).join(", "))}>Buka peta</External> : <p className="text-sm text-slate-600">Masukkan lokasi atau destinasi terlebih dahulu.</p>}</div><p className="mt-3 text-sm text-slate-600">Pencarian diteruskan ke Google Maps; koordinat dan jam buka tidak diverifikasi oleh IGNAVORA.</p></>}
        {id==="transport" && <><p className="mb-3 text-sm text-slate-600">Gunakan alamat lokal untuk rute di destinasi, bukan kota asal penerbangan.</p><label>Titik awal rute<input className={inputClass} maxLength={150} value={routeOrigin} onChange={e=>setRouteOrigin(e.target.value)}/></label><label className="mt-3 block">Tujuan rute<input className={inputClass} maxLength={150} value={routeDestination} onChange={e=>setRouteDestination(e.target.value)}/></label><label className="mt-3 block">Moda<select className={inputClass} value={mode} onChange={e=>setMode(e.target.value)}><option value="transit">Transportasi umum</option><option value="driving">Mobil</option><option value="walking">Jalan kaki</option><option value="bicycling">Sepeda</option></select></label><div className="mt-4">{routeFrom && routeTo && routeFrom.toLowerCase()!==routeTo.toLowerCase()?<External href={directions}>Lihat petunjuk rute</External>:<p className="text-sm text-slate-600">Masukkan titik awal dan tujuan rute yang berbeda.</p>}</div></>}
        {id==="connect" && <><div className="grid gap-3 sm:grid-cols-2"><label>Durasi (hari)<input type="number" min="1" max="365" step="1" className={inputClass} value={days} onChange={e=>setDays(e.target.value)}/></label><label>Perkiraan GB/hari per perangkat<input type="number" min="0.1" max="100" step="0.1" className={inputClass} value={daily} onChange={e=>setDaily(e.target.value)}/></label></div><label className="mt-3 block">Jumlah perangkat<input type="number" min="1" max="20" step="1" className={inputClass} value={devices} onChange={e=>setDevices(e.target.value)}/></label><label className="mt-3 block">Cadangan data (%)<input type="number" min="0" max="100" step="1" className={inputClass} value={reserve} onChange={e=>setReserve(e.target.value)}/></label><p aria-live="polite" className="mt-4 font-bold text-teal-800">{validData?((Number(days)*Number(daily)*Number(devices)*(1+Number(reserve)/100)).toLocaleString("id-ID",{maximumFractionDigits:2})+" GB termasuk cadangan "+reserve+"%"):"Masukkan durasi dan pemakaian yang valid."}</p><p className="mt-2 text-sm text-slate-600">Estimasi berdasarkan input Anda; tidak termasuk pembelian eSIM atau pemeriksaan kompatibilitas perangkat.</p></>}
        {id==="guide" && <><p aria-live="polite" className="mb-3 text-sm font-semibold">{completed.length} dari {checklist.length} selesai</p><ul className="space-y-3">{checklist.map(item=><li key={item}><label className="flex items-start gap-3"><input type="checkbox" className="mt-1 size-4 accent-teal-700" disabled={!guideLoaded} checked={completed.includes(item)} onChange={e=>{const checked=e.target.checked;setCompleted(prev=>checked?Array.from(new Set([...prev,item])):prev.filter(x=>x!==item));}}/><span>{item}</span></label></li>)}</ul><p className="mt-4 text-sm text-slate-600">{storageFailed ? "Penyimpanan browser tidak tersedia; checklist akan hilang saat halaman ditutup." : "Checklist disimpan di browser ini jika penyimpanan tersedia, bukan di akun."} Daftar umum, bukan panduan visa terverifikasi. Periksa kewajiban untuk kewarganegaraan dan destinasi Anda.</p><button type="button" onClick={()=>setCompleted([])} disabled={!completed.length} className="mt-3 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50">Reset checklist</button></>}
      </section>)}
      </div>
    </main>
  );
}
