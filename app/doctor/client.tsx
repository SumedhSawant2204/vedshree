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
      <div className="rounded-xl border border-emerald-400/20 bg-white/[0.04] backdrop-blur-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-emerald-500/10">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-emerald-200">Reg. No.</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-emerald-200">Name</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-emerald-200">Type</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-emerald-200">Contact</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-emerald-200">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-400/10">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-emerald-200/60">
                    {searchTerm ? "No patients found matching your search." : "No patients registered yet."}
                  </td>
                </tr>
              ) : (
                filteredPatients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-emerald-500/5">
                    <td className="px-4 py-3 text-sm text-emerald-100">{patient.regnNo}</td>
                    <td className="px-4 py-3 text-sm text-emerald-100">{patient.name}</td>
                    <td className="px-4 py-3 text-sm text-emerald-100">
                      <span className={`px-2 py-1 rounded-full text-xs ${patient.type === "GENERAL"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-teal-500/20 text-teal-300"
                        }`}>
                        {patient.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-emerald-100">{patient.contact || "-"}</td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/doctor/patients/${patient.id}/case-study`}
                          className="px-3 py-1 rounded-md bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 transition-colors text-xs"
                        >
                          Case Study
                        </Link>
                        <Link
                          href={`/doctor/patients/${patient.id}/follow-up`}
                          className="px-3 py-1 rounded-md bg-teal-500/20 text-teal-300 hover:bg-teal-500/30 transition-colors text-xs"
                        >
                          Follow Up
                        </Link>
                        <div className="relative dropdown-container">
                          <button
                            onClick={() => toggleDropdown(patient.id)}
                            className="p-1 hover:bg-emerald-500/20 rounded transition-colors"
                          >
                            <svg className="w-4 h-4 text-emerald-300" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                            </svg>
                          </button>
                          {openDropdown === patient.id && (
                            <div className="absolute right-0 top-8 w-32 bg-emerald-900/95 backdrop-blur-sm border border-emerald-400/20 rounded-md shadow-lg z-50">
                              <Link
                                href={`/doctor/patients/${patient.id}/edit`}
                                onClick={closeDropdown}
                                className="block px-3 py-2 text-sm text-emerald-200 hover:bg-emerald-500/20 transition-colors"
                              >
                                Edit
                              </Link>
                              <button
                                onClick={() => deletePatient(patient.id)}
                                className="block w-full text-left px-3 py-2 text-sm text-red-300 hover:bg-red-500/20 transition-colors"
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
