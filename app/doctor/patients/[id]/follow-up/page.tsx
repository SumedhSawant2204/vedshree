"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Calendar, FileText, Activity } from "lucide-react";

export default function FollowUpPage() {
    const params = useParams<{ id: string }>();
    const router = useRouter();
    const patientId = params?.id as string;

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [form, setForm] = useState({
        notes: "",
        treatments: "",
        nextFollow: "",
    });

    const [patientName, setPatientName] = useState("");

    useEffect(() => {
        // Fetch patient name for context (optional but nice)
        async function fetchPatient() {
            if (!patientId) return;
            try {
                const res = await fetch(`/api/patients/${patientId}/case-study`); // Reusing case study fetch just to get name if cheap, or cleaner: specific api
                // Actually, let's just use the listing API or assume valid ID. 
                // For now, let's just proceed. 
            } catch { }
        }
    }, [patientId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const res = await fetch(`/api/patients/${patientId}/follow-up`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to save follow-up");

            router.push("/doctor");
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-white font-sans selection:bg-emerald-500/30">

            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-emerald-950/40 border-b border-emerald-500/20 shadow-lg shadow-emerald-950/20">
                <nav className="mx-auto max-w-5xl px-6 h-16 flex items-center justify-between">
                    <Link href="/doctor" className="flex items-center gap-2 text-emerald-100 hover:text-white transition-colors group">
                        <div className="p-1.5 rounded-lg bg-emerald-500/10 group-hover:bg-emerald-500/20 border border-emerald-500/20 transition-all">
                            <ArrowLeft className="w-4 h-4" />
                        </div>
                        <span className="font-medium">Back to Dashboard</span>
                    </Link>
                    <div className="text-sm font-medium text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                        Follow Up Entry
                    </div>
                </nav>
            </header>

            <main className="pt-28 px-6 pb-20">
                <div className="mx-auto max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">

                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 to-teal-400 mb-2">
                            Patient Follow Up
                        </h1>
                        <p className="text-emerald-200/60">
                            Record daily observations, treatment changes, and schedule next meeting.
                        </p>
                    </div>

                    <div className="bg-black/20 backdrop-blur-md border border-emerald-500/20 rounded-2xl p-6 md:p-8 shadow-xl">
                        <form onSubmit={handleSubmit} className="space-y-6">

                            {/* Clinical Notes */}
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-sm font-medium text-emerald-300">
                                    <FileText className="w-4 h-4" />
                                    Clinical Notes / Observations
                                </label>
                                <textarea
                                    required
                                    value={form.notes}
                                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                    placeholder="Patient reports improvement in..."
                                    className="w-full min-h-[120px] rounded-xl bg-emerald-950/30 border border-emerald-500/20 px-4 py-3 text-emerald-100 placeholder:text-emerald-500/50 focus:outline-none focus:border-emerald-500/50 focus:bg-emerald-950/50 focus:ring-1 focus:ring-emerald-500/20 transition-all resize-y"
                                />
                            </div>

                            {/* Treatment Summary */}
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-sm font-medium text-emerald-300">
                                    <Activity className="w-4 h-4" />
                                    Treatment Given / Changes
                                </label>
                                <textarea
                                    value={form.treatments}
                                    onChange={(e) => setForm({ ...form, treatments: e.target.value })}
                                    placeholder="Continued same medication, added..."
                                    className="w-full min-h-[100px] rounded-xl bg-emerald-950/30 border border-emerald-500/20 px-4 py-3 text-emerald-100 placeholder:text-emerald-500/50 focus:outline-none focus:border-emerald-500/50 focus:bg-emerald-950/50 focus:ring-1 focus:ring-emerald-500/20 transition-all resize-y"
                                />
                            </div>

                            {/* Next Follow Up */}
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-sm font-medium text-emerald-300">
                                    <Calendar className="w-4 h-4" />
                                    Next Follow Up Date
                                </label>
                                <input
                                    type="date"
                                    value={form.nextFollow}
                                    onChange={(e) => setForm({ ...form, nextFollow: e.target.value })}
                                    className="w-full rounded-xl bg-emerald-950/30 border border-emerald-500/20 px-4 py-3 text-emerald-100 placeholder:text-emerald-500/50 focus:outline-none focus:border-emerald-500/50 focus:bg-emerald-950/50 focus:ring-1 focus:ring-emerald-500/20 transition-all [color-scheme:dark]"
                                />
                            </div>

                            {/* Error Message */}
                            {error && (
                                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-200 text-sm flex items-center gap-2 animate-in fade-in">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>
                                    {error}
                                </div>
                            )}

                            {/* Submit Button */}
                            <div className="pt-2">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full h-12 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-medium rounded-xl shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed hover:shadow-emerald-500/20 hover:-translate-y-0.5"
                                >
                                    {loading ? (
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            <Save className="w-4 h-4" />
                                            Save Follow Up Record
                                        </>
                                    )}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            </main>
        </div>
    );
}
