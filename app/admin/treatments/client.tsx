"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Filter,
  Plus,
  Edit,
  X,
  Save,
  RefreshCw,
  Stethoscope,
} from "lucide-react";
import TreatmentCard, {
  TreatmentRecord,
  TreatmentModeValue,
} from "@/components/TreatmentCard";

interface TreatmentFormState {
  title: string;
  code: string;
  description: string;
  mode: TreatmentModeValue;
  price: string;
  perDaySessionCost: string;
  durationDays: string;
}

const EMPTY_FORM: TreatmentFormState = {
  title: "",
  code: "",
  description: "",
  mode: "PRESET_PACKAGE",
  price: "0",
  perDaySessionCost: "",
  durationDays: "",
};

export default function AdminTreatmentsClient() {
  const [treatments, setTreatments] = useState<TreatmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState<string>("All");
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTreatment, setEditingTreatment] =
    useState<TreatmentRecord | null>(null);
  const [form, setForm] = useState<TreatmentFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchTreatments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/treatments", { cache: "no-store" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Failed to fetch treatments");
      }
      const data = await res.json();
      setTreatments(data.treatments || []);
    } catch (err) {
      console.error("Failed to fetch treatments", err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong fetching treatments"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTreatments();
  }, [fetchTreatments]);

  const openAddModal = () => {
    setEditingTreatment(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (treatment: TreatmentRecord) => {
    setEditingTreatment(treatment);
    setForm({
      title: treatment.title,
      code: treatment.code ?? "",
      description: treatment.description ?? "",
      mode:
        treatment.mode === "CUSTOM" ? "CUSTOM" : "PRESET_PACKAGE",
      price: String(treatment.price ?? 0),
      perDaySessionCost:
        treatment.perDaySessionCost !== null &&
        treatment.perDaySessionCost !== undefined
          ? String(treatment.perDaySessionCost)
          : "",
      durationDays:
        treatment.durationDays !== null && treatment.durationDays !== undefined
          ? String(treatment.durationDays)
          : "",
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setIsModalOpen(false);
    setEditingTreatment(null);
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      setFormError("Treatment title is required.");
      return;
    }

    const priceNum = form.price.trim() === "" ? 0 : Number(form.price);
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      setFormError("Price must be a non-negative number.");
      return;
    }

    let perDayCostNum: number | null = null;
    if (form.perDaySessionCost.trim() !== "") {
      perDayCostNum = Number(form.perDaySessionCost);
      if (!Number.isFinite(perDayCostNum) || perDayCostNum < 0) {
        setFormError("Per-day session cost must be a non-negative number.");
        return;
      }
    }

    let durationNum: number | null = null;
    if (form.durationDays.trim() !== "") {
      durationNum = Number(form.durationDays);
      if (!Number.isInteger(durationNum) || durationNum < 0) {
        setFormError("Duration (days) must be a non-negative whole number.");
        return;
      }
    }

    const payload = {
      title: trimmedTitle,
      code: form.code.trim() || null,
      description: form.description.trim() || null,
      mode: form.mode,
      price: priceNum,
      perDaySessionCost: perDayCostNum,
      durationDays: durationNum,
    };

    setSaving(true);
    try {
      const url = editingTreatment
        ? `/api/treatments/${editingTreatment.id}`
        : "/api/treatments";
      const method = editingTreatment ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data?.error ||
            `Failed to ${editingTreatment ? "update" : "create"} treatment`
        );
      }

      if (data?.treatment) {
        setTreatments((prev) => {
          const next = editingTreatment
            ? prev.map((t) =>
                t.id === data.treatment.id ? data.treatment : t
              )
            : [...prev, data.treatment];
          return next.sort((a, b) => a.title.localeCompare(b.title));
        });
      }

      setIsModalOpen(false);
      setEditingTreatment(null);
      await fetchTreatments();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to save treatment"
      );
    } finally {
      setSaving(false);
    }
  };

  const modes = ["All", ...Array.from(new Set(treatments.map((t) => t.mode)))];

  const filtered = treatments.filter((t) => {
    const query = search.toLowerCase();
    const matchesSearch =
      t.title.toLowerCase().includes(query) ||
      (t.description && t.description.toLowerCase().includes(query)) ||
      (t.code && t.code.toLowerCase().includes(query));
    const matchesMode = filterMode === "All" || t.mode === filterMode;
    return matchesSearch && matchesMode;
  });

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center mb-8 animate-fade-in-up">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">
            Treatments &amp; Procedures
          </h1>
          <p className="text-emerald-200/70 text-sm mt-1">
            Manage treatment packages and pricing visible to doctors.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400/60" />
            <input
              type="text"
              placeholder="Search treatments..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 pl-10 pr-4 rounded-lg bg-black/20 border border-emerald-400/20 focus:border-emerald-400 outline-none placeholder:text-emerald-400/40 text-sm"
            />
          </div>

          <div className="relative">
            <select
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value)}
              className="h-10 px-3 pl-3 pr-8 rounded-lg bg-emerald-900/40 border border-emerald-400/20 focus:border-emerald-400 outline-none text-emerald-100 text-sm appearance-none cursor-pointer"
            >
              {modes.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <Filter className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-emerald-400/60 pointer-events-none" />
          </div>

          <button
            type="button"
            onClick={fetchTreatments}
            className="h-10 w-10 flex items-center justify-center rounded-lg bg-emerald-500/20 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors"
            title="Refresh Treatments"
          >
            <RefreshCw
              className={`w-4 h-4 text-emerald-300 ${loading ? "animate-spin" : ""}`}
            />
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="h-10 px-4 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-emerald-950 font-semibold text-sm hover:from-emerald-400 hover:to-teal-400 transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20"
          >
            <Plus className="w-4 h-4" />
            Add Treatment
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6 text-red-200 text-center">
          Error: {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="text-center py-20 text-emerald-400/60">
          Loading treatments...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((t, index) => (
            <TreatmentCard
              key={t.id}
              treatment={t}
              animationDelay={`${index * 0.05}s`}
              headerAction={
                <button
                  type="button"
                  onClick={() => openEditModal(t)}
                  title={`Edit ${t.title}`}
                  className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/25 text-emerald-300 hover:text-white border border-emerald-500/20 transition-colors"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
              }
            />
          ))}

          {filtered.length === 0 && (
            <div className="col-span-full text-center py-20 bg-white/5 border border-emerald-500/20 rounded-2xl">
              <Stethoscope className="w-10 h-10 text-emerald-400/50 mx-auto mb-3" />
              <p className="text-emerald-200/70 mb-4">
                {search || filterMode !== "All"
                  ? "No treatments found matching criteria."
                  : "No treatments added yet."}
              </p>
              {!search && filterMode === "All" && (
                <button
                  type="button"
                  onClick={openAddModal}
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-emerald-950 font-semibold text-sm hover:from-emerald-400 hover:to-teal-400 inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add First Treatment
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-emerald-950 border border-emerald-500/30 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-emerald-500/20 bg-emerald-900/30 flex items-center justify-between">
              <h2 className="text-xl font-bold text-emerald-100 flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-emerald-400" />
                {editingTreatment ? "Edit Treatment" : "Add Treatment"}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="p-1.5 text-emerald-300 hover:text-white hover:bg-emerald-500/20 rounded-lg transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-4 overflow-y-auto"
            >
              <div>
                <label className="block text-sm font-medium text-emerald-200 mb-1.5">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="e.g., Panchakarma 7-Day Package"
                  className="w-full h-11 px-3 rounded-lg bg-black/30 border border-emerald-500/30 focus:border-emerald-400 outline-none text-emerald-100 placeholder:text-emerald-500/50 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-emerald-200 mb-1.5">
                    Code
                  </label>
                  <input
                    type="text"
                    value={form.code}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, code: e.target.value }))
                    }
                    placeholder="e.g., PK_7DAY"
                    className="w-full h-11 px-3 rounded-lg bg-black/30 border border-emerald-500/30 focus:border-emerald-400 outline-none text-emerald-100 placeholder:text-emerald-500/50 text-sm uppercase"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-emerald-200 mb-1.5">
                    Mode
                  </label>
                  <select
                    value={form.mode}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        mode:
                          e.target.value === "CUSTOM"
                            ? "CUSTOM"
                            : "PRESET_PACKAGE",
                      }))
                    }
                    className="w-full h-11 px-3 rounded-lg bg-black/30 border border-emerald-500/30 focus:border-emerald-400 outline-none text-emerald-100 text-sm"
                  >
                    <option className="bg-emerald-950" value="PRESET_PACKAGE">
                      PRESET_PACKAGE
                    </option>
                    <option className="bg-emerald-950" value="CUSTOM">
                      CUSTOM
                    </option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-emerald-200 mb-1.5">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, price: e.target.value }))
                    }
                    className="w-full h-11 px-3 rounded-lg bg-black/30 border border-emerald-500/30 focus:border-emerald-400 outline-none text-emerald-100 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-emerald-200 mb-1.5">
                    Per-Day Cost (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.perDaySessionCost}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        perDaySessionCost: e.target.value,
                      }))
                    }
                    placeholder="Optional"
                    className="w-full h-11 px-3 rounded-lg bg-black/30 border border-emerald-500/30 focus:border-emerald-400 outline-none text-emerald-100 placeholder:text-emerald-500/50 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-emerald-200 mb-1.5">
                    Duration (Days)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.durationDays}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        durationDays: e.target.value,
                      }))
                    }
                    placeholder="Optional"
                    className="w-full h-11 px-3 rounded-lg bg-black/30 border border-emerald-500/30 focus:border-emerald-400 outline-none text-emerald-100 placeholder:text-emerald-500/50 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-emerald-200 mb-1.5">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Describe procedures, sittings, or inclusions..."
                  className="w-full min-h-24 p-3 rounded-lg bg-black/30 border border-emerald-500/30 focus:border-emerald-400 outline-none text-emerald-100 placeholder:text-emerald-500/50 text-sm resize-y"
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
                  onClick={closeModal}
                  disabled={saving}
                  className="px-4 py-2.5 rounded-lg bg-emerald-900/50 hover:bg-emerald-800/60 text-emerald-100 text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-emerald-950 font-semibold text-sm hover:from-emerald-400 hover:to-teal-400 transition-all flex items-center gap-2 disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  {saving
                    ? "Saving..."
                    : editingTreatment
                      ? "Save Changes"
                      : "Create Treatment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
