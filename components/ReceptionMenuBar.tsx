"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Leaf,
  User,
  LogOut,
  ChevronDown,
  Calendar,
  Users,
  Wallet,
  Sun,
  Moon,
  Menu,
  X,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";

interface ReceptionMenuBarProps {
  userName?: string;
}

export default function ReceptionMenuBar({ userName }: ReceptionMenuBarProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  const navigationItems = [
    {
      name: "Appointments",
      icon: Calendar,
      href: "/reception",
      isActive:
        pathname === "/reception" || pathname === "/reception/appointments",
    },
    {
      name: "Patients",
      icon: Users,
      href: "/reception/patients",
      isActive: pathname.startsWith("/reception/patients"),
    },
    {
      name: "Petty Cash",
      icon: Wallet,
      href: "/reception/petty-cash",
      isActive: pathname.startsWith("/reception/petty-cash"),
    },
  ];

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      setIsProfileOpen(false);
      setIsMobileMenuOpen(false);
      setLoggingOut(false);
      router.push("/login");
      router.refresh();
    }
  };

  return (
    <header className="w-full bg-gradient-to-r from-emerald-950/90 to-teal-950/90 backdrop-blur-xl border-b border-emerald-500/20 sticky top-0 z-40">
      <nav className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between gap-4">
        {/* Application Name */}
        <Link href="/reception" className="flex items-center gap-3 group">
          <div className="relative">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-400 via-teal-400 to-green-500 shadow-lg shadow-emerald-500/30 flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300">
              <Leaf className="w-6 h-6 text-emerald-950" />
            </div>
            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-emerald-400 to-green-500 blur-md opacity-50 group-hover:opacity-75 transition-opacity" />
          </div>
          <span className="text-2xl font-bold tracking-wide bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">
            Vedshree
          </span>
        </Link>

        {/* Desktop Navigation Items */}
        <div className="hidden md:flex items-center gap-6 text-sm">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`relative group flex items-center gap-2 py-1 transition-colors ${
                  item.isActive
                    ? "text-emerald-200 font-semibold"
                    : "text-emerald-100/80 hover:text-emerald-200"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.name}
                <span
                  className={`absolute -bottom-1 left-0 h-0.5 bg-emerald-400 transition-all duration-300 ${
                    item.isActive ? "w-full" : "w-0 group-hover:w-full"
                  }`}
                />
              </Link>
            );
          })}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="flex items-center justify-center w-10 h-10 rounded-lg bg-emerald-500/20 border border-emerald-400/30 text-emerald-100 hover:bg-emerald-500/30 hover:border-emerald-400/50 transition-all duration-200"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </button>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen((prev) => !prev)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/20 border border-emerald-400/30 text-emerald-100 hover:bg-emerald-500/30 hover:border-emerald-400/50 transition-all duration-200"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline text-sm font-medium">
                {userName || "Profile"}
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  isProfileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-emerald-900/95 backdrop-blur-xl border border-emerald-400/30 rounded-xl shadow-xl shadow-emerald-500/20 z-50">
                <div className="py-2">
                  <button
                    onClick={() => setIsProfileOpen(false)}
                    className="w-full px-4 py-3 text-left text-sm text-emerald-100 hover:bg-emerald-500/20 hover:text-emerald-50 transition-colors duration-200 flex items-center gap-3"
                  >
                    <User className="w-4 h-4" />
                    Profile
                  </button>
                  <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="w-full px-4 py-3 text-left text-sm text-emerald-100 hover:bg-emerald-500/20 hover:text-emerald-50 transition-colors duration-200 flex items-center gap-3 disabled:opacity-60"
                  >
                    <LogOut className="w-4 h-4" />
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg bg-emerald-500/20 border border-emerald-400/30 text-emerald-100 hover:bg-emerald-500/30 transition-colors"
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-emerald-500/20 bg-emerald-950/95 px-6 py-4 space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${
                  item.isActive
                    ? "bg-emerald-500/20 text-emerald-200 font-semibold border border-emerald-400/30"
                    : "text-emerald-100/80 hover:bg-emerald-500/10 hover:text-emerald-100"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.name}
              </Link>
            );
          })}
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-red-300 hover:bg-red-500/10 transition-colors disabled:opacity-60"
          >
            <LogOut className="w-4 h-4" />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      )}
    </header>
  );
}
