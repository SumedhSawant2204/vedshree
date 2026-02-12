import { NextResponse } from "next/server";
import { PrismaClient, UserRole } from "@/app/generated/prisma";
import crypto from "node:crypto";

const prisma = new PrismaClient();

export const runtime = "nodejs";

function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`; // store salt and hash
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, phone, role, password } = body ?? {};

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const roleValue = (role as UserRole) ?? "RECEPTION";

    // Unique email check
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }

    const passwordHash = hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone: phone || null,
        role: roleValue,
        passwordHash,
        status: "PENDING", // New users need approval
      },
      select: { id: true, name: true, email: true, role: true, status: true, createdAt: true },
    });

    return NextResponse.json({ 
      user,
      message: "Account created successfully. Your account is pending admin approval. You will be notified once approved."
    }, { status: 201 });
  } catch (err: unknown) {
    console.error("Signup error", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}


