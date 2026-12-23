import TripForm from "../components/TripForm";
import Link from "next/link";

const modules = [["AI","/planner","Coba planner demo"],["Flights","/travel-tools#flights","Cari rute penerbangan"],["Stays","/travel-tools#stays","Cari penginapan"],["Experiences","/travel-tools#experiences","Cari aktivitas"],["Explore","/explore","Jelajahi destinasi"],["Transport","/travel-tools#transport","Cari petunjuk rute"],["Connect","/travel-tools#connect","Hitung kebutuhan data"],["Guide","/travel-tools#guide","Checklist persiapan"],["Budget","/budget","Hitung anggaran"],["Maps","/travel-tools#maps","Pencarian peta"],["Trips","/my-trips","Perjalanan saya"],["Plus",null,"Keanggotaan belum tersedia"]];

export default function Home() {
  return (
    <main id="top" className="pt-[72px]">
      <section className="relative isolate min-h-[640px] overflow-hidden bg-[#0B1426] text-white">
        <div className="absolute inset-0 -z-10 bg-[url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e')] bg-cover bg-center opacity-45"/>
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-20 md:grid-cols-[1fr_560px] md:items-center md:py-20">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-amber-400">IGNAVORA · TRAVEL SUPER PLATFORM</p>
            <h1 className="mt-5 max-w-xl text-5xl font-bold leading-[1.02] md:text-7xl">Intelligent Journeys. Limitless Discoveries.</h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-200">Jelajahi dunia dengan rencana perjalanan personal. Coba planner demo, pilih destinasi dan sesuaikan perjalanan dengan gaya Anda.</p>
            <a href="#trip-search" className="mt-8 inline-flex h-12 items-center rounded-lg bg-[#D4AF37] px-6 font-bold text-slate-950">Mulai merencanakan</a>
          </div>
          <div id="trip-search" className="scroll-mt-24 rounded-2xl border border-white/15 bg-slate-950/85 p-3 backdrop-blur">
            <TripForm compact />
          </div>
        </div>
      </section>
      <nav aria-label="Jelajahi layanan perjalanan" className="border-b border-slate-200 bg-white px-6 py-4"><div className="mx-auto flex max-w-7xl flex-wrap gap-3 text-sm font-semibold text-[#0B1426]">{[["Rencanakan perjalanan","/planner"],["Jelajahi destinasi","/explore"],["Semua layanan","#modules"]].map(([label,href])=><a key={href} href={href} className="rounded-full border border-slate-200 px-5 py-3 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#168A82]">{label}</a>)}</div></nav>
      <section id="modules" className="bg-[#F8F7F4] px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-bold uppercase tracking-widest text-[#168A82]">Explore IGNAVORA</p>
          <h2 className="mt-3 text-3xl font-bold text-[#0B1426] md:text-4xl">Satu platform, 12 pengalaman perjalanan</h2>
          <p className="mt-3 text-slate-600">Gunakan peralatan perjalanan, pencarian eksternal dan rencana demo. Pemesanan dan inventaris mitra belum tersedia.</p>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {modules.map(([name,href,label])=>(
              <article key={name} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <h3 className="text-lg font-bold text-[#0B1426]">{name}</h3>
                {href?<Link href={href} className="mt-2 inline-block text-sm font-semibold text-[#168A82]">{label}</Link>:<p className="mt-2 text-xs text-slate-600">{label}</p>}
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 py-20">
        <p className="text-sm font-bold text-amber-700">SATU ITINERARY, BANYAK PILIHAN</p>
        <h2 className="mt-3 text-4xl font-bold">Perjalanan yang siap dijelajahi</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[["01","Rencana harian","Aktivitas terurut berdasarkan waktu, tema, estimasi biaya, dan transportasi."],["02","Pilihan mitra","Fitur pencarian mitra direncanakan; pemesanan nyata belum tersedia pada demo."],["03","Simpan perjalanan","Demo dapat menggunakan penyimpanan lokal; sinkronisasi akun belum terverifikasi."]].map(([n,title,body])=><article key={n} className="rounded-2xl border border-slate-200 bg-white p-6"><span className="text-sm font-black text-amber-600">{n}</span><h3 className="mt-5 text-xl font-bold">{title}</h3><p className="mt-3 leading-7 text-slate-600">{body}</p></article>)}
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
