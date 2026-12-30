"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { AdminShell } from "@/components/admin/AdminShell";

interface AdminAnalytics {
  popularTitles: { id: string; title: string; plays: number }[];
  searchTrends: { query: string; count: number }[];
}

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  useEffect(() => {
    fetch("/api/admin/overview").then((r) => (r.ok ? r.json() : null)).then(setData);
  }, []);

  return (
    <AdminShell>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <h1 className="text-2xl sm:text-4xl font-black text-white">Analytics & Reports</h1>
            <p className="text-sm text-[#B3B3B3]">Content performance, search trends, and safe CSV export.</p>
          </div>
          <a href="/api/admin/export" className="inline-flex items-center gap-2 rounded-sm bg-[#E50914] hover:bg-[#B20710] px-4 py-2.5 text-xs font-bold text-white">
            <Download className="h-4 w-4" /> Export CSV
          </a>
        </div>

        {data ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-lg border border-white/10 bg-[#141414] p-5">
              <h2 className="text-sm font-bold text-white mb-4">Most Played Titles</h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.popularTitles} layout="vertical" margin={{ left: 20 }}>
                    <XAxis type="number" stroke="#808080" fontSize={11} />
                    <YAxis type="category" dataKey="title" stroke="#B3B3B3" fontSize={11} width={125} />
                    <Tooltip contentStyle={{ backgroundColor: "#141414", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", fontSize: 12 }} />
                    <Bar dataKey="plays" fill="#E50914" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#141414] p-5">
              <h2 className="text-sm font-bold text-white mb-4">Top Search Trends</h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.searchTrends}>
                    <XAxis dataKey="query" stroke="#B3B3B3" fontSize={11} />
                    <YAxis stroke="#808080" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: "#141414", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", fontSize: 12 }} />
                    <Bar dataKey="count" fill="#38BDF8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AdminShell>
  );
}
