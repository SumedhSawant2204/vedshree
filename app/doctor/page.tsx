import { getSessionUser } from "@/app/lib/auth";
import Link from "next/link";
import DoctorDashboardClient from "./client";
import MenuBar from "@/components/MenuBar";

export default async function DoctorDashboard() {
  const user = await getSessionUser();
  if (!user || user.role !== "EMPLOYEE") {
    return (
      <div className="min-h-screen flex items-center justify-center text-center p-6">
        <div>
          <p className="text-lg">You are not authorized. Please log in as Doctor/Employee.</p>
          <div className="mt-4">
            <Link className="underline" href="/login">Go to Login</Link>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-white">
      <MenuBar userName={user.name} />
      <main className="p-8">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-3xl font-bold">Welcome, {user.name}</h1>
          <p className="text-emerald-200/80 mt-2">Role: {user.role}</p>
          <div className="mt-6">
            <Link
              href="/doctor/new-patient"
              className="inline-flex items-center px-5 h-11 rounded-md bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-emerald-950 font-medium hover:brightness-110"
            >
              + Add new patient
            </Link>
          </div>
          <DoctorDashboardClient />
        </div>
      </main>
    </div>
  );
}

