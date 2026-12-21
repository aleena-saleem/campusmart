import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { db } from "./db";

const COOKIE  = process.env.SESSION_COOKIE_NAME ?? "campusmart_session";
const SECRET  = new TextEncoder().encode(process.env.JWT_SECRET ?? "dev-secret-change-me");
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  id:        string;
  email:     string;
  firstName: string;
  lastName:  string;
  role:      "BUYER" | "VENDOR" | "ADMIN";
}

// ── Create a signed JWT and set it as an httpOnly cookie ──────────────────────
export async function createSession(user: SessionPayload): Promise<void> {
  const token = await new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET);

  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === "production",
    sameSite: "lax",
    path:     "/",
    maxAge:   MAX_AGE,
  });
}

// ── Read and verify the session cookie ───────────────────────────────────────
export async function getSession(): Promise<SessionPayload | null> {
  try {
    const jar   = await cookies();
    const token = jar.get(COOKIE)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, SECRET);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

// ── Delete the session cookie ─────────────────────────────────────────────────
export async function destroySession(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE);
}

// ── Require a valid session (for Server Components / Server Actions) ──────────
export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHENTICATED");
  return session;
}

// ── Require a specific role ───────────────────────────────────────────────────
export async function requireRole(
  ...roles: Array<"BUYER" | "VENDOR" | "ADMIN">
): Promise<SessionPayload> {
  const session = await requireSession();
  if (!roles.includes(session.role)) throw new Error("FORBIDDEN");
  return session;
}

// ── Re-hydrate full user from DB (for sensitive operations) ──────────────────
export async function getFullUser(id: string) {
  return db.user.findUnique({ where: { id }, include: { vendor: true } });
}
