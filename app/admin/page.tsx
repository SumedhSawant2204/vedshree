import { getSessionUser } from "@/app/lib/auth";
import Link from "next/link";
import AdminMenuBar from "@/components/AdminMenuBar";

export default async function AdminDashboard() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return (
      <div className="min-h-screen flex items-center justify-center text-center p-6">
        <div>
          <p className="text-lg">You are not authorized. Please log in as Admin.</p>
          <div className="mt-4">
            <Link className="underline" href="/login">Go to Login</Link>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-white">
      <AdminMenuBar userName={user.name} />
      <main className="p-4 md:p-8 animate-fade-in-up">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">Welcome, {user.name}</h1>
          <p className="text-emerald-200/80 mt-2">Role: {user.role}</p>
          
          <div className="mt-8 grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-emerald-400/30 bg-white/[0.04] backdrop-blur-sm p-8 hover:-translate-y-1 hover:border-emerald-400/50 transition-all shadow-xl shadow-emerald-900/10 animate-fade-in-up" style={{animationDelay: "0.1s"}}>
              <h2 className="text-xl font-semibold text-emerald-100 mb-2">System Overview</h2>
              <p className="text-emerald-200/70 text-sm leading-relaxed">This is your Admin dashboard. Use the navigation menu above to manage employees, medicines, inventory, and users.</p>
            </div>
            {/* Quick action placeholders to make the grid look better */}
            <div className="rounded-2xl border border-emerald-400/30 bg-white/[0.04] backdrop-blur-sm p-8 hover:-translate-y-1 hover:border-emerald-400/50 transition-all shadow-xl shadow-emerald-900/10 animate-fade-in-up" style={{animationDelay: "0.2s"}}>
              <h2 className="text-xl font-semibold text-emerald-100 mb-2">Manage Users</h2>
              <p className="text-emerald-200/70 text-sm leading-relaxed">Add, edit, or remove staff members and patients securely.</p>
            </div>
            <div className="rounded-2xl border border-emerald-400/30 bg-white/[0.04] backdrop-blur-sm p-8 hover:-translate-y-1 hover:border-emerald-400/50 transition-all shadow-xl shadow-emerald-900/10 animate-fade-in-up" style={{animationDelay: "0.3s"}}>
              <h2 className="text-xl font-semibold text-emerald-100 mb-2">Inventory Stats</h2>
              <p className="text-emerald-200/70 text-sm leading-relaxed">Check low-stock medicines and overview of Ayurveda equipment.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}