import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-6 py-32 text-center">
        <div className="max-w-lg space-y-5">
          <p className="text-7xl font-black tracking-tighter text-[#E50914]">404</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Lost in the Multiverse</h1>
          <p className="text-sm text-[#B3B3B3]">
            The reel you requested does not exist or may have been moved. Head back to explore trending films and open-license cinema.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/" className="rounded-sm bg-[#E50914] hover:bg-[#B20710] px-6 py-2.5 text-sm font-bold text-white transition">
              Back to Home
            </Link>
            <Link href="/search" className="rounded-sm border border-white/25 hover:border-white px-6 py-2.5 text-sm font-semibold text-white transition">
              Search Catalogue
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
