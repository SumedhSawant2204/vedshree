import { NextResponse } from "next/server";
import { PrismaClient, Prisma } from "@/app/generated/prisma";
import { getSessionUser } from "@/app/lib/auth";

export const runtime = "nodejs";

const prisma = new PrismaClient();

function makeRegnNoCandidate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `VSH-${y}${m}${d}-${rand}`;
}

async function generateUniqueRegnNo(tx: Prisma.TransactionClient): Promise<string> {
  for (let i = 0; i < 10; i++) {
    const candidate = makeRegnNoCandidate();
    const exists = await tx.patient.findUnique({ where: { regnNo: candidate } });
    if (!exists) return candidate;
  }
  // As a last resort include timestamp
  return `VSH-${Date.now()}`;
}

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user || (user.role !== "EMPLOYEE" && user.role !== "ADMIN" && user.role !== "RECEPTION")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const patients = await prisma.patient.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        regnNo: true,
        name: true,
        type: true,
        contact: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ patients });
  } catch (err: unknown) {
    console.error("Fetch patients error", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user || (user.role !== "EMPLOYEE" && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { patient, medicalHistory } = body ?? {};

    if (!patient?.type || !patient?.name) {
      return NextResponse.json({ error: "Missing required patient fields" }, { status: 400 });
    }

    const created = await prisma.$transaction(async (tx) => {
      const regnNo: string = patient.regnNo && String(patient.regnNo).trim().length > 0
        ? patient.regnNo
        : await generateUniqueRegnNo(tx);
      const p = await tx.patient.create({
        data: {
          regnNo,
          type: patient.type,
          referrer: patient.referrer,
          name: patient.name,
          spouseName: patient.spouseName,
          occupation: patient.occupation,
          dob: patient.dob ? new Date(patient.dob) : null,
          age: patient.age,
          gender: patient.gender,
          maritalStatus: patient.maritalStatus,
          address: patient.address,
          contact: patient.contact,
          email: patient.email,
          complaints: patient.complaints,
          onsetProgress: patient.onsetProgress,
          dietPreferences: patient.dietPreferences,
          previousIllness: patient.previousIllness,
        },
        select: { id: true },
      });

      if (medicalHistory && Object.values(medicalHistory).some((v) => v)) {
        await tx.medicalHistory.create({
          data: {
            patientId: p.id,
            diseases: medicalHistory.diseases,
            bowels: medicalHistory.bowels,
            sleep: medicalHistory.sleep,
            addiction: medicalHistory.addiction,
            allergies: medicalHistory.allergies,
            hunger: medicalHistory.hunger,
            urine: medicalHistory.urine,
            notes: medicalHistory.notes,
          },
        });
      }

      return p;
    });

    return NextResponse.json({ id: created.id }, { status: 201 });
  } catch (err: unknown) {
    console.error("Create patient error", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}


