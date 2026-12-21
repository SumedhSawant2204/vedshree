"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import MenuBar from "@/components/MenuBar";
import {
  PatientReportData,
  generatePatientReportPdf,
  formatReportDate,
  calculatePatientAge,
} from "@/app/lib/patient-report";
import {
  Search,
  Filter,
  FileText,
  Calendar,
  User,
  Phone,
  Mail,
  MapPin,
  Eye,
  Plus,
} from "lucide-react";

export default function ReportsPage() {
  const router = useRouter();
  const [patients, setPatients] = useState<PatientReportData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await fetch("/api/patients");
      if (response.ok) {
        const data = await response.json();
        setPatients(data.patients || []);
      }
    } catch (err) {
      console.error("Error fetching patients:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredPatients = patients.filter((patient) => {
    const searchLower = searchTerm.toLowerCase();
    const name = patient.name || "";
    const regnNo = patient.regnNo || "";
    const contact = patient.contact || "";
    const complaints = patient.complaints || "";

    return (
      name.toLowerCase().includes(searchLower) ||
      regnNo.toLowerCase().includes(searchLower) ||
      contact.toLowerCase().includes(searchLower) ||
      complaints.toLowerCase().includes(searchLower)
    );
  });

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
        <MenuBar userName="Doctor" />
        <main className="p-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-center h-64">
              <div className="text-lg">Loading patients...</div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      <MenuBar userName="Doctor" />

      <main className="p-4 sm:p-6 md:p-8 animate-fade-in-up">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1
                className="text-3xl md:text-4xl font-bold mb-2"
                style={{ color: "var(--text-primary)" }}
              >
                Patient Reports
              </h1>
              <p className="text-lg" style={{ color: "var(--text-secondary)" }}>
                Generate reports for patient consultations and treatments
              </p>
            </div>
            <button
              onClick={() => router.push("/doctor/patients/add")}
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold rounded-lg hover:from-emerald-600 hover:to-teal-600 transition-all duration-200 flex items-center gap-2 shadow-lg shadow-emerald-500/25"
            >
              <Plus className="w-5 h-5" />
              Add Patient
            </button>
          </div>

          {/* Search & Filter */}
          <div
            className="backdrop-blur-sm rounded-xl border p-5 sm:p-6 mb-8"
            style={{
              background: "var(--card-bg)",
              borderColor: "var(--border-color)",
            }}
          >
            <h2
              className="text-lg font-semibold mb-4"
              style={{ color: "var(--text-primary)" }}
            >
              Search & Filter
            </h2>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, reg number, contact..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                  style={{
                    background: "var(--card-bg)",
                    borderColor: "var(--border-color)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>
              <button
                className="px-6 py-3 border rounded-lg hover:bg-gray-700/50 transition-colors flex items-center justify-center gap-2"
                style={{ borderColor: "var(--border-color)" }}
              >
                <Filter className="w-5 h-5" />
                Filter
              </button>
            </div>
          </div>

          {/* Patient Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPatients.map((patient, index) => (
              <div
                key={patient.id}
                className="backdrop-blur-sm rounded-xl border p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-fade-in-up"
                style={{
                  background: "var(--card-bg)",
                  borderColor: "var(--border-color)",
                  animationDelay: `${index * 0.05}s`,
                }}
              >
                {/* Patient Header */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {getInitials(patient.name)}
                  </div>
                  <div>
                    <h3
                      className="text-lg font-semibold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {patient.name}
                    </h3>
                    <p
                      className="text-sm"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      Reg No: {patient.regnNo}
                    </p>
                  </div>
                </div>

                {/* Patient Details */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-gray-400" />
                    <span style={{ color: "var(--text-secondary)" }}>
                      {patient.gender} •{" "}
                      {patient.age ||
                        calculatePatientAge(patient.dob) ||
                        "Age not specified"}
                    </span>
                  </div>

                  {patient.contact && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span style={{ color: "var(--text-secondary)" }}>
                        {patient.contact}
                      </span>
                    </div>
                  )}

                  {patient.email && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span style={{ color: "var(--text-secondary)" }}>
                        {patient.email}
                      </span>
                    </div>
                  )}

                  {patient.address && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span
                        style={{ color: "var(--text-secondary)" }}
                        className="truncate"
                      >
                        {patient.address}
                      </span>
                    </div>
                  )}

                  {patient.complaints && (
                    <div className="text-sm">
                      <span
                        className="font-medium"
                        style={{ color: "var(--text-primary)" }}
                      >
                        Complaints:
                      </span>
                      <p className="text-gray-400 mt-1 line-clamp-2">
                        {patient.complaints}
                      </p>
                    </div>
                  )}

                  {patient.visits.length > 0 && (
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span style={{ color: "var(--text-secondary)" }}>
                        Last Visit: {formatReportDate(patient.visits[0].visitDate)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => router.push(`/doctor/patients/${patient.id}`)}
                    className="p-2 hover:bg-gray-700/50 rounded-lg transition-colors"
                    title="View Details"
                  >
                    <Eye className="w-4 h-4 text-gray-400 hover:text-white" />
                  </button>
                  <button
                    onClick={() => generatePatientReportPdf(patient)}
                    className="p-2 hover:bg-gray-700/50 rounded-lg transition-colors"
                    title="Generate Report"
                  >
                    <FileText className="w-4 h-4 text-gray-400 hover:text-emerald-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {filteredPatients.length === 0 && !loading && (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3
                className="text-xl font-semibold mb-2"
                style={{ color: "var(--text-primary)" }}
              >
                No patients found
              </h3>
              <p className="text-gray-400 mb-6">
                {searchTerm
                  ? "Try adjusting your search criteria"
                  : "No patients have been registered yet"}
              </p>
              {!searchTerm && (
                <button
                  onClick={() => router.push("/doctor/patients/add")}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold rounded-lg hover:from-emerald-600 hover:to-teal-600 transition-all duration-200 flex items-center gap-2 mx-auto"
                >
                  <Plus className="w-5 h-5" />
                  Add First Patient
                </button>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
