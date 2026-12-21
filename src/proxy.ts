import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "dev-secret-change-me"
);
const COOKIE = process.env.SESSION_COOKIE_NAME ?? "campusmart_session";

interface SessionPayload {
  id:   string;
  role: "BUYER" | "VENDOR" | "ADMIN";
}

async function getPayload(req: NextRequest): Promise<SessionPayload | null> {
  try {
    const token = req.cookies.get(COOKIE)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, SECRET);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

// Next.js 16 proxy: must be named export "proxy" (replaces "middleware")
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await getPayload(req);

  // Redirect logged-in users away from auth pages
  if ((pathname === "/login" || pathname === "/register") && session) {
    const dest =
      session.role === "ADMIN"  ? "/admin" :
      session.role === "VENDOR" ? "/vendor/dashboard" :
      "/account";
    return NextResponse.redirect(new URL(dest, req.url));
  }

  // Protect /account/*
  if (pathname.startsWith("/account") && !session) {
    return NextResponse.redirect(
      new URL(`/login?next=${encodeURIComponent(pathname)}`, req.url)
    );
  }

  // Protect /vendor/* — must be VENDOR or ADMIN
  if (pathname.startsWith("/vendor")) {
    if (!session) {
      return NextResponse.redirect(
        new URL(`/login?next=${encodeURIComponent(pathname)}`, req.url)
      );
    }
    if (session.role !== "VENDOR" && session.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  // Protect /admin/* — must be ADMIN
  if (pathname.startsWith("/admin")) {
    if (!session) {
      return NextResponse.redirect(
        new URL(`/login?next=${encodeURIComponent(pathname)}`, req.url)
      );
    }
    if (session.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/account/:path*",
    "/vendor/:path*",
    "/admin/:path*",
    "/login",
    "/register",
  ],
};
