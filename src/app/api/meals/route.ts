import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDefaultUser, getStartOfToday, getEndOfToday } from "@/lib/user";
import { createMealSchema } from "@/lib/validation";

export async function GET() {
  try {
    const user = await getDefaultUser();
    const start = getStartOfToday();
    const end = getEndOfToday();

    const meals = await prisma.mealLog.findMany({
      where: {
        userId: user.id,
        date: { gte: start, lte: end },
      },
      include: { food: true },
      orderBy: { date: "desc" },
    });

    return NextResponse.json({ meals });
  } catch (error) {
    console.error("GET /api/meals error:", error);
    return NextResponse.json(
      { error: "Impossible de charger les repas du jour." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createMealSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Données invalides." },
        { status: 400 }
      );
    }

    const user = await getDefaultUser();
    const food = await prisma.localFood.findUnique({
      where: { id: parsed.data.foodId },
    });
    if (!food) {
      return NextResponse.json(
        { error: "Aliment introuvable." },
        { status: 404 }
      );
    }

    const meal = await prisma.mealLog.create({
      data: {
        userId: user.id,
        foodId: parsed.data.foodId,
        quantity: parsed.data.quantity,
      },
      include: { food: true },
    });

    return NextResponse.json({ meal }, { status: 201 });
  } catch (error) {
    console.error("POST /api/meals error:", error);
    return NextResponse.json(
      { error: "Impossible d'enregistrer le repas." },
      { status: 500 }
    );
  }
}
