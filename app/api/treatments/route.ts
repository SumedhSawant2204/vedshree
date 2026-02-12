
import { PrismaClient } from "@/app/generated/prisma";
import { getSessionUser } from "@/app/lib/auth";
import { NextResponse } from "next/server";

const prisma = new PrismaClient();

export async function GET() {
    const user = await getSessionUser();
    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const treatments = await prisma.treatment.findMany({
            orderBy: { title: "asc" },
        });
        return NextResponse.json({ treatments });
    } catch (error) {
        console.error("Error fetching treatments:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
