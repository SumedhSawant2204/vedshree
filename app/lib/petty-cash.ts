import type { StockReportColumn, StockReportData } from "@/app/lib/stock-report";
import type { XlsxCellValue } from "@/app/lib/xlsx-export";

export const CLINIC_TIMEZONE = "Asia/Kolkata";

export type PettyCashPeriodType = "all" | "today" | "date" | "month";

export interface PettyCashEntryDTO {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  amount: string; // exact decimal string with 2 fractional digits e.g. "125.50"
  amountNumber: number;
  createdByName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ResolvedPeriod {
  period: PettyCashPeriodType;
  label: string;
  fileSuffix: string;
  startDate?: Date; // inclusive UTC midnight matching @db.Date
  endDate?: Date; // exclusive UTC midnight matching @db.Date
}

export function getClinicTodayISO(now: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: CLINIC_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(now); // YYYY-MM-DD
}

export function getClinicCurrentMonthISO(now: Date = new Date()): string {
  return getClinicTodayISO(now).slice(0, 7); // YYYY-MM
}

export function parseISODateStrict(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return dt;
}

export function parseISOMonthStrict(value: string): { year: number; month: number } | null {
  if (!/^\d{4}-\d{2}$/.test(value)) return null;
  const [year, month] = value.split("-").map(Number);
  if (month < 1 || month > 12 || year < 1970 || year > 2100) return null;
  return { year, month };
}

export function dbDateToISO(date: Date | string): string {
  if (typeof date === "string" && /^\d{4}-\d{2}-\d{2}/.test(date)) {
    return date.slice(0, 10);
  }
  const d = new Date(date);
  return d.toISOString().slice(0, 10);
}

export function formatPettyCashDateLabel(isoDate: string): string {
  const dt = parseISODateStrict(isoDate);
  if (!dt) return isoDate;
  return dt.toLocaleDateString("en-IN", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatMonthLabel(isoMonth: string): string {
  const parsed = parseISOMonthStrict(isoMonth);
  if (!parsed) return isoMonth;
  const dt = new Date(Date.UTC(parsed.year, parsed.month - 1, 1));
  return dt.toLocaleDateString("en-IN", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  });
}

/**
 * Resolves Today / Particular Date / Monthly / All filter bounds using IST clinic calendar dates
 * mapped cleanly to PostgreSQL `@db.Date` UTC midnight boundaries.
 */
export function resolvePettyCashPeriod(
  periodParam: string | null | undefined,
  dateParam?: string | null,
  monthParam?: string | null,
  now: Date = new Date()
): { resolved?: ResolvedPeriod; error?: string } {
  const period = (periodParam || "today").toLowerCase() as PettyCashPeriodType;

  if (period === "all") {
    return {
      resolved: {
        period: "all",
        label: "All Transactions",
        fileSuffix: "all",
      },
    };
  }

  if (period === "today") {
    const todayIso = getClinicTodayISO(now);
    const startDate = parseISODateStrict(todayIso)!;
    const endDate = new Date(startDate.getTime() + 86400000);
    return {
      resolved: {
        period: "today",
        label: `Today (${formatPettyCashDateLabel(todayIso)})`,
        fileSuffix: todayIso,
        startDate,
        endDate,
      },
    };
  }

  if (period === "date") {
    const rawDate = (dateParam || "").trim();
    const startDate = parseISODateStrict(rawDate);
    if (!startDate) {
      return { error: "Please select a valid date (YYYY-MM-DD)." };
    }
    const endDate = new Date(startDate.getTime() + 86400000);
    return {
      resolved: {
        period: "date",
        label: formatPettyCashDateLabel(rawDate),
        fileSuffix: rawDate,
        startDate,
        endDate,
      },
    };
  }

  if (period === "month") {
    const rawMonth = (monthParam || "").trim();
    const parsed = parseISOMonthStrict(rawMonth);
    if (!parsed) {
      return { error: "Please select a valid month (YYYY-MM)." };
    }
    const startDate = new Date(Date.UTC(parsed.year, parsed.month - 1, 1));
    const endDate = new Date(Date.UTC(parsed.year, parsed.month, 1));
    return {
      resolved: {
        period: "month",
        label: formatMonthLabel(rawMonth),
        fileSuffix: rawMonth,
        startDate,
        endDate,
      },
    };
  }

  return { error: "Invalid period. Use 'all', 'today', 'date', or 'month'." };
}

/**
 * Validates and normalizes positive currency input to exact 2-decimal string.
 * Rejects zero, negative, non-numeric, or >2 decimal places.
 */
export function normalizeCurrencyAmount(raw: unknown): string | null {
  if (raw === undefined || raw === null) return null;
  const str = String(raw).trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(str)) return null;
  const paise = toPaise(str);
  if (paise <= 0 || paise > 999999999999) return null; // fits Decimal(12, 2)
  return fromPaise(paise);
}

export function toPaise(decimalStr: string): number {
  const clean = decimalStr.trim();
  const isNeg = clean.startsWith("-");
  const unsigned = isNeg ? clean.slice(1) : clean;
  const [wholePart, fracPart = ""] = unsigned.split(".");
  const whole = Number(wholePart || 0);
  const frac = Number((fracPart + "00").slice(0, 2));
  const paise = whole * 100 + frac;
  return isNeg ? -paise : paise;
}

export function fromPaise(paise: number): string {
  const isNeg = paise < 0;
  const abs = Math.abs(Math.round(paise));
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, "0");
  return `${isNeg ? "-" : ""}${whole}.${frac}`;
}

export function sumPettyCashAmounts(entries: Array<{ amount: string }>): string {
  const totalPaise = entries.reduce((sum, entry) => sum + toPaise(entry.amount), 0);
  return fromPaise(totalPaise);
}

export function formatINR(decimalStr: string | number): string {
  const num = typeof decimalStr === "number" ? decimalStr : Number(decimalStr);
  if (!Number.isFinite(num)) return "₹ 0.00";
  return `₹ ${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatPlainAmount(decimalStr: string | number): string {
  const num = typeof decimalStr === "number" ? decimalStr : Number(decimalStr);
  if (!Number.isFinite(num)) return "0.00";
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function buildPettyCashReportData(
  entries: PettyCashEntryDTO[],
  period: ResolvedPeriod
): StockReportData {
  const totalAmountStr = sumPettyCashAmounts(entries);
  const totalAmountNum = Number(totalAmountStr);
  const generatedAt =
    new Date().toLocaleString("en-IN", {
      timeZone: CLINIC_TIMEZONE,
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }) + " IST";

  const columns: StockReportColumn[] = [
    { header: "Date", width: 15, pdfWidthRatio: 0.14 },
    { header: "Work / Spend", width: 45, pdfWidthRatio: 0.56 },
    { header: "Recorded By", width: 20, pdfWidthRatio: 0.15 },
    { header: "Cost (INR)", width: 16, pdfWidthRatio: 0.15, align: "right" },
  ];

  const excelRows: XlsxCellValue[][] = entries.map((e) => [
    e.date,
    e.description,
    e.createdByName || "—",
    Number(e.amount),
  ]);

  const pdfRows: string[][] = entries.map((e) => [
    formatPettyCashDateLabel(e.date),
    e.description,
    e.createdByName || "—",
    formatPlainAmount(e.amount),
  ]);

  if (entries.length > 0) {
    excelRows.push(["TOTAL", "", `${entries.length} entry(s)`, totalAmountNum]);
    pdfRows.push(["TOTAL", "", `${entries.length} entry(s)`, formatPlainAmount(totalAmountStr)]);
  }

  return {
    filePrefix: `petty-cash-report-${period.fileSuffix}`,
    sheetName: "Petty Cash",
    title: "Vedshree - Petty Cash Expense Report",
    scopeLabel: period.label,
    generatedAt,
    summaryLines: [
      `Period: ${period.label}   |   Generated: ${generatedAt}`,
      `Total Entries: ${entries.length}   |   Total Spend (INR): ${formatPlainAmount(totalAmountStr)}`,
    ],
    columns,
    excelRows,
    pdfRows,
  };
}
