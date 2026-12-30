import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-1.5 select-none group focus:outline-none",
        className
      )}
      aria-label="CineVerse Home"
    >
      <span className="font-[family-name:var(--font-manrope)] text-2xl sm:text-[26px] font-black tracking-[-0.06em] text-[#E50914] group-hover:text-[#ff1e27] transition-colors leading-none">
        CINE<span className="text-white font-extrabold tracking-[-0.04em]">VERSE</span>
      </span>
    </Link>
  );
}
