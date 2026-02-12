import { NextResponse } from "next/server";
import { PrismaClient } from "@/app/generated/prisma";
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

    const caseStudy = await prisma.caseStudy.findFirst({
      where: { patientId, deletedAt: null },
      include: {
        generalExam: true,
        systemicExam: true,
      },
    });

    return NextResponse.json({ caseStudy });
  } catch (err: unknown) {
    console.error("Fetch case study error", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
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

    const patient = await prisma.patient.findUnique({ where: { id: patientId }, select: {
      id: true, regnNo: true, name: true, occupation: true, dob: true, age: true, maritalStatus: true, address: true, contact: true, email: true,
    }});
    if (!patient) return NextResponse.json({ error: "Patient not found" }, { status: 404 });

    // If a case study already exists for this patient, update it instead of creating a new row
    const existing = await prisma.caseStudy.findFirst({ where: { patientId, deletedAt: null }, select: { id: true } });
    if (existing) {
      const updated = await prisma.caseStudy.update({
        where: { id: existing.id },
        data: {
          // keep snapshots as-is (or refresh from patient snapshot if you prefer)
          complaints: data.complaints ?? undefined,
          onsetProgress: data.onsetProgress ?? undefined,
          historyRaw: data.historyRaw ?? undefined,
          dietDetails: data.dietDetails ?? undefined,
          previousIllness: data.previousIllness ?? undefined,
          reports: data.reports ?? undefined,
          diagnosis: data.diagnosis ?? undefined,
          treatmentPlan: data.treatmentPlan ?? undefined,
          medicinesSummary: data.medicinesSummary ?? undefined,
          panchakarmaDetails: data.panchakarmaDetails ?? undefined,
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
              }
            }
          } : undefined,
        },
        select: { id: true },
      });
      return NextResponse.json({ id: updated.id }, { status: 200 });
    }

    const created = await prisma.caseStudy.create({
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
        complaints: data.complaints,
        onsetProgress: data.onsetProgress,
        historyRaw: data.historyRaw,
        dietDetails: data.dietDetails,
        previousIllness: data.previousIllness,
        reports: data.reports,
        diagnosis: data.diagnosis,
        treatmentPlan: data.treatmentPlan,
        medicinesSummary: data.medicinesSummary,
        panchakarmaDetails: data.panchakarmaDetails,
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
          }
        } : undefined,
      },
      select: { id: true },
    });

    return NextResponse.json({ id: created.id }, { status: 201 });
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

    // Find existing case study for this patient
    const existing = await prisma.caseStudy.findFirst({ where: { patientId, deletedAt: null }, select: { id: true } });
    if (!existing) {
      return NextResponse.json({ error: "Case study not found" }, { status: 404 });
    }

    const updated = await prisma.caseStudy.update({
      where: { id: existing.id },
      data: {
        complaints: data.complaints ?? undefined,
        onsetProgress: data.onsetProgress ?? undefined,
        historyRaw: data.historyRaw ?? undefined,
        dietDetails: data.dietDetails ?? undefined,
        previousIllness: data.previousIllness ?? undefined,
        reports: data.reports ?? undefined,
        diagnosis: data.diagnosis ?? undefined,
        treatmentPlan: data.treatmentPlan ?? undefined,
        medicinesSummary: data.medicinesSummary ?? undefined,
        panchakarmaDetails: data.panchakarmaDetails ?? undefined,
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
            }
          }
        } : undefined,
      },
      select: { id: true },
    });

    return NextResponse.json({ id: updated.id });
  } catch (err: unknown) {
    console.error("Update case study error", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}


