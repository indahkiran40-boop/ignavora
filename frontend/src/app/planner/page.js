import TripForm from "../../components/TripForm";
export default async function PlannerPage({searchParams}) {
 const params=await searchParams;
 const destination=typeof params?.destination==="string"?params.destination.slice(0,150):"";
 return <main className="mx-auto max-w-5xl px-6 pb-20 pt-28"><h1 className="mb-3 text-4xl font-bold text-[#0B1426]">IGNAVORA Travel Planner</h1><p className="mb-8 text-slate-600">Sesuaikan destinasi, durasi, anggaran dan gaya perjalanan Anda.</p><TripForm initialDestination={destination}/></main>;
}
