
"use client";

import { useState, useEffect } from "react";
import { Search, Filter, Stethoscope } from "lucide-react";

type TreatmentData = {
    id: string;
    title: string;
    description: string | null;
    code: string | null;
    price: number;
    durationDays: number | null;
    mode: string;
};

export default function TreatmentClient({ userName }: { userName?: string }) {
    const [treatments, setTreatments] = useState<TreatmentData[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filterMode, setFilterMode] = useState<string>("All");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchTreatments() {
            try {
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
        fetchTreatments();
    }, []);

    const modes = ["All", ...Array.from(new Set(treatments.map(t => t.mode)))];

    const filtered = treatments.filter(t => {
        const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) ||
            (t.description && t.description.toLowerCase().includes(search.toLowerCase())) ||
            (t.code && t.code.toLowerCase().includes(search.toLowerCase()));
        const matchesMode = filterMode === "All" || t.mode === filterMode;
        return matchesSearch && matchesMode;
    });

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-white">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-6">
                <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-8 animate-fade-in-up">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">
                        Treatments & Procedures
                    </h1>

                    <div className="flex gap-3 w-full md:w-auto">
                        <div className="relative flex-1 md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400/60" />
                            <input
                                type="text"
                                placeholder="Search treatments..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full h-10 pl-10 pr-4 rounded-lg bg-black/20 border border-emerald-400/20 focus:border-emerald-400 outline-none placeholder:text-emerald-400/40 text-sm"
                            />
                        </div>

                        <div className="relative">
                            <select
                                value={filterMode}
                                onChange={e => setFilterMode(e.target.value)}
                                className="h-10 px-3 pl-3 pr-8 rounded-lg bg-emerald-900/40 border border-emerald-400/20 focus:border-emerald-400 outline-none text-emerald-100 text-sm appearance-none cursor-pointer"
                            >
                                {modes.map(m => <option key={m} value={m as string}>{m}</option>)}
                            </select>
                            <Filter className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-emerald-400/60 pointer-events-none" />
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6 text-red-200 text-center">
                        Error: {error}
                    </div>
                )}

                {loading ? (
                    <div className="text-center py-20 text-emerald-400/60">Loading treatments...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
                        {filtered.map((t, index) => (
                            <div
                                key={t.id}
                                className="group relative bg-white/5 hover:bg-white/10 border border-emerald-500/20 rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-emerald-900/20 flex flex-col animate-fade-in-up"
                                style={{ animationDelay: `${index * 0.05}s` }}
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-300">
                                        <Stethoscope className="w-5 h-5" />
                                    </div>
                                    {t.durationDays && t.durationDays > 0 && (
                                        <span className="text-xs font-medium px-2 py-1 rounded bg-black/20 text-emerald-400/80 border border-emerald-500/10">
                                            {t.durationDays} Days
                                        </span>
                                    )}
                                </div>

                                <h3 className="text-lg font-bold text-emerald-50 mb-2 group-hover:text-white transition-colors">
                                    {t.title}
                                </h3>

                                {t.code && (
                                    <div className="mb-2">
                                        <span className="text-[10px] tracking-wider uppercase font-semibold text-emerald-500/60 bg-emerald-950/30 px-1.5 py-0.5 rounded">
                                            {t.code}
                                        </span>
                                    </div>
                                )}

                                <p className="text-emerald-200/60 text-sm mb-4 line-clamp-3">
                                    {t.description || "No description available."}
                                </p>

                                <div className="mt-auto pt-4 border-t border-emerald-500/10 flex justify-between items-center text-sm">
                                    <span className="text-emerald-400/60">Price</span>
                                    <span className="font-semibold text-emerald-100">
                                        ₹ {t.price.toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        ))}
                        {filtered.length === 0 && (
                            <div className="col-span-full text-center py-20 text-emerald-400/40">
                                No treatments found matching criteria.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
