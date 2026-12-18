const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
function bookingUrl(path) {
  return typeof path === "string" && path.startsWith("/api/redirect?") ? `${API_URL}${path}` : undefined;
}

export default function ItineraryView({itinerary}) {
  return (
    <section className="mt-8" aria-live="polite">
      <div className="rounded-2xl bg-slate-950 p-6 text-white md:p-8"><p className="text-sm font-bold uppercase tracking-wider text-amber-400">Rencana perjalanan</p><h2 className="mt-2 text-3xl font-bold">{itinerary.trip_title}</h2><p className="mt-3 max-w-3xl leading-7 text-slate-300">{itinerary.destination_summary}</p><p className="mt-5 text-xl font-bold">{itinerary.currency} {itinerary.estimated_total_cost}</p></div>
      {itinerary.flight_booking?.booking_url && <a href={bookingUrl(itinerary.flight_booking.booking_url)} target="_blank" rel="noreferrer" className="mt-6 flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 text-slate-950 shadow-sm"><span><strong>Cari penerbangan</strong><br/><span className="text-sm text-slate-600">{itinerary.flight_booking.search_keyword}</span></span><span className="rounded-lg bg-amber-500 px-4 py-2 font-bold">Lihat penerbangan</span></a>}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">{(itinerary.daily_itinerary||[]).map((day)=><article key={day.day} className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6"><h3 className="text-xl font-bold">Hari {day.day} — {day.theme}</h3><div className="mt-4 space-y-4">{(day.activities||[]).map((activity,index)=><div key={`${day.day}-${index}`} className="grid gap-3 border-t border-slate-100 pt-4 md:grid-cols-[120px_1fr]"><time className="text-sm font-bold text-amber-700">{activity.time_slot}</time><div><h4 className="font-bold">{activity.place_name}</h4><p className="mt-1 text-sm leading-6 text-slate-600">{activity.description}</p><p className="mt-2 text-xs text-slate-500">Estimasi: {activity.estimated_cost} · {activity.transport_tip}</p>{activity.booking_url&&<a href={bookingUrl(activity.booking_url)} target="_blank" rel="noreferrer" className="mt-3 inline-block rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-slate-900">Cari aktivitas</a>}</div></div>)}</div></article>)}</div>
        <aside><h3 className="text-xl font-bold">Pilihan hotel</h3><div className="mt-4 space-y-4">{(itinerary.hotel_recommendations||[]).map((hotel,index)=><article key={`${hotel.name}-${index}`} className="rounded-xl border border-slate-200 bg-white p-5"><h4 className="font-bold">{hotel.name}</h4><p className="mt-1 text-sm text-slate-600">{hotel.area}</p><p className="mt-3 font-bold text-amber-700">{hotel.price_per_night_estimate}</p><p className="mt-2 text-sm leading-6 text-slate-600">{hotel.why_recommended}</p>{hotel.booking_url&&<a href={bookingUrl(hotel.booking_url)} target="_blank" rel="noreferrer" className="mt-4 block rounded-lg bg-slate-950 px-4 py-3 text-center text-sm font-bold text-white">Lihat kamar</a>}</article>)}</div></aside>
      </div>
      <p className="mt-6 rounded-lg bg-amber-50 p-4 text-sm leading-6 text-amber-950">{itinerary.disclaimer}</p><p className="mt-3 text-xs leading-5 text-slate-500">Pemesanan dan pembayaran dilakukan di situs mitra. IGNAVORA dapat menerima komisi dari tautan keluar.</p>
    </section>
  );
}
