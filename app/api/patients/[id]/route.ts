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

    const { id } = await params;
    if (!id) return NextResponse.json({ error: "Patient ID required" }, { status: 400 });

    const patient = await prisma.patient.findUnique({
      where: { id, deletedAt: null },
      include: {
        history: true,
      },
    });

    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    return NextResponse.json({ patient });
  } catch (err: unknown) {
    console.error("Fetch patient error", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || (user.role !== "EMPLOYEE" && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "Patient ID required" }, { status: 400 });
    }

    // Soft delete by setting deletedAt
    await prisma.patient.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error("Delete patient error", err);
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

    const { id } = await params;
    if (!id) return NextResponse.json({ error: "Patient ID required" }, { status: 400 });

    const body = await req.json();
    const { patient, medicalHistory } = body ?? {};

    // Update patient core fields
    const updated = await prisma.patient.update({
      where: { id },
      data: {
        regnNo: patient?.regnNo ?? undefined,
        type: patient?.type ?? undefined,
        referrer: patient?.referrer ?? undefined,
        name: patient?.name ?? undefined,
        spouseName: patient?.spouseName ?? undefined,
        occupation: patient?.occupation ?? undefined,
        dob: patient?.dob ? new Date(patient.dob) : patient?.dob === null ? null : undefined,
        age: typeof patient?.age === 'number' ? patient.age : undefined,
        gender: patient?.gender ?? undefined,
        maritalStatus: patient?.maritalStatus ?? undefined,
        address: patient?.address ?? undefined,
        contact: patient?.contact ?? undefined,
        email: patient?.email ?? undefined,
        complaints: patient?.complaints ?? undefined,
        onsetProgress: patient?.onsetProgress ?? undefined,
        dietPreferences: patient?.dietPreferences ?? undefined,
        previousIllness: patient?.previousIllness ?? undefined,
      },
      select: { id: true },
    });

    // Upsert medical history if provided (identified by unique patientId)
    if (medicalHistory) {
      await prisma.medicalHistory.upsert({
        where: { patientId: id },
        update: {
          diseases: medicalHistory.diseases ?? undefined,
          bowels: medicalHistory.bowels ?? undefined,
          sleep: medicalHistory.sleep ?? undefined,
          addiction: medicalHistory.addiction ?? undefined,
          allergies: medicalHistory.allergies ?? undefined,
          hunger: medicalHistory.hunger ?? undefined,
          urine: medicalHistory.urine ?? undefined,
          notes: medicalHistory.notes ?? undefined,
        },
        create: {
          patientId: id,
          diseases: medicalHistory.diseases ?? undefined,
          bowels: medicalHistory.bowels ?? undefined,
          sleep: medicalHistory.sleep ?? undefined,
          addiction: medicalHistory.addiction ?? undefined,
          allergies: medicalHistory.allergies ?? undefined,
          hunger: medicalHistory.hunger ?? undefined,
          urine: medicalHistory.urine ?? undefined,
          notes: medicalHistory.notes ?? undefined,
        },
      });
    }

    return NextResponse.json({ id: updated.id });
  } catch (err: unknown) {
    console.error("Update patient error", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}