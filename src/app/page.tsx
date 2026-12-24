"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Flame,
  Beef,
  Wallet,
  Target,
  Dumbbell,
  Utensils,
  TrendingUp,
  ChevronRight,
  Scale,
} from "lucide-react";
import { formatCfa } from "@/lib/constants";

type DashboardData = {
  user: {
    name: string;
    currentWeight: number;
    targetWeight: number;
    dailyCalorieGoal: number;
    dailyProteinGoal: number;
    dailyBudgetCfa: number;
  };
  today: {
    calories: number;
    protein: number;
    budgetSpent: number;
    mealsCount: number;
    workoutsCount: number;
  };
  progress: {
    startWeight: number;
    currentWeight: number;
    targetWeight: number;
    gained: number;
    remaining: number;
    percent: number;
  };
};

function ProgressBar({
  value,
  max,
  colorClass,
}: {
  value: number;
  max: number;
  colorClass: string;
}) {
  const pct = Math.min(Math.max(Math.round((value / Math.max(max, 1)) * 100), 0), 100);
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
      <div
        className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export default function HomePage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/dashboard")
      .then(async (res) => {
        if (!res.ok) throw new Error("Erreur de chargement");
        return res.json();
      })
      .then((json: DashboardData) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => {
        setError("Impossible de charger le tableau de bord.");
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-16 animate-pulse rounded-2xl bg-slate-900" />
        <div className="h-36 animate-pulse rounded-2xl bg-slate-900" />
        <div className="grid grid-cols-1 gap-3">
          <div className="h-24 animate-pulse rounded-2xl bg-slate-900" />
          <div className="h-24 animate-pulse rounded-2xl bg-slate-900" />
          <div className="h-24 animate-pulse rounded-2xl bg-slate-900" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-orange-500/30 bg-slate-900 p-5 text-center">
        <p className="text-sm text-orange-400">{error ?? "Données indisponibles."}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-3 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950"
        >
          Réessayer
        </button>
      </div>
    );
  }

  const { user, today, progress } = data;
  const calRemaining = Math.max(user.dailyCalorieGoal - today.calories, 0);
  const protRemaining = Math.max(
    Math.round((user.dailyProteinGoal - today.protein) * 10) / 10,
    0
  );
  const budgetOver = today.budgetSpent > user.dailyBudgetCfa;

  return (
    <div className="space-y-5">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
            Yopougon • Prise de masse
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            MasseLoc
          </h1>
        </div>
        <Link
          href="/poids"
          className="flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900 px-3 py-1.5 text-sm font-semibold text-emerald-400 transition hover:border-emerald-500/40"
        >
          <Scale className="h-4 w-4" />
          {progress.currentWeight.toFixed(1)} kg
        </Link>
      </header>

      {/* Global progress 50 -> 65 kg */}
      <section className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-slate-900 to-slate-900/70 p-4 shadow-lg">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Progression globale</p>
              <p className="text-base font-bold text-white">
                {progress.startWeight} kg → {progress.targetWeight} kg
              </p>
            </div>
          </div>
          <span className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-sm font-bold text-emerald-400">
            {progress.percent}%
          </span>
        </div>

        <ProgressBar
          value={progress.percent}
          max={100}
          colorClass="bg-gradient-to-r from-emerald-500 to-emerald-400"
        />

        <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
          <span>
            Pris :{" "}
            <strong className="text-emerald-400">
              {progress.gained >= 0 ? "+" : ""}
              {progress.gained} kg
            </strong>
          </span>
          <span>
            Restant :{" "}
            <strong className="text-orange-400">{progress.remaining} kg</strong>
          </span>
        </div>
      </section>

      {/* Daily Summary */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
          Résumé du jour
        </h2>

        {/* Calories */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <Flame className="h-4 w-4 text-orange-400" />
              Calories
            </div>
            <div className="text-sm font-bold text-white">
              {today.calories}{" "}
              <span className="font-normal text-slate-400">
                / {user.dailyCalorieGoal} kcal
              </span>
            </div>
          </div>
          <ProgressBar
            value={today.calories}
            max={user.dailyCalorieGoal}
            colorClass="bg-orange-500"
          />
          <p className="mt-2 text-xs text-slate-400">
            {calRemaining > 0
              ? `Il te reste ${calRemaining} kcal pour atteindre ton surplus.`
              : "Objectif calorique atteint ! Bien joué 💪"}
          </p>
        </div>

        {/* Proteins */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <Beef className="h-4 w-4 text-emerald-400" />
              Protéines
            </div>
            <div className="text-sm font-bold text-white">
              {today.protein}{" "}
              <span className="font-normal text-slate-400">
                / {user.dailyProteinGoal} g
              </span>
            </div>
          </div>
          <ProgressBar
            value={today.protein}
            max={user.dailyProteinGoal}
            colorClass="bg-emerald-500"
          />
          <p className="mt-2 text-xs text-slate-400">
            {protRemaining > 0
              ? `Encore ${protRemaining} g de protéines aujourd'hui.`
              : "Objectif protéines atteint !"}
          </p>
        </div>

        {/* Budget */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <Wallet className="h-4 w-4 text-emerald-400" />
              Budget dépensé
            </div>
            <div
              className={`text-sm font-bold ${
                budgetOver ? "text-orange-400" : "text-white"
              }`}
            >
              {formatCfa(today.budgetSpent)}
            </div>
          </div>
          <ProgressBar
            value={today.budgetSpent}
            max={user.dailyBudgetCfa}
            colorClass={budgetOver ? "bg-orange-500" : "bg-emerald-400"}
          />
          <p className="mt-2 text-xs text-slate-400">
            Plafond conseillé : {formatCfa(user.dailyBudgetCfa)} / jour
          </p>
        </div>
      </section>

      {/* Quick actions */}
      <section className="grid grid-cols-2 gap-3">
        <Link
          href="/repas"
          className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-4 transition active:scale-[0.98] hover:border-emerald-500/40"
        >
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <Utensils className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-white">Ajouter repas</p>
            <p className="mt-0.5 text-xs text-slate-400">
              {today.mealsCount} pris aujourd&apos;hui
            </p>
          </div>
        </Link>

        <Link
          href="/training"
          className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-4 transition active:scale-[0.98] hover:border-orange-500/40"
        >
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400">
            <Dumbbell className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-white">Séance</p>
            <p className="mt-0.5 text-xs text-slate-400">
              {today.workoutsCount > 0
                ? `${today.workoutsCount} exo validé(s)`
                : "Full Body prêt"}
            </p>
          </div>
        </Link>
      </section>

      {/* Daily targets reminder */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Target className="h-4 w-4 text-emerald-400" />
            Rappel objectifs quotidiens
          </div>
          <Link
            href="/poids"
            className="flex items-center text-xs font-medium text-emerald-400"
          >
            Voir courbe
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <ul className="space-y-1.5 text-xs text-slate-400">
          <li>• Manger {user.dailyCalorieGoal} kcal et {user.dailyProteinGoal} g de protéines</li>
          <li>• 3 séances Full Body par semaine (surcharge progressive)</li>
          <li>• Boire au moins 2,5 L d&apos;eau et dormir 7–8 h</li>
        </ul>
      </section>
    </div>
  );
}
