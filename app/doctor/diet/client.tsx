
"use client";

import { useState, useEffect } from "react";
import { Search, Filter, X, Info } from "lucide-react";

type DietCategory = {
    name: string;
    items: string[];
};

type DietData = {
    id: string;
    title: string;
    condition: string | null;
    type: string | null;
    categories: DietCategory[] | null;
    instructions: string[] | null;
};

export default function DietClient({ userName }: { userName?: string }) {
    const [diets, setDiets] = useState<DietData[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filterType, setFilterType] = useState<string>("All");
    const [filterCondition, setFilterCondition] = useState<string>("All");
    const [selectedDiet, setSelectedDiet] = useState<DietData | null>(null);

    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchDiets() {
            try {
                const res = await fetch("/api/diets");
                if (!res.ok) throw new Error("Failed to fetch diets");
                const data = await res.json();
                if (data.diets) {
                    setDiets(data.diets);
                }
            } catch (err: any) {
                console.error("Failed to fetch diets", err);
                setError(err.message || "Something went wrong fetching diets");
            } finally {
                setLoading(false);
            }
        }
        fetchDiets();
    }, []);

    // Compute unique filter options
    const conditions = ["All", ...Array.from(new Set(diets.map(d => d.condition).filter(Boolean)))];
    const types = ["All", ...Array.from(new Set(diets.map(d => d.type).filter(Boolean)))];

    const filtered = diets.filter(d => {
        const matchesSearch = d.title.toLowerCase().includes(search.toLowerCase()) ||
            (d.condition && d.condition.toLowerCase().includes(search.toLowerCase()));
        const matchesType = filterType === "All" || d.type === filterType;
        const matchesCondition = filterCondition === "All" || d.condition === filterCondition;
        return matchesSearch && matchesType && matchesCondition;
    });

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-white">
            {/* Logic to pass userName to MenuBar would be in parent or global context, assuming simpler layout usage */}

            <div className="mx-auto max-w-7xl px-6 pt-6">
                <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">
                        Dietary Guidelines
                    </h1>

                    <div className="flex gap-3 w-full md:w-auto">
                        <div className="relative flex-1 md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400/60" />
                            <input
                                type="text"
                                placeholder="Search diets..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full h-10 pl-10 pr-4 rounded-lg bg-black/20 border border-emerald-400/20 focus:border-emerald-400 outline-none placeholder:text-emerald-400/40 text-sm"
                            />
                        </div>

                        <div className="relative">
                            <select
                                value={filterCondition}
                                onChange={e => setFilterCondition(e.target.value)}
                                className="h-10 px-3 pl-3 pr-8 rounded-lg bg-emerald-900/40 border border-emerald-400/20 focus:border-emerald-400 outline-none text-emerald-100 text-sm appearance-none cursor-pointer"
                            >
                                {conditions.map(c => <option key={c} value={c as string}>{c}</option>)}
                            </select>
                            <Filter className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-emerald-400/60 pointer-events-none" />
                        </div>

                        <div className="relative">
                            <select
                                value={filterType}
                                onChange={e => setFilterType(e.target.value)}
                                className="h-10 px-3 pl-3 pr-8 rounded-lg bg-emerald-900/40 border border-emerald-400/20 focus:border-emerald-400 outline-none text-emerald-100 text-sm appearance-none cursor-pointer"
                            >
                                {types.map(t => <option key={t} value={t as string}>{t}</option>)}
                            </select>
                            <Filter className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-emerald-400/60 pointer-events-none" />
                        </div>
                    </div>
                </div>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6 text-red-200 text-center">
                    Error: {error}. <br />
                    <span className="text-sm opacity-75">Please try restarting the server (`npm run dev`) if schema changes were recent.</span>
                </div>
            )}

            {loading ? (
                <div className="text-center py-20 text-emerald-400/60">Loading diets...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
                    {filtered.map(diet => (
                        <div
                            key={diet.id}
                            onClick={() => setSelectedDiet(diet)}
                            className="group relative bg-white/5 hover:bg-white/10 border border-emerald-500/20 rounded-2xl p-6 cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-emerald-900/20"
                        >
                            <div className="flex justify-between items-start mb-2">
                                <span className={`text-xs px-2 py-1 rounded-full border ${diet.type === 'WHOLESOME' ? 'border-green-500/30 text-green-300 bg-green-500/10' :
                                    diet.type === 'UNWHOLESOME' ? 'border-red-400/30 text-red-300 bg-red-500/10' :
                                        'border-emerald-500/30 text-emerald-300 bg-emerald-500/10'
                                    }`}>
                                    {diet.type || 'General'}
                                </span>
                                {diet.condition && (
                                    <span className="text-xs text-emerald-400/60 font-medium tracking-wide uppercase">
                                        {diet.condition}
                                    </span>
                                )}
                            </div>
                            <h3 className="text-xl font-semibold text-emerald-50 mb-2 group-hover:text-white transition-colors">
                                {diet.title}
                            </h3>
                            <p className="text-emerald-200/60 text-sm line-clamp-2">
                                Click to view detailed categories and instructions.
                            </p>
                        </div>
                    ))}
                    {filtered.length === 0 && (
                        <div className="col-span-full text-center py-20 text-emerald-400/40">
                            No diets found matching criteria.
                        </div>
                    )}
                </div>
            )}


            {/* Modal */}
            {
                selectedDiet && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                        <div className="relative w-full max-w-4xl max-h-[85vh] bg-emerald-950 border border-emerald-500/30 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
                            {/* Header */}
                            <div className="flex items-center justify-between p-6 border-b border-emerald-500/20 bg-emerald-900/20">
                                <div>
                                    <h2 className="text-2xl font-bold text-white">{selectedDiet.title}</h2>
                                    <div className="flex gap-2 mt-2">
                                        {selectedDiet.condition && <span className="text-sm text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded">{selectedDiet.condition}</span>}
                                        {selectedDiet.type && <span className="text-sm text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded">{selectedDiet.type}</span>}
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedDiet(null)}
                                    className="p-2 hover:bg-emerald-500/20 rounded-full transition-colors text-emerald-400 hover:text-white"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            {/* Content Content - Scrollable */}
                            <div className="overflow-y-auto p-6 space-y-8 custom-scrollbar">

                                {/* Categories */}
                                {selectedDiet.categories && Array.isArray(selectedDiet.categories) && (
                                    <div className="grid md:grid-cols-2 gap-6">
                                        {selectedDiet.categories.map((cat, idx) => (
                                            <div key={idx} className="bg-black/20 rounded-xl p-5 border border-emerald-500/10 hover:border-emerald-500/30 transition-colors">
                                                <h4 className="text-emerald-300 font-medium mb-3 border-b border-emerald-500/20 pb-2">{cat.name}</h4>
                                                <div className="flex flex-wrap gap-2">
                                                    {cat.items && cat.items.map((item, i) => (
                                                        <span key={i} className="text-xs bg-emerald-500/10 text-emerald-100/80 px-2 py-1 rounded border border-emerald-500/10">
                                                            {item}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Instructions */}
                                {selectedDiet.instructions && Array.isArray(selectedDiet.instructions) && selectedDiet.instructions.length > 0 && (
                                    <div className="bg-emerald-900/20 rounded-xl p-5 border border-emerald-500/10">
                                        <h3 className="text-lg font-semibold text-emerald-200 mb-4 flex items-center gap-2">
                                            <Info className="w-5 h-5" /> Important Instructions
                                        </h3>
                                        <ul className="space-y-2">
                                            {selectedDiet.instructions.map((inst, idx) => (
                                                <li key={idx} className="flex gap-3 text-emerald-100/80 text-sm">
                                                    <span className="text-emerald-500 font-bold">•</span>
                                                    {inst}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
}
