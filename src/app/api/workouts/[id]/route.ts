import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const existing = await prisma.workoutLog.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Séance introuvable." },
        { status: 404 }
      );
    }

    await prisma.workoutLog.delete({ where: { id } });
    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error("DELETE /api/workouts/[id] error:", error);
    return NextResponse.json(
      { error: "Impossible de supprimer cette entrée." },
      { status: 500 }
    );
  }
}
