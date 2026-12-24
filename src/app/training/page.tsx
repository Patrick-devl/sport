"use client";

import { useEffect, useState, useRef } from "react";
import { Timer, Play, Pause, RotateCcw, CheckCircle2, History, Trash2, CalendarDays } from "lucide-react";
import { FULL_BODY_PROGRAM, formatShortDate } from "@/lib/constants";

type WorkoutEntry = {
  id: string;
  exercise: string;
  sets: number;
  reps: number;
  restSeconds: number;
  date: string;
};

type LatestPerf = {
  sets: number;
  reps: number;
  restSeconds: number;
  date: string;
};

type ExerciseFormState = {
  sets: string;
  reps: string;
  restSeconds: number;
};

function playBeep() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.value = 0.18;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    setTimeout(() => {
      osc.stop();
      ctx.close();
    }, 300);
  } catch {
    // Ignore if audio is blocked
  }
}

export default function TrainingPage() {
  const [latest, setLatest] = useState<Record<string, LatestPerf>>({});
  const [history, setHistory] = useState<WorkoutEntry[]>([]);
  const [forms, setForms] = useState<Record<string, ExerciseFormState>>(() => {
    const initial: Record<string, ExerciseFormState> = {};
    for (const ex of FULL_BODY_PROGRAM) {
      initial[ex.name] = {
        sets: String(ex.defaultSets),
        reps: String(ex.defaultReps),
        restSeconds: ex.defaultRest,
      };
    }
    return initial;
  });
  const [savingExercise, setSavingExercise] = useState<string | null>(null);
  const [savedExercise, setSavedExercise] = useState<string | null>(null);

  // Rest timer state
  const [timerDuration, setTimerDuration] = useState(90);
  const [secondsLeft, setSecondsLeft] = useState(90);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetch("/api/workouts")
      .then((res) => res.json())
      .then((json) => {
        if (json.latestByExercise) {
          setLatest(json.latestByExercise);
        }
        if (json.workouts) {
          setHistory(json.workouts);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setFinished(true);
          playBeep();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  const startTimer = (seconds: number) => {
    setTimerDuration(seconds);
    setSecondsLeft(seconds);
    setFinished(false);
    setRunning(true);
  };

  const resetTimer = () => {
    setRunning(false);
    setFinished(false);
    setSecondsLeft(timerDuration);
  };

  const handleValidate = async (exerciseName: string) => {
    const form = forms[exerciseName];
    setSavingExercise(exerciseName);
    const res = await fetch("/api/workouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        exercise: exerciseName,
        sets: Number(form.sets),
        reps: Number(form.reps),
        restSeconds: form.restSeconds,
      }),
    });

    if (res.ok) {
      const { workout } = await res.json();
      setHistory((prev) => [workout, ...prev]);
      setLatest((prev) => ({
        ...prev,
        [exerciseName]: {
          sets: workout.sets,
          reps: workout.reps,
          restSeconds: workout.restSeconds,
          date: workout.date,
        },
      }));
      setSavedExercise(exerciseName);
      setTimeout(() => setSavedExercise(null), 1500);
      startTimer(form.restSeconds);
    }
    setSavingExercise(null);
  };

  const handleDeleteWorkout = async (id: string) => {
    const res = await fetch(`/api/workouts/${id}`, { method: "DELETE" });
    if (res.ok) {
      setHistory((prev) => prev.filter((w) => w.id !== id));
    }
  };

  const groupedHistory = history.reduce<Record<string, WorkoutEntry[]>>((acc, w) => {
    const dayKey = new Date(w.date).toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
    });
    if (!acc[dayKey]) acc[dayKey] = [];
    acc[dayKey].push(w);
    return acc;
  }, {});

  const minutes = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs font-medium uppercase tracking-wider text-orange-400">
          Full Body • Poids du corps
        </p>
        <h1 className="text-2xl font-bold text-white">Training</h1>
      </header>

      {/* Rest timer */}
      <section
        className={`rounded-2xl border p-4 transition-colors ${
          finished
            ? "border-orange-500 bg-orange-500/15"
            : "border-slate-800 bg-slate-900"
        }`}
      >
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Timer
              className={`h-4 w-4 ${
                finished ? "text-orange-400" : "text-emerald-400"
              }`}
            />
            Chrono de repos
          </div>
          {finished && (
            <span className="animate-pulse rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-bold text-slate-950">
              C&apos;est reparti !
            </span>
          )}
        </div>

        <div className="mb-3 flex items-center justify-between">
          <div className="font-mono text-4xl font-bold tracking-tight text-white">
            {String(minutes).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setFinished(false);
                if (secondsLeft === 0) setSecondsLeft(timerDuration);
                setRunning((r) => !r);
              }}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 text-slate-950 transition active:scale-90"
              aria-label={running ? "Pause" : "Démarrer"}
            >
              {running ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5" />
              )}
            </button>
            <button
              onClick={resetTimer}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-200 transition active:scale-90"
              aria-label="Réinitialiser"
            >
              <RotateCcw className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[60, 90, 120].map((sec) => (
            <button
              key={sec}
              onClick={() => startTimer(sec)}
              className={`rounded-xl py-2 text-xs font-bold transition ${
                timerDuration === sec && running
                  ? "bg-emerald-500 text-slate-950"
                  : "border border-slate-700 bg-slate-950 text-slate-300 hover:border-emerald-500/40"
              }`}
            >
              {sec}s
            </button>
          ))}
        </div>
      </section>

      {/* Exercises */}
      <section className="space-y-3">
        {FULL_BODY_PROGRAM.map((ex) => {
          const perf = latest[ex.name];
          const form = forms[ex.name];
          const isSaved = savedExercise === ex.name;

          return (
            <div
              key={ex.name}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-white">{ex.name}</h2>
                  <p className="text-xs text-slate-400">{ex.target}</p>
                </div>
                {perf && (
                  <div className="flex items-center gap-1 rounded-lg bg-slate-950 px-2.5 py-1 text-[11px] font-medium text-emerald-400">
                    <History className="h-3 w-3" />
                    {perf.sets}×{perf.reps} ({formatShortDate(perf.date)})
                  </div>
                )}
              </div>

              <p className="mt-2 text-xs text-slate-500">{ex.tip}</p>

              <div className="mt-3 grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Séries
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={form.sets}
                    onChange={(e) =>
                      setForms((prev) => ({
                        ...prev,
                        [ex.name]: { ...prev[ex.name], sets: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-semibold text-white outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    {ex.unit === "sec" ? "Secondes" : "Reps"}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={form.reps}
                    onChange={(e) =>
                      setForms((prev) => ({
                        ...prev,
                        [ex.name]: { ...prev[ex.name], reps: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-semibold text-white outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Repos
                  </label>
                  <select
                    value={form.restSeconds}
                    onChange={(e) =>
                      setForms((prev) => ({
                        ...prev,
                        [ex.name]: {
                          ...prev[ex.name],
                          restSeconds: Number(e.target.value),
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2 py-2 text-sm font-semibold text-white outline-none focus:border-emerald-500"
                  >
                    <option value={60}>60s</option>
                    <option value={90}>90s</option>
                    <option value={120}>120s</option>
                  </select>
                </div>
              </div>

              <button
                onClick={() => handleValidate(ex.name)}
                disabled={savingExercise === ex.name}
                className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition active:scale-[0.98] ${
                  isSaved
                    ? "bg-emerald-400 text-slate-950"
                    : "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {savingExercise === ex.name
                  ? "Validation..."
                  : isSaved
                  ? "Validé ! Repos lancé"
                  : "Valider l'exercice"}
              </button>
            </div>
          );
        })}
      </section>

      {/* Full workout history grouped by day */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400">
            <CalendarDays className="h-4 w-4 text-emerald-400" />
            Historique de toutes les séances ({history.length})
          </h2>
        </div>

        {history.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 p-5 text-center text-xs text-slate-400">
            Aucune séance enregistrée pour le moment. Valide un exercice ci-dessus pour démarrer ton historique !
          </div>
        ) : (
          <div className="space-y-3">
            {Object.entries(groupedHistory).map(([dayLabel, entries]) => (
              <div
                key={dayLabel}
                className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5"
              >
                <p className="mb-2.5 text-xs font-bold capitalize text-emerald-400">
                  {dayLabel}
                </p>
                <div className="space-y-2">
                  {entries.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-950/70 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {entry.exercise}
                        </p>
                        <p className="text-xs text-slate-400">
                          <span className="font-semibold text-orange-400">
                            {entry.sets}×{entry.reps}
                          </span>{" "}
                          • repos {entry.restSeconds}s •{" "}
                          {new Date(entry.date).toLocaleTimeString("fr-FR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteWorkout(entry.id)}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-orange-500/15 hover:text-orange-400"
                        aria-label="Supprimer cette entrée"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
