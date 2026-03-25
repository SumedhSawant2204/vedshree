import { NextResponse } from "next/server";
import { PrismaClient } from "@/app/generated/prisma";
import { getSessionUser } from "@/app/lib/auth";

export const runtime = "nodejs";

const prisma = new PrismaClient();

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
        const { notes, treatments, nextFollow } = body;

        // Check if patient exists
        const patient = await prisma.patient.findUnique({ where: { id: patientId } });
        if (!patient) return NextResponse.json({ error: "Patient not found" }, { status: 404 });

        // Create a Visit first
        // We try to link the employee record if the user is an employee
        const employee = await prisma.employee.findUnique({ where: { userId: user.id } });

        const visit = await prisma.visit.create({
            data: {
                patientId,
                seenById: employee?.id, // nullable
                visitDate: new Date(),
                notes: notes, // Visit notes can be same as follow up notes or generic
                diagnosis: "Follow Up", // generic
            }
        });

        // Create FollowUp linked to Visit
        const followUp = await prisma.followUp.create({
            data: {
                visitId: visit.id,
                date: new Date(),
                notes: notes,
                treatments: treatments,
                nextFollow: nextFollow ? new Date(nextFollow) : null,
            }
        });

        return NextResponse.json({ success: true, id: followUp.id }, { status: 201 });

    } catch (err: unknown) {
        console.error("Create follow-up error", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
