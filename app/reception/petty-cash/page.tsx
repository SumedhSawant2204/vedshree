import { getSessionUser } from "@/app/lib/auth";
import Link from "next/link";
import ReceptionMenuBar from "@/components/ReceptionMenuBar";
import ReceptionPettyCashClient from "./client";

export default async function ReceptionPettyCashPage() {
  const user = await getSessionUser();
  if (!user || user.role !== "RECEPTION") {
    return (
      <div className="min-h-screen flex items-center justify-center text-center p-6">
        <div>
          <p className="text-lg">
            You are not authorized. Please log in as Reception.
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
      <ReceptionMenuBar userName={user.name} />
      <main className="p-4 sm:p-6 md:p-8">
        <div className="mx-auto max-w-7xl">
          <ReceptionPettyCashClient userName={user.name} />
        </div>
      </main>
    </div>
  );
}
