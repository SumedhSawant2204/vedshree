import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@/app/generated/prisma/client";
import { getSessionUser } from "@/app/lib/auth";
import {
  buildMedicinesStockReport,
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
  if (user.role !== "ADMIN") {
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

    const search = searchParams.get("search") || "";
    const lowStockOnly = searchParams.get("lowStock") === "true";
    const expiringSoonOnly = searchParams.get("expiringSoon") === "true";

    const medicines = await prisma.medicine.findMany({
      where: { deletedAt: null },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        codeName: true,
        dosageForm: true,
        dosageUnit: true,
        dosageStrength: true,
        rate: true,
        purchaseRate: true,
        type: true,
        quantity: true,
        reorderLevel: true,
        expiryDate: true,
        updatedAt: true,
      },
    });

    const report = buildMedicinesStockReport(medicines, {
      search,
      lowStockOnly,
      expiringSoonOnly,
    });

    const dateStamp = new Date().toISOString().slice(0, 10);
    const isXlsx = format === "xlsx";
    const buffer = isXlsx
      ? buildStockXlsxBuffer(report)
      : buildStockPdfBuffer(report);

    const filename = `${report.filePrefix}-${dateStamp}.${format}`;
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
  } catch (error) {
    console.error("Error exporting medicines report:", error);
    return NextResponse.json(
      { error: "Failed to generate medicines report" },
      { status: 500 }
    );
  }
}
