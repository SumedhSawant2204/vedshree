import { NextRequest, NextResponse } from "next/server";
import { Prisma, PrismaClient } from "@/app/generated/prisma";
import { getSessionUser } from "@/app/lib/auth";
import {
  buildPettyCashReportData,
  dbDateToISO,
  PettyCashEntryDTO,
  resolvePettyCashPeriod,
} from "@/app/lib/petty-cash";
import {
  buildStockPdfBuffer,
  buildStockXlsxBuffer,
} from "@/app/lib/stock-report";

export const runtime = "nodejs";

const prisma = new PrismaClient();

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
    const format = (searchParams.get("format") || "xlsx").toLowerCase();
    if (format !== "xlsx" && format !== "pdf") {
      return NextResponse.json(
        { error: "Invalid format. Use 'xlsx' or 'pdf'." },
        { status: 400 }
      );
    }

    const periodParam = searchParams.get("period") || "today";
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
      orderBy: [{ date: "asc" }, { createdAt: "asc" }],
    });

    const entries: PettyCashEntryDTO[] = rows.map((entry) => {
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
    });

    const report = buildPettyCashReportData(entries, resolved);
    const isXlsx = format === "xlsx";
    const buffer = isXlsx
      ? buildStockXlsxBuffer(report)
      : buildStockPdfBuffer(report);

    const filename = `${report.filePrefix}.${format}`;
    const contentType = isXlsx
      ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      : "application/pdf";

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("Error exporting petty cash report:", err);
    return NextResponse.json(
      { error: "Failed to generate petty cash report" },
      { status: 500 }
    );
  }
}
