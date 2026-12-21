"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import MedicineSelectionModal, { SelectedMedicine } from "@/components/MedicineSelectionModal";
import DietSelectionModal, { DietData } from "@/components/DietSelectionModal";
import TreatmentSelectionModal, { TreatmentData } from "@/components/TreatmentSelectionModal";
import { Pill, Utensils } from "lucide-react";
import { formatMedicineDisplayName } from "@/app/lib/medicine";

type CaseStudyPayload = {
  complaints?: string;
  onsetProgress?: string;
  knownDiseases?: string;
  knownAllergies?: string;
  bowels?: string;
  hunger?: string;
  sleep?: string;
  urine?: string;
  addiction?: string;
  historyRaw?: string;
  dietDetails?: string;
  previousIllness?: string;
  familyHistory?: string;
  menstrualHistory?: string;
  obstetricHistory?: string;
  reports?: string;
  diagnosis?: string;
  treatmentPlan?: string;
  selectedDietPlan?: string;
  medicinesSummary?: string;
  medicinesDetails?: any; // New field for structured data
  panchakarmaDetails?: any;
  investigationText?: string;
  investigationFile?: string | null;
};

const PROCNAMES = [
  "Virechan", "Vaman", "Basti - DM", "Pindswed", "Nasya", "Shirodhara",
  "Udvartan", "Raktamokshan", "Uttarbasti", "Avgah Swed", "Karna Purana",
  "Basti - Vrushya", "Basti - Bruhan", "Basti - TKB", "Basti - Vaitaran",
  "Basti - Lekhan", "Prushta Basti", "Hrid Basti", "Manya Basti",
  "Kati Basti", "Janu Basti", "Netra Tarpana"
];

type TreatmentSessionItem = {
  name: string;
  selected: boolean;
  sessions: number;
};

type GeneralExamPayload = {
  heightCm?: number;
  weightKg?: number;
  pulse?: string;
  bp?: string;
  pallor?: boolean;
  tongue?: string;
  icterus?: boolean;
  edema?: boolean;
  temp?: number;
  prakruti?: string;
  dhatu?: string;
  guna?: string;
  notes?: string;
};

type SystemicExamPayload = {
  rs?: string;
  csv?: string;
  pa?: string;
  cns?: string;
  ent?: string;
  psy?: string;
  localExam?: string;
  currentMeds?: string;
  diagnosis?: string;
  investigationAdvised?: string;
};

export default function CaseStudyFormPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const patientId = params?.id as string;

  const [loading, setLoading] = useState(false);
  const [prefillLoading, setPrefillLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<CaseStudyPayload>({});
  const [general, setGeneral] = useState<GeneralExamPayload>({});
  const [systemic, setSystemic] = useState<SystemicExamPayload>({});
  const [isExisting, setIsExisting] = useState(false);
  const [isMedicineModalOpen, setIsMedicineModalOpen] = useState(false);
  const [isDietModalOpen, setIsDietModalOpen] = useState(false);
  const [isTreatmentModalOpen, setIsTreatmentModalOpen] = useState(false);
  const [investigationMode, setInvestigationMode] = useState<'text' | 'file'>('text');

  const [selectedMedicines, setSelectedMedicines] = useState<SelectedMedicine[]>([]);

  useEffect(() => {
    let active = true;
    async function loadExisting() {
      if (!patientId) return;
      try {
        const res = await fetch(`/api/patients/${patientId}/case-study`);
        const data = await res.json();
        if (res.ok && active) {
          const ph = data?.patientHistory ?? null;
          if (data?.caseStudy) {
            const cs = data.caseStudy;
            setIsExisting(true);
            setForm({
              complaints: cs.complaints ?? "",
              onsetProgress: cs.onsetProgress ?? "",
              knownDiseases: cs.knownDiseases ?? ph?.diseases ?? "",
              knownAllergies: cs.knownAllergies ?? ph?.allergies ?? "",
              bowels: cs.bowels ?? ph?.bowels ?? "",
              hunger: cs.hunger ?? ph?.hunger ?? "",
              sleep: cs.sleep ?? ph?.sleep ?? "",
              urine: cs.urine ?? ph?.urine ?? "",
              addiction: cs.addiction ?? ph?.addiction ?? "",
              historyRaw: cs.historyRaw ?? "",
              dietDetails: cs.dietDetails ?? "",
              previousIllness: cs.previousIllness ?? "",
              familyHistory: cs.familyHistory ?? "",
              menstrualHistory: cs.menstrualHistory ?? "",
              obstetricHistory: cs.obstetricHistory ?? "",
              reports: cs.reports ?? "",
              diagnosis: cs.diagnosis ?? "",
              treatmentPlan: cs.treatmentPlan ?? "",
              selectedDietPlan: cs.selectedDietPlan ?? "",
              medicinesSummary: cs.medicinesSummary ?? "",
              medicinesDetails: cs.medicinesDetails ?? [], // Load structured data
              panchakarmaDetails: cs.panchakarmaDetails ?? [],
              investigationText: cs.investigationText ?? "",
              investigationFile: cs.investigationFile ?? null,
            });

            if (cs.investigationFile && !cs.investigationText) {
              setInvestigationMode('file');
            }

            // Hydrate selected medicines from stored details if available
            if (cs.medicinesDetails && Array.isArray(cs.medicinesDetails)) {
              setSelectedMedicines(cs.medicinesDetails);
            }

            if (cs.generalExam) {
              setGeneral({
                heightCm: cs.generalExam.heightCm ?? undefined,
                weightKg: cs.generalExam.weightKg ?? undefined,
                pulse: cs.generalExam.pulse ?? "",
                bp: cs.generalExam.bp ?? "",
                pallor: cs.generalExam.pallor ?? undefined,
                tongue: cs.generalExam.tongue ?? "",
                icterus: cs.generalExam.icterus ?? undefined,
                edema: cs.generalExam.edema ?? undefined,
                temp: cs.generalExam.temp ?? undefined,
                prakruti: cs.generalExam.prakruti ?? "",
                dhatu: cs.generalExam.dhatu ?? "",
                guna: cs.generalExam.guna ?? "",
                notes: cs.generalExam.notes ?? "",
              });
            }
            if (cs.systemicExam) {
              setSystemic({
                rs: cs.systemicExam.rs ?? "",
                csv: cs.systemicExam.csv ?? "",
                pa: cs.systemicExam.pa ?? "",
                cns: cs.systemicExam.cns ?? "",
                ent: cs.systemicExam.ent ?? "",
                psy: cs.systemicExam.psy ?? "",
                localExam: cs.systemicExam.localExam ?? "",
                currentMeds: cs.systemicExam.currentMeds ?? "",
                diagnosis: cs.systemicExam.diagnosis ?? "",
                investigationAdvised: cs.systemicExam.investigationAdvised ?? "",
              });
            }
          } else if (ph) {
            setForm(prev => ({
              ...prev,
              knownDiseases: ph.diseases ?? "",
              knownAllergies: ph.allergies ?? "",
              bowels: ph.bowels ?? "",
              hunger: ph.hunger ?? "",
              sleep: ph.sleep ?? "",
              urine: ph.urine ?? "",
              addiction: ph.addiction ?? "",
            }));
          }
        }
      } catch { }
      finally {
        if (active) setPrefillLoading(false);
      }
    }
    loadExisting();
    return () => { active = false };
  }, [patientId]);

  function update<K extends keyof CaseStudyPayload>(key: K, value: CaseStudyPayload[K]) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  const handleMedicineSelect = (medicines: SelectedMedicine[]) => {
    setSelectedMedicines(medicines);

    // Create a formatted summary string from selected medicines
    const summary = medicines
      .map((med) => {
        let line = formatMedicineDisplayName(med.name);
        if (med.dosage) {
          const d = med.dosage;
          line += ` (${d.morning}-${d.afternoon}-${d.evening} ${d.unit} for ${d.days} days)`;
        } else if (med.codeName) {
          line += ` (${med.codeName})`;
        }
        return line;
      })
      .join("\n");

    // Update summary string AND structured details
    setForm(prev => ({
      ...prev,
      medicinesSummary: summary || "",
      medicinesDetails: medicines
    }));
  };

  const handleDietSelect = (diet: DietData) => {
    let details = `Diet: ${diet.title}\n`;
    if (diet.condition) details += `Condition: ${diet.condition}\n`;
    if (diet.type) details += `Type: ${diet.type}\n`;

    // Add instructions
    if (diet.instructions && Array.isArray(diet.instructions) && diet.instructions.length > 0) {
      details += `\nInstructions:\n${diet.instructions.map(i => `- ${i}`).join('\n')}\n`;
    }

    // Add categories
    if (diet.categories && Array.isArray(diet.categories)) {
      details += `\nCategories:\n`;
      diet.categories.forEach(cat => {
        details += `${cat.name}: ${cat.items.join(', ')}\n`;
      });
    }

    // Save selected diet plan into Clinical Summary field without overwriting History & Lifestyle plain text diet
    update("selectedDietPlan", details);
  };

  const handleTreatmentSelect = (t: TreatmentData) => {
    let details = `Treatment: ${t.title}\n`;
    if (t.code) details += `Code: ${t.code}\n`;
    if (t.durationDays) details += `Duration: ${t.durationDays} Days\n`;
    if (t.price) details += `Price: ₹${t.price}\n`;
    if (t.description) details += `\nDescription:\n${t.description}`;

    // We replace content for now, simpler
    update("treatmentPlan", details);
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!patientId) return;
    setLoading(true);
    setError(null);
    try {
      const method = isExisting ? "PUT" : "POST";
      const res = await fetch(`/api/patients/${patientId}/case-study`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caseStudy: form, generalExam: general, systemicExam: systemic }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || `Failed to ${isExisting ? 'update' : 'save'} case study`);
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
          <div className="text-sm text-emerald-200/80">Case Study</div>
        </nav>
      </header>

      <main className="pt-24 px-4 sm:px-6 md:px-8 pb-16">
        <div className="mx-auto max-w-5xl animate-fade-in-up">
          <div className="mb-6">
            <Link href="/doctor" className="text-emerald-300 hover:underline">← Back to dashboard</Link>
          </div>

          <div className="bg-emerald-900/30 border border-emerald-400/20 rounded-xl p-5 sm:p-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <h1 className="text-2xl font-semibold mb-1">Patient Case Study</h1>
            <p className="text-emerald-200/80 mb-6">Fill the comprehensive intake and clinical details.</p>

            {prefillLoading ? (
              <div className="text-emerald-200/80">Loading...</div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8">
                <section>
                  <h2 className="text-lg font-medium mb-4">Onset &amp; Progress</h2>
                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <label className="text-sm">Chief Complaints</label>
                      <textarea value={form.complaints ?? ""} onChange={(e) => update("complaints", e.target.value)} className="min-h-24 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm">Onset &amp; Progress</label>
                      <textarea value={form.onsetProgress ?? ""} onChange={(e) => update("onsetProgress", e.target.value)} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" />
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-medium mb-4">History and Lifestyle</h2>
                  <div className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <label className="text-sm">Known Diseases</label>
                        <input type="text" value={form.knownDiseases ?? ""} onChange={(e) => update("knownDiseases", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" placeholder="Enter known diseases" />
                      </div>
                      <div className="grid gap-2">
                        <label className="text-sm">Known Allergies</label>
                        <input type="text" value={form.knownAllergies ?? ""} onChange={(e) => update("knownAllergies", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" placeholder="Enter known allergies" />
                      </div>
                      <div className="grid gap-2">
                        <label className="text-sm">Bowels</label>
                        <input type="text" value={form.bowels ?? ""} onChange={(e) => update("bowels", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" placeholder="Enter bowel habits" />
                      </div>
                      <div className="grid gap-2">
                        <label className="text-sm">Hunger</label>
                        <input type="text" value={form.hunger ?? ""} onChange={(e) => update("hunger", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" placeholder="Enter appetite/hunger pattern" />
                      </div>
                      <div className="grid gap-2">
                        <label className="text-sm">Sleep</label>
                        <input type="text" value={form.sleep ?? ""} onChange={(e) => update("sleep", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" placeholder="Enter sleep pattern/issues" />
                      </div>
                      <div className="grid gap-2">
                        <label className="text-sm">Urine</label>
                        <input type="text" value={form.urine ?? ""} onChange={(e) => update("urine", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" placeholder="Enter urinary habits/issues" />
                      </div>
                      <div className="grid gap-2">
                        <label className="text-sm">Addiction</label>
                        <input type="text" value={form.addiction ?? ""} onChange={(e) => update("addiction", e.target.value)} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" placeholder="e.g., smoking, alcohol, none" />
                      </div>
                    </div>

                    <div className="grid gap-4 pt-2">
                      <div className="grid gap-2">
                        <label className="text-sm">Diet</label>
                        <textarea
                          value={form.dietDetails ?? ""}
                          onChange={(e) => update("dietDetails", e.target.value)}
                          className="min-h-20 w-full rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400"
                          placeholder="Enter patient diet and lifestyle notes..."
                        />
                      </div>
                      <div className="grid gap-2">
                        <label className="text-sm">Previous Illness / Accident / Surgeries</label>
                        <textarea value={form.previousIllness ?? ""} onChange={(e) => update("previousIllness", e.target.value)} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" placeholder="Enter previous illness, accidents, or surgeries" />
                      </div>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="grid gap-2 md:col-span-2">
                          <label className="text-sm">Family History</label>
                          <textarea value={form.familyHistory ?? ""} onChange={(e) => update("familyHistory", e.target.value)} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" placeholder="Enter family history" />
                        </div>
                        <div className="grid gap-2">
                          <label className="text-sm">Menstrual History</label>
                          <textarea value={form.menstrualHistory ?? ""} onChange={(e) => update("menstrualHistory", e.target.value)} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" placeholder="Enter menstrual history" />
                        </div>
                        <div className="grid gap-2">
                          <label className="text-sm">Obstetric History</label>
                          <textarea value={form.obstetricHistory ?? ""} onChange={(e) => update("obstetricHistory", e.target.value)} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" placeholder="Enter obstetric history" />
                        </div>
                      </div>
                      <div className="grid gap-2">
                        <label className="text-sm">Additional History Notes (free text or JSON)</label>
                        <textarea value={form.historyRaw ?? ""} onChange={(e) => update("historyRaw", e.target.value)} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" />
                      </div>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-medium mb-4">General Examination</h2>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="grid gap-2"><label className="text-sm">Height (cm)</label><input type="number" value={general.heightCm ?? ""} onChange={(e) => setGeneral({ ...general, heightCm: e.target.value === "" ? undefined : Number(e.target.value) })} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">Weight (kg)</label><input type="number" value={general.weightKg ?? ""} onChange={(e) => setGeneral({ ...general, weightKg: e.target.value === "" ? undefined : Number(e.target.value) })} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">Pulse</label><input value={general.pulse ?? ""} onChange={(e) => setGeneral({ ...general, pulse: e.target.value })} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">BP</label><input value={general.bp ?? ""} onChange={(e) => setGeneral({ ...general, bp: e.target.value })} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">Pallor</label><select value={general.pallor === undefined ? "" : general.pallor ? "yes" : "no"} onChange={(e) => setGeneral({ ...general, pallor: e.target.value === "" ? undefined : e.target.value === "yes" })} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400"><option value="">Unknown</option><option value="yes">Yes</option><option value="no">No</option></select></div>
                    <div className="grid gap-2"><label className="text-sm">Tongue</label><input value={general.tongue ?? ""} onChange={(e) => setGeneral({ ...general, tongue: e.target.value })} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">Icterus</label><select value={general.icterus === undefined ? "" : general.icterus ? "yes" : "no"} onChange={(e) => setGeneral({ ...general, icterus: e.target.value === "" ? undefined : e.target.value === "yes" })} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400"><option value="">Unknown</option><option value="yes">Yes</option><option value="no">No</option></select></div>
                    <div className="grid gap-2"><label className="text-sm">Edema</label><select value={general.edema === undefined ? "" : general.edema ? "yes" : "no"} onChange={(e) => setGeneral({ ...general, edema: e.target.value === "" ? undefined : e.target.value === "yes" })} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400"><option value="">Unknown</option><option value="yes">Yes</option><option value="no">No</option></select></div>
                    <div className="grid gap-2"><label className="text-sm">Temperature (°C)</label><input type="number" value={general.temp ?? ""} onChange={(e) => setGeneral({ ...general, temp: e.target.value === "" ? undefined : Number(e.target.value) })} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">Prakruti</label><input value={general.prakruti ?? ""} onChange={(e) => setGeneral({ ...general, prakruti: e.target.value })} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">Dhatu</label><input value={general.dhatu ?? ""} onChange={(e) => setGeneral({ ...general, dhatu: e.target.value })} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">Guna</label><input value={general.guna ?? ""} onChange={(e) => setGeneral({ ...general, guna: e.target.value })} className="h-11 rounded-md bg-black/30 border border-emerald-400/20 px-3 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2 md:col-span-3"><label className="text-sm">Notes</label><textarea value={general.notes ?? ""} onChange={(e) => setGeneral({ ...general, notes: e.target.value })} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" />
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-medium mb-4">Systemic Examination</h2>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="grid gap-2"><label className="text-sm">Respiratory (RS)</label><textarea value={systemic.rs ?? ""} onChange={(e) => setSystemic({ ...systemic, rs: e.target.value })} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">Cardio (CSV)</label><textarea value={systemic.csv ?? ""} onChange={(e) => setSystemic({ ...systemic, csv: e.target.value })} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">Per Abdomen (PA)</label><textarea value={systemic.pa ?? ""} onChange={(e) => setSystemic({ ...systemic, pa: e.target.value })} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">CNS</label><textarea value={systemic.cns ?? ""} onChange={(e) => setSystemic({ ...systemic, cns: e.target.value })} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">ENT</label><textarea value={systemic.ent ?? ""} onChange={(e) => setSystemic({ ...systemic, ent: e.target.value })} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">Psychiatric</label><textarea value={systemic.psy ?? ""} onChange={(e) => setSystemic({ ...systemic, psy: e.target.value })} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2 md:col-span-2"><label className="text-sm">Local Examination</label><textarea value={systemic.localExam ?? ""} onChange={(e) => setSystemic({ ...systemic, localExam: e.target.value })} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">Current Medicines</label><textarea value={systemic.currentMeds ?? ""} onChange={(e) => setSystemic({ ...systemic, currentMeds: e.target.value })} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2"><label className="text-sm">Diagnosis (Systemic)</label><textarea value={systemic.diagnosis ?? ""} onChange={(e) => setSystemic({ ...systemic, diagnosis: e.target.value })} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" /></div>
                    <div className="grid gap-2 md:col-span-2"><label className="text-sm">Investigation Advised</label><textarea value={systemic.investigationAdvised ?? ""} onChange={(e) => setSystemic({ ...systemic, investigationAdvised: e.target.value })} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" placeholder="Enter advised investigations..." /></div>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-medium mb-4">Investigation</h2>
                  <div className="bg-emerald-900/20 rounded-lg p-4 border border-emerald-400/10">
                    {/* Toggle */}
                    <div className="flex justify-center mb-6">
                      <div className="bg-black/40 p-1 rounded-lg inline-flex">
                        <button
                          type="button"
                          onClick={() => setInvestigationMode('text')}
                          className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${investigationMode === 'text'
                            ? 'bg-emerald-600 text-white shadow-lg'
                            : 'text-emerald-400 hover:text-emerald-200'
                            }`}
                        >
                          Text Input
                        </button>
                        <button
                          type="button"
                          onClick={() => setInvestigationMode('file')}
                          className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${investigationMode === 'file'
                            ? 'bg-emerald-600 text-white shadow-lg'
                            : 'text-emerald-400 hover:text-emerald-200'
                            }`}
                        >
                          Upload File
                        </button>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="min-h-[120px]">
                      {investigationMode === 'text' ? (
                        <div className="grid gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                          <label className="text-sm">Investigation Details</label>
                          <textarea
                            value={form.investigationText ?? ""}
                            onChange={(e) => update("investigationText", e.target.value)}
                            className="min-h-32 w-full rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400"
                            placeholder="Enter detailed investigation notes here..."
                          />
                        </div>
                      ) : (
                        <div className="grid gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                          <label className="text-sm">Upload Report (Max 1MB)</label>
                          <div className="flex flex-col gap-4 items-center justify-center border-2 border-dashed border-emerald-400/30 rounded-lg p-8 hover:bg-emerald-900/10 transition-colors">
                            <input
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png"
                              id="investigation-upload"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;

                                if (file.size > 1024 * 1024) {
                                  alert("File size exceeds 1MB");
                                  e.target.value = "";
                                  return;
                                }

                                const formData = new FormData();
                                formData.append("file", file);

                                try {
                                  const res = await fetch("/api/upload", {
                                    method: "POST",
                                    body: formData
                                  });

                                  if (!res.ok) {
                                    const err = await res.json();
                                    throw new Error(err.error || "Upload failed");
                                  }

                                  const data = await res.json();
                                  update("investigationFile", data.url);
                                } catch (err: any) {
                                  alert(`Upload failed: ${err.message}`);
                                  e.target.value = "";
                                }
                              }}
                            />
                            <label
                              htmlFor="investigation-upload"
                              className="cursor-pointer flex flex-col items-center gap-2 text-emerald-400 hover:text-emerald-300"
                            >
                              <div className="p-4 bg-emerald-500/10 rounded-full">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" /></svg>
                              </div>
                              <span className="font-medium">Click to upload or drag and drop</span>
                              <span className="text-xs text-emerald-500/60">PDF, JPG, PNG up to 1MB</span>
                            </label>

                            {form.investigationFile && (
                              <div className="flex items-center gap-3 bg-emerald-900/40 px-4 py-2 rounded-md border border-emerald-500/30 mt-2">
                                <span className="text-sm truncate max-w-[200px] text-emerald-100">File Uploaded</span>
                                <a href={form.investigationFile} target="_blank" rel="noopener noreferrer" className="text-xs text-emerald-400 hover:underline">View</a>
                                <button type="button" onClick={() => update("investigationFile", null)} className="text-red-400 hover:text-red-300 p-1">
                                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-medium mb-4">Clinical Summary</h2>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <label className="text-sm">Reports (JSON/URLs/summary)</label>
                      <textarea value={form.reports ?? ""} onChange={(e) => update("reports", e.target.value)} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm">Diagnosis</label>
                      <textarea value={form.diagnosis ?? ""} onChange={(e) => update("diagnosis", e.target.value)} className="min-h-20 rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 outline-none focus:border-emerald-400" />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm">Treatment Plan</label>
                      <div className="relative">
                        <textarea
                          value={form.treatmentPlan ?? ""}
                          onChange={(e) => update("treatmentPlan", e.target.value)}
                          onClick={() => setIsTreatmentModalOpen(true)}
                          className="min-h-20 w-full rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 pr-10 outline-none focus:border-emerald-400 cursor-pointer hover:bg-black/40 transition-colors"
                          placeholder="Click to select a treatment plan..."
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsTreatmentModalOpen(true);
                          }}
                          className="absolute right-2 top-2 p-2 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 rounded transition-colors"
                          title="Select Treatment"
                        >
                          <Utensils className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm">Medicines Summary</label>
                      <div className="relative">
                        <textarea
                          value={form.medicinesSummary ?? ""}
                          onChange={(e) => update("medicinesSummary", e.target.value)}
                          className="min-h-20 w-full rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 pr-10 outline-none focus:border-emerald-400"
                          placeholder="Click the pill icon to select medicines..."
                        />
                        <button
                          type="button"
                          onClick={() => setIsMedicineModalOpen(true)}
                          className="absolute right-2 top-2 p-2 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 rounded transition-colors"
                          title="Select medicines"
                        >
                          <Pill className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    <div className="grid gap-2 md:col-span-2">
                      <label className="text-sm">Diet Plan</label>
                      <div className="relative">
                        <textarea
                          value={form.selectedDietPlan ?? ""}
                          onChange={(e) => update("selectedDietPlan", e.target.value)}
                          onClick={() => setIsDietModalOpen(true)}
                          className="min-h-20 w-full rounded-md bg-black/30 border border-emerald-400/20 px-3 py-2 pr-10 outline-none focus:border-emerald-400 cursor-pointer hover:bg-black/40 transition-colors"
                          placeholder="Click to select a diet plan..."
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsDietModalOpen(true);
                          }}
                          className="absolute right-2 top-2 p-2 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 rounded transition-colors"
                          title="Select Diet"
                        >
                          <Utensils className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-medium mb-4">Treatment Per Day Plan</h2>
                  <div className="grid gap-2">
                    <TreatmentPerDayGrid
                      value={form.panchakarmaDetails}
                      onChange={(val) => update("panchakarmaDetails", val)}
                    />
                  </div>
                </section>

                <div>
                  <button type="submit" disabled={loading} className="px-6 h-11 rounded-md bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-emerald-950 font-medium hover:brightness-110 disabled:opacity-60">
                    {loading ? (isExisting ? "Updating..." : "Saving...") : (isExisting ? "Update case study" : "Save case study")}
                  </button>
                  {error && <p className="mt-3 text-red-300 text-sm">{error}</p>}
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      {/* Medicine Selection Modal */}
      <MedicineSelectionModal
        isOpen={isMedicineModalOpen}
        onClose={() => setIsMedicineModalOpen(false)}
        onSelect={handleMedicineSelect}
        selectedMedicines={selectedMedicines}
      />

      {/* Diet Selection Modal */}
      <DietSelectionModal
        isOpen={isDietModalOpen}
        onClose={() => setIsDietModalOpen(false)}
        onSelect={handleDietSelect}
      />

      {/* Treatment Selection Modal */}
      <TreatmentSelectionModal
        isOpen={isTreatmentModalOpen}
        onClose={() => setIsTreatmentModalOpen(false)}
        onSelect={handleTreatmentSelect}
      />
    </div>
  );
}

function TreatmentPerDayGrid({ value, onChange }: { value: any, onChange: (val: any) => void }) {
  const [items, setItems] = useState<TreatmentSessionItem[]>([]);

  useEffect(() => {
    let current: TreatmentSessionItem[] = [];

    // safe parsing/migration of existing data
    if (Array.isArray(value)) {
      current = value.map((i: any) => ({
        name: i.name || "",
        selected: i.selected ?? (i.pk1 || i.pk2 || i.pk3 || false), // migrate old bools if needed
        sessions: i.sessions ?? 1
      }));
    }

    const lookup = new Map<string, TreatmentSessionItem>();
    current.forEach(i => {
      if (i && i.name) lookup.set(i.name, i);
    });

    const fullList: TreatmentSessionItem[] = PROCNAMES.map(name => {
      const existing = lookup.get(name);
      return {
        name,
        selected: existing?.selected || false,
        sessions: existing?.sessions || 1
      };
    });

    setItems(fullList);
  }, [value]);

  const toggle = (idx: number) => {
    const newItems = [...items];
    newItems[idx] = { ...newItems[idx], selected: !newItems[idx].selected };
    setItems(newItems);
    onChange(newItems);
  };

  const updateSessions = (idx: number, sessions: number) => {
    const newItems = [...items];
    newItems[idx] = { ...newItems[idx], sessions: Math.max(1, sessions) };
    setItems(newItems);
    onChange(newItems);
  };

  return (
    <div className="grid grid-cols-1 width-full md:grid-cols-2 gap-4">
      {items.map((item, idx) => (
        <div
          key={item.name}
          onClick={() => toggle(idx)}
          className={`
            relative rounded-xl border-2 cursor-pointer transition-all duration-200 group overflow-hidden
            flex items-center justify-between p-4 min-h-[80px]
            ${item.selected
              ? "bg-emerald-900/40 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.15)]"
              : "bg-black/20 border-emerald-500/10 hover:border-emerald-500/30 hover:bg-emerald-500/5"
            }
          `}
        >
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className={`
              flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center border-2 transition-colors
              ${item.selected
                ? "bg-emerald-500 border-emerald-500 text-black shadow-sm"
                : "border-emerald-500/30 group-hover:border-emerald-500/50 bg-emerald-950/30"
              }
            `}>
              {item.selected && (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><polyline points="20 6 9 17 4 12" /></svg>
              )}
            </div>
            <span className={`font-semibold text-lg truncate pr-2 ${item.selected ? "text-white" : "text-emerald-100/70 group-hover:text-emerald-100"}`}>
              {item.name}
            </span>
          </div>

          {item.selected && (
            <div
              className="flex items-center gap-3 pl-4 border-l border-emerald-500/20 ml-2 animate-in fade-in slide-in-from-right-4 duration-300"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col items-end gap-1">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-emerald-400/80">Sessions</span>
                <div className="flex items-center gap-1 bg-black/60 rounded-lg p-1 border border-emerald-500/30 shadow-inner">
                  <button
                    type="button"
                    onClick={() => updateSessions(idx, item.sessions - 1)}
                    className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 transition-colors active:scale-95"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /></svg>
                  </button>
                  <div className="w-10 text-center text-lg font-bold text-white tabular-nums">
                    {item.sessions}
                  </div>
                  <button
                    type="button"
                    onClick={() => updateSessions(idx, item.sessions + 1)}
                    className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 transition-colors active:scale-95"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}



