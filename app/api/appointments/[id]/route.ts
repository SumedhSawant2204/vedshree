import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@/app/generated/prisma";

export const runtime = "nodejs";

const prisma = new PrismaClient();

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const body = await req.json();
        const { assignedDoctorId, status } = body;

        if (!assignedDoctorId && !status) {
            return NextResponse.json({ error: "Missing fields to update" }, { status: 400 });
        }

        const appointment = await prisma.appointment.findUnique({ where: { id } });
        if (!appointment) return NextResponse.json({ error: "Not found" }, { status: 404 });

        let updatedPatientId = appointment.patientId;

        if (assignedDoctorId) {
            if (appointment.patientId) {
                // Update existing patient's assigned doctor
                await prisma.patient.update({
                    where: { id: appointment.patientId },
                    data: { assignedDoctorId }
                });
            } else {
                // Generate a registration number
                const latestPatient = await prisma.patient.findFirst({
                    orderBy: { createdAt: 'desc' },
                    select: { regnNo: true }
                });
                
                let regnNo = 'REG0001';
                if (latestPatient) {
                    const match = latestPatient.regnNo.match(/(\d+)$/);
                    const nextNum = match ? parseInt(match[1]) + 1 : 1;
                    regnNo = `REG${nextNum.toString().padStart(4, '0')}`;
                }

                // Create the patient
                const patient = await prisma.patient.create({
                    data: {
                        regnNo,
                        name: appointment.name,
                        contact: appointment.mobile,
                        email: appointment.email,
                        gender: appointment.gender || 'UNKNOWN',
                        dob: appointment.dob,
                        age: appointment.age,
                        maritalStatus: appointment.maritalStatus,
                        complaints: appointment.illness,
                        type: appointment.type,
                        assignedDoctorId
                    }
                });
                updatedPatientId = patient.id;
            }
        }

        const updatedAppointment = await prisma.appointment.update({
            where: { id },
            data: {
                ...(assignedDoctorId && { assignedDoctorId }),
                ...(status && { status }),
                patientId: updatedPatientId
            }
        });

        return NextResponse.json({ success: true, appointment: updatedAppointment }, { status: 200 });
    } catch (err: unknown) {
        console.error("Update appointment error", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    } finally {
        await prisma.$disconnect();
    }
}
