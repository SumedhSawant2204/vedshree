import { getSessionUser } from "@/app/lib/auth";
import Link from "next/link";
import AdminMenuBar from "@/components/AdminMenuBar";
import AdminTreatmentsClient from "./client";

export default async function AdminTreatmentsPage() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return (
      <div className="min-h-screen flex items-center justify-center text-center p-6">
        <div>
          <p className="text-lg">
            You are not authorized. Please log in as Admin.
          </p>
          <div className="mt-4">
            <Link className="underline" href="/login">
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-white">
      <AdminMenuBar userName={user.name} />
      <AdminTreatmentsClient />
    </div>
  );
}
