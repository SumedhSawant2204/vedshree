"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

type PatientType = "GENERAL" | "INFERTILITY";
type Gender = "MALE" | "FEMALE" | "OTHER" | "UNKNOWN";
type MaritalStatus = "SINGLE" | "MARRIED" | "DIVORCED" | "WIDOWED" | "OTHER";

type PatientPayload = {
  regnNo?: string;
  type?: PatientType;
  referrer?: string;
  name?: string;
  spouseName?: string;
  occupation?: string;
  dob?: string;
  age?: number;
  gender?: Gender;
  maritalStatus?: MaritalStatus;
  address?: string;
  contact?: string;
  email?: string;
  complaints?: string;
  onsetProgress?: string;
  dietPreferences?: string;
  previousIllness?: string;
};

type MedicalHistoryPayload = {
  diseases?: string;
  bowels?: string;
  sleep?: string;
  addiction?: string;
  allergies?: string;
  hunger?: string;
  urine?: string;
  notes?: string;
};

export default function EditPatientPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const patientId = params?.id as string;

  const [loading, setLoading] = useState(false);
  const [prefillLoading, setPrefillLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [patient, setPatient] = useState<PatientPayload>({});
  const [medicalHistory, setMedicalHistory] = useState<MedicalHistoryPayload>({});

  useEffect(() => {
    let active = true;
    async function loadPatient() {
      if (!patientId) return;
      try {
        const res = await fetch(`/api/patients/${patientId}`);
        const data = await res.json();
        if (res.ok && data?.patient && active) {
          setPatient({
            regnNo: data.patient.regnNo ?? "",
            type: data.patient.type ?? "GENERAL",
            referrer: data.patient.referrer ?? "",
            name: data.patient.name ?? "",
            spouseName: data.patient.spouseName ?? "",
            occupation: data.patient.occupation ?? "",
            dob: data.patient.dob ? new Date(data.patient.dob).toISOString().split('T')[0] : "",
            age: data.patient.age ?? undefined,
            gender: data.patient.gender ?? "UNKNOWN",
            maritalStatus: data.patient.maritalStatus ?? "SINGLE",
            address: data.patient.address ?? "",
            contact: data.patient.contact ?? "",
            email: data.patient.email ?? "",
            complaints: data.patient.complaints ?? "",
            onsetProgress: data.patient.onsetProgress ?? "",
            dietPreferences: data.patient.dietPreferences ?? "",
            previousIllness: data.patient.previousIllness ?? "",
          });
        }
        if (data?.medicalHistory && active) {
          setMedicalHistory({
            diseases: data.medicalHistory.diseases ?? "",
            bowels: data.medicalHistory.bowels ?? "",
            sleep: data.medicalHistory.sleep ?? "",
            addiction: data.medicalHistory.addiction ?? "",
            allergies: data.medicalHistory.allergies ?? "",
            hunger: data.medicalHistory.hunger ?? "",
            urine: data.medicalHistory.urine ?? "",
            notes: data.medicalHistory.notes ?? "",
          });
        }
      } catch {}
      finally {
        if (active) setPrefillLoading(false);
      }
    }
    loadPatient();
    return () => { active = false };
  }, [patientId]);

  function updatePatient<K extends keyof PatientPayload>(key: K, value: PatientPayload[K]) {
    setPatient(prev => ({ ...prev, [key]: value }));
  }

  function updateMedicalHistory<K extends keyof MedicalHistoryPayload>(key: K, value: MedicalHistoryPayload[K]) {
    setMedicalHistory(prev => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!patientId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/patients/${patientId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patient, medicalHistory }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to update patient");
      router.push("/doctor");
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
          <Link href="/doctor" className="text-lg font-semibold tracking-wide">Vedshree</Link>
          <div className="text-sm text-emerald-200/80">Edit Patient</div>
        </nav>
      </header>

      <main className="pt-24 px-4 sm:px-6 md:px-8 pb-16">
        <div className="mx-auto max-w-5xl animate-fade-in-up">
          <div className="mb-6">
            <Link href="/doctor" className="text-emerald-300 hover:underline">← Back to dashboard</Link>
          </div>

          <div className="bg-emerald-900/30 border border-emerald-400/20 rounded-xl p-5 sm:p-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <h1 className="text-2xl font-semibold mb-1">Edit Patient</h1>
            <p className="text-emerald-200/80 mb-6">Update patient information and medical history.</p>

            {prefillLoading ? (
              <div className="text-emerald-200/80">Loading patient data...</div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8">
                <section>
                  <h2 className="text-lg font-medium mb-4">Basic Information</h2>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <label className="text-sm">Registration Number</label>
                      <input value={patient.regnNo ?? ""} onChange={(e) => updatePatient("regnNo", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm">Patient Type</label>
                      <select value={patient.type ?? "GENERAL"} onChange={(e) => updatePatient("type", e.target.value as PatientType)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400">
                        <option value="GENERAL">General</option>
                        <option value="INFERTILITY">Infertility</option>
                      </select>
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm">Name</label>
                      <input value={patient.name ?? ""} onChange={(e) => updatePatient("name", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm">Spouse Name</label>
                      <input value={patient.spouseName ?? ""} onChange={(e) => updatePatient("spouseName", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm">Occupation</label>
                      <input value={patient.occupation ?? ""} onChange={(e) => updatePatient("occupation", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm">Date of Birth</label>
                      <input type="date" value={patient.dob ?? ""} onChange={(e) => updatePatient("dob", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm">Age</label>
                      <input type="number" value={patient.age ?? ""} onChange={(e) => updatePatient("age", e.target.value === "" ? undefined : Number(e.target.value))} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm">Gender</label>
                      <select value={patient.gender ?? "UNKNOWN"} onChange={(e) => updatePatient("gender", e.target.value as Gender)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400">
                        <option value="UNKNOWN">Unknown</option>
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm">Marital Status</label>
                      <select value={patient.maritalStatus ?? "SINGLE"} onChange={(e) => updatePatient("maritalStatus", e.target.value as MaritalStatus)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400">
                        <option value="SINGLE">Single</option>
                        <option value="MARRIED">Married</option>
                        <option value="DIVORCED">Divorced</option>
                        <option value="WIDOWED">Widowed</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm">Address</label>
                      <textarea value={patient.address ?? ""} onChange={(e) => updatePatient("address", e.target.value)} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm">Contact</label>
                      <input value={patient.contact ?? ""} onChange={(e) => updatePatient("contact", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm">Email</label>
                      <input type="email" value={patient.email ?? ""} onChange={(e) => updatePatient("email", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm">Referrer</label>
                      <input value={patient.referrer ?? ""} onChange={(e) => updatePatient("referrer", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" />
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-medium mb-4">Clinical Information</h2>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="grid gap-2 md:col-span-2">
                      <label className="text-sm">Chief Complaints</label>
                      <textarea value={patient.complaints ?? ""} onChange={(e) => updatePatient("complaints", e.target.value)} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" />
                    </div>
                    <div className="grid gap-2 md:col-span-2">
                      <label className="text-sm">Onset & Progress</label>
                      <textarea value={patient.onsetProgress ?? ""} onChange={(e) => updatePatient("onsetProgress", e.target.value)} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm">Diet Preferences</label>
                      <textarea value={patient.dietPreferences ?? ""} onChange={(e) => updatePatient("dietPreferences", e.target.value)} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm">Previous Illness</label>
                      <textarea value={patient.previousIllness ?? ""} onChange={(e) => updatePatient("previousIllness", e.target.value)} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" />
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-medium mb-4">Medical History</h2>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="grid gap-2"><label className="text-sm">Diseases</label><input value={medicalHistory.diseases ?? ""} onChange={(e) => updateMedicalHistory("diseases", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">Bowels</label><input value={medicalHistory.bowels ?? ""} onChange={(e) => updateMedicalHistory("bowels", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">Sleep</label><input value={medicalHistory.sleep ?? ""} onChange={(e) => updateMedicalHistory("sleep", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">Addiction</label><input value={medicalHistory.addiction ?? ""} onChange={(e) => updateMedicalHistory("addiction", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">Allergies</label><input value={medicalHistory.allergies ?? ""} onChange={(e) => updateMedicalHistory("allergies", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">Hunger</label><input value={medicalHistory.hunger ?? ""} onChange={(e) => updateMedicalHistory("hunger", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">Urine</label><input value={medicalHistory.urine ?? ""} onChange={(e) => updateMedicalHistory("urine", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2 md:col-span-3"><label className="text-sm">Notes</label><textarea value={medicalHistory.notes ?? ""} onChange={(e) => updateMedicalHistory("notes", e.target.value)} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" /></div>
                  </div>
                </section>

                <div>
                  <button type="submit" disabled={loading} className="px-6 h-11 rounded-md bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-emerald-950 font-medium hover:brightness-110 disabled:opacity-60">
                    {loading ? "Updating..." : "Update patient"}
                  </button>
                  {error && <p className="mt-3 text-red-300 text-sm">{error}</p>}
                </div>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
