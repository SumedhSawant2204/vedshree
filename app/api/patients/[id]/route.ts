import { NextResponse } from "next/server";
import { PrismaClient } from "@/app/generated/prisma";
import { getSessionUser } from "@/app/lib/auth";

export const runtime = "nodejs";

const prisma = new PrismaClient();

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getSessionUser();
    if (!user || (user.role !== "EMPLOYEE" && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    if (!id) {
      return NextResponse.json({ error: "Patient ID required" }, { status: 400 });
    }

    // Soft delete by setting deletedAt
    await prisma.patient.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error("Delete patient error", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
