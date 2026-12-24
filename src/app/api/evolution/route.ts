import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDefaultUser } from "@/lib/user";
import { formatShortDate } from "@/lib/constants";

export async function GET() {
  try {
    const user = await getDefaultUser();
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 13);
    startDate.setHours(0, 0, 0, 0);

    const [meals, workouts] = await Promise.all([
      prisma.mealLog.findMany({
        where: { userId: user.id, date: { gte: startDate, lte: today } },
        include: { food: true },
        orderBy: { date: "asc" },
      }),
      prisma.workoutLog.findMany({
        where: { userId: user.id, date: { gte: startDate, lte: today } },
        orderBy: { date: "asc" },
      }),
    ]);

    const daysMap: Record<
      string,
      { label: string; calories: number; protein: number; budget: number; workouts: number }
    > = {};

    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      daysMap[key] = {
        label: formatShortDate(d),
        calories: 0,
        protein: 0,
        budget: 0,
        workouts: 0,
      };
    }

    for (const m of meals) {
      const key = new Date(m.date).toISOString().slice(0, 10);
      if (daysMap[key]) {
        daysMap[key].calories += m.food.calories * m.quantity;
        daysMap[key].protein += m.food.protein * m.quantity;
        daysMap[key].budget += m.food.priceCfa * m.quantity;
      }
    }

    for (const w of workouts) {
      const key = new Date(w.date).toISOString().slice(0, 10);
      if (daysMap[key]) {
        daysMap[key].workouts += 1;
      }
    }

    const days = Object.entries(daysMap).map(([date, stats]) => ({
      date,
      label: stats.label,
      calories: Math.round(stats.calories),
      protein: Math.round(stats.protein * 10) / 10,
      budget: Math.round(stats.budget),
      workouts: stats.workouts,
    }));

    return NextResponse.json({ user, days });
  } catch (error) {
    console.error("GET /api/evolution error:", error);
    return NextResponse.json(
      { error: "Impossible de charger l'évolution." },
      { status: 500 }
    );
  }
}
