"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Invalid credentials");
      const role = (data?.user?.role as string) || "";
      if (role === "ADMIN") router.push("/admin");
      else if (role === "EMPLOYEE") router.push("/doctor");
      else if (role === "RECEPTION") router.push("/reception");
      else if (role === "PATIENT") router.push("/patient");
      else router.push("/landing-page");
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
            <Link href="/signup" className="px-4 h-9 rounded-md border border-emerald-400/30 text-emerald-100 hover:border-emerald-400 hover:bg-emerald-400/10 transition-colors flex items-center">Sign up</Link>
            <Link href="/landing-page" className="px-4 h-9 rounded-md bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-emerald-950 font-medium flex items-center">Home</Link>
          </div>
        </nav>
      </header>

      <main className="pt-24 px-6">
        <div className="mx-auto max-w-xl">
          <div className="rounded-2xl border border-emerald-400/20 bg-white/[0.04] backdrop-blur-sm p-6 md:p-8">
            <h1 className="text-2xl font-bold">Welcome back</h1>
            <p className="mt-2 text-emerald-100/80 text-sm">Log in to continue to Vedshree ERP.</p>

            <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
              <div className="grid gap-2">
                <label htmlFor="email" className="text-sm text-emerald-100/90">Email</label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400"
                  placeholder="you@clinic.com"
                />
              </div>
              <div className="grid gap-2">
                <label htmlFor="password" className="text-sm text-emerald-100/90">Password</label>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 h-11 rounded-md bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-emerald-950 font-medium hover:brightness-110 disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>

              {error && (
                <div className="text-red-300 text-sm">{error}</div>
              )}
            </form>

            <p className="mt-6 text-sm text-emerald-100/70">
              New to Vedshree? {" "}
              <Link href="/signup" className="text-emerald-300 hover:text-emerald-200 underline">Create an account</Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}


