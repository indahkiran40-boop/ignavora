import TripForm from "../components/TripForm";

export default function Home() {
  return (
    <main id="top" className="pt-[72px]">
      <section className="relative isolate min-h-[820px] overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 -z-10 bg-[url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e')] bg-cover bg-center opacity-45"/>
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-20 md:grid-cols-[1fr_560px] md:items-center md:py-28">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-amber-400">AI TRAVEL PLANNER</p>
            <h1 className="mt-5 max-w-xl text-5xl font-bold leading-[1.02] md:text-7xl">Rencanakan perjalanan dari satu tujuan.</h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-200">Masukkan destinasi, tanggal, anggaran, dan gaya perjalanan. IGNAVORA menyusun itinerary harian beserta pilihan hotel, aktivitas, dan penerbangan.</p>
            <a href="/planner" className="mt-8 inline-flex h-12 items-center rounded-lg bg-amber-500 px-6 font-bold text-slate-950">Mulai merencanakan</a>
          </div>
          <div className="rounded-2xl border border-white/15 bg-slate-950/85 p-3 backdrop-blur">
            <TripForm compact />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 py-20">
        <p className="text-sm font-bold text-amber-700">SATU ITINERARY, BANYAK PILIHAN</p>
        <h2 className="mt-3 text-4xl font-bold">Perjalanan yang siap dijelajahi</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[["01","Rencana harian","Aktivitas terurut berdasarkan waktu, tema, estimasi biaya, dan transportasi."],["02","Pilihan mitra","Temukan hotel, aktivitas, dan penerbangan melalui tautan mitra terverifikasi."],["03","Simpan perjalanan","Daftar perjalanan Anda tetap dapat dibuka kembali setelah masuk ke akun."]].map(([n,title,body])=><article key={n} className="rounded-2xl border border-slate-200 bg-white p-6"><span className="text-sm font-black text-amber-600">{n}</span><h3 className="mt-5 text-xl font-bold">{title}</h3><p className="mt-3 leading-7 text-slate-600">{body}</p></article>)}
        </div>
      </section>
      <section className="bg-slate-950 py-20 text-white">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="text-4xl font-bold">Mulai dari destinasi favorit</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">{[
          ["Bali","Indonesia","https://images.unsplash.com/photo-1537996194471-e657df975ab4"],
          ["Yogyakarta","Indonesia","https://images.unsplash.com/photo-1584810359583-96fc3448beaa"],
          ["Lombok","Indonesia","https://images.unsplash.com/photo-1507525428034-b723cf961d3e"],
          ].map(([name,country,image]) => (
            <a
              key={name}
              href="/explore"
              className="group min-h-72 overflow-hidden rounded-2xl bg-cover bg-center text-white"
              style={{ backgroundImage: `linear-gradient(180deg, transparent 40%, rgba(15,23,42,.9)), url('${image}')` }}
            >
              <span className="flex h-full items-end p-6">
                <span>
                  <strong className="text-2xl">{name}</strong>
                  <br />
                  <span className="text-sm text-slate-200">{country}</span>
                </span>
              </span>
            </a>
          ))}
          </div>
        </div>
      </section>
    </main>
  );
}
