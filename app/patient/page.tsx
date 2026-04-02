
import { getSessionUser } from "@/app/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { User, LogOut } from "lucide-react";

export default async function PatientDashboard() {
    const user = await getSessionUser();

    if (!user || user.role !== "PATIENT") {
        redirect("/login");
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-white">
            <header className="w-full bg-gradient-to-r from-emerald-950/90 to-teal-950/90 backdrop-blur-xl border-b border-emerald-500/20">
                <nav className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
                    <span className="text-xl font-bold bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">
                        Vedshree Patient Portal
                    </span>
                    <div className="flex items-center gap-4">
                        <span className="flex items-center gap-2 text-sm text-emerald-100/80">
                            <User className="w-4 h-4" /> {user.name}
                        </span>
                        <Link href="/api/auth/logout" className="p-2 hover:bg-emerald-500/10 rounded-full text-emerald-400 hover:text-red-400 transition-colors" title="Logout">
                            <LogOut className="w-5 h-5" />
                        </Link>
                    </div>
                </nav>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
                <div className="bg-white/[0.04] border border-emerald-500/20 rounded-2xl p-6 md:p-10 text-center animate-fade-in-up shadow-2xl shadow-emerald-900/20">
                    <h1 className="text-3xl font-bold text-emerald-100 mb-4 bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">Welcome, {user.name}</h1>
                    <p className="text-emerald-200/60 mb-10 text-lg">Your patient dashboard is coming soon.</p>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
                        {/* Placeholders for future features */}
                        <div className="bg-black/30 p-8 rounded-xl border border-emerald-500/10 hover:border-emerald-500/40 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300 cursor-pointer animate-fade-in-up" style={{animationDelay: "0.1s"}}>
                            <h3 className="text-xl font-semibold text-emerald-200">My Appointments</h3>
                            <p className="text-sm text-emerald-400/60 mt-2">View upcoming visits</p>
                        </div>
                        <div className="bg-black/30 p-8 rounded-xl border border-emerald-500/10 hover:border-emerald-500/40 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300 cursor-pointer animate-fade-in-up" style={{animationDelay: "0.2s"}}>
                            <h3 className="text-xl font-semibold text-emerald-200">My Prescriptions</h3>
                            <p className="text-sm text-emerald-400/60 mt-2">View recent medicines</p>
                        </div>
                        <div className="bg-black/30 p-8 rounded-xl border border-emerald-500/10 hover:border-emerald-500/40 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300 cursor-pointer animate-fade-in-up" style={{animationDelay: "0.3s"}}>
                            <h3 className="text-xl font-semibold text-emerald-200">Reports</h3>
                            <p className="text-sm text-emerald-400/60 mt-2">Download lab reports</p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
