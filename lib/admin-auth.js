import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

function getSessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET || (process.env.NODE_ENV !== "production" ? process.env.ADMIN_PASSWORD || "local-development-session-secret" : "");
  if (!secret) throw new Error("ADMIN_SESSION_SECRET must be configured in production.");
  return secret;
}

function signSession(expiration) {
  return createHmac("sha256", getSessionSecret()).update(`admin:${expiration}`).digest("base64url");
}

function isValidSession(value) {
  const [version, expirationText, signature] = String(value || "").split(".");
  const expiration = Number(expirationText);
  if (version !== "v1" || !Number.isSafeInteger(expiration) || expiration <= Date.now() || !signature) return false;

  const expected = Buffer.from(signSession(expiration));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  return isValidSession(cookieStore.get("admin_session")?.value);
}

export async function requireAdminSession() {
  const isAuthenticated = await getAdminSession();

  if (!isAuthenticated) {
    redirect("/admin");
  }
}

export async function setAdminSession() {
  const cookieStore = await cookies();
  const expiration = Date.now() + 1000 * 60 * 60 * 12;
  cookieStore.set("admin_session", `v1.${expiration}.${signSession(expiration)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete("admin_session");
}
