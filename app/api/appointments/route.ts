import { NextResponse } from "next/server";
import { PrismaClient } from "@/app/generated/prisma";

export const runtime = "nodejs";

const prisma = new PrismaClient();

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, mobile, email, address, gender, dob, age, maritalStatus, illness, type } = body;

        // Basic validation
        if (!name || !mobile) {
            return NextResponse.json({ error: "Name and Mobile are required" }, { status: 400 });
        }

        const appointment = await prisma.appointment.create({
            data: {
                name,
                mobile,
                email,
                address,
                gender: gender || null,
                dob: dob ? new Date(dob) : null,
                age: age ? parseInt(age) : null,
                maritalStatus: maritalStatus || null,
                illness,
                type: type || "GENERAL",
                status: "PENDING",
            }
        });

        return NextResponse.json({ success: true, id: appointment.id }, { status: 201 });

    } catch (err: unknown) {
        console.error("Create appointment error", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function GET() {
    try {
        const appointments = await prisma.appointment.findMany({
            include: {
                assignedDoctor: {
                    select: {
                        name: true,
                        email: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json(appointments);
    } catch (err: unknown) {
        console.error("Fetch appointments error", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
