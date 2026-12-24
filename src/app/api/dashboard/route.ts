import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDefaultUser, getStartOfToday, getEndOfToday } from "@/lib/user";

export async function GET() {
  try {
    const user = await getDefaultUser();
    const start = getStartOfToday();
    const end = getEndOfToday();

    const [todayMeals, weights, recentWorkouts] = await Promise.all([
      prisma.mealLog.findMany({
        where: {
          userId: user.id,
          date: { gte: start, lte: end },
        },
        include: { food: true },
        orderBy: { date: "desc" },
      }),
      prisma.weightLog.findMany({
        where: { userId: user.id },
        orderBy: { date: "asc" },
      }),
      prisma.workoutLog.findMany({
        where: {
          userId: user.id,
          date: { gte: start, lte: end },
        },
        orderBy: { date: "desc" },
      }),
    ]);

    const calories = todayMeals.reduce(
      (sum, meal) => sum + meal.food.calories * meal.quantity,
      0
    );
    const protein = todayMeals.reduce(
      (sum, meal) => sum + meal.food.protein * meal.quantity,
      0
    );
    const budgetSpent = todayMeals.reduce(
      (sum, meal) => sum + meal.food.priceCfa * meal.quantity,
      0
    );

    const startWeight = weights.length > 0 ? weights[0].weight : 50;
    const totalToGain = Math.max(user.targetWeight - startWeight, 0.1);
    const gained = user.currentWeight - startWeight;
    const progressPercent = Math.min(
      Math.max(Math.round((gained / totalToGain) * 100), 0),
      100
    );

    return NextResponse.json({
      user,
      today: {
        calories: Math.round(calories),
        protein: Math.round(protein * 10) / 10,
        budgetSpent: Math.round(budgetSpent),
        mealsCount: todayMeals.length,
        workoutsCount: recentWorkouts.length,
      },
      progress: {
        startWeight,
        currentWeight: user.currentWeight,
        targetWeight: user.targetWeight,
        gained: Math.round(gained * 10) / 10,
        remaining: Math.round(Math.max(user.targetWeight - user.currentWeight, 0) * 10) / 10,
        percent: progressPercent,
      },
    });
  } catch (error) {
    console.error("GET /api/dashboard error:", error);
    return NextResponse.json(
      { error: "Impossible de charger le tableau de bord." },
      { status: 500 }
    );
  }
}
