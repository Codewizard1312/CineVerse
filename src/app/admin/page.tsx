"use client";

import { useEffect, useState } from "react";
import { Users, Film, Clock, Activity, AlertCircle, Play, Info } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from "recharts";
import { AdminShell } from "@/components/admin/AdminShell";

interface AdminOverview {
  containsSyntheticDemoData: boolean;
  kpis: {
    totalUsers: number; activeProfiles: number; catalogueSize: number; publishedCount: number;
    totalViewingHours: number; playbackStarts: number; completionRate: number; errorRate: number;
    openReports: number; dauEstimate: number; mauEstimate: number;
  };
  engagementTrend: { date: string; starts: number; completes: number }[];
  popularTitles: { id: string; title: string; plays: number }[];
  topGenres: { name: string; plays: number }[];
  searchTrends: { query: string; count: number }[];
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then(async (r) => {
        if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.error || `HTTP ${r.status}`); }
        return r.json();
      })
      .then(setData)
      .catch((e) => setErr(e.message));
  }, []);

  return (
    <AdminShell>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <h1 className="font-[family-name:var(--font-manrope)] text-2xl sm:text-4xl font-black text-white">Platform Overview</h1>
            <p className="mt-1 text-sm text-[#B3B3B3]">Real-time telemetry, catalogue health, and engagement analytics.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-xs text-amber-300">
            <Info className="h-3.5 w-3.5" /> Demo telemetry (synthetic events labelled)
          </span>
        </div>

        {err ? <p className="text-sm text-red-400">{err}</p> : !data ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 rounded cv-skeleton" />)}</div>
        ) : (
          <>
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
              {[
                { label: "Registered Users", value: data.kpis.totalUsers, sub: `${data.kpis.activeProfiles} active profiles`, icon: Users },
                { label: "Catalogue Size", value: data.kpis.catalogueSize, sub: `${data.kpis.publishedCount} published`, icon: Film },
                { label: "Viewing Hours", value: `${data.kpis.totalViewingHours}h`, sub: `${data.kpis.playbackStarts} playback starts`, icon: Clock },
                { label: "Completion Rate", value: `${data.kpis.completionRate}%`, sub: `Error rate: ${data.kpis.errorRate}%`, icon: Activity },
                { label: "DAU / MAU", value: `${data.kpis.dauEstimate} / ${data.kpis.mauEstimate}`, sub: "Active viewing profiles", icon: Play },
                { label: "Open Reports", value: data.kpis.openReports, sub: "Pending moderation", icon: AlertCircle },
              ].map((k) => (
                <div key={k.label} className="rounded-lg border border-white/10 bg-[#141414] p-5">
                  <div className="flex items-center justify-between text-xs text-[#808080] mb-2">
                    <span>{k.label}</span><k.icon className="h-4 w-4 text-[#E50914]" />
                  </div>
                  <p className="text-3xl font-black text-white">{k.value}</p>
                  <p className="mt-1 text-[11px] text-[#808080]">{k.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 rounded-lg border border-white/10 bg-[#141414] p-5">
                <h2 className="text-sm font-bold text-white mb-4">14-Day Playback Starts vs Completions</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.engagementTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis dataKey="date" stroke="#808080" fontSize={11} />
                      <YAxis stroke="#808080" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: "#141414", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", fontSize: 12 }} />
                      <Area type="monotone" dataKey="starts" name="Starts" stroke="#E50914" fill="#E50914" fillOpacity={0.25} />
                      <Area type="monotone" dataKey="completes" name="Completes" stroke="#10B981" fill="#10B981" fillOpacity={0.2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#141414] p-5">
                <h2 className="text-sm font-bold text-white mb-4">Top Genres</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.topGenres} layout="vertical" margin={{ left: 16 }}>
                      <XAxis type="number" stroke="#808080" fontSize={11} />
                      <YAxis type="category" dataKey="name" stroke="#B3B3B3" fontSize={10} width={105} />
                      <Tooltip contentStyle={{ backgroundColor: "#141414", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", fontSize: 12 }} />
                      <Bar dataKey="plays" fill="#E50914" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AdminShell>
  );
}
