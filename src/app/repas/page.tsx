"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Trash2, X, Flame, Beef, Wallet, Check, Sparkles } from "lucide-react";
import { CATEGORY_LABELS, formatCfa } from "@/lib/constants";

type Food = {
  id: string;
  name: string;
  category: string;
  calories: number;
  protein: number;
  unit: string;
  priceCfa: number;
};

type Meal = {
  id: string;
  quantity: number;
  date: string;
  food: Food;
};

const CATEGORIES = ["all", "proteine", "glucide", "collation", "plat"] as const;

export default function RepasPage() {
  const [foods, setFoods] = useState<Food[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [estimating, setEstimating] = useState(false);
  const [estimateNote, setEstimateNote] = useState<string | null>(null);

  const [newFood, setNewFood] = useState({
    name: "",
    category: "plat",
    calories: "",
    protein: "",
    unit: "1 portion",
    priceCfa: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    const [foodsRes, mealsRes] = await Promise.all([
      fetch("/api/foods"),
      fetch("/api/meals"),
    ]);
    if (foodsRes.ok) {
      const fJson = await foodsRes.json();
      setFoods(fJson.foods);
    }
    if (mealsRes.ok) {
      const mJson = await mealsRes.json();
      setMeals(mJson.meals);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleQuickAdd = async (foodId: string) => {
    setAddingId(foodId);
    const res = await fetch("/api/meals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ foodId, quantity: 1 }),
    });
    if (res.ok) {
      const { meal } = await res.json();
      setMeals((prev) => [meal, ...prev]);
      setJustAddedId(foodId);
      setTimeout(() => setJustAddedId(null), 900);
    }
    setAddingId(null);
  };

  const handleDeleteMeal = async (mealId: string) => {
    const res = await fetch(`/api/meals/${mealId}`, { method: "DELETE" });
    if (res.ok) {
      setMeals((prev) => prev.filter((m) => m.id !== mealId));
    }
  };

  const handleEstimate = async () => {
    if (newFood.name.trim().length < 2) {
      setFormError("Entre d'abord le nom de l'aliment à estimer.");
      return;
    }
    setFormError(null);
    setEstimateNote(null);
    setEstimating(true);
    try {
      const res = await fetch("/api/foods/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: newFood.name }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFormError(json.error ?? "Impossible d'estimer cet aliment.");
      } else {
        setNewFood((prev) => ({
          ...prev,
          calories: String(json.calories ?? prev.calories),
          protein: String(json.protein ?? prev.protein),
          unit: json.unit ?? prev.unit,
          category: json.category ?? prev.category,
          priceCfa: json.priceCfa ? String(json.priceCfa) : prev.priceCfa,
        }));
        setEstimateNote(json.note ?? "Valeurs estimées.");
      }
    } catch {
      setFormError("Erreur réseau lors de l'estimation.");
    }
    setEstimating(false);
  };

  const handleCreateFood = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);

    const res = await fetch("/api/foods", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newFood.name,
        category: newFood.category,
        calories: Number(newFood.calories),
        protein: Number(newFood.protein),
        unit: newFood.unit,
        priceCfa: Number(newFood.priceCfa),
      }),
    });

    const json = await res.json();
    if (!res.ok) {
      setFormError(json.error ?? "Erreur lors de l'ajout.");
      setSubmitting(false);
      return;
    }

    setFoods((prev) => [...prev, json.food].sort((a, b) => a.name.localeCompare(b.name)));
    setNewFood({
      name: "",
      category: "plat",
      calories: "",
      protein: "",
      unit: "1 portion",
      priceCfa: "",
    });
    setShowModal(false);
    setSubmitting(false);
  };

  const filteredFoods =
    activeCategory === "all"
      ? foods
      : foods.filter((f) => f.category === activeCategory);

  const totalCalories = Math.round(
    meals.reduce((s, m) => s + m.food.calories * m.quantity, 0)
  );
  const totalProtein =
    Math.round(meals.reduce((s, m) => s + m.food.protein * m.quantity, 0) * 10) / 10;
  const totalBudget = Math.round(
    meals.reduce((s, m) => s + m.food.priceCfa * m.quantity, 0)
  );

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
            Aliments locaux
          </p>
          <h1 className="text-2xl font-bold text-white">Repas</h1>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 transition active:scale-95"
        >
          <Plus className="h-4 w-4" />
          Nouvel aliment
        </button>
      </header>

      {/* Today's totals */}
      <section className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-3 text-center">
          <Flame className="mx-auto mb-1 h-4 w-4 text-orange-400" />
          <p className="text-sm font-bold text-white">{totalCalories}</p>
          <p className="text-[11px] text-slate-400">kcal</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-3 text-center">
          <Beef className="mx-auto mb-1 h-4 w-4 text-emerald-400" />
          <p className="text-sm font-bold text-white">{totalProtein} g</p>
          <p className="text-[11px] text-slate-400">protéines</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-3 text-center">
          <Wallet className="mx-auto mb-1 h-4 w-4 text-emerald-400" />
          <p className="text-sm font-bold text-white">{totalBudget}</p>
          <p className="text-[11px] text-slate-400">FCFA</p>
        </div>
      </section>

      {/* Category filters */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              activeCategory === cat
                ? "bg-emerald-500 text-slate-950"
                : "border border-slate-800 bg-slate-900 text-slate-300"
            }`}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Foods list */}
      <section className="space-y-2.5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Ajout rapide (+1)
        </h2>
        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-2xl bg-slate-900" />
            ))}
          </div>
        ) : (
          filteredFoods.map((food) => {
            const isAdded = justAddedId === food.id;
            return (
              <div
                key={food.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {food.name}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {food.unit} •{" "}
                    <span className="text-orange-400">{food.calories} kcal</span> •{" "}
                    <span className="text-emerald-400">{food.protein}g prot</span>
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                    ~{formatCfa(food.priceCfa)}
                  </p>
                </div>
                <button
                  onClick={() => handleQuickAdd(food.id)}
                  disabled={addingId === food.id}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-bold transition active:scale-90 ${
                    isAdded
                      ? "bg-emerald-400 text-slate-950"
                      : "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950"
                  }`}
                  aria-label={`Ajouter ${food.name}`}
                >
                  {isAdded ? <Check className="h-5 w-5" /> : "+1"}
                </button>
              </div>
            );
          })
        )}
      </section>

      {/* Today's meals */}
      <section className="space-y-2.5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Repas du jour ({meals.length})
        </h2>
        {meals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 p-5 text-center text-xs text-slate-400">
            Aucun repas enregistré aujourd&apos;hui. Appuie sur <strong>+1</strong> pour commencer.
          </div>
        ) : (
          meals.map((meal) => (
            <div
              key={meal.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 px-3.5 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-100">
                  {meal.quantity > 1 ? `${meal.quantity}x ` : ""}
                  {meal.food.name}
                </p>
                <p className="text-xs text-slate-400">
                  {Math.round(meal.food.calories * meal.quantity)} kcal •{" "}
                  {Math.round(meal.food.protein * meal.quantity * 10) / 10}g prot •{" "}
                  {formatCfa(meal.food.priceCfa * meal.quantity)}
                </p>
              </div>
              <button
                onClick={() => handleDeleteMeal(meal.id)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-orange-500/15 hover:text-orange-400"
                aria-label="Supprimer le repas"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </section>

      {/* Modal: new custom food */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Nouvel aliment local</h3>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateFood} className="space-y-3">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="block text-xs text-slate-400">Nom</label>
                  <button
                    type="button"
                    onClick={handleEstimate}
                    disabled={estimating}
                    className="flex items-center gap-1 rounded-lg bg-orange-500/15 px-2 py-0.5 text-[11px] font-bold text-orange-400 transition hover:bg-orange-500/25 disabled:opacity-60"
                  >
                    <Sparkles className="h-3 w-3" />
                    {estimating ? "Estimation..." : "Estimer kcal (API)"}
                  </button>
                </div>
                <input
                  required
                  value={newFood.name}
                  onChange={(e) => setNewFood({ ...newFood, name: e.target.value })}
                  placeholder="Ex: Garba, poulet braisé, yaourt..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                />
                {estimateNote && (
                  <p className="mt-1 text-[11px] text-emerald-400">{estimateNote}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Catégorie</label>
                  <select
                    value={newFood.category}
                    onChange={(e) => setNewFood({ ...newFood, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                  >
                    <option value="plat">Plat</option>
                    <option value="proteine">Protéine</option>
                    <option value="glucide">Glucide</option>
                    <option value="collation">Collation</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Unité</label>
                  <input
                    required
                    value={newFood.unit}
                    onChange={(e) => setNewFood({ ...newFood, unit: e.target.value })}
                    placeholder="1 assiette"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Calories</label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={newFood.calories}
                    onChange={(e) => setNewFood({ ...newFood, calories: e.target.value })}
                    placeholder="450"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Protéines (g)</label>
                  <input
                    required
                    type="number"
                    step="0.1"
                    min="0"
                    value={newFood.protein}
                    onChange={(e) => setNewFood({ ...newFood, protein: e.target.value })}
                    placeholder="20"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Prix (FCFA)</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={newFood.priceCfa}
                    onChange={(e) => setNewFood({ ...newFood, priceCfa: e.target.value })}
                    placeholder="500"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {formError && (
                <p className="text-xs font-medium text-orange-400">{formError}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-bold text-slate-950 transition active:scale-[0.99] disabled:opacity-60"
              >
                {submitting ? "Enregistrement..." : "Ajouter l'aliment"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
