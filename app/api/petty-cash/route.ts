import { NextRequest, NextResponse } from "next/server";
import { Prisma, PrismaClient } from "@/app/generated/prisma";
import { getSessionUser } from "@/app/lib/auth";
import {
  dbDateToISO,
  normalizeCurrencyAmount,
  parseISODateStrict,
  PettyCashEntryDTO,
  resolvePettyCashPeriod,
  sumPettyCashAmounts,
} from "@/app/lib/petty-cash";

export const runtime = "nodejs";

const prisma = new PrismaClient();

function serializeEntry(entry: {
  id: string;
  date: Date;
  description: string;
  amount: Prisma.Decimal;
  createdBy: { name: string } | null;
  createdAt: Date;
  updatedAt: Date;
}): PettyCashEntryDTO {
  const amountStr = entry.amount.toFixed(2);
  return {
    id: entry.id,
    date: dbDateToISO(entry.date),
    description: entry.description,
    amount: amountStr,
    amountNumber: Number(amountStr),
    createdByName: entry.createdBy?.name ?? null,
    createdAt: entry.createdAt.toISOString(),
    updatedAt: entry.updatedAt.toISOString(),
  };
}

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "RECEPTION" && user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const periodParam = searchParams.get("period") || "all";
    const dateParam = searchParams.get("date");
    const monthParam = searchParams.get("month");

    const { resolved, error } = resolvePettyCashPeriod(
      periodParam,
      dateParam,
      monthParam
    );
    if (error || !resolved) {
      return NextResponse.json(
        { error: error || "Invalid period" },
        { status: 400 }
      );
    }

    const where: Prisma.PettyCashEntryWhereInput = {};
    if (resolved.startDate && resolved.endDate) {
      where.date = {
        gte: resolved.startDate,
        lt: resolved.endDate,
      };
    }

    const rows = await prisma.pettyCashEntry.findMany({
      where,
      include: {
        createdBy: {
          select: { name: true },
        },
      },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });

    const entries = rows.map(serializeEntry);
    const totalAmount = sumPettyCashAmounts(entries);

    return NextResponse.json(
      {
        entries,
        totalAmount,
        totalAmountNumber: Number(totalAmount),
        periodLabel: resolved.label,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error fetching petty cash entries:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "RECEPTION" && user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const rawDate = typeof body?.date === "string" ? body.date.trim() : "";
    const parsedDate = parseISODateStrict(rawDate);
    if (!parsedDate) {
      return NextResponse.json(
        { error: "Please provide a valid date (YYYY-MM-DD)." },
        { status: 400 }
      );
    }

    const description =
      typeof body?.description === "string" ? body.description.trim() : "";
    if (!description) {
      return NextResponse.json(
        { error: "Work / Spend description is required." },
        { status: 400 }
      );
    }

    const normalizedAmount = normalizeCurrencyAmount(body?.amount);
    if (!normalizedAmount) {
      return NextResponse.json(
        {
          error:
            "Cost must be a positive amount with up to 2 decimal places.",
        },
        { status: 400 }
      );
    }

    const created = await prisma.pettyCashEntry.create({
      data: {
        date: parsedDate,
        description,
        amount: new Prisma.Decimal(normalizedAmount),
        createdById: user.id,
      },
      include: {
        createdBy: {
          select: { name: true },
        },
      },
    });

    return NextResponse.json(
      { entry: serializeEntry(created) },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error creating petty cash entry:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
