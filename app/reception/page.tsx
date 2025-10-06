import { getSessionUser } from "@/app/lib/auth";
import Link from "next/link";

export default async function ReceptionDashboard() {
  const user = await getSessionUser();
  if (!user || user.role !== "RECEPTION") {
    return (
      <div className="min-h-screen flex items-center justify-center text-center p-6">
        <div>
          <p className="text-lg">You are not authorized. Please log in as Reception.</p>
          <div className="mt-4">
            <Link className="underline" href="/login">Go to Login</Link>
          </div>
        </div>
      </div>
    );
  }
  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-white p-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold">Welcome, {user.name}</h1>
        <p className="text-emerald-200/80 mt-2">Role: {user.role}</p>
        <div className="mt-8 grid gap-6">
          <div className="rounded-xl border border-emerald-400/30 bg-white/[0.04] p-6">
            <p className="text-emerald-100/90">This is your Reception dashboard.</p>
          </div>
        </div>
      </div>
    </main>
  );
}


