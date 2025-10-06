import { cookies } from "next/headers";
import crypto from "node:crypto";
import { PrismaClient } from "@/app/generated/prisma";

export const runtime = "nodejs";

const prisma = new PrismaClient();

function verifyToken(token: string, secret: string) {
  const [b64, sig] = token.split(".");
  if (!b64 || !sig) return null;
  const payloadBuf = Buffer.from(b64, "base64");
  const expected = crypto.createHmac("sha256", secret).update(payloadBuf).digest("hex");
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const json = JSON.parse(payloadBuf.toString("utf8"));
    return json;
  } catch {
    return null;
  }
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("vedshree_session")?.value;
  if (!token) return null;
  const secret = process.env.AUTH_SECRET || "dev-secret";
  const decoded = verifyToken(token, secret);
  if (!decoded?.uid) return null;
  const user = await prisma.user.findUnique({
    where: { id: decoded.uid as string },
    select: { id: true, name: true, email: true, role: true },
  });
  return user;
}


