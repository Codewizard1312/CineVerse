"use client";

import { useEffect, useState } from "react";
import { Sparkles, Cpu, Info } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MovieCard } from "@/components/movies/MovieCard";
import type { EvaluationMetrics, RecommendedTitle } from "@/types/cineverse";

export default function RecommendationsPage() {
  const [items, setItems] = useState<RecommendedTitle[]>([]);
  const [metrics, setMetrics] = useState<EvaluationMetrics | null>(null);
  const [algorithm, setAlgorithm] = useState("tfidf_cosine_hybrid_mmr_v1");
  const [excludeWatched, setExcludeWatched] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(`/api/recommendations?limit=16&excludeWatched=${excludeWatched}`).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/recommendations/metrics").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([recData, metData]) => {
        if (!active) return;
        if (recData) {
          setItems(recData.items ?? []);
          if (recData.algorithm) setAlgorithm(recData.algorithm);
        }
        if (metData) setMetrics(metData);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [excludeWatched]);

  return (
    <>
      <Navbar />
      <main className="flex-1 mx-auto max-w-[1600px] w-full px-5 sm:px-10 lg:px-14 pt-28 pb-16 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#E50914] mb-2">
              <Sparkles className="h-4 w-4" /> AI-Powered Personalization
            </div>
            <h1 className="font-[family-name:var(--font-manrope)] text-3xl sm:text-5xl font-black text-white">Recommended for You</h1>
            <p className="mt-2 text-sm text-[#B3B3B3] max-w-2xl">
              Ranked dynamically using TF-IDF vectorization, cosine similarity, recency & completion weighting, language boost, and MMR diversity reranking.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#D4D4D4] bg-[#141414] border border-white/15 rounded-sm px-4 py-2.5 cursor-pointer">
            <input type="checkbox" checked={excludeWatched} onChange={(e) => { setLoading(true); setExcludeWatched(e.target.checked); }} className="accent-[#E50914]" />
            Hide already watched titles
          </label>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-video rounded cv-skeleton" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {items.map((rec) => (
              <div key={rec.id} className="space-y-2 rounded-md border border-white/10 bg-[#141414] p-2">
                <MovieCard title={rec} matchScore={rec.matchScore} reason={rec.reason} className="w-full" />
                <div className="px-1 pb-1 space-y-1 text-[11px]">
                  <p className="text-emerald-400 font-semibold truncate">{rec.reason}</p>
                  <div className="flex justify-between text-[#808080] font-mono text-[10px]">
                    <span>Cos: {rec.signals.contentSimilarity}</span>
                    <span>Genre: {rec.signals.genreAffinity}</span>
                    <span>Pop: {rec.signals.popularityPrior}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Reproducible Offline Evaluation Panel */}
        {metrics ? (
          <section className="rounded-lg border border-white/10 bg-[#141414] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-400">
                  <Cpu className="h-4 w-4" /> Reproducible Evaluation Benchmark
                </div>
                <h2 className="mt-1 text-xl font-bold text-white">Model Comparison (Precision@K, Recall@K, NDCG@K)</h2>
                <p className="mt-1 text-xs text-[#808080]">Algorithm: <code className="text-white/80">{algorithm}</code> • {metrics.numUsers} simulated users • {metrics.numItems} items • {metrics.numInteractions} interactions</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-[11px] text-amber-300">
                <Info className="h-3.5 w-3.5" /> Synthetic Benchmark Data
              </span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.models} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="name" stroke="#B3B3B3" fontSize={11} />
                  <YAxis stroke="#B3B3B3" fontSize={11} domain={[0, 0.7]} />
                  <Tooltip contentStyle={{ backgroundColor: "#141414", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 6, color: "#fff", fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="precisionAt5" name="Precision@5" fill="#E50914" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="ndcgAt10" name="NDCG@10" fill="#38BDF8" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="recallAt10" name="Recall@10" fill="#10B981" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="border-b border-white/10 text-[#808080]">
                  <tr>
                    <th className="py-2 pr-4">Model</th>
                    <th className="py-2 px-3">P@5</th>
                    <th className="py-2 px-3">R@5</th>
                    <th className="py-2 px-3">NDCG@5</th>
                    <th className="py-2 px-3">P@10</th>
                    <th className="py-2 px-3">R@10</th>
                    <th className="py-2 px-3">NDCG@10</th>
                    <th className="py-2 pl-3">Coverage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-[#D4D4D4]">
                  {metrics.models.map((m) => (
                    <tr key={m.name} className={m.name.includes("Prod") ? "bg-[#E50914]/10 font-semibold text-white" : ""}>
                      <td className="py-2.5 pr-4">{m.name}</td>
                      <td className="py-2.5 px-3 font-mono">{m.precisionAt5.toFixed(4)}</td>
                      <td className="py-2.5 px-3 font-mono">{m.recallAt5.toFixed(4)}</td>
                      <td className="py-2.5 px-3 font-mono">{m.ndcgAt5.toFixed(4)}</td>
                      <td className="py-2.5 px-3 font-mono">{m.precisionAt10.toFixed(4)}</td>
                      <td className="py-2.5 px-3 font-mono">{m.recallAt10.toFixed(4)}</td>
                      <td className="py-2.5 px-3 font-mono">{m.ndcgAt10.toFixed(4)}</td>
                      <td className="py-2.5 pl-3 font-mono">{(m.coverage * 100).toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-[#808080]">{metrics.datasetNote}</p>
          </section>
        ) : null}
      </main>
      <Footer />
    </>
  );
}
