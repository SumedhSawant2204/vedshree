"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Wallet,
  Plus,
  Download,
  RefreshCw,
  Calendar,
  FileSpreadsheet,
  FileText,
  X,
  Save,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import {
  PettyCashEntryDTO,
  formatINR,
  formatPettyCashDateLabel,
  getClinicCurrentMonthISO,
  getClinicTodayISO,
  normalizeCurrencyAmount,
} from "@/app/lib/petty-cash";

type ReportPeriodOption = "today" | "date" | "month";

interface ReceptionPettyCashClientProps {
  userName?: string;
}

export default function ReceptionPettyCashClient({
  userName,
}: ReceptionPettyCashClientProps) {
  const [entries, setEntries] = useState<PettyCashEntryDTO[]>([]);
  const [totalAmount, setTotalAmount] = useState("0.00");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  // Add modal state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [formDate, setFormDate] = useState(() => getClinicTodayISO());
  const [formDescription, setFormDescription] = useState("");
  const [formAmount, setFormAmount] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Download report modal state
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [reportPeriod, setReportPeriod] = useState<ReportPeriodOption>("today");
  const [reportDate, setReportDate] = useState(() => getClinicTodayISO());
  const [reportMonth, setReportMonth] = useState(() =>
    getClinicCurrentMonthISO()
  );
  const [reportError, setReportError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<"xlsx" | "pdf" | null>(null);

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/petty-cash?period=all", {
        cache: "no-store",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Failed to fetch petty cash entries");
      }
      const data = await res.json();
      setEntries(data.entries || []);
      setTotalAmount(data.totalAmount || "0.00");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load petty cash entries. Please try again."
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const openAddModal = () => {
    setFormDate(getClinicTodayISO());
    setFormDescription("");
    setFormAmount("");
    setFormError(null);
    setIsAddOpen(true);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formDate) {
      setFormError("Please select a date.");
      return;
    }
    const trimmedDesc = formDescription.trim();
    if (!trimmedDesc) {
      setFormError("Work / Spend description is required.");
      return;
    }
    const normalized = normalizeCurrencyAmount(formAmount);
    if (!normalized) {
      setFormError(
        "Cost must be a positive amount with up to 2 decimal places."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/petty-cash", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: formDate,
          description: trimmedDesc,
          amount: normalized,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "Failed to save petty cash entry");
      }

      setIsAddOpen(false);
      setFeedback("Petty cash entry added successfully.");
      setTimeout(() => setFeedback(null), 3500);
      await fetchEntries();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to save entry"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const openReportModal = () => {
    setReportPeriod("today");
    setReportDate(getClinicTodayISO());
    setReportMonth(getClinicCurrentMonthISO());
    setReportError(null);
    setIsReportOpen(true);
  };

  const handleDownloadReport = async (format: "xlsx" | "pdf") => {
    setReportError(null);
    const params = new URLSearchParams({ format, period: reportPeriod });
    if (reportPeriod === "date") {
      if (!reportDate) {
        setReportError("Please choose a date.");
        return;
      }
      params.set("date", reportDate);
    } else if (reportPeriod === "month") {
      if (!reportMonth) {
        setReportError("Please choose a month.");
        return;
      }
      params.set("month", reportMonth);
    }

    setDownloading(format);
    try {
      const res = await fetch(`/api/petty-cash/export?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || `Export failed (${res.status})`);
      }

      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition") || "";
      const match = disposition.match(/filename="([^"]+)"/);
      const filename =
        match?.[1] || `petty-cash-report.${format === "xlsx" ? "xlsx" : "pdf"}`;

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setIsReportOpen(false);
    } catch (err) {
      setReportError(
        err instanceof Error ? err.message : "Failed to download report"
      );
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl relative">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Wallet className="w-8 h-8 text-emerald-400" />
            Petty Cash
          </h1>
          <p className="text-emerald-200/80 mt-1">
            {userName ? `Signed in as ${userName} · ` : ""}Track daily clinic
            expenses and export reports
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={fetchEntries}
            className="h-10 w-10 flex items-center justify-center rounded-lg bg-emerald-500/20 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors"
            title="Refresh Entries"
          >
            <RefreshCw
              className={`w-4 h-4 text-emerald-400 ${
                loading ? "animate-spin" : ""
              }`}
            />
          </button>

          <button
            type="button"
            onClick={openReportModal}
            className="h-10 px-4 rounded-lg bg-emerald-900/50 border border-emerald-400/40 text-emerald-100 font-semibold text-sm hover:bg-emerald-800/60 hover:border-emerald-400/70 transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4 text-emerald-300" />
            Download Report
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="h-10 px-5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-emerald-950 font-bold text-sm hover:from-emerald-400 hover:to-teal-400 transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div className="mb-4 px-4 py-3 rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-100 text-sm flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Transactions Container */}
      <div className="rounded-xl border border-emerald-400/20 bg-black/20 backdrop-blur-sm overflow-hidden">
        <div className="p-4 border-b border-emerald-500/20 bg-emerald-900/20 flex items-center justify-between gap-4">
          <h2 className="font-semibold text-emerald-100 flex items-center gap-2">
            <Wallet className="w-5 h-5 text-emerald-400" />
            Transactions
          </h2>
          <div className="flex items-center gap-3 text-xs">
            <span className="font-medium px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
              {entries.length} {entries.length === 1 ? "Entry" : "Entries"}
            </span>
            <span className="font-semibold px-3 py-1 rounded-full bg-teal-500/15 text-teal-200 border border-teal-400/30">
              Total: {formatINR(totalAmount)}
            </span>
          </div>
        </div>

        {loading && (
          <div className="p-12 text-center text-emerald-200/70">
            Loading petty cash transactions...
          </div>
        )}

        {!loading && error && (
          <div className="p-8 text-center text-red-300 flex flex-col items-center gap-2">
            <AlertCircle className="w-8 h-8" />
            <p>{error}</p>
            <button
              onClick={fetchEntries}
              className="text-sm underline hover:text-red-200"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && entries.length === 0 && (
          <div className="p-12 text-center text-emerald-200/50">
            <Wallet className="w-10 h-10 text-emerald-400/40 mx-auto mb-3" />
            <p className="text-lg text-emerald-100/80">
              No petty cash entries yet
            </p>
            <p className="text-sm mt-1">
              Click &ldquo;Add&rdquo; to record your first spend.
            </p>
          </div>
        )}

        {!loading && !error && entries.length > 0 && (
          <div className="p-4 md:p-0">
            {/* Mobile View: Cards */}
            <div className="md:hidden grid gap-3">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="bg-emerald-950/40 border border-emerald-500/20 rounded-xl p-4 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between text-xs text-emerald-300/80">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                      {formatPettyCashDateLabel(entry.date)}
                    </span>
                    <span className="font-bold text-sm text-emerald-100">
                      {formatINR(entry.amount)}
                    </span>
                  </div>
                  <p className="text-sm text-emerald-50 whitespace-pre-wrap break-words">
                    {entry.description}
                  </p>
                </div>
              ))}
              <div className="bg-emerald-900/40 border border-emerald-400/30 rounded-xl p-4 flex items-center justify-between font-bold text-emerald-100">
                <span>Total ({entries.length})</span>
                <span>{formatINR(totalAmount)}</span>
              </div>
            </div>

            {/* Desktop View: Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-emerald-900/40 text-emerald-200 font-semibold text-xs uppercase tracking-wider">
                  <tr>
                    <th className="p-4 w-44">Date</th>
                    <th className="p-4">Work / Spend</th>
                    <th className="p-4 text-right w-44">Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-500/10">
                  {entries.map((entry) => (
                    <tr
                      key={entry.id}
                      className="hover:bg-emerald-500/10 transition-colors"
                    >
                      <td className="p-4 whitespace-nowrap text-emerald-100">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>{formatPettyCashDateLabel(entry.date)}</span>
                        </div>
                      </td>
                      <td className="p-4 text-emerald-50 whitespace-pre-wrap break-words">
                        {entry.description}
                      </td>
                      <td className="p-4 text-right font-semibold text-emerald-100 whitespace-nowrap tabular-nums">
                        {formatINR(entry.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-emerald-900/40 border-t border-emerald-500/30">
                  <tr>
                    <td className="p-4 font-bold text-emerald-200" colSpan={2}>
                      Total Spend ({entries.length}{" "}
                      {entries.length === 1 ? "entry" : "entries"})
                    </td>
                    <td className="p-4 text-right font-bold text-emerald-100 whitespace-nowrap tabular-nums">
                      {formatINR(totalAmount)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add Spend Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-emerald-950 border border-emerald-500/30 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-emerald-500/20 bg-emerald-900/30 flex items-center justify-between">
              <h2 className="text-xl font-bold text-emerald-100 flex items-center gap-2">
                <Wallet className="w-5 h-5 text-emerald-400" />
                Add Petty Cash Spend
              </h2>
              <button
                type="button"
                onClick={() => !submitting && setIsAddOpen(false)}
                className="p-1.5 text-emerald-300 hover:text-white hover:bg-emerald-500/20 rounded-lg transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-emerald-200 mb-1.5">
                  Date *
                </label>
                <input
                  type="date"
                  required
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg bg-black/30 border border-emerald-500/30 focus:border-emerald-400 outline-none text-emerald-100 text-sm [color-scheme:dark]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-emerald-200 mb-1.5">
                  Work / Spend *
                </label>
                <textarea
                  required
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Describe what the money was spent on..."
                  className="w-full min-h-24 p-3 rounded-lg bg-black/30 border border-emerald-500/30 focus:border-emerald-400 outline-none text-emerald-100 placeholder:text-emerald-500/50 text-sm resize-y"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-emerald-200 mb-1.5">
                  Cost (₹) *
                </label>
                <input
                  type="number"
                  required
                  min="0.01"
                  step="0.01"
                  value={formAmount}
                  onChange={(e) => setFormAmount(e.target.value)}
                  placeholder="e.g., 250.50"
                  className="w-full h-11 px-3 rounded-lg bg-black/30 border border-emerald-500/30 focus:border-emerald-400 outline-none text-emerald-100 placeholder:text-emerald-500/50 text-sm tabular-nums"
                />
              </div>

              {formError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-200 text-sm">
                  {formError}
                </div>
              )}

              <div className="pt-3 flex justify-end gap-3 border-t border-emerald-500/20">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  disabled={submitting}
                  className="px-4 py-2.5 rounded-lg bg-emerald-900/50 hover:bg-emerald-800/60 text-emerald-100 text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-emerald-950 font-semibold text-sm hover:from-emerald-400 hover:to-teal-400 transition-all flex items-center gap-2 disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  {submitting ? "Saving..." : "Save Entry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Download Report Modal */}
      {isReportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-emerald-950 border border-emerald-500/30 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-emerald-500/20 bg-emerald-900/30 flex items-center justify-between">
              <h2 className="text-xl font-bold text-emerald-100 flex items-center gap-2">
                <Download className="w-5 h-5 text-emerald-400" />
                Download Petty Cash Report
              </h2>
              <button
                type="button"
                onClick={() => !downloading && setIsReportOpen(false)}
                className="p-1.5 text-emerald-300 hover:text-white hover:bg-emerald-500/20 rounded-lg transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Period selector */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300 mb-3">
                  Select Period
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { value: "today", label: "Today" },
                      { value: "date", label: "Particular Date" },
                      { value: "month", label: "Monthly" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setReportError(null);
                        setReportPeriod(opt.value);
                      }}
                      className={`py-2.5 px-2 rounded-lg text-xs font-semibold border transition-colors ${
                        reportPeriod === opt.value
                          ? "bg-emerald-500/25 border-emerald-400 text-emerald-100"
                          : "bg-black/20 border-emerald-500/20 text-emerald-200/70 hover:bg-emerald-500/10"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {reportPeriod === "today" && (
                <div className="text-xs text-emerald-200/80 bg-emerald-900/30 border border-emerald-500/20 rounded-lg px-3 py-2.5">
                  Report date (IST):{" "}
                  <strong className="text-emerald-100">
                    {formatPettyCashDateLabel(getClinicTodayISO())}
                  </strong>
                </div>
              )}

              {reportPeriod === "date" && (
                <div>
                  <label className="block text-sm font-medium text-emerald-200 mb-1.5">
                    Choose Date
                  </label>
                  <input
                    type="date"
                    value={reportDate}
                    onChange={(e) => setReportDate(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg bg-black/30 border border-emerald-500/30 focus:border-emerald-400 outline-none text-emerald-100 text-sm [color-scheme:dark]"
                  />
                </div>
              )}

              {reportPeriod === "month" && (
                <div>
                  <label className="block text-sm font-medium text-emerald-200 mb-1.5">
                    Choose Month &amp; Year
                  </label>
                  <input
                    type="month"
                    value={reportMonth}
                    onChange={(e) => setReportMonth(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg bg-black/30 border border-emerald-500/30 focus:border-emerald-400 outline-none text-emerald-100 text-sm [color-scheme:dark]"
                  />
                </div>
              )}

              {reportError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-200 text-sm">
                  {reportError}
                </div>
              )}

              {/* Format buttons */}
              <div className="pt-2 border-t border-emerald-500/20">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300 mb-3">
                  Choose Format
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={downloading !== null}
                    onClick={() => handleDownloadReport("xlsx")}
                    className="py-3 px-4 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-100 font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                  >
                    {downloading === "xlsx" ? (
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-300" />
                    ) : (
                      <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                    )}
                    Excel (.xlsx)
                  </button>
                  <button
                    type="button"
                    disabled={downloading !== null}
                    onClick={() => handleDownloadReport("pdf")}
                    className="py-3 px-4 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-100 font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                  >
                    {downloading === "pdf" ? (
                      <Loader2 className="w-4 h-4 animate-spin text-rose-300" />
                    ) : (
                      <FileText className="w-4 h-4 text-rose-400" />
                    )}
                    PDF (.pdf)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
