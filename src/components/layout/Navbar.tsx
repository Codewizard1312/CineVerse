"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell, ChevronDown, LogOut, Menu, Search, Settings, Shield,
  Sparkles, User, Users, X, BarChart3, Clock, CheckCheck,
} from "lucide-react";
import { Logo } from "./Logo";
import { useCineVerseStore } from "@/store/useCineVerseStore";
import { cn } from "@/lib/utils";
import type { NotificationItem } from "@/types/cineverse";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/tv", label: "TV Shows" },
  { href: "/movies", label: "Movies" },
  { href: "/new-popular", label: "New & Popular" },
  { href: "/my-list", label: "My List" },
  { href: "/kids", label: "Kids" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const session = useCineVerseStore((s) => s.session);
  const activeProfile = useCineVerseStore((s) => s.activeProfile);
  const profiles = useCineVerseStore((s) => s.profiles);
  const setSessionData = useCineVerseStore((s) => s.setSessionData);
  const pushToast = useCineVerseStore((s) => s.pushToast);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    fetch("/api/notifications")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setNotifications(data.items ?? []);
          setUnreadCount(data.unreadCount ?? 0);
        }
      })
      .catch(() => {});
  }, [activeProfile?.id]);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
    setSearchOpen(false);
  };

  const handleMarkAllRead = async () => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const handleSwitchProfile = async (profileId: string) => {
    const res = await fetch("/api/profiles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ selectProfileId: profileId }),
    });
    if (res.ok && session) {
      const data = await res.json();
      setSessionData({ session: { ...session, activeProfileId: profileId }, activeProfile: data.activeProfile, profiles });
      pushToast(`Switched to ${data.activeProfile.displayName}`, "success");
      setProfileOpen(false);
      router.refresh();
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    pushToast("Signed out — viewing in Guest Mode", "info");
    router.push("/"); router.refresh();
  };

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-[#080808]/95 backdrop-blur-md border-b border-white/10"
          : "bg-gradient-to-b from-[#080808]/90 via-[#080808]/45 to-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 sm:px-8 lg:px-12 gap-4">
        <div className="flex items-center gap-6 lg:gap-9 min-w-0">
          <Logo />
          <nav className="hidden md:flex items-center gap-5 lg:gap-6 text-[13px] font-medium" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn("whitespace-nowrap transition-colors", active ? "text-white font-semibold" : "text-[#B3B3B3] hover:text-white")}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3.5">
          {searchOpen ? (
            <form onSubmit={handleSearchSubmit} className="flex items-center bg-[#141414]/95 border border-white/25 rounded-sm px-2.5 py-1">
              <Search className="h-4 w-4 text-white/70 shrink-0" />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Titles, genres, cast..."
                className="bg-transparent text-sm text-white placeholder:text-[#808080] px-2 w-36 sm:w-52 focus:outline-none"
                aria-label="Search CineVerse"
              />
              <button type="button" onClick={() => setSearchOpen(false)} className="text-white/60 hover:text-white" aria-label="Close search">
                <X className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <button type="button" onClick={() => setSearchOpen(true)} className="p-2 text-white/85 hover:text-white transition" aria-label="Open search">
              <Search className="h-[18px] w-[18px]" />
            </button>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => { setNotifOpen((v) => !v); setProfileOpen(false); }}
              className="relative p-2 text-white/85 hover:text-white transition"
              aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
            >
              <Bell className="h-[18px] w-[18px]" />
              {unreadCount > 0 ? (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#E50914] text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              ) : null}
            </button>
            {notifOpen ? (
              <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-md border border-white/15 bg-[#141414]/98 shadow-2xl backdrop-blur-xl overflow-hidden z-50">
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                  <span className="text-xs font-semibold uppercase tracking-wider text-white">Notifications</span>
                  <button type="button" onClick={handleMarkAllRead} className="inline-flex items-center gap-1 text-[11px] text-[#B3B3B3] hover:text-white">
                    <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-white/5">
                  {notifications.length === 0 ? (
                    <p className="p-4 text-xs text-[#808080]">You are all caught up.</p>
                  ) : notifications.map((n) => (
                    <Link key={n.id} href={n.targetUrl || "/"} onClick={() => setNotifOpen(false)} className={cn("block px-4 py-3 hover:bg-white/5 transition", !n.isRead && "bg-[#E50914]/5")}>
                      <div className="flex items-start gap-2">
                        {!n.isRead ? <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E50914]" /> : null}
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white">{n.title}</p>
                          <p className="mt-0.5 text-[11px] text-[#B3B3B3] line-clamp-2">{n.body}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => { setProfileOpen((v) => !v); setNotifOpen(false); }}
              className="flex items-center gap-1.5 rounded-sm focus:outline-none"
              aria-label="Account and profiles menu"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-sm text-xs font-bold text-white" style={{ backgroundColor: activeProfile?.avatarColor || "#E50914" }}>
                {activeProfile?.avatarInitial || "G"}
              </span>
              <ChevronDown className={cn("hidden sm:block h-4 w-4 text-white/75 transition-transform", profileOpen && "rotate-180")} />
            </button>
            {profileOpen ? (
              <div className="absolute right-0 mt-2 w-60 rounded-md border border-white/15 bg-[#141414]/98 shadow-2xl backdrop-blur-xl py-2 z-50">
                <div className="px-3.5 py-2 border-b border-white/10">
                  <p className="text-xs font-semibold text-white truncate">{session?.isAuthenticated ? session.fullName : "Guest Demo Mode"}</p>
                  <p className="text-[11px] text-[#808080] truncate">{session?.isAuthenticated ? session.email : "Sign in to sync across devices"}</p>
                </div>
                <div className="py-1 border-b border-white/10">
                  {profiles.map((p) => (
                    <button key={p.id} type="button" onClick={() => handleSwitchProfile(p.id)} className={cn("flex w-full items-center gap-2.5 px-3.5 py-2 text-xs hover:bg-white/10 text-left", p.id === activeProfile?.id ? "text-white font-semibold" : "text-[#B3B3B3]")}>
                      <span className="flex h-6 w-6 items-center justify-center rounded-sm text-[10px] font-bold text-white" style={{ backgroundColor: p.avatarColor }}>{p.avatarInitial}</span>
                      <span className="flex-1 truncate">{p.displayName}</span>
                      {p.isKids ? <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] text-emerald-300">KIDS</span> : null}
                    </button>
                  ))}
                  <Link href="/profiles" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#B3B3B3] hover:text-white hover:bg-white/10"><Users className="h-3.5 w-3.5" /> Manage Profiles</Link>
                </div>
                <div className="py-1 border-b border-white/10 text-xs">
                  <Link href="/recommendations" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 px-3.5 py-2 text-[#B3B3B3] hover:text-white hover:bg-white/10"><Sparkles className="h-3.5 w-3.5 text-[#E50914]" /> Recommendations</Link>
                  <Link href="/history" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 px-3.5 py-2 text-[#B3B3B3] hover:text-white hover:bg-white/10"><Clock className="h-3.5 w-3.5" /> Watch History</Link>
                  <Link href="/analytics" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 px-3.5 py-2 text-[#B3B3B3] hover:text-white hover:bg-white/10"><BarChart3 className="h-3.5 w-3.5" /> Viewing Analytics</Link>
                  <Link href="/settings" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 px-3.5 py-2 text-[#B3B3B3] hover:text-white hover:bg-white/10"><Settings className="h-3.5 w-3.5" /> Account Settings</Link>
                  <Link href="/admin" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 px-3.5 py-2 text-[#B3B3B3] hover:text-white hover:bg-white/10"><Shield className="h-3.5 w-3.5" /> Admin Console</Link>
                </div>
                <div className="pt-1">
                  {session?.isAuthenticated ? (
                    <button type="button" onClick={handleLogout} className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs text-red-400 hover:bg-white/10"><LogOut className="h-3.5 w-3.5" /> Sign Out</button>
                  ) : (
                    <Link href="/login" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"><User className="h-3.5 w-3.5 text-[#E50914]" /> Sign In / Register</Link>
                  )}
                </div>
              </div>
            ) : null}
          </div>

          <button type="button" onClick={() => setMobileOpen((v) => !v)} className="md:hidden p-2 text-white/85 hover:text-white" aria-label="Toggle navigation menu">
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav className="md:hidden border-t border-white/10 bg-[#080808]/98 px-5 py-4 flex flex-col gap-3 text-sm" aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)} className={cn("py-1.5 border-b border-white/5", pathname === link.href ? "text-white font-semibold" : "text-[#B3B3B3]")}>{link.label}</Link>
          ))}
          <Link href="/search" onClick={() => setMobileOpen(false)} className="py-1.5 text-[#B3B3B3]">Search</Link>
          <Link href="/recommendations" onClick={() => setMobileOpen(false)} className="py-1.5 text-[#B3B3B3]">Recommendations</Link>
          <Link href="/analytics" onClick={() => setMobileOpen(false)} className="py-1.5 text-[#B3B3B3]">Analytics</Link>
        </nav>
      ) : null}
    </header>
  );
}
