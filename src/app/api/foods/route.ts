import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createFoodSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  try {
    const category = req.nextUrl.searchParams.get("category");
    const foods = await prisma.localFood.findMany({
      where:
        category && category !== "all"
          ? { category }
          : undefined,
      orderBy: [{ category: "asc" }, { name: "asc" }],
    });

    return NextResponse.json({ foods });
  } catch (error) {
    console.error("GET /api/foods error:", error);
    return NextResponse.json(
      { error: "Impossible de charger les aliments." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createFoodSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Données invalides." },
        { status: 400 }
      );
    }

    const existing = await prisma.localFood.findUnique({
      where: { name: parsed.data.name },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Cet aliment existe déjà dans la liste." },
        { status: 409 }
      );
    }

    const food = await prisma.localFood.create({
      data: parsed.data,
    });

    return NextResponse.json({ food }, { status: 201 });
  } catch (error) {
    console.error("POST /api/foods error:", error);
    return NextResponse.json(
      { error: "Impossible d'ajouter l'aliment." },
      { status: 500 }
    );
  }
}
