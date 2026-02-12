
"use client";

import { useState, useEffect } from "react";
import { Search, Filter, X, Check, Stethoscope } from "lucide-react";

export type TreatmentData = {
    id: string;
    title: string;
    description: string | null;
    code: string | null;
    price: number;
    durationDays: number | null;
    mode: string;
};

interface TreatmentSelectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (treatment: TreatmentData) => void;
}

export default function TreatmentSelectionModal({ isOpen, onClose, onSelect }: TreatmentSelectionModalProps) {
    const [treatments, setTreatments] = useState<TreatmentData[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filterMode, setFilterMode] = useState<string>("All");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen && treatments.length === 0) {
            fetchTreatments();
        }
    }, [isOpen]);

    async function fetchTreatments() {
        try {
            setLoading(true);
            const res = await fetch("/api/treatments");
            if (!res.ok) throw new Error("Failed to fetch treatments");
            const data = await res.json();
            if (data.treatments) {
                setTreatments(data.treatments);
            }
        } catch (err: any) {
            console.error("Failed to fetch treatments", err);
            setError(err.message || "Something went wrong fetching treatments");
        } finally {
            setLoading(false);
        }
    }

    const modes = ["All", ...Array.from(new Set(treatments.map(t => t.mode)))];

    const filtered = treatments.filter(t => {
        const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) ||
            (t.description && t.description.toLowerCase().includes(search.toLowerCase())) ||
            (t.code && t.code.toLowerCase().includes(search.toLowerCase()));
        const matchesMode = filterMode === "All" || t.mode === filterMode;
        return matchesSearch && matchesMode;
    });

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="relative w-full max-w-5xl h-[85vh] bg-emerald-950 border border-emerald-500/30 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-emerald-500/20 bg-emerald-900/20 shrink-0">
                    <h2 className="text-2xl font-bold text-white">Select Treatment Plan</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-emerald-500/20 rounded-full transition-colors text-emerald-400 hover:text-white"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Filters Bar */}
                <div className="p-4 border-b border-emerald-500/10 bg-emerald-900/10 shrink-0 flex flex-col md:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400/60" />
                        <input
                            type="text"
                            placeholder="Search treatments..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full h-10 pl-10 pr-4 rounded-lg bg-black/20 border border-emerald-400/20 focus:border-emerald-400 outline-none placeholder:text-emerald-400/40 text-sm text-emerald-100"
                        />
                    </div>
                    <select
                        value={filterMode}
                        onChange={e => setFilterMode(e.target.value)}
                        className="h-10 px-3 rounded-lg bg-emerald-900/40 border border-emerald-400/20 focus:border-emerald-400 outline-none text-emerald-100 text-sm"
                    >
                        {modes.map(m => <option key={m} value={m as string}>{m}</option>)}
                    </select>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-gradient-to-br from-emerald-950 via-teal-950/50 to-emerald-950">
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6 text-red-200 text-center">
                            Error: {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="text-center py-20 text-emerald-400/60">Loading treatments...</div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filtered.map(t => (
                                <div
                                    key={t.id}
                                    className="group relative bg-white/5 hover:bg-white/10 border border-emerald-500/20 rounded-xl p-4 cursor-pointer transition-all duration-300 hover:scale-[1.01] hover:shadow-lg hover:shadow-emerald-900/20 flex flex-col"
                                    onClick={() => {
                                        onSelect(t);
                                        onClose();
                                    }}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="p-1.5 rounded bg-emerald-500/10 text-emerald-300">
                                            <Stethoscope className="w-4 h-4" />
                                        </div>
                                        {t.durationDays && t.durationDays > 0 && (
                                            <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-black/20 text-emerald-400/80 border border-emerald-500/10">
                                                {t.durationDays} Days
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="text-lg font-semibold text-emerald-50 mb-1 group-hover:text-white transition-colors">
                                        {t.title}
                                    </h3>
                                    {t.code && (
                                        <span className="text-[10px] tracking-wider uppercase font-semibold text-emerald-500/60 bg-emerald-950/30 px-1.5 py-0.5 rounded w-fit mb-2">
                                            {t.code}
                                        </span>
                                    )}
                                    <p className="text-emerald-200/60 text-xs mb-3 line-clamp-3">
                                        {t.description || "No description."}
                                    </p>

                                    <div className="mt-auto pt-3 flex justify-between items-center border-t border-emerald-500/10">
                                        <span className="text-emerald-400/60 text-xs">Price</span>
                                        <span className="font-semibold text-emerald-100 text-sm">
                                            ₹ {t.price.toLocaleString()}
                                        </span>
                                    </div>
                                </div>
                            ))}
                            {filtered.length === 0 && (
                                <div className="col-span-full text-center py-20 text-emerald-400/40">
                                    No treatments found.
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
