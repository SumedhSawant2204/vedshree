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

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const treatments = await prisma.treatment.findMany({
      where: { deletedAt: null },
      orderBy: { title: "asc" },
    });
    return NextResponse.json({ treatments });
  } catch (error) {
    console.error("Error fetching treatments:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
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
    const mode: TreatmentMode =
      modeRaw === "CUSTOM" ? "CUSTOM" : "PRESET_PACKAGE";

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

    const treatment = await prisma.treatment.create({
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

    return NextResponse.json({ treatment }, { status: 201 });
  } catch (error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "A treatment with this code already exists" },
        { status: 409 }
      );
    }
    console.error("Error creating treatment:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
