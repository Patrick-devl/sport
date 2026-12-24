import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDefaultUser } from "@/lib/user";
import { createWorkoutSchema } from "@/lib/validation";

export async function GET() {
  try {
    const user = await getDefaultUser();
    const workouts = await prisma.workoutLog.findMany({
      where: { userId: user.id },
      orderBy: { date: "desc" },
      take: 60,
    });

    const latestByExercise: Record<
      string,
      { sets: number; reps: number; restSeconds: number; date: Date }
    > = {};

    for (const w of workouts) {
      if (!latestByExercise[w.exercise]) {
        latestByExercise[w.exercise] = {
          sets: w.sets,
          reps: w.reps,
          restSeconds: w.restSeconds,
          date: w.date,
        };
      }
    }

    return NextResponse.json({ workouts, latestByExercise });
  } catch (error) {
    console.error("GET /api/workouts error:", error);
    return NextResponse.json(
      { error: "Impossible de charger les séances." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createWorkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Données invalides." },
        { status: 400 }
      );
    }

    const user = await getDefaultUser();
    const workout = await prisma.workoutLog.create({
      data: {
        userId: user.id,
        exercise: parsed.data.exercise,
        sets: parsed.data.sets,
        reps: parsed.data.reps,
        restSeconds: parsed.data.restSeconds,
      },
    });

    return NextResponse.json({ workout }, { status: 201 });
  } catch (error) {
    console.error("POST /api/workouts error:", error);
    return NextResponse.json(
      { error: "Impossible d'enregistrer l'exercice." },
      { status: 500 }
    );
  }
}
