import "./globals.css";
import Navbar from "../components/Navbar";

export const metadata = {
  title: "IGNAVORA — AI Travel Planner",
  description: "Rencanakan perjalanan domestik dan internasional dengan itinerary AI dan pilihan layanan mitra.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" data-type="software" data-radius="soft" data-buttons="solid" data-motion="one">
      <body className="min-h-screen">
        <Navbar />
        {children}
        <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
          <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-4">
            <div><div className="text-xl font-bold text-white">IGNAVORA</div><p className="mt-3 text-sm leading-6">Explore Beyond Boundaries</p></div>
            <div><h2 className="text-sm font-semibold text-white">Jelajahi</h2><div className="mt-3 flex flex-col gap-2 text-sm"><a href="/explore">Destinasi</a><a href="/planner">Trip Planner</a><a href="/my-trips">Perjalanan Saya</a></div></div>
            <div><h2 className="text-sm font-semibold text-white">Perusahaan</h2><div className="mt-3 flex flex-col gap-2 text-sm"><a href="/about">Tentang Kami</a><a href="/contact">Kontak</a></div></div>
            <div><h2 className="text-sm font-semibold text-white">Legal</h2><div className="mt-3 flex flex-col gap-2 text-sm"><a href="/legal">Privasi</a><a href="/legal#terms">Syarat</a><a href="/legal#affiliate">Affiliate Disclosure</a></div></div>
          </div>
          <div className="border-t border-slate-800 px-6 py-5 text-center text-xs text-slate-400">© 2026 IGNAVORA. Harga dan ketersediaan mengikuti mitra penyedia.</div>
        </footer>
      </body>
    </html>
  );
}
