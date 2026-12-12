import TripForm from "../../components/TripForm";

export const metadata={title:"Trip Planner — IGNAVORA",description:"Buat itinerary perjalanan dengan AI."};
export default function PlannerPage(){return <main id="top" className="mx-auto min-h-[900px] max-w-6xl px-6 pb-20 pt-32"><p className="text-sm font-bold text-amber-700">TRIP PLANNER</p><h1 className="mt-3 text-4xl font-bold md:text-5xl">Susun rencana perjalanan</h1><p className="mt-4 max-w-2xl leading-7 text-slate-600">Tambahkan detail perjalanan untuk mendapatkan itinerary harian dalam Bahasa Indonesia atau English.</p><div className="mt-8"><TripForm/></div></main>}
