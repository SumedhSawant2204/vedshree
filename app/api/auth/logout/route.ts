import { NextResponse } from "next/server";

export const runtime = "nodejs";

const CLEAR_COOKIE_HEADER =
  "vedshree_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.headers.append("Set-Cookie", CLEAR_COOKIE_HEADER);
  return res;
}

export async function GET(req: Request) {
  const url = new URL("/login", req.url);
  const res = NextResponse.redirect(url);
  res.headers.append("Set-Cookie", CLEAR_COOKIE_HEADER);
  return res;
}
