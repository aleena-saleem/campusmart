import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const start = Date.now();

  try {
    await db.$queryRaw`SELECT 1`;
    const latency = Date.now() - start;

    return NextResponse.json({
      status:    "ok",
      database:  "connected",
      latencyMs: latency,
      timestamp: new Date().toISOString(),
      version:   process.env.npm_package_version ?? "0.1.0",
    });
  } catch (err) {
    return NextResponse.json(
      { status: "error", database: "disconnected", error: String(err) },
      { status: 503 }
    );
  }
}
