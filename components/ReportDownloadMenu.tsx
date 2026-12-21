"use client";

import { useState, useRef, useEffect } from "react";
import { Download, FileSpreadsheet, FileText, ChevronDown, Loader2 } from "lucide-react";

interface ReportDownloadMenuProps {
  endpoint: string;
  queryParams: Record<string, string | boolean | undefined>;
  isFiltered: boolean;
}

export default function ReportDownloadMenu({
  endpoint,
  queryParams,
  isFiltered,
}: ReportDownloadMenuProps) {
  const [open, setOpen] = useState(false);
  const [downloading, setDownloading] = useState<"xlsx" | "pdf" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleDownload = async (format: "xlsx" | "pdf") => {
    setDownloading(format);
    setError(null);
    try {
      const params = new URLSearchParams({ format });
      for (const [key, val] of Object.entries(queryParams)) {
        if (val === undefined || val === false || val === "") continue;
        params.set(key, String(val));
      }

      const res = await fetch(`${endpoint}?${params.toString()}`, {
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
        match?.[1] || `stock-report.${format === "xlsx" ? "xlsx" : "pdf"}`;

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to download report");
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen((prev) => !prev);
        }}
        disabled={downloading !== null}
        className="px-5 py-3 bg-emerald-900/50 border border-emerald-400/40 text-emerald-100 font-semibold rounded-xl hover:bg-emerald-800/60 hover:border-emerald-400/70 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60"
      >
        {downloading ? (
          <Loader2 className="w-4 h-4 animate-spin text-emerald-300" />
        ) : (
          <Download className="w-4 h-4 text-emerald-300" />
        )}
        Download Report
        <ChevronDown
          className={`w-4 h-4 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-60 bg-emerald-950/95 backdrop-blur-xl border border-emerald-400/30 rounded-xl shadow-2xl z-50 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-emerald-500/20 bg-emerald-900/30">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              Export Format
            </p>
            <p className="text-[11px] text-emerald-200/60 mt-0.5">
              Scope: {isFiltered ? "Filtered View" : "All Stock"}
            </p>
          </div>
          <div className="py-1.5">
            <button
              type="button"
              onClick={() => handleDownload("xlsx")}
              disabled={downloading !== null}
              className="w-full px-4 py-3 text-left text-sm text-emerald-100 hover:bg-emerald-500/20 transition-colors flex items-center gap-3 disabled:opacity-50"
            >
              {downloading === "xlsx" ? (
                <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
              ) : (
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              )}
              <div>
                <div className="font-semibold">Excel (.xlsx)</div>
                <div className="text-[11px] text-emerald-300/60">
                  Spreadsheet with summary &amp; raw values
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => handleDownload("pdf")}
              disabled={downloading !== null}
              className="w-full px-4 py-3 text-left text-sm text-emerald-100 hover:bg-emerald-500/20 transition-colors flex items-center gap-3 disabled:opacity-50"
            >
              {downloading === "pdf" ? (
                <Loader2 className="w-4 h-4 animate-spin text-rose-400" />
              ) : (
                <FileText className="w-4 h-4 text-rose-400" />
              )}
              <div>
                <div className="font-semibold">PDF (.pdf)</div>
                <div className="text-[11px] text-emerald-300/60">
                  Printable landscape stock table
                </div>
              </div>
            </button>
          </div>
          {error && (
            <div className="px-4 py-2.5 border-t border-red-500/30 bg-red-500/10 text-red-200 text-xs">
              {error}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
