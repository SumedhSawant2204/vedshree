import { NextResponse } from "next/server";
import { PrismaClient } from "@/app/generated/prisma";
import crypto from "node:crypto";

export const runtime = "nodejs";

const prisma = new PrismaClient();

function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const calc = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(calc, "hex"));
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = body ?? {};
    if (!email || !password) {
      return NextResponse.json({ error: "Missing email or password" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }
    
    // Check if user account is approved
    if (user.status === "PENDING") {
      return NextResponse.json({ error: "Your account is pending admin approval. Please wait for approval before logging in." }, { status: 403 });
    }
    
    if (user.status === "REJECTED") {
      return NextResponse.json({ error: "Your account has been rejected. Please contact admin for more information." }, { status: 403 });
    }
    
    const ok = verifyPassword(password, user.passwordHash);
    if (!ok) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Create a simple signed session cookie (demo). Replace with a proper session/JWT setup in production.
    const payload = JSON.stringify({ uid: user.id, role: user.role, ts: Date.now() });
    const secret = process.env.AUTH_SECRET || "dev-secret";
    const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
    const token = Buffer.from(payload).toString("base64") + "." + sig;

    const res = NextResponse.json({ ok: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    res.headers.append("Set-Cookie", `vedshree_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`);
    return res;
  } catch (err: unknown) {
    console.error("Login error", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}


