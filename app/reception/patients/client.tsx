"use client";

import { useState, useEffect } from "react";
import {
  Users,
  Search,
  RefreshCw,
  Phone,
  Mail,
  Clock,
  AlertCircle,
  FileText,
  Receipt,
} from "lucide-react";
import {
  PatientReportData,
  generatePatientReportPdf,
  getLastVisitedDate,
  formatReportDate,
} from "@/app/lib/patient-report";

interface ReceptionPatientsClientProps {
  userName?: string;
}

export default function ReceptionPatientsClient({
  userName,
}: ReceptionPatientsClientProps) {
  const [patients, setPatients] = useState<PatientReportData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const fetchPatients = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/patients");
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Failed to fetch patients");
      }
      const data = await res.json();
      setPatients(data.patients || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load patients. Please try again."
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleBillClick = (patientName: string) => {
    setNotice(`Billing for ${patientName} is coming soon.`);
    setTimeout(() => setNotice(null), 3500);
  };

  const filteredPatients = patients.filter((patient) => {
    const query = searchTerm.toLowerCase();
    return (
      (patient.name || "").toLowerCase().includes(query) ||
      (patient.contact || "").toLowerCase().includes(query) ||
      (patient.email || "").toLowerCase().includes(query) ||
      (patient.regnNo || "").toLowerCase().includes(query)
    );
  });

  return (
    <div className="mx-auto max-w-7xl relative">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Users className="w-8 h-8 text-emerald-400" />
            Patients
          </h1>
          <p className="text-emerald-200/80 mt-1">
            {userName ? `Signed in as ${userName} · ` : ""}Reception Directory
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400/50" />
            <input
              type="text"
              placeholder="Search name, mobile, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-10 pl-10 pr-4 rounded-lg bg-white/10 border border-emerald-500/20 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm w-64 text-emerald-100 placeholder:text-emerald-500/50 outline-none"
            />
          </div>
          <button
            onClick={fetchPatients}
            className="h-10 w-10 flex items-center justify-center rounded-lg bg-emerald-500/20 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors"
            title="Refresh List"
          >
            <RefreshCw
              className={`w-4 h-4 text-emerald-400 ${loading ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* Coming soon notice */}
      {notice && (
        <div className="mb-4 px-4 py-3 rounded-xl border border-amber-400/30 bg-amber-500/10 text-amber-200 text-sm flex items-center justify-between animate-fade-in">
          <span>{notice}</span>
          <button
            onClick={() => setNotice(null)}
            className="text-xs underline hover:text-amber-100 ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Directory Container */}
      <div className="rounded-xl border border-emerald-400/20 bg-black/20 backdrop-blur-sm overflow-hidden">
        <div className="p-4 border-b border-emerald-500/20 bg-emerald-900/20 flex items-center justify-between">
          <h2 className="font-semibold text-emerald-100 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-400" />
            All Patients
          </h2>
          <span className="text-xs font-medium px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
            {filteredPatients.length} Found
          </span>
        </div>

        {loading && (
          <div className="p-12 text-center text-emerald-200/70">
            Loading patients...
          </div>
        )}

        {!loading && error && (
          <div className="p-8 text-center text-red-300 flex flex-col items-center gap-2">
            <AlertCircle className="w-8 h-8" />
            <p>{error}</p>
            <button
              onClick={fetchPatients}
              className="text-sm underline hover:text-red-200"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && filteredPatients.length === 0 && (
          <div className="p-12 text-center text-emerald-200/50">
            <p className="text-lg">No patients found</p>
            <p className="text-sm">
              {searchTerm
                ? "Try adjusting your search criteria"
                : "Registered patients will appear here"}
            </p>
          </div>
        )}

        {!loading && !error && filteredPatients.length > 0 && (
          <div className="p-4 md:p-0">
            {/* Mobile View: Cards */}
            <div className="md:hidden grid gap-4 animate-fade-in-up">
              {filteredPatients.map((patient) => {
                const lastVisited = getLastVisitedDate(patient);
                return (
                  <div
                    key={patient.id}
                    className="bg-emerald-950/40 border border-emerald-500/20 rounded-xl p-4 flex flex-col gap-3 shadow-sm"
                  >
                    <div>
                      <div className="font-bold text-emerald-50 text-base">
                        {patient.name}
                      </div>
                      <div className="text-xs text-emerald-400/80 mt-0.5">
                        Reg. No: {patient.regnNo}
                      </div>
                    </div>

                    <div className="space-y-1.5 text-sm text-emerald-100/90">
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>{patient.contact || "—"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span className="truncate">{patient.email || "—"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>
                          Last visited:{" "}
                          {lastVisited ? formatReportDate(lastVisited) : "No visits yet"}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-emerald-500/10 flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleBillClick(patient.name)}
                        title="Billing coming soon"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-semibold py-2 px-3 rounded-lg bg-amber-500/10 text-amber-200/80 border border-amber-400/20 hover:bg-amber-500/20 transition-colors"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        Bill
                      </button>
                      <button
                        type="button"
                        onClick={() => generatePatientReportPdf(patient)}
                        title="Download PDF Report"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-semibold py-2 px-3 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 hover:text-black text-emerald-300 border border-emerald-500/40 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Report
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop View: Table */}
            <div className="hidden md:block overflow-x-auto animate-fade-in">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-emerald-900/40 text-emerald-200 font-semibold text-xs uppercase tracking-wider">
                  <tr>
                    <th className="p-4 rounded-tl-lg">Name</th>
                    <th className="p-4">Mobile number</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Last visited date</th>
                    <th className="p-4 rounded-tr-lg text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-500/10">
                  {filteredPatients.map((patient) => {
                    const lastVisited = getLastVisitedDate(patient);
                    return (
                      <tr
                        key={patient.id}
                        className="hover:bg-emerald-500/10 transition-colors"
                      >
                        <td className="p-4">
                          <div className="font-semibold text-emerald-50">
                            {patient.name}
                          </div>
                          <div className="text-xs text-emerald-400/70 mt-0.5">
                            {patient.regnNo}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2 text-emerald-100">
                            <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            <span>{patient.contact || "—"}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          {patient.email ? (
                            <div className="flex items-center gap-2 text-emerald-100">
                              <Mail className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              <span>{patient.email}</span>
                            </div>
                          ) : (
                            <span className="text-emerald-400/50">—</span>
                          )}
                        </td>
                        <td className="p-4">
                          {lastVisited ? (
                            <div className="flex items-center gap-2 text-emerald-100">
                              <Clock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              <span>{formatReportDate(lastVisited)}</span>
                            </div>
                          ) : (
                            <span className="text-emerald-400/50 italic">
                              No visits yet
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleBillClick(patient.name)}
                              title="Billing coming soon"
                              className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-200/90 border border-amber-400/30 transition-colors font-medium text-xs px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5"
                            >
                              <Receipt className="w-3.5 h-3.5" />
                              Bill
                            </button>
                            <button
                              type="button"
                              onClick={() => generatePatientReportPdf(patient)}
                              title="Download PDF Report"
                              className="bg-emerald-500/20 hover:bg-emerald-500 hover:text-black text-emerald-300 border border-emerald-500/50 transition-colors font-medium text-xs px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              Report
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
