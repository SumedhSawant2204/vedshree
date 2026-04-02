
"use client";

import { useState, useEffect } from "react";
import { Search, Filter, X, Info, Languages } from "lucide-react";

type DietCategory = {
    name: string;
    items: string[];
};

type DietData = {
    id: string;
    title: string;
    titleMr?: string | null;
    condition: string | null;
    type: string | null;
    typeMr?: string | null;
    categories: DietCategory[] | null;
    categoriesMr?: DietCategory[] | null;
    instructions: string[] | null;
    instructionsMr?: string[] | null;
};

export default function DietClient({ userName }: { userName?: string }) {
    const [diets, setDiets] = useState<DietData[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filterType, setFilterType] = useState<string>("All");
    const [filterCondition, setFilterCondition] = useState<string>("All");
    const [selectedDiet, setSelectedDiet] = useState<DietData | null>(null);
    const [language, setLanguage] = useState<'en' | 'mr'>('en');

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

    // Filter diets based on language and search/filter criteria
    const filtered = diets.filter(d => {
        // Language filter: 
        // English ('en'): Show items that DO NOT have titleMr (or titleMr is null/empty) OR items that only exist in English
        // Marathi ('mr'): Show items that DO have titleMr
        // However, looking at the seed, Marathi items have BOTH title and titleMr populated with Marathi text.
        // English items have title (English) and titleMr (null).

        let matchesLanguage = false;
        if (language === 'en') {
            // English diets don't have titleMr set (it's null or undefined)
            matchesLanguage = !d.titleMr || d.titleMr === d.title; // Fallback if some shared items exist, but primarily !titleMr for English-only items
            // Wait, in my seed mr, title = titleMr.
            // So for Marathi items, title === titleMr is true.
            // For English items, titleMr is null.
            // So:
            // English View: Show if titleMr is null/undefined
            matchesLanguage = !d.titleMr;
        } else {
            // Marathi View: Show if titleMr is present
            matchesLanguage = !!d.titleMr;
        }

        if (!matchesLanguage) return false;

        const titleToSearch = language === 'mr' ? (d.titleMr || d.title) : d.title;
        const conditionToSearch = d.condition || "";

        const matchesSearch = titleToSearch.toLowerCase().includes(search.toLowerCase()) ||
            conditionToSearch.toLowerCase().includes(search.toLowerCase());

        const filterTypeVal = language === 'mr' ? (d.typeMr || d.type) : d.type;
        const matchesType = filterType === "All" || filterTypeVal === filterType;

        const matchesCondition = filterCondition === "All" || d.condition === filterCondition;

        return matchesSearch && matchesType && matchesCondition;
    });

    // Compute unique filter options dynamically based on visible items
    const visibleDietsForFilters = diets.filter(d => language === 'en' ? !d.titleMr : !!d.titleMr);
    const conditions = ["All", ...Array.from(new Set(visibleDietsForFilters.map(d => d.condition).filter(Boolean)))];
    const types = ["All", ...Array.from(new Set(visibleDietsForFilters.map(d => language === 'mr' ? (d.typeMr || d.type) : d.type).filter(Boolean)))];


    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-white">

            {/* Language Sidebar / Toggle Bar */}
            <div className="bg-emerald-900/40 border-b border-emerald-500/20 backdrop-blur-md sticky top-0 z-40">
                <div className="mx-auto max-w-7xl px-6 h-14 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-emerald-100 font-medium">
                        <Languages className="w-5 h-5 text-emerald-400" />
                        <span>Language:</span>
                        <div className="flex bg-emerald-950/50 rounded-lg p-1 border border-emerald-500/20">
                            <button
                                onClick={() => setLanguage('en')}
                                className={`px-4 py-1 rounded-md text-sm transition-all ${language === 'en' ? 'bg-emerald-500 text-white shadow-lg' : 'text-emerald-300 hover:text-emerald-100'}`}
                            >
                                English
                            </button>
                            <button
                                onClick={() => setLanguage('mr')}
                                className={`px-4 py-1 rounded-md text-sm transition-all ${language === 'mr' ? 'bg-emerald-500 text-white shadow-lg' : 'text-emerald-300 hover:text-emerald-100'}`}
                            >
                                मराठी
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-6">
                <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-8 animate-fade-in-up">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">
                        {language === 'mr' ? 'आहार मार्गदर्शक' : 'Dietary Guidelines'}
                    </h1>

                    <div className="flex gap-3 w-full md:w-auto">
                        <div className="relative flex-1 md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400/60" />
                            <input
                                type="text"
                                placeholder={language === 'mr' ? "शोधा..." : "Search diets..."}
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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20 px-4 sm:px-6 max-w-7xl mx-auto">
                    {filtered.map((diet, index) => {
                        const displayTitle = language === 'mr' ? (diet.titleMr || diet.title) : diet.title;
                        const displayType = language === 'mr' ? (diet.typeMr || diet.type) : diet.type;

                        return (
                            <div
                                key={diet.id}
                                onClick={() => setSelectedDiet(diet)}
                                className="group relative bg-white/5 hover:bg-white/10 border border-emerald-500/20 rounded-2xl p-6 cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-emerald-900/20 animate-fade-in-up"
                                style={{ animationDelay: `${index * 0.05}s` }}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <span className={`text-xs px-2 py-1 rounded-full border ${diet.type === 'WHOLESOME' || diet.typeMr === 'पथ्य' ? 'border-green-500/30 text-green-300 bg-green-500/10' :
                                            diet.type === 'UNWHOLESOME' || diet.typeMr === 'अपथ्य' ? 'border-red-400/30 text-red-300 bg-red-500/10' :
                                                'border-emerald-500/30 text-emerald-300 bg-emerald-500/10'
                                        }`}>
                                        {displayType || 'General'}
                                    </span>
                                    {diet.condition && (
                                        <span className="text-xs text-emerald-400/60 font-medium tracking-wide uppercase">
                                            {diet.condition}
                                        </span>
                                    )}
                                </div>
                                <h3 className="text-xl font-semibold text-emerald-50 mb-2 group-hover:text-white transition-colors">
                                    {displayTitle}
                                </h3>
                                <p className="text-emerald-200/60 text-sm line-clamp-2">
                                    {language === 'mr' ? 'तपशील पाहण्यासाठी क्लिक करा.' : 'Click to view detailed categories and instructions.'}
                                </p>
                            </div>
                        );
                    })}
                    {filtered.length === 0 && (
                        <div className="col-span-full text-center py-20 text-emerald-400/40">
                            {language === 'mr' ? 'कोणतीही माहिती सापडली नाही.' : 'No diets found matching criteria.'}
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
                                    <h2 className="text-2xl font-bold text-white">
                                        {language === 'mr' ? (selectedDiet.titleMr || selectedDiet.title) : selectedDiet.title}
                                    </h2>
                                    <div className="flex gap-2 mt-2">
                                        {selectedDiet.condition && <span className="text-sm text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded">{selectedDiet.condition}</span>}
                                        {(language === 'mr' ? (selectedDiet.typeMr || selectedDiet.type) : selectedDiet.type) &&
                                            <span className="text-sm text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded">
                                                {language === 'mr' ? (selectedDiet.typeMr || selectedDiet.type) : selectedDiet.type}
                                            </span>
                                        }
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
                                {(() => {
                                    const cats = language === 'mr' ? (selectedDiet.categoriesMr || selectedDiet.categories) : selectedDiet.categories;
                                    if (cats && Array.isArray(cats)) {
                                        return (
                                            <div className="grid md:grid-cols-2 gap-6">
                                                {cats.map((cat: any, idx: number) => (
                                                    <div key={idx} className="bg-black/20 rounded-xl p-5 border border-emerald-500/10 hover:border-emerald-500/30 transition-colors">
                                                        <h4 className="text-emerald-300 font-medium mb-3 border-b border-emerald-500/20 pb-2">{language === 'mr' ? (cat['नाव'] || cat.name) : cat.name}</h4>
                                                        <div className="flex flex-wrap gap-2">
                                                            {/* Handle items slightly differently for MR if keys differ in JSON, but seed seems to map them well enough usually, 
                                                                  except seed-diet-mr.ts saved entire 'categories' object. 
                                                                  Let's check the JSON structure again. 
                                                                  In diet_mr.json: "नाव": "...", "पदार्थ": ["..."] 
                                                                  In diet.json: "name": "...", "items": ["..."]
                                                                  My component expects {name, items}.
                                                                  The seed script saved diet["विभाग"] directly into categoriesMr.
                                                                  So specific mapping needed here. */}
                                                            {(() => {
                                                                const items = cat.items || cat['पदार्थ'] || [];
                                                                return items.map((item: string, i: number) => (
                                                                    <span key={i} className="text-xs bg-emerald-500/10 text-emerald-100/80 px-2 py-1 rounded border border-emerald-500/10">
                                                                        {item}
                                                                    </span>
                                                                ));
                                                            })()}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        );
                                    }
                                })()}

                                {/* Instructions */}
                                {(() => {
                                    const insts = language === 'mr' ? (selectedDiet.instructionsMr || selectedDiet.instructions) : selectedDiet.instructions;
                                    if (insts && Array.isArray(insts) && insts.length > 0) {
                                        return (
                                            <div className="bg-emerald-900/20 rounded-xl p-5 border border-emerald-500/10">
                                                <h3 className="text-lg font-semibold text-emerald-200 mb-4 flex items-center gap-2">
                                                    <Info className="w-5 h-5" /> {language === 'mr' ? 'महत्वाच्या सूचना' : 'Important Instructions'}
                                                </h3>
                                                <ul className="space-y-2">
                                                    {insts.map((inst: string, idx: number) => (
                                                        <li key={idx} className="flex gap-3 text-emerald-100/80 text-sm">
                                                            <span className="text-emerald-500 font-bold">•</span>
                                                            {inst}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        );
                                    }
                                })()}
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
}
