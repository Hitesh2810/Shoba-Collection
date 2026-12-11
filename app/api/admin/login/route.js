import { NextResponse } from "next/server";
import { setAdminSession } from "@/lib/admin-auth";

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "").trim();
  const password = String(body.password || "");

  if (process.env.NODE_ENV === "production" && (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || !process.env.ADMIN_SESSION_SECRET)) {
    return NextResponse.json({ error: "Admin credentials and session secret must be configured." }, { status: 503 });
  }

  const expectedEmail = (process.env.ADMIN_EMAIL || "admin@jewellery.com").trim().toLowerCase();
  const expectedPassword = process.env.ADMIN_PASSWORD || "admin123!";

  if (!email || !password || email.toLowerCase() !== expectedEmail || password !== expectedPassword) {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }

  await setAdminSession();
  return NextResponse.json({ success: true, redirectTo: "/admin/dashboard" });
}
