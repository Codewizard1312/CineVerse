"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Film, LayoutDashboard, ShieldAlert, Users, ArrowLeft } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { useCineVerseStore } from "@/store/useCineVerseStore";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/content", label: "Content", icon: Film },
  { href: "/admin/users", label: "Users & Audit", icon: Users },
  { href: "/admin/analytics", label: "Analytics & Export", icon: BarChart3 },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const session = useCineVerseStore((s) => s.session);
  const hydrated = useCineVerseStore((s) => s.hydrated);

  if (!hydrated) {
    return <div className="min-h-screen bg-[#080808] flex items-center justify-center text-sm text-[#808080]">Verifying administrator session…</div>;
  }

  if (!session?.isAuthenticated || session.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center px-6 text-center">
        <div className="max-w-md rounded-lg border border-[#E50914]/30 bg-[#141414] p-8 space-y-4">
          <ShieldAlert className="h-12 w-12 text-[#E50914] mx-auto" />
          <h1 className="text-2xl font-black text-white">Administrator Access Required</h1>
          <p className="text-sm text-[#B3B3B3]">
            This route and all <code className="text-white">/api/admin/*</code> endpoints enforce server-side RBAC. Current role: <strong className="uppercase text-white">{session?.role ?? "guest"}</strong>.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/login" className="rounded-sm bg-[#E50914] hover:bg-[#B20710] px-5 py-2.5 text-sm font-bold text-white">Sign In as Admin</Link>
            <Link href="/" className="rounded-sm border border-white/25 px-5 py-2.5 text-sm font-semibold text-white">Back Home</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080808] flex flex-col lg:flex-row">
      <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0E0E0E] p-5 flex flex-col gap-6">
        <div className="flex items-center justify-between lg:block">
          <Logo href="/admin" />
          <p className="lg:mt-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#808080]">Admin Console</p>
        </div>
        <nav className="flex lg:flex-col gap-1.5 overflow-x-auto">
          {ADMIN_NAV.map((n) => {
            const active = pathname === n.href;
            return (
              <Link key={n.href} href={n.href} className={cn("inline-flex items-center gap-2.5 rounded-md px-3.5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap transition", active ? "bg-[#E50914] text-white font-semibold" : "text-[#B3B3B3] hover:bg-white/10 hover:text-white")}>
                <n.icon className="h-4 w-4 shrink-0" /> {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden lg:block mt-auto pt-4 border-t border-white/10 text-xs space-y-2">
          <p className="text-[#808080] truncate">{session.email}</p>
          <Link href="/" className="inline-flex items-center gap-1.5 text-[#B3B3B3] hover:text-white"><ArrowLeft className="h-3.5 w-3.5" /> Exit to Streaming App</Link>
        </div>
      </aside>
      <main className="flex-1 min-w-0 p-5 sm:p-8 lg:p-10">{children}</main>
    </div>
  );
}
