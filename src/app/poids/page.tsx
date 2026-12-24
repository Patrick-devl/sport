"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { Scale, Plus, TrendingUp } from "lucide-react";
import { formatShortDate } from "@/lib/constants";

type WeightLog = {
  id: string;
  weight: number;
  date: string;
};

export default function PoidsPage() {
  const [weights, setWeights] = useState<WeightLog[]>([]);
  const [currentWeight, setCurrentWeight] = useState(50);
  const [targetWeight, setTargetWeight] = useState(65);
  const [newWeight, setNewWeight] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/weights")
      .then((res) => res.json())
      .then((json) => {
        setWeights(json.weights ?? []);
        if (json.user) {
          setCurrentWeight(json.user.currentWeight);
          setTargetWeight(json.user.targetWeight);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const res = await fetch("/api/weights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weight: Number(newWeight) }),
    });

    const json = await res.json();
    if (!res.ok) {
      setError(json.error ?? "Erreur lors de l'enregistrement.");
      setSubmitting(false);
      return;
    }

    setWeights((prev) => [...prev, json.weightLog]);
    setCurrentWeight(json.user.currentWeight);
    setNewWeight("");
    setSubmitting(false);
  };

  const chartData = weights.map((w) => ({
    label: formatShortDate(w.date),
    weight: w.weight,
  }));

  const sortedHistory = [...weights].reverse();

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
            Objectif {targetWeight} kg
          </p>
          <h1 className="text-2xl font-bold text-white">Poids</h1>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-sm font-bold text-emerald-400">
          <Scale className="h-4 w-4" />
          {currentWeight.toFixed(1)} kg
        </div>
      </header>

      {/* Add weight form */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
          <Plus className="h-4 w-4 text-emerald-400" />
          Nouvelle pesée
        </h2>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="number"
            step="0.1"
            min="30"
            max="200"
            required
            value={newWeight}
            onChange={(e) => setNewWeight(e.target.value)}
            placeholder="Ex: 51.4"
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition active:scale-95 disabled:opacity-60"
          >
            {submitting ? "..." : "OK"}
          </button>
        </form>
        {error && <p className="mt-2 text-xs text-orange-400">{error}</p>}
      </section>

      {/* Chart */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
          <TrendingUp className="h-4 w-4 text-emerald-400" />
          Évolution (50 kg → {targetWeight} kg)
        </div>
        {loading ? (
          <div className="h-56 animate-pulse rounded-xl bg-slate-950" />
        ) : chartData.length === 0 ? (
          <p className="py-10 text-center text-xs text-slate-400">
            Ajoute ta première pesée pour voir la courbe.
          </p>
        ) : (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={{ stroke: "#334155" }}
                />
                <YAxis
                  domain={[48, Math.max(targetWeight + 2, currentWeight + 2)]}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={{ stroke: "#334155" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#334155",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                  formatter={(value: number) => [`${value} kg`, "Poids"]}
                />
                <ReferenceLine
                  y={targetWeight}
                  stroke="#f97316"
                  strokeDasharray="4 4"
                  label={{
                    value: `Objectif ${targetWeight}kg`,
                    fill: "#f97316",
                    fontSize: 10,
                    position: "insideTopRight",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#10b981", stroke: "#020617", strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* History */}
      <section className="space-y-2.5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Historique des pesées ({sortedHistory.length})
        </h2>
        {sortedHistory.map((w, idx) => {
          const prev = sortedHistory[idx + 1];
          const diff = prev ? Math.round((w.weight - prev.weight) * 10) / 10 : null;
          return (
            <div
              key={w.id}
              className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3"
            >
              <div>
                <p className="text-sm font-bold text-white">{w.weight.toFixed(1)} kg</p>
                <p className="text-xs text-slate-400">{formatShortDate(w.date)}</p>
              </div>
              {diff !== null && (
                <span
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                    diff > 0
                      ? "bg-emerald-500/15 text-emerald-400"
                      : diff < 0
                      ? "bg-orange-500/15 text-orange-400"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {diff > 0 ? `+${diff}` : diff} kg
                </span>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
