"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import MenuBar from "@/components/MenuBar";

type PatientType = "GENERAL" | "INFERTILITY";
type Gender = "MALE" | "FEMALE" | "OTHER" | "UNKNOWN";
type MaritalStatus = "SINGLE" | "MARRIED" | "DIVORCED" | "WIDOWED" | "OTHER";

export default function NewPatientPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [regnNo, setRegnNo] = useState("");
  const [type, setType] = useState<PatientType>("GENERAL");
  const [referrer, setReferrer] = useState("");
  const [name, setName] = useState("");
  const [spouseName, setSpouseName] = useState("");
  const [occupation, setOccupation] = useState("");
  const [dob, setDob] = useState("");
  const [age, setAge] = useState<number | "">("");

  // Function to calculate age from date of birth
  const calculateAge = (dateOfBirth: string) => {
    if (!dateOfBirth) return "";
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let calculatedAge = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      calculatedAge--;
    }
    
    return calculatedAge;
  };

  // Handle date of birth change
  const handleDobChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDob = e.target.value;
    setDob(newDob);
    
    // Auto-calculate age
    const calculatedAge = calculateAge(newDob);
    setAge(calculatedAge);
  };

  // Handle marital status change
  const handleMaritalStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as MaritalStatus;
    setMaritalStatus(newStatus);
    
    // Clear spouse name if not married or widowed
    if (newStatus !== "MARRIED" && newStatus !== "WIDOWED") {
      setSpouseName("");
    }
  };
  const [gender, setGender] = useState<Gender>("UNKNOWN");
  const [maritalStatus, setMaritalStatus] = useState<MaritalStatus | "">("");
  const [address, setAddress] = useState("");
  const [contact, setContact] = useState("");
  const [email, setEmail] = useState("");
  const [complaints, setComplaints] = useState("");
  const [onsetProgress, setOnsetProgress] = useState("");
  const [dietPreferences, setDietPreferences] = useState("");
  const [previousIllness, setPreviousIllness] = useState("");

  // Optional MedicalHistory
  const [mhDiseases, setMhDiseases] = useState("");
  const [mhBowels, setMhBowels] = useState("");
  const [mhSleep, setMhSleep] = useState("");
  const [mhAddiction, setMhAddiction] = useState("");
  const [mhAllergies, setMhAllergies] = useState("");
  const [mhHunger, setMhHunger] = useState("");
  const [mhUrine, setMhUrine] = useState("");
  const [mhNotes, setMhNotes] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient: {
            regnNo,
            type,
            referrer: referrer || null,
            name,
            spouseName: spouseName || null,
            occupation: occupation || null,
            dob: dob ? new Date(dob).toISOString() : null,
            age: age === "" ? null : Number(age),
            gender,
            maritalStatus: maritalStatus || null,
            address: address || null,
            contact: contact || null,
            email: email || null,
            complaints: complaints || null,
            onsetProgress: onsetProgress || null,
            dietPreferences: dietPreferences || null,
            previousIllness: previousIllness || null,
          },
          medicalHistory: {
            diseases: mhDiseases || null,
            bowels: mhBowels || null,
            sleep: mhSleep || null,
            addiction: mhAddiction || null,
            allergies: mhAllergies || null,
            hunger: mhHunger || null,
            urine: mhUrine || null,
            notes: mhNotes || null,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to create patient");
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
      <MenuBar userName="Doctor" />
      
      <main className="pt-8 px-4 sm:px-6 md:px-8">
        <div className="mx-auto max-w-5xl animate-fade-in-up">
          <div className="mb-4">
            <Link href="/doctor" className="inline-flex items-center text-emerald-200 hover:text-emerald-100 transition-colors">
              ← Back to Dashboard
            </Link>
          </div>
          <div className="rounded-2xl border border-emerald-400/20 bg-white/[0.04] backdrop-blur-sm p-5 sm:p-6 md:p-8 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <h1 className="text-2xl font-bold">New Patient</h1>
            <p className="mt-2 text-emerald-100/80 text-sm">Fill patient details as per clinical intake.</p>

            <form onSubmit={handleSubmit} className="mt-6 grid gap-6">
              <section className="grid md:grid-cols-3 gap-4">
                <div className="grid gap-2">
                  <label className="text-sm">Registration No. (auto)</label>
                  <input value={regnNo} onChange={(e) => setRegnNo(e.target.value)} placeholder="Leave blank to auto-generate" className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm">Patient Type</label>
                  <select value={type} onChange={(e) => setType(e.target.value as PatientType)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400">
                    <option value="GENERAL">General</option>
                    <option value="INFERTILITY">Infertility</option>
                  </select>
                </div>
                <div className="grid gap-2">
                  <label className="text-sm">Referrer</label>
                  <input value={referrer} onChange={(e) => setReferrer(e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" />
                </div>
              </section>

              <section className="grid md:grid-cols-3 gap-4">
                <div className="grid gap-2 md:col-span-2">
                  <label className="text-sm">Full Name</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} required className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm">Spouse Name</label>
                  <input 
                    value={spouseName} 
                    onChange={(e) => setSpouseName(e.target.value)} 
                    disabled={maritalStatus !== "MARRIED" && maritalStatus !== "WIDOWED"}
                    className={`h-11 rounded-md border border-emerald-400/20 px-3 outline-none focus:border-emerald-400 ${
                      maritalStatus === "MARRIED" || maritalStatus === "WIDOWED" 
                        ? "bg-black/30" 
                        : "bg-black/20 cursor-not-allowed opacity-70"
                    }`}
                    placeholder={maritalStatus === "MARRIED" || maritalStatus === "WIDOWED" ? "Enter spouse name" : "Select married/widowed status first"}
                  />
                </div>
              </section>

              <section className="grid md:grid-cols-4 gap-4">
                <div className="grid gap-2">
                  <label className="text-sm">Occupation</label>
                  <input value={occupation} onChange={(e) => setOccupation(e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm">Date of Birth</label>
                  <input type="date" value={dob} onChange={handleDobChange} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm">Age (auto-calculated)</label>
                  <input type="number" min={0} value={age} readOnly className="h-11 rounded-md bg-black/20 border border-emerald-400/20 px-3 outline-none cursor-not-allowed opacity-70" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm">Gender</label>
                  <select value={gender} onChange={(e) => setGender(e.target.value as Gender)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400">
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                    <option value="UNKNOWN">Prefer not to say</option>
                  </select>
                </div>
              </section>

              <section className="grid md:grid-cols-3 gap-4">
                <div className="grid gap-2">
                  <label className="text-sm">Marital Status</label>
                  <select value={maritalStatus as string} onChange={handleMaritalStatusChange} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400">
                    <option value="">Select</option>
                    <option value="SINGLE">Single</option>
                    <option value="MARRIED">Married</option>
                    <option value="DIVORCED">Divorced</option>
                    <option value="WIDOWED">Widowed</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div className="grid gap-2">
                  <label className="text-sm">Contact</label>
                  <input value={contact} onChange={(e) => setContact(e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm">Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" />
                </div>
              </section>

              <section className="grid gap-4">
                <div className="grid gap-2">
                  <label className="text-sm">Address</label>
                  <textarea value={address} onChange={(e) => setAddress(e.target.value)} className="min-h-24 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <label className="text-sm">Chief Complaints</label>
                    <textarea value={complaints} onChange={(e) => setComplaints(e.target.value)} className="min-h-24 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm">Onset / Progress</label>
                    <textarea value={onsetProgress} onChange={(e) => setOnsetProgress(e.target.value)} className="min-h-24 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <label className="text-sm">Diet Preferences</label>
                    <textarea value={dietPreferences} onChange={(e) => setDietPreferences(e.target.value)} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm">Previous Illness</label>
                    <textarea value={previousIllness} onChange={(e) => setPreviousIllness(e.target.value)} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" />
                  </div>
                </div>
              </section>

              <section className="grid gap-4">
                <h2 className="text-lg font-semibold">Medical History (optional)</h2>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="grid gap-2"><label className="text-sm">Diseases</label><input value={mhDiseases} onChange={(e) => setMhDiseases(e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                  <div className="grid gap-2"><label className="text-sm">Bowels</label><input value={mhBowels} onChange={(e) => setMhBowels(e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                  <div className="grid gap-2"><label className="text-sm">Sleep</label><input value={mhSleep} onChange={(e) => setMhSleep(e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                  <div className="grid gap-2"><label className="text-sm">Addiction</label><input value={mhAddiction} onChange={(e) => setMhAddiction(e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                  <div className="grid gap-2"><label className="text-sm">Allergies</label><input value={mhAllergies} onChange={(e) => setMhAllergies(e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                  <div className="grid gap-2"><label className="text-sm">Hunger</label><input value={mhHunger} onChange={(e) => setMhHunger(e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                  <div className="grid gap-2"><label className="text-sm">Urine</label><input value={mhUrine} onChange={(e) => setMhUrine(e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                  <div className="grid gap-2 md:col-span-3"><label className="text-sm">Notes</label><textarea value={mhNotes} onChange={(e) => setMhNotes(e.target.value)} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" /></div>
                </div>
              </section>

              <div>
                <button type="submit" disabled={loading} className="px-6 h-11 rounded-md bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-emerald-950 font-medium hover:brightness-110 disabled:opacity-60">
                  {loading ? "Saving..." : "Create patient"}
                </button>
                {error && <p className="mt-3 text-red-300 text-sm">{error}</p>}
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}


