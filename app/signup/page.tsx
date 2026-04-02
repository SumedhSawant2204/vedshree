"use client";

import { useState } from "react";
import Link from "next/link";

type RoleOption = "ADMIN" | "RECEPTION" | "EMPLOYEE" | "PATIENT";

export default function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<RoleOption>("RECEPTION");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, role, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to sign up");
      setMessage(data?.message || "Account created successfully. Your account is pending admin approval. You will be notified once approved.");
      setName(""); setEmail(""); setPhone(""); setPassword(""); setRole("RECEPTION");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-white">
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-emerald-950/40 border-b border-emerald-500/20">
        <nav className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
          <Link href="/landing-page" className="text-lg font-semibold tracking-wide">
            Vedshree
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <Link href="/login" className="px-4 h-9 rounded-md border border-emerald-400/30 text-emerald-100 hover:border-emerald-400 hover:bg-emerald-400/10 transition-colors flex items-center">Log in</Link>
            <Link href="/landing-page" className="px-4 h-9 rounded-md bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-emerald-950 font-medium flex items-center">Home</Link>
          </div>
        </nav>
      </header>

      <main className="pt-24 px-4 pb-12 sm:px-6">
        <div className="mx-auto max-w-2xl w-full animate-fade-in-up">
          <div className="rounded-2xl border border-emerald-400/20 bg-white/[0.04] backdrop-blur-sm p-6 md:p-10 shadow-2xl shadow-emerald-900/20">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">Create your account</h1>
            <p className="mt-2 text-emerald-100/80 text-sm">Manage your clinic with Vedshree ERP.</p>

            <form onSubmit={handleSubmit} className="mt-8 grid gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="grid gap-2 group">
                  <label htmlFor="name" className="text-sm font-medium text-emerald-100/90 group-focus-within:text-emerald-300 transition-colors">Full name</label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-12 w-full rounded-lg bg-black/40 border border-emerald-500/30 px-4 text-emerald-100 placeholder:text-emerald-500/50 outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-all"
                    placeholder="Dr. A. Sharma"
                  />
                </div>
                <div className="grid gap-2 group">
                  <label htmlFor="email" className="text-sm font-medium text-emerald-100/90 group-focus-within:text-emerald-300 transition-colors">Email</label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12 w-full rounded-lg bg-black/40 border border-emerald-500/30 px-4 text-emerald-100 placeholder:text-emerald-500/50 outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-all"
                    placeholder="you@clinic.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="grid gap-2 group">
                  <label htmlFor="phone" className="text-sm font-medium text-emerald-100/90 group-focus-within:text-emerald-300 transition-colors">Phone (optional)</label>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-12 w-full rounded-lg bg-black/40 border border-emerald-500/30 px-4 text-emerald-100 placeholder:text-emerald-500/50 outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-all"
                    placeholder="+91 9XXXXXXXXX"
                  />
                </div>
                <div className="grid gap-2 group">
                  <label htmlFor="role" className="text-sm font-medium text-emerald-100/90 group-focus-within:text-emerald-300 transition-colors">Role</label>
                  <select
                    id="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as RoleOption)}
                    className="h-12 w-full rounded-lg bg-black/40 border border-emerald-500/30 px-4 text-emerald-100 outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-all appearance-none cursor-pointer"
                  >
                    <option className="bg-emerald-950" value="RECEPTION">Reception</option>
                    <option className="bg-emerald-950" value="EMPLOYEE">Employee / Doctor</option>
                    <option className="bg-emerald-950" value="PATIENT">Patient</option>
                    <option className="bg-emerald-950" value="ADMIN">Admin</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-2 group">
                <label htmlFor="password" className="text-sm font-medium text-emerald-100/90 group-focus-within:text-emerald-300 transition-colors">Password</label>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 w-full rounded-lg bg-black/40 border border-emerald-500/30 px-4 text-emerald-100 placeholder:text-emerald-500/50 outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-all"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-4 h-12 w-full rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-emerald-950 font-bold hover:shadow-lg hover:shadow-emerald-500/40 hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? "Creating account..." : "Create account"}
              </button>

              {message && (
                <div className="text-emerald-300 text-sm bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-lg animate-fade-in text-center">{message}</div>
              )}
              {error && (
                <div className="text-red-300 text-sm bg-red-500/10 border border-red-500/20 p-4 rounded-lg animate-fade-in text-center">{error}</div>
              )}
            </form>

            <p className="mt-8 text-center text-sm text-emerald-100/70">
              Already have an account? {" "}
              <Link href="/login" className="text-emerald-300 hover:text-emerald-200 font-medium underline transition-colors">Log in</Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}


