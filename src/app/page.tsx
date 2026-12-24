import Link from "next/link";
import {
  ArrowRight,
  Flame,
  Dumbbell,
  TrendingUp,
  Sparkles,
  Wallet,
  MapPin,
  Zap,
} from "lucide-react";

const FEATURES = [
  {
    icon: Flame,
    title: "Nutrition locale & estimation API",
    desc: "Attiéké, œufs, sardine, alloco… Ajoute tes repas en 1 clic et estime automatiquement les calories via Open Food Facts.",
    color: "text-orange-400 bg-orange-500/15",
  },
  {
    icon: Dumbbell,
    title: "Full Body & chrono intégré",
    desc: "Pompes, tractions, dips, squats bidons, fentes, gainage avec surcharge progressive et minuteur de repos sonore.",
    color: "text-emerald-400 bg-emerald-500/15",
  },
  {
    icon: TrendingUp,
    title: "Évolution dans le temps",
    desc: "Visualise ta progression 50 kg → 65 kg, tes calories et tes protéines sur les 14 derniers jours.",
    color: "text-emerald-400 bg-emerald-500/15",
  },
  {
    icon: Wallet,
    title: "Optimisé petit budget (FCFA)",
    desc: "Suis ton budget quotidien en temps réel pour prendre du muscle sans te ruiner à Yopougon.",
    color: "text-orange-400 bg-orange-500/15",
  },
];

export default function LandingPage() {
  return (
    <div className="relative -mb-24 min-h-screen space-y-6 pb-10 pt-2">
      {/* Subtle athletic background glow */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="absolute -right-24 top-40 h-72 w-72 rounded-full bg-orange-500/15 blur-3xl" />
      </div>

      {/* Top badge bar */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-slate-950 shadow-lg shadow-emerald-500/20">
            <Zap className="h-5 w-5" strokeWidth={2.5} />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-white">
            Masse<span className="text-emerald-400">Loc</span>
          </span>
        </div>
        <span className="flex items-center gap-1 rounded-full border border-slate-800 bg-slate-900/90 px-3 py-1 text-[11px] font-semibold text-slate-300">
          <MapPin className="h-3 w-3 text-orange-400" />
          Yopougon, CI
        </span>
      </header>

      {/* Hero section */}
      <section className="relative overflow-hidden rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-6 shadow-2xl">
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
          <Sparkles className="h-3.5 w-3.5" />
          Programme prise de masse
        </div>

        <h1 className="text-3xl font-black leading-tight tracking-tight text-white">
          Passe de <span className="text-orange-400">50 kg</span> à{" "}
          <span className="text-emerald-400">65 kg</span> avec un petit budget.
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          Ton coach mobile-first taillé pour Abidjan : aliments locaux en FCFA,
          estimation calorique par API, séances Full Body et courbe d&apos;évolution
          complète.
        </p>

        {/* Key targets strip */}
        <div className="mt-5 grid grid-cols-3 gap-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-2.5 text-center">
            <p className="text-base font-black text-orange-400">2 500</p>
            <p className="text-[10px] font-medium uppercase text-slate-400">
              kcal / jour
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-2.5 text-center">
            <p className="text-base font-black text-emerald-400">90 g</p>
            <p className="text-[10px] font-medium uppercase text-slate-400">
              protéines
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-2.5 text-center">
            <p className="text-base font-black text-white">2 500</p>
            <p className="text-[10px] font-medium uppercase text-slate-400">
              FCFA / jour
            </p>
          </div>
        </div>

        {/* Primary CTA */}
        <Link
          href="/dashboard"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-400 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition active:scale-[0.98]"
        >
          Commencer ma transformation
          <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
        </Link>

        <Link
          href="/repas"
          className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-900/70 py-3 text-xs font-semibold text-slate-200 transition hover:border-orange-500/40"
        >
          Ajouter un repas maintenant
        </Link>
      </section>

      {/* Features grid */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Tout ce qu&apos;il te faut
        </h2>
        <div className="space-y-2.5">
          {FEATURES.map(({ icon: Icon, title, desc, color }) => (
            <div
              key={title}
              className="flex items-start gap-3.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-4"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${color}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="pt-2 text-center text-[11px] text-slate-500">
        MasseLoc • Discipline + Surplus calorique + Sommeil 💪
      </footer>
    </div>
  );
}
