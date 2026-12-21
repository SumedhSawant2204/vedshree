import { PrismaClient, TreatmentMode } from "@/app/generated/prisma";
import { getSessionUser } from "@/app/lib/auth";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const prisma = new PrismaClient();

function parseOptionalNumber(val: unknown): number | null | "invalid" {
  if (val === undefined || val === null || val === "") return null;
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return "invalid";
  return num;
}

function parseOptionalInt(val: unknown): number | null | "invalid" {
  if (val === undefined || val === null || val === "") return null;
  const num = Number(val);
  if (!Number.isInteger(num) || num < 0) return "invalid";
  return num;
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const treatment = await prisma.treatment.findFirst({
      where: { id, deletedAt: null },
    });
    if (!treatment) {
      return NextResponse.json(
        { error: "Treatment not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ treatment });
  } catch (error) {
    console.error("Error fetching treatment:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await req.json();

    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const code =
      typeof body?.code === "string" && body.code.trim()
        ? body.code.trim()
        : null;
    const description =
      typeof body?.description === "string" && body.description.trim()
        ? body.description.trim()
        : null;
    const modeRaw = body?.mode;

    if (!title) {
      return NextResponse.json(
        { error: "Treatment title is required" },
        { status: 400 }
      );
    }
    if (
      modeRaw !== undefined &&
      modeRaw !== "PRESET_PACKAGE" &&
      modeRaw !== "CUSTOM"
    ) {
      return NextResponse.json(
        { error: "Invalid treatment mode" },
        { status: 400 }
      );
    }

    const mode: TreatmentMode =
      modeRaw === "CUSTOM" ? "CUSTOM" : "PRESET_PACKAGE";

    const priceVal =
      body?.price === undefined || body?.price === null || body?.price === ""
        ? 0
        : Number(body.price);
    if (!Number.isFinite(priceVal) || priceVal < 0) {
      return NextResponse.json(
        { error: "Price must be a non-negative number" },
        { status: 400 }
      );
    }

    const perDaySessionCost = parseOptionalNumber(body?.perDaySessionCost);
    if (perDaySessionCost === "invalid") {
      return NextResponse.json(
        { error: "Per-day session cost must be a non-negative number" },
        { status: 400 }
      );
    }

    const durationDays = parseOptionalInt(body?.durationDays);
    if (durationDays === "invalid") {
      return NextResponse.json(
        { error: "Duration (days) must be a non-negative whole number" },
        { status: 400 }
      );
    }

    const treatment = await prisma.treatment.update({
      where: { id },
      data: {
        title,
        code,
        description,
        mode,
        price: priceVal,
        perDaySessionCost,
        durationDays,
      },
    });

    return NextResponse.json({ treatment });
  } catch (error: unknown) {
    if (error && typeof error === "object" && "code" in error) {
      if (error.code === "P2025") {
        return NextResponse.json(
          { error: "Treatment not found" },
          { status: 404 }
        );
      }
      if (error.code === "P2002") {
        return NextResponse.json(
          { error: "A treatment with this code already exists" },
          { status: 409 }
        );
      }
    }
    console.error("Error updating treatment:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
