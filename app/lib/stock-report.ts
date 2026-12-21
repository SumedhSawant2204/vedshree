import jsPDF from "jspdf";
import { formatMedicineDisplayName } from "@/app/lib/medicine";
import { buildXlsxBuffer, XlsxCellValue, XlsxColumn } from "@/app/lib/xlsx-export";

export interface MedicineExportSource {
  id: string;
  name: string;
  codeName: string | null;
  dosageForm: string | null;
  dosageUnit: string | null;
  dosageStrength: string | null;
  rate: number;
  purchaseRate: number | null;
  type: string | null;
  quantity: number;
  reorderLevel: number | null;
  expiryDate: Date | null;
  updatedAt: Date;
}

export interface EquipmentExportSource {
  id: string;
  name: string;
  rate: number;
  quantity: number;
  reorderLevel: number | null;
  description: string | null;
  updatedAt: Date;
}

export interface StockReportColumn extends XlsxColumn {
  pdfWidthRatio: number; // sums to ~1 across columns
  align?: "left" | "right";
}

export interface StockReportData {
  filePrefix: string;
  sheetName: string;
  title: string;
  scopeLabel: string;
  generatedAt: string;
  summaryLines: string[];
  columns: StockReportColumn[];
  excelRows: XlsxCellValue[][];
  pdfRows: string[][];
}

function formatDateShort(date: Date | null | undefined): string {
  if (!date) return "—";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toISOString().split("T")[0];
}

function formatNumber(val: number | null | undefined): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return "—";
  return val.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function isLowStock(qty: number, reorderLevel: number | null): boolean {
  return reorderLevel !== null && reorderLevel !== undefined && qty <= reorderLevel;
}

function isExpiringSoon(expiryDate: Date | null): boolean {
  if (!expiryDate) return false;
  const expiry = new Date(expiryDate);
  const today = new Date();
  const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays <= 30 && diffDays > 0;
}

function isExpired(expiryDate: Date | null): boolean {
  if (!expiryDate) return false;
  const expiry = new Date(expiryDate);
  return expiry.getTime() < Date.now();
}

export interface MedicinesFilterOptions {
  search?: string;
  lowStockOnly?: boolean;
  expiringSoonOnly?: boolean;
}

export function buildMedicinesStockReport(
  allMedicines: MedicineExportSource[],
  filters: MedicinesFilterOptions
): StockReportData {
  const search = (filters.search || "").trim();
  const searchLower = search.toLowerCase();
  const lowStockOnly = Boolean(filters.lowStockOnly);
  const expiringSoonOnly = Boolean(filters.expiringSoonOnly);

  const filtered = allMedicines.filter((med) => {
    const displayName = formatMedicineDisplayName(med.name).toLowerCase();
    const matchesSearch =
      !searchLower ||
      med.name.toLowerCase().includes(searchLower) ||
      displayName.includes(searchLower) ||
      (med.codeName && med.codeName.toLowerCase().includes(searchLower)) ||
      (med.type && med.type.toLowerCase().includes(searchLower));
    const matchesLowStock = !lowStockOnly || isLowStock(med.quantity, med.reorderLevel);
    const matchesExpiring = !expiringSoonOnly || isExpiringSoon(med.expiryDate);
    return matchesSearch && matchesLowStock && matchesExpiring;
  });

  const activeFilters: string[] = [];
  if (search) activeFilters.push(`Search: "${search}"`);
  if (lowStockOnly) activeFilters.push("Low Stock Only");
  if (expiringSoonOnly) activeFilters.push("Expiring Soon (30d)");

  const scopeLabel =
    activeFilters.length > 0
      ? `Filtered View (${activeFilters.join(", ")})`
      : "All Stock";

  const lowStockCount = filtered.filter((m) => isLowStock(m.quantity, m.reorderLevel)).length;
  const zeroStockCount = filtered.filter((m) => m.quantity <= 0).length;
  const expiringSoonCount = filtered.filter((m) => isExpiringSoon(m.expiryDate)).length;
  const expiredCount = filtered.filter((m) => isExpired(m.expiryDate)).length;
  const totalValue = filtered.reduce((sum, m) => sum + m.rate * m.quantity, 0);

  const generatedAt = new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";

  const columns: StockReportColumn[] = [
    { header: "Medicine Name (Raw)", width: 32, pdfWidthRatio: 0.17 },
    { header: "Code", width: 16, pdfWidthRatio: 0.08 },
    { header: "Category", width: 16, pdfWidthRatio: 0.08 },
    { header: "Form", width: 14, pdfWidthRatio: 0.07 },
    { header: "Unit", width: 10, pdfWidthRatio: 0.05 },
    { header: "Strength", width: 12, pdfWidthRatio: 0.06 },
    { header: "Rem. Qty", width: 12, pdfWidthRatio: 0.06, align: "right" },
    { header: "Reorder", width: 11, pdfWidthRatio: 0.06, align: "right" },
    { header: "Status", width: 13, pdfWidthRatio: 0.07 },
    { header: "Rate", width: 12, pdfWidthRatio: 0.06, align: "right" },
    { header: "Purch. Rate", width: 12, pdfWidthRatio: 0.06, align: "right" },
    { header: "Stock Value", width: 14, pdfWidthRatio: 0.07, align: "right" },
    { header: "Expiry", width: 12, pdfWidthRatio: 0.06 },
    { header: "Updated", width: 12, pdfWidthRatio: 0.05 },
  ];

  const excelRows: XlsxCellValue[][] = [];
  const pdfRows: string[][] = [];

  for (const med of filtered) {
    const stockValue = Number((med.rate * med.quantity).toFixed(2));
    const status =
      med.quantity <= 0
        ? "Out of Stock"
        : isLowStock(med.quantity, med.reorderLevel)
          ? "Low Stock"
          : "Good Stock";
    const expiryLabel = isExpired(med.expiryDate)
      ? `${formatDateShort(med.expiryDate)} (Exp)`
      : formatDateShort(med.expiryDate);

    excelRows.push([
      med.name,
      med.codeName ?? "",
      med.type ?? "",
      med.dosageForm ?? "",
      med.dosageUnit ?? "",
      med.dosageStrength ?? "",
      med.quantity,
      med.reorderLevel ?? "",
      status,
      med.rate,
      med.purchaseRate ?? "",
      stockValue,
      expiryLabel,
      formatDateShort(med.updatedAt),
    ]);

    pdfRows.push([
      med.name,
      med.codeName || "—",
      med.type || "—",
      med.dosageForm || "—",
      med.dosageUnit || "—",
      med.dosageStrength || "—",
      String(med.quantity),
      med.reorderLevel !== null ? String(med.reorderLevel) : "—",
      status,
      formatNumber(med.rate),
      formatNumber(med.purchaseRate),
      formatNumber(stockValue),
      expiryLabel,
      formatDateShort(med.updatedAt),
    ]);
  }

  return {
    filePrefix: "medicines-stock-report",
    sheetName: "Medicines Stock",
    title: "Vedshree - Medicines Remaining Stock Report",
    scopeLabel,
    generatedAt,
    summaryLines: [
      `Scope: ${scopeLabel}   |   Generated: ${generatedAt}`,
      `Total Items: ${filtered.length}   |   Low Stock: ${lowStockCount}   |   Out of Stock: ${zeroStockCount}   |   Expiring Soon (30d): ${expiringSoonCount}   |   Expired: ${expiredCount}   |   Total Stock Value: ${formatNumber(totalValue)}`,
    ],
    columns,
    excelRows,
    pdfRows,
  };
}

export interface InventoryFilterOptions {
  search?: string;
  lowStockOnly?: boolean;
}

export function buildInventoryStockReport(
  allEquipment: EquipmentExportSource[],
  filters: InventoryFilterOptions
): StockReportData {
  const search = (filters.search || "").trim();
  const searchLower = search.toLowerCase();
  const lowStockOnly = Boolean(filters.lowStockOnly);

  const filtered = allEquipment.filter((item) => {
    const matchesSearch =
      !searchLower ||
      item.name.toLowerCase().includes(searchLower) ||
      (item.description && item.description.toLowerCase().includes(searchLower));
    const matchesLowStock = !lowStockOnly || isLowStock(item.quantity, item.reorderLevel);
    return matchesSearch && matchesLowStock;
  });

  const activeFilters: string[] = [];
  if (search) activeFilters.push(`Search: "${search}"`);
  if (lowStockOnly) activeFilters.push("Low Stock Only");

  const scopeLabel =
    activeFilters.length > 0
      ? `Filtered View (${activeFilters.join(", ")})`
      : "All Stock";

  const lowStockCount = filtered.filter((e) => isLowStock(e.quantity, e.reorderLevel)).length;
  const zeroStockCount = filtered.filter((e) => e.quantity <= 0).length;
  const totalQuantity = filtered.reduce((sum, e) => sum + e.quantity, 0);
  const totalValue = filtered.reduce((sum, e) => sum + e.rate * e.quantity, 0);

  const generatedAt = new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";

  const columns: StockReportColumn[] = [
    { header: "Item Name", width: 26, pdfWidthRatio: 0.18 },
    { header: "ID", width: 38, pdfWidthRatio: 0.15 },
    { header: "Category", width: 14, pdfWidthRatio: 0.08 },
    { header: "Description", width: 30, pdfWidthRatio: 0.17 },
    { header: "Qty", width: 10, pdfWidthRatio: 0.06, align: "right" },
    { header: "Unit", width: 10, pdfWidthRatio: 0.05 },
    { header: "Reorder", width: 10, pdfWidthRatio: 0.06, align: "right" },
    { header: "Status", width: 13, pdfWidthRatio: 0.08 },
    { header: "Unit Rate", width: 12, pdfWidthRatio: 0.06, align: "right" },
    { header: "Total Value", width: 14, pdfWidthRatio: 0.06, align: "right" },
    { header: "Updated", width: 12, pdfWidthRatio: 0.05 },
  ];

  const excelRows: XlsxCellValue[][] = [];
  const pdfRows: string[][] = [];

  for (const item of filtered) {
    const totalItemValue = Number((item.rate * item.quantity).toFixed(2));
    const status =
      item.quantity <= 0
        ? "Out of Stock"
        : isLowStock(item.quantity, item.reorderLevel)
          ? "Low Stock"
          : "Good Stock";

    excelRows.push([
      item.name,
      item.id,
      "Equipment",
      item.description ?? "",
      item.quantity,
      "units",
      item.reorderLevel ?? "",
      status,
      item.rate,
      totalItemValue,
      formatDateShort(item.updatedAt),
    ]);

    pdfRows.push([
      item.name,
      item.id.slice(0, 8) + "…",
      "Equipment",
      item.description || "—",
      String(item.quantity),
      "units",
      item.reorderLevel !== null ? String(item.reorderLevel) : "—",
      status,
      formatNumber(item.rate),
      formatNumber(totalItemValue),
      formatDateShort(item.updatedAt),
    ]);
  }

  return {
    filePrefix: "inventory-stock-report",
    sheetName: "Inventory Stock",
    title: "Vedshree - Equipment Inventory Stock Report",
    scopeLabel,
    generatedAt,
    summaryLines: [
      `Scope: ${scopeLabel}   |   Generated: ${generatedAt}`,
      `Total Items: ${filtered.length}   |   Total Units: ${totalQuantity}   |   Low Stock: ${lowStockCount}   |   Out of Stock: ${zeroStockCount}   |   Total Inventory Value: ${formatNumber(totalValue)}`,
    ],
    columns,
    excelRows,
    pdfRows,
  };
}

export function buildStockXlsxBuffer(report: StockReportData): Buffer {
  return buildXlsxBuffer({
    sheetName: report.sheetName,
    title: report.title,
    subtitleLines: report.summaryLines,
    columns: report.columns.map(({ header, width }) => ({ header, width })),
    rows: report.excelRows,
  });
}

export function buildStockPdfBuffer(report: StockReportData): Buffer {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 10;
  const usableWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 12;

  const colWidths = report.columns.map((c) => c.pdfWidthRatio * usableWidth);
  const colPositions: number[] = [];
  let cursorX = marginX;
  for (const w of colWidths) {
    colPositions.push(cursorX);
    cursorX += w;
  }

  const drawTitleBanner = () => {
    doc.setFillColor(6, 95, 70);
    doc.rect(marginX, 10, usableWidth, 12, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(report.title, marginX + 4, 17.5);

    doc.setTextColor(55, 65, 81);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    let metaY = 27;
    for (const line of report.summaryLines) {
      doc.text(line, marginX, metaY);
      metaY += 4.5;
    }
    return metaY + 2;
  };

  const drawTableHeader = (y: number) => {
    const headerHeight = 8;
    doc.setFillColor(4, 120, 87);
    doc.rect(marginX, y, usableWidth, headerHeight, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.2);

    report.columns.forEach((col, idx) => {
      const x =
        col.align === "right"
          ? colPositions[idx] + colWidths[idx] - 1.2
          : colPositions[idx] + 1.2;
      doc.text(col.header, x, y + 5.3, {
        align: col.align === "right" ? "right" : "left",
      });
    });

    return y + headerHeight;
  };

  let y = drawTitleBanner();
  y = drawTableHeader(y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.8);

  if (report.pdfRows.length === 0) {
    doc.setTextColor(107, 114, 128);
    doc.text("No matching records found.", marginX + 2, y + 7);
  } else {
    report.pdfRows.forEach((row, rowIdx) => {
      const wrappedCells = row.map((cell, idx) =>
        doc.splitTextToSize(cell || "—", Math.max(colWidths[idx] - 2.4, 4))
      );
      const maxLines = Math.max(...wrappedCells.map((lines) => lines.length), 1);
      const lineHeight = 3.2;
      const rowHeight = Math.max(maxLines * lineHeight + 2.8, 6);

      if (y + rowHeight > bottomLimit) {
        doc.addPage();
        y = drawTableHeader(12);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(6.8);
      }

      if (rowIdx % 2 === 1) {
        doc.setFillColor(240, 253, 244);
        doc.rect(marginX, y, usableWidth, rowHeight, "F");
      }

      doc.setDrawColor(209, 213, 219);
      doc.rect(marginX, y, usableWidth, rowHeight, "S");

      doc.setTextColor(17, 24, 39);
      wrappedCells.forEach((lines, idx) => {
        const col = report.columns[idx];
        const x =
          col.align === "right"
            ? colPositions[idx] + colWidths[idx] - 1.2
            : colPositions[idx] + 1.2;
        doc.text(lines, x, y + 3.8, {
          align: col.align === "right" ? "right" : "left",
        });
      });

      y += rowHeight;
    });
  }

  // Add page numbers footer
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(107, 114, 128);
    doc.text(
      `Vedshree Ayurvedic Clinic Management  •  ${report.scopeLabel}`,
      marginX,
      pageHeight - 5
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - marginX, pageHeight - 5, {
      align: "right",
    });
  }

  const arrayBuffer = doc.output("arraybuffer");
  return Buffer.from(arrayBuffer);
}
