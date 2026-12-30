"use client";

import { useEffect, useState } from "react";
import { Clock, Film, Tv, Award, Info, Sparkles } from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar, PieChart, Pie, Cell,
} from "recharts";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const COLORS = ["#E50914", "#38BDF8", "#10B981", "#F59E0B", "#A855F7", "#EC4899"];

interface UserAnalyticsData {
  profileName: string;
  containsSyntheticDemoData: boolean;
  summary: {
    totalWatchHours: number;
    totalWatchMinutes: number;
    moviesCompleted: number;
    episodesCompleted: number;
    avgCompletionPct: number;
    watchlistCount: number;
    recommendationClicks: number;
  };
  dailyActivity: { date: string; minutes: number }[];
  favoriteGenres: { name: string; count: number }[];
  languages: { name: string; count: number }[];
  recent: { id: string; title: string; completionPct: number; lastWatchedAt: string }[];
}

export default function UserAnalyticsPage() {
  const [data, setData] = useState<UserAnalyticsData | null>(null);

  useEffect(() => {
    fetch("/api/analytics/user").then((r) => (r.ok ? r.json() : null)).then((d) => setData(d));
  }, []);

  return (
    <>
      <Navbar />
      <main className="flex-1 mx-auto max-w-[1440px] w-full px-5 sm:px-10 lg:px-14 pt-28 pb-16 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <h1 className="font-[family-name:var(--font-manrope)] text-3xl sm:text-5xl font-black text-white">Viewing Analytics</h1>
            <p className="mt-2 text-sm text-[#B3B3B3]">Personal entertainment insights for {data?.profileName ?? "your profile"}.</p>
          </div>
          {data?.containsSyntheticDemoData ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/10 px-3.5 py-1.5 text-xs text-amber-300">
              <Info className="h-3.5 w-3.5" /> Includes clearly labelled synthetic demo events
            </span>
          ) : null}
        </div>

        {!data ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 rounded cv-skeleton" />)}</div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Total Watch Time", value: `${data.summary.totalWatchHours}h`, sub: `${data.summary.totalWatchMinutes} mins`, icon: Clock },
                { label: "Movies Completed", value: data.summary.moviesCompleted, sub: `${data.summary.avgCompletionPct}% avg completion`, icon: Film },
                { label: "Episodes Completed", value: data.summary.episodesCompleted, sub: `${data.summary.watchlistCount} in My List`, icon: Tv },
                { label: "Rec Interactions", value: data.summary.recommendationClicks, sub: "Tracked clicks", icon: Sparkles },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-lg border border-white/10 bg-[#141414] p-5">
                  <div className="flex items-center justify-between text-[#808080] text-xs mb-2">
                    <span>{kpi.label}</span>
                    <kpi.icon className="h-4 w-4 text-[#E50914]" />
                  </div>
                  <p className="text-3xl font-black text-white">{kpi.value}</p>
                  <p className="mt-1 text-[11px] text-[#808080]">{kpi.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 rounded-lg border border-white/10 bg-[#141414] p-5">
                <h2 className="text-sm font-bold text-white mb-4">14-Day Viewing Activity (minutes)</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.dailyActivity}>
                      <defs>
                        <linearGradient id="cvRed" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#E50914" stopOpacity={0.5} />
                          <stop offset="95%" stopColor="#E50914" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis dataKey="date" stroke="#808080" fontSize={11} />
                      <YAxis stroke="#808080" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: "#141414", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", fontSize: 12 }} />
                      <Area type="monotone" dataKey="minutes" stroke="#E50914" strokeWidth={2} fillOpacity={1} fill="url(#cvRed)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#141414] p-5">
                <h2 className="text-sm font-bold text-white mb-4">Languages Watched</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={data.languages} dataKey="count" nameKey="name" cx="50%" cy="50%" innerRadius={48} outerRadius={80} paddingAngle={3}>
                        {data.languages.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: "#141414", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-lg border border-white/10 bg-[#141414] p-5">
                <h2 className="text-sm font-bold text-white mb-4">Favorite Genres</h2>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.favoriteGenres} layout="vertical" margin={{ left: 20 }}>
                      <XAxis type="number" stroke="#808080" fontSize={11} />
                      <YAxis type="category" dataKey="name" stroke="#B3B3B3" fontSize={11} width={120} />
                      <Tooltip contentStyle={{ backgroundColor: "#141414", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", fontSize: 12 }} />
                      <Bar dataKey="count" fill="#E50914" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#141414] p-5">
                <h2 className="text-sm font-bold text-white mb-4 flex items-center gap-2"><Award className="h-4 w-4 text-[#E50914]" /> Recently Watched</h2>
                <div className="space-y-3">
                  {data.recent.map((r) => (
                    <div key={r.id} className="flex items-center justify-between text-xs border-b border-white/5 pb-2.5">
                      <span className="font-semibold text-white truncate">{r.title}</span>
                      <span className="text-[#B3B3B3] shrink-0">{r.completionPct}% complete</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
