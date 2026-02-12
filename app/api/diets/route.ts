
import { NextResponse } from "next/server";
import { PrismaClient } from "@/app/generated/prisma";

export const runtime = "nodejs";

const prisma = new PrismaClient();

export async function GET(req: Request) {
    try {
        const diets = await prisma.diet.findMany({
            orderBy: { title: 'asc' },
        });
        return NextResponse.json({ diets });
    } catch (err: unknown) {
        console.error("Fetch diets error", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
