import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDefaultUser } from "@/lib/user";
import { createWeightSchema } from "@/lib/validation";

export async function GET() {
  try {
    const user = await getDefaultUser();
    const weights = await prisma.weightLog.findMany({
      where: { userId: user.id },
      orderBy: { date: "asc" },
    });

    return NextResponse.json({ user, weights });
  } catch (error) {
    console.error("GET /api/weights error:", error);
    return NextResponse.json(
      { error: "Impossible de charger les pesées." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createWeightSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Données invalides." },
        { status: 400 }
      );
    }

    const user = await getDefaultUser();
    const logDate = parsed.data.date ? new Date(parsed.data.date) : new Date();

    const [weightLog, updatedUser] = await prisma.$transaction([
      prisma.weightLog.create({
        data: {
          weight: parsed.data.weight,
          date: logDate,
          userId: user.id,
        },
      }),
      prisma.user.update({
        where: { id: user.id },
        data: { currentWeight: parsed.data.weight },
      }),
    ]);

    return NextResponse.json(
      { weightLog, user: updatedUser },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/weights error:", error);
    return NextResponse.json(
      { error: "Impossible d'enregistrer la pesée." },
      { status: 500 }
    );
  }
}
