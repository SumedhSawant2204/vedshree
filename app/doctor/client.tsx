"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Patient = {
  id: string;
  regnNo: string;
  name: string;
  type: "GENERAL" | "INFERTILITY";
  contact: string | null;
};

export default function DoctorDashboardClient() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (openDropdown) {
        const target = event.target as Element;
        if (!target.closest('.dropdown-container')) {
          setOpenDropdown(null);
        }
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openDropdown]);

  async function fetchPatients() {
    try {
      const res = await fetch("/api/patients");
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to fetch patients");
      setPatients(data.patients || []);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  async function deletePatient(id: string) {
    if (!confirm("Are you sure you want to delete this patient?")) return;
    try {
      const res = await fetch(`/api/patients/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete patient");
      setPatients(patients.filter(p => p.id !== id));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      alert(msg);
    } finally {
      setOpenDropdown(null);
    }
  }

  function toggleDropdown(patientId: string) {
    setOpenDropdown(openDropdown === patientId ? null : patientId);
  }

  function closeDropdown() {
    setOpenDropdown(null);
  }

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.regnNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (patient.contact && patient.contact.includes(searchTerm))
  );

  if (loading) {
    return (
      <div className="mt-8 flex items-center justify-center">
        <div className="text-emerald-200/80">Loading patients...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-8 flex items-center justify-center">
        <div className="text-red-300">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="mt-8">
      {/* Search Bar */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search patients by name, registration number, or contact..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full max-w-md h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400 text-white placeholder-emerald-200/60"
        />
      </div>

      {/* Patients Table */}
      <div className="rounded-xl border border-emerald-400/20 bg-white/[0.04] backdrop-blur-sm overflow-hidden animate-fade-in-up">
        {/* Mobile View: Cards */}
        <div className="md:hidden grid gap-4 p-4">
          {filteredPatients.length === 0 ? (
            <div className="text-center text-emerald-200/60 py-8">
              {searchTerm ? "No patients found matching your search." : "No patients registered yet."}
            </div>
          ) : (
            filteredPatients.map((patient, idx) => (
              <div key={patient.id} className="bg-emerald-950/60 border border-emerald-500/20 rounded-xl p-4 flex flex-col gap-3 shadow-sm animate-fade-in-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-bold text-emerald-50 text-base">{patient.name}</div>
                    <div className="text-xs text-emerald-400/80 mt-0.5">Reg. No: {patient.regnNo}</div>
                  </div>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border ${patient.type === "GENERAL"
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                      : "bg-teal-500/20 text-teal-300 border-teal-500/30"
                    }`}>
                    {patient.type}
                  </span>
                </div>
                
                <div className="text-sm text-emerald-100/90 pt-1 pb-2">
                  Contact: {patient.contact || "-"}
                </div>
                
                <div className="pt-3 border-t border-emerald-500/10 flex flex-wrap gap-2">
                  <Link
                    href={`/doctor/patients/${patient.id}/case-study`}
                    className="flex-1 text-center px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 transition-colors text-xs font-semibold"
                  >
                    Case Study
                  </Link>
                  <Link
                    href={`/doctor/patients/${patient.id}/follow-up`}
                    className="flex-1 text-center px-3 py-1.5 rounded-lg bg-teal-500/20 text-teal-300 hover:bg-teal-500/30 transition-colors text-xs font-semibold"
                  >
                    Follow Up
                  </Link>
                  <div className="relative dropdown-container flex-shrink-0">
                    <button
                      onClick={() => toggleDropdown(patient.id)}
                      className="p-1.5 bg-emerald-900/40 hover:bg-emerald-500/30 rounded-lg transition-colors border border-emerald-500/20"
                    >
                      <svg className="w-4 h-4 text-emerald-300" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                      </svg>
                    </button>
                    {openDropdown === patient.id && (
                      <div className="absolute right-0 top-10 w-32 bg-emerald-900/95 backdrop-blur-md border border-emerald-400/30 rounded-lg shadow-xl z-50 overflow-hidden">
                        <Link
                          href={`/doctor/patients/${patient.id}/edit`}
                          onClick={closeDropdown}
                          className="block px-4 py-3 text-sm font-medium text-emerald-200 hover:bg-emerald-500/20 transition-colors border-b border-emerald-500/10"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => deletePatient(patient.id)}
                          className="block w-full text-left px-4 py-3 text-sm font-medium text-red-300 hover:bg-red-500/20 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop View: Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-emerald-500/10 border-b border-emerald-500/20">
              <tr>
                <th className="px-5 py-4 text-left text-xs font-semibold text-emerald-200 uppercase tracking-wider">Reg. No.</th>
                <th className="px-5 py-4 text-left text-xs font-semibold text-emerald-200 uppercase tracking-wider">Name</th>
                <th className="px-5 py-4 text-left text-xs font-semibold text-emerald-200 uppercase tracking-wider">Type</th>
                <th className="px-5 py-4 text-left text-xs font-semibold text-emerald-200 uppercase tracking-wider">Contact</th>
                <th className="px-5 py-4 text-left text-xs font-semibold text-emerald-200 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-400/10 relative">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-emerald-200/60">
                    {searchTerm ? "No patients found matching your search." : "No patients registered yet."}
                  </td>
                </tr>
              ) : (
                filteredPatients.map((patient, idx) => (
                  <tr key={patient.id} className="hover:bg-emerald-500/10 transition-colors animate-fade-in-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                    <td className="px-5 py-4 text-sm font-medium text-emerald-100">{patient.regnNo}</td>
                    <td className="px-5 py-4 text-sm font-semibold text-emerald-50">{patient.name}</td>
                    <td className="px-5 py-4 text-sm text-emerald-100">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase border ${patient.type === "GENERAL"
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                        : "bg-teal-500/20 text-teal-300 border-teal-500/30"
                        }`}>
                        {patient.type}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-emerald-100">{patient.contact || "-"}</td>
                    <td className="px-5 py-4 text-sm">
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/doctor/patients/${patient.id}/case-study`}
                          className="px-3.5 py-1.5 rounded-md bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 transition-colors text-xs font-semibold"
                        >
                          Case Study
                        </Link>
                        <Link
                          href={`/doctor/patients/${patient.id}/follow-up`}
                          className="px-3.5 py-1.5 rounded-md bg-teal-500/20 text-teal-300 hover:bg-teal-500/30 transition-colors text-xs font-semibold"
                        >
                          Follow Up
                        </Link>
                        <div className="relative dropdown-container">
                          <button
                            onClick={() => toggleDropdown(patient.id)}
                            className="p-1.5 hover:bg-emerald-500/20 rounded-md transition-colors"
                          >
                            <svg className="w-5 h-5 text-emerald-300" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                            </svg>
                          </button>
                          {openDropdown === patient.id && (
                            <div className="absolute right-0 top-10 w-36 bg-emerald-900/95 backdrop-blur-md border border-emerald-400/30 rounded-lg shadow-xl z-50 overflow-hidden">
                              <Link
                                href={`/doctor/patients/${patient.id}/edit`}
                                onClick={closeDropdown}
                                className="block px-4 py-2.5 text-sm font-medium text-emerald-200 hover:bg-emerald-500/20 transition-colors border-b border-emerald-500/10"
                              >
                                Edit
                              </Link>
                              <button
                                onClick={() => deletePatient(patient.id)}
                                className="block w-full text-left px-4 py-2.5 text-sm font-medium text-red-300 hover:bg-red-500/20 transition-colors"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
