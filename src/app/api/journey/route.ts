import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDefaultUser } from "@/lib/user";

type TimelineEvent =
  | {
      id: string;
      type: "meal";
      date: string;
      title: string;
      detail: string;
      calories: number;
      protein: number;
      priceCfa: number;
    }
  | {
      id: string;
      type: "workout";
      date: string;
      title: string;
      detail: string;
      sets: number;
      reps: number;
      restSeconds: number;
    }
  | {
      id: string;
      type: "weight";
      date: string;
      title: string;
      detail: string;
      weight: number;
    };

export async function GET() {
  try {
    const user = await getDefaultUser();

    const [weights, meals, workouts] = await Promise.all([
      prisma.weightLog.findMany({
        where: { userId: user.id },
        orderBy: { date: "desc" },
      }),
      prisma.mealLog.findMany({
        where: { userId: user.id },
        include: { food: true },
        orderBy: { date: "desc" },
      }),
      prisma.workoutLog.findMany({
        where: { userId: user.id },
        orderBy: { date: "desc" },
      }),
    ]);

    const events: TimelineEvent[] = [];

    let totalCalories = 0;
    let totalProtein = 0;
    let totalBudgetCfa = 0;
    for (const m of meals) {
      const kcal = Math.round(m.food.calories * m.quantity);
      const prot = Math.round(m.food.protein * m.quantity * 10) / 10;
      const price = Math.round(m.food.priceCfa * m.quantity);
      totalCalories += kcal;
      totalProtein += prot;
      totalBudgetCfa += price;

      events.push({
        id: `meal-${m.id}`,
        type: "meal",
        date: m.date.toISOString(),
        title: `${m.quantity > 1 ? `${m.quantity}x ` : ""}${m.food.name}`,
        detail: `${kcal} kcal • ${prot}g prot • ${price} FCFA`,
        calories: kcal,
        protein: prot,
        priceCfa: price,
      });
    }

    let totalSets = 0;
    for (const w of workouts) {
      totalSets += w.sets;
      events.push({
        id: `workout-${w.id}`,
        type: "workout",
        date: w.date.toISOString(),
        title: w.exercise,
        detail: `${w.sets}×${w.reps} • repos ${w.restSeconds}s`,
        sets: w.sets,
        reps: w.reps,
        restSeconds: w.restSeconds,
      });
    }

    for (const wg of weights) {
      events.push({
        id: `weight-${wg.id}`,
        type: "weight",
        date: wg.date.toISOString(),
        title: `Pesée : ${wg.weight.toFixed(1)} kg`,
        detail: `Objectif : ${user.targetWeight} kg`,
        weight: wg.weight,
      });
    }

    events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const activeDaysSet = new Set(events.map((e) => e.date.slice(0, 10)));

    const daysMap: Record<
      string,
      {
        dayKey: string;
        dayLabel: string;
        dayCalories: number;
        dayProtein: number;
        dayBudget: number;
        dayWorkouts: number;
        events: TimelineEvent[];
      }
    > = {};

    for (const e of events) {
      const dayKey = e.date.slice(0, 10);
      if (!daysMap[dayKey]) {
        daysMap[dayKey] = {
          dayKey,
          dayLabel: new Date(e.date).toLocaleDateString("fr-FR", {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric",
          }),
          dayCalories: 0,
          dayProtein: 0,
          dayBudget: 0,
          dayWorkouts: 0,
          events: [],
        };
      }
      daysMap[dayKey].events.push(e);
      if (e.type === "meal") {
        daysMap[dayKey].dayCalories += e.calories;
        daysMap[dayKey].dayProtein =
          Math.round((daysMap[dayKey].dayProtein + e.protein) * 10) / 10;
        daysMap[dayKey].dayBudget += e.priceCfa;
      } else if (e.type === "workout") {
        daysMap[dayKey].dayWorkouts += 1;
      }
    }

    const timeline = Object.values(daysMap).sort((a, b) =>
      b.dayKey.localeCompare(a.dayKey)
    );

    const startWeight =
      weights.length > 0 ? weights[weights.length - 1].weight : user.currentWeight;

    return NextResponse.json({
      user,
      summary: {
        activeDays: activeDaysSet.size,
        totalMeals: meals.length,
        totalCalories: Math.round(totalCalories),
        totalProtein: Math.round(totalProtein * 10) / 10,
        totalBudgetCfa: Math.round(totalBudgetCfa),
        totalWorkouts: workouts.length,
        totalSets,
        totalWeights: weights.length,
        startWeight,
        currentWeight: user.currentWeight,
        gained: Math.round((user.currentWeight - startWeight) * 10) / 10,
      },
      timeline,
    });
  } catch (error) {
    console.error("GET /api/journey error:", error);
    return NextResponse.json(
      { error: "Impossible de charger le parcours complet." },
      { status: 500 }
    );
  }
}
