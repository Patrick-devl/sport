import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const existing = await prisma.mealLog.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Repas introuvable." },
        { status: 404 }
      );
    }

    await prisma.mealLog.delete({ where: { id } });
    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error("DELETE /api/meals/[id] error:", error);
    return NextResponse.json(
      { error: "Impossible de supprimer le repas." },
      { status: 500 }
    );
  }
}
