import { NextResponse } from "next/server";
import { PrismaClient, Prisma } from "@/app/generated/prisma";
import { getSessionUser } from "@/app/lib/auth";

export const runtime = "nodejs";

const prisma = new PrismaClient();

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || (user.role !== "EMPLOYEE" && user.role !== "ADMIN" && user.role !== "RECEPTION")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: patientId } = await params;
    if (!patientId) return NextResponse.json({ error: "Patient ID required" }, { status: 400 });

    const [caseStudy, patientHistory] = await Promise.all([
      prisma.caseStudy.findFirst({
        where: { patientId, deletedAt: null },
        include: {
          generalExam: true,
          systemicExam: true,
        },
      }),
      prisma.medicalHistory.findUnique({
        where: { patientId },
        select: {
          diseases: true,
          allergies: true,
          bowels: true,
          hunger: true,
          sleep: true,
          urine: true,
          addiction: true,
          notes: true,
        },
      }),
    ]);

    return NextResponse.json({ caseStudy, patientHistory });
  } catch (err: unknown) {
    console.error("Fetch case study error", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}


// Helper to normalize optional string fields without overwriting omitted keys on update
function pickString(val: unknown): string | null | undefined {
  if (val === undefined) return undefined;
  if (val === null) return null;
  return typeof val === "string" ? val : String(val);
}

function pickJson(val: unknown): Prisma.NullableJsonNullValueInput | Prisma.InputJsonValue | undefined {
  if (val === undefined) return undefined;
  if (val === null) return Prisma.JsonNull;
  return val as Prisma.InputJsonValue;
}

function buildCaseStudyFields(data: Record<string, unknown>) {
  return {
    complaints: pickString(data.complaints),
    onsetProgress: pickString(data.onsetProgress),
    knownDiseases: pickString(data.knownDiseases),
    knownAllergies: pickString(data.knownAllergies),
    bowels: pickString(data.bowels),
    hunger: pickString(data.hunger),
    sleep: pickString(data.sleep),
    urine: pickString(data.urine),
    addiction: pickString(data.addiction),
    historyRaw: pickString(data.historyRaw),
    dietDetails: pickString(data.dietDetails),
    previousIllness: pickString(data.previousIllness),
    familyHistory: pickString(data.familyHistory),
    menstrualHistory: pickString(data.menstrualHistory),
    obstetricHistory: pickString(data.obstetricHistory),
    reports: pickString(data.reports),
    diagnosis: pickString(data.diagnosis),
    treatmentPlan: pickString(data.treatmentPlan),
    selectedDietPlan: pickString(data.selectedDietPlan),
    medicinesSummary: pickString(data.medicinesSummary),
    medicinesDetails: pickJson(data.medicinesDetails),
    panchakarmaDetails: pickJson(data.panchakarmaDetails),
    investigationText: pickString(data.investigationText),
    investigationFile: pickString(data.investigationFile),
  };
}

// Helper to calculate dosage quantity
function getMedicineQty(med: any): number {
  if (!med.dosage) return 0;
  const { morning, afternoon, evening, days } = med.dosage;
  // Ensure we handle potential string inputs by converting to Number
  const perDay = Number(morning || 0) + Number(afternoon || 0) + Number(evening || 0);
  return perDay * Number(days || 0);
}

// Helper to process inventory changes
async function processMedicineInventory(
  tx: any, // Transaction client
  patientId: string,
  newMeds: any[] = [],
  oldMeds: any[] = []
) {
  const newMap = new Map<string, number>();
  const oldMap = new Map<string, number>();

  if (Array.isArray(newMeds)) {
    newMeds.forEach((m) => {
      if (m.id) newMap.set(m.id, (newMap.get(m.id) || 0) + getMedicineQty(m));
    });
  }

  if (Array.isArray(oldMeds)) {
    oldMeds.forEach((m) => {
      if (m.id) oldMap.set(m.id, (oldMap.get(m.id) || 0) + getMedicineQty(m));
    });
  }

  const allIds = new Set([...newMap.keys(), ...oldMap.keys()]);

  for (const id of allIds) {
    const newQty = newMap.get(id) || 0;
    const oldQty = oldMap.get(id) || 0;
    const diff = newQty - oldQty;

    if (diff !== 0) {
      // diff > 0 means we used more med -> Decrement inventory
      // diff < 0 means we used less/removed -> Increment inventory (decrementing a negative adds it)
      await tx.medicine.update({
        where: { id },
        data: { quantity: { decrement: diff } },
      });

      await tx.inventoryTransaction.create({
        data: {
          inventoryType: "MEDICINE",
          medicineId: id,
          type: diff > 0 ? "CONSUMPTION" : "RETURN",
          qty: Math.abs(diff),
          refPatientId: patientId,
          note: diff > 0
            ? "Case Study Prescription"
            : "Case Study Update (Returned/Adjusted)",
        },
      });
    }
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || (user.role !== "EMPLOYEE" && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: patientId } = await params;
    if (!patientId) return NextResponse.json({ error: "Patient ID required" }, { status: 400 });

    const body = await req.json();
    const data = body?.caseStudy ?? {};
    const general = body?.generalExam ?? null;
    const systemic = body?.systemicExam ?? null;

    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
      select: {
        id: true, regnNo: true, name: true, occupation: true, dob: true,
        age: true, maritalStatus: true, address: true, contact: true, email: true,
      },
    });
    if (!patient) return NextResponse.json({ error: "Patient not found" }, { status: 404 });

    const result = await prisma.$transaction(async (tx) => {
      // Check for existing within transaction or before? 
      // Before is fine, but standard is lock. For simplicity, we assume single writer or safe enough.
      // Re-check existing in case of race env (optional but good)
      const existing = await tx.caseStudy.findFirst({ where: { patientId, deletedAt: null }, select: { id: true, medicinesDetails: true } });

      if (existing) {
        // Should update instead, but user might have called POST expecting create-if-not-exist logic 
        // or we redirect them ideally. The original code handled update here too. 
        // Let's preserve the update logic inside POST if it was there?
        // Original code: "If a case study already exists... update it"

        const updated = await tx.caseStudy.update({
          where: { id: existing.id },
          data: {
            ...buildCaseStudyFields(data),
            generalExam: general ? {
              upsert: {
                update: {
                  heightCm: general.heightCm ?? undefined,
                  weightKg: general.weightKg ?? undefined,
                  pulse: general.pulse ?? undefined,
                  bp: general.bp ?? undefined,
                  pallor: typeof general.pallor === 'boolean' ? general.pallor : undefined,
                  tongue: general.tongue ?? undefined,
                  icterus: typeof general.icterus === 'boolean' ? general.icterus : undefined,
                  edema: typeof general.edema === 'boolean' ? general.edema : undefined,
                  temp: general.temp ?? undefined,
                  prakruti: general.prakruti ?? undefined,
                  dhatu: general.dhatu ?? undefined,
                  guna: general.guna ?? undefined,
                  notes: general.notes ?? undefined,
                },
                create: {
                  heightCm: general.heightCm ?? undefined,
                  weightKg: general.weightKg ?? undefined,
                  pulse: general.pulse ?? undefined,
                  bp: general.bp ?? undefined,
                  pallor: typeof general.pallor === 'boolean' ? general.pallor : undefined,
                  tongue: general.tongue ?? undefined,
                  icterus: typeof general.icterus === 'boolean' ? general.icterus : undefined,
                  edema: typeof general.edema === 'boolean' ? general.edema : undefined,
                  temp: general.temp ?? undefined,
                  prakruti: general.prakruti ?? undefined,
                  dhatu: general.dhatu ?? undefined,
                  guna: general.guna ?? undefined,
                  notes: general.notes ?? undefined,
                }
              }
            } : undefined,
            systemicExam: systemic ? {
              upsert: {
                update: {
                  rs: systemic.rs ?? undefined,
                  csv: systemic.csv ?? undefined,
                  pa: systemic.pa ?? undefined,
                  cns: systemic.cns ?? undefined,
                  ent: systemic.ent ?? undefined,
                  psy: systemic.psy ?? undefined,
                  localExam: systemic.localExam ?? undefined,
                  currentMeds: systemic.currentMeds ?? undefined,
                  diagnosis: systemic.diagnosis ?? undefined,
                  investigationAdvised: systemic.investigationAdvised ?? undefined,
                },
                create: {
                  rs: systemic.rs ?? undefined,
                  csv: systemic.csv ?? undefined,
                  pa: systemic.pa ?? undefined,
                  cns: systemic.cns ?? undefined,
                  ent: systemic.ent ?? undefined,
                  psy: systemic.psy ?? undefined,
                  localExam: systemic.localExam ?? undefined,
                  currentMeds: systemic.currentMeds ?? undefined,
                  diagnosis: systemic.diagnosis ?? undefined,
                  investigationAdvised: systemic.investigationAdvised ?? undefined,
                }
              }
            } : undefined,
          },
          select: { id: true },
        });

        // Inventory deduction for update
        await processMedicineInventory(tx, patientId, data.medicinesDetails, existing.medicinesDetails as any[]);
        return updated;

      } else {
        // Create new
        const created = await tx.caseStudy.create({
          data: {
            patientId,
            createdById: user.id,
            regnNoSnapshot: patient.regnNo,
            nameSnapshot: patient.name,
            occupationSnapshot: patient.occupation,
            dobSnapshot: patient.dob,
            ageSnapshot: patient.age ?? undefined,
            maritalSnapshot: patient.maritalStatus ?? undefined,
            addressSnapshot: patient.address ?? undefined,
            contactSnapshot: patient.contact ?? undefined,
            emailSnapshot: patient.email ?? undefined,
            ...buildCaseStudyFields(data),
            generalExam: general ? {
              create: {
                heightCm: general.heightCm ?? undefined,
                weightKg: general.weightKg ?? undefined,
                pulse: general.pulse ?? undefined,
                bp: general.bp ?? undefined,
                pallor: typeof general.pallor === 'boolean' ? general.pallor : undefined,
                tongue: general.tongue ?? undefined,
                icterus: typeof general.icterus === 'boolean' ? general.icterus : undefined,
                edema: typeof general.edema === 'boolean' ? general.edema : undefined,
                temp: general.temp ?? undefined,
                prakruti: general.prakruti ?? undefined,
                dhatu: general.dhatu ?? undefined,
                guna: general.guna ?? undefined,
                notes: general.notes ?? undefined,
              }
            } : undefined,
            systemicExam: systemic ? {
              create: {
                rs: systemic.rs ?? undefined,
                csv: systemic.csv ?? undefined,
                pa: systemic.pa ?? undefined,
                cns: systemic.cns ?? undefined,
                ent: systemic.ent ?? undefined,
                psy: systemic.psy ?? undefined,
                localExam: systemic.localExam ?? undefined,
                currentMeds: systemic.currentMeds ?? undefined,
                diagnosis: systemic.diagnosis ?? undefined,
                investigationAdvised: systemic.investigationAdvised ?? undefined,
              }
            } : undefined,
          },
          select: { id: true },
        });

        // Inventory deduction for create (old list is empty)
        await processMedicineInventory(tx, patientId, data.medicinesDetails, []);
        return created;
      }
    });

    return NextResponse.json({ id: result.id }, { status: 201 });
  } catch (err: unknown) {
    console.error("Create case study error", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || (user.role !== "EMPLOYEE" && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: patientId } = await params;
    if (!patientId) return NextResponse.json({ error: "Patient ID required" }, { status: 400 });

    const body = await req.json();
    const data = body?.caseStudy ?? {};
    const general = body?.generalExam ?? null;
    const systemic = body?.systemicExam ?? null;

    const result = await prisma.$transaction(async (tx) => {
      // Find existing case study for this patient
      const existing = await tx.caseStudy.findFirst({ where: { patientId, deletedAt: null }, select: { id: true, medicinesDetails: true } });
      if (!existing) {
        throw new Error("Case study not found");
      }

      const updated = await tx.caseStudy.update({
        where: { id: existing.id },
        data: {
          ...buildCaseStudyFields(data),
          generalExam: general ? {
            upsert: {
              update: {
                heightCm: general.heightCm ?? undefined,
                weightKg: general.weightKg ?? undefined,
                pulse: general.pulse ?? undefined,
                bp: general.bp ?? undefined,
                pallor: typeof general.pallor === 'boolean' ? general.pallor : undefined,
                tongue: general.tongue ?? undefined,
                icterus: typeof general.icterus === 'boolean' ? general.icterus : undefined,
                edema: typeof general.edema === 'boolean' ? general.edema : undefined,
                temp: general.temp ?? undefined,
                prakruti: general.prakruti ?? undefined,
                dhatu: general.dhatu ?? undefined,
                guna: general.guna ?? undefined,
                notes: general.notes ?? undefined,
              },
              create: {
                heightCm: general.heightCm ?? undefined,
                weightKg: general.weightKg ?? undefined,
                pulse: general.pulse ?? undefined,
                bp: general.bp ?? undefined,
                pallor: typeof general.pallor === 'boolean' ? general.pallor : undefined,
                tongue: general.tongue ?? undefined,
                icterus: typeof general.icterus === 'boolean' ? general.icterus : undefined,
                edema: typeof general.edema === 'boolean' ? general.edema : undefined,
                temp: general.temp ?? undefined,
                prakruti: general.prakruti ?? undefined,
                dhatu: general.dhatu ?? undefined,
                guna: general.guna ?? undefined,
                notes: general.notes ?? undefined,
              }
            }
          } : undefined,
          systemicExam: systemic ? {
            upsert: {
              update: {
                rs: systemic.rs ?? undefined,
                csv: systemic.csv ?? undefined,
                pa: systemic.pa ?? undefined,
                cns: systemic.cns ?? undefined,
                ent: systemic.ent ?? undefined,
                psy: systemic.psy ?? undefined,
                localExam: systemic.localExam ?? undefined,
                currentMeds: systemic.currentMeds ?? undefined,
                diagnosis: systemic.diagnosis ?? undefined,
                investigationAdvised: systemic.investigationAdvised ?? undefined,
              },
              create: {
                rs: systemic.rs ?? undefined,
                csv: systemic.csv ?? undefined,
                pa: systemic.pa ?? undefined,
                cns: systemic.cns ?? undefined,
                ent: systemic.ent ?? undefined,
                psy: systemic.psy ?? undefined,
                localExam: systemic.localExam ?? undefined,
                currentMeds: systemic.currentMeds ?? undefined,
                diagnosis: systemic.diagnosis ?? undefined,
                investigationAdvised: systemic.investigationAdvised ?? undefined,
              }
            }
          } : undefined,
        },
        select: { id: true },
      });

      // Inventory deduction
      await processMedicineInventory(tx, patientId, data.medicinesDetails, existing.medicinesDetails as any[]);

      return updated;
    });

    return NextResponse.json({ id: result.id });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Internal server error";
    if (msg === "Case study not found") return NextResponse.json({ error: msg }, { status: 404 });
    console.error("Update case study error", err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}


