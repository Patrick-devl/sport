"use client";

import { useEffect, useState } from "react";
import {
  History,
  Utensils,
  Dumbbell,
  Scale,
  Flame,
  Wallet,
  CalendarDays,
  TrendingUp,
} from "lucide-react";
import { formatCfa } from "@/lib/constants";

type TimelineEvent = {
  id: string;
  type: "meal" | "workout" | "weight";
  date: string;
  title: string;
  detail: string;
};

type TimelineDay = {
  dayKey: string;
  dayLabel: string;
  dayCalories: number;
  dayProtein: number;
  dayBudget: number;
  dayWorkouts: number;
  events: TimelineEvent[];
};

type JourneySummary = {
  activeDays: number;
  totalMeals: number;
  totalCalories: number;
  totalProtein: number;
  totalBudgetCfa: number;
  totalWorkouts: number;
  totalSets: number;
  totalWeights: number;
  startWeight: number;
  currentWeight: number;
  gained: number;
};

type FilterType = "all" | "meal" | "workout" | "weight";

export default function ParcoursPage() {
  const [summary, setSummary] = useState<JourneySummary | null>(null);
  const [timeline, setTimeline] = useState<TimelineDay[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/journey")
      .then((res) => res.json())
      .then((json) => {
        setSummary(json.summary ?? null);
        setTimeline(json.timeline ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filteredTimeline = timeline
    .map((day) => ({
      ...day,
      events:
        filter === "all"
          ? day.events
          : day.events.filter((e) => e.type === filter),
    }))
    .filter((day) => day.events.length > 0);

  return (
    <div className="space-y-5">
      <header>
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
          <History className="h-3.5 w-3.5" />
          Journal intégral
        </p>
        <h1 className="text-2xl font-black text-white">Mon parcours</h1>
      </header>

      {/* Global stats */}
      {loading ? (
        <div className="grid grid-cols-2 gap-2.5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-900" />
          ))}
        </div>
      ) : (
        summary && (
          <section className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
              <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
                <CalendarDays className="h-3.5 w-3.5 text-emerald-400" />
                Jours actifs
              </div>
              <p className="text-xl font-black text-white">{summary.activeDays}</p>
              <p className="text-[11px] text-slate-500">
                {summary.totalMeals} repas • {summary.totalWorkouts} exos
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
              <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
                <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                Poids gagné
              </div>
              <p className="text-xl font-black text-emerald-400">
                {summary.gained >= 0 ? "+" : ""}
                {summary.gained} kg
              </p>
              <p className="text-[11px] text-slate-500">
                {summary.startWeight} → {summary.currentWeight} kg
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
              <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
                <Flame className="h-3.5 w-3.5 text-orange-400" />
                Cumul kcal
              </div>
              <p className="text-xl font-black text-orange-400">
                {summary.totalCalories.toLocaleString("fr-FR")}
              </p>
              <p className="text-[11px] text-slate-500">
                {summary.totalProtein} g protéines
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
              <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
                <Wallet className="h-3.5 w-3.5 text-emerald-400" />
                Budget cumulé
              </div>
              <p className="text-lg font-black text-white">
                {formatCfa(summary.totalBudgetCfa)}
              </p>
              <p className="text-[11px] text-slate-500">
                {summary.totalSets} séries validées
              </p>
            </div>
          </section>
        )
      )}

      {/* Filter pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(
          [
            ["all", "Tout"],
            ["meal", "Repas"],
            ["workout", "Séances"],
            ["weight", "Pesées"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              filter === key
                ? "bg-emerald-500 text-slate-950"
                : "border border-slate-800 bg-slate-900 text-slate-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Day-by-day timeline */}
      <section className="space-y-4">
        {loading ? (
          <div className="h-40 animate-pulse rounded-2xl bg-slate-900" />
        ) : filteredTimeline.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-400">
            Aucun événement enregistré pour ce filtre.
          </div>
        ) : (
          filteredTimeline.map((day) => (
            <div
              key={day.dayKey}
              className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                <h2 className="text-sm font-bold capitalize text-white">
                  {day.dayLabel}
                </h2>
                <div className="flex items-center gap-2 text-[11px] font-semibold">
                  {day.dayCalories > 0 && (
                    <span className="rounded-md bg-orange-500/15 px-2 py-0.5 text-orange-400">
                      {day.dayCalories} kcal
                    </span>
                  )}
                  {day.dayProtein > 0 && (
                    <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-emerald-400">
                      {day.dayProtein}g
                    </span>
                  )}
                  {day.dayWorkouts > 0 && (
                    <span className="rounded-md bg-slate-800 px-2 py-0.5 text-slate-200">
                      {day.dayWorkouts} exo
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2.5 border-l-2 border-slate-800 pl-3.5">
                {day.events.map((event) => {
                  const Icon =
                    event.type === "meal"
                      ? Utensils
                      : event.type === "workout"
                      ? Dumbbell
                      : Scale;
                  const iconColor =
                    event.type === "meal"
                      ? "bg-orange-500/15 text-orange-400"
                      : event.type === "workout"
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-sky-500/15 text-sky-400";

                  return (
                    <div
                      key={event.id}
                      className="flex items-start gap-3 rounded-xl bg-slate-950/70 p-2.5"
                    >
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconColor}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-semibold text-white">
                            {event.title}
                          </p>
                          <span className="shrink-0 text-[10px] font-medium text-slate-500">
                            {new Date(event.date).toLocaleTimeString("fr-FR", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {event.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
