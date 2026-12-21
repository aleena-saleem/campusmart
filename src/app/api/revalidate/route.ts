import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("secret");

  if (secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ error: "Invalid revalidation secret" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({})) as { path?: string };

  if (body.path) {
    revalidatePath(body.path);
    return NextResponse.json({ revalidated: true, path: body.path });
  }

  // Revalidate all major public pages
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/vendors");
  revalidatePath("/categories");

  return NextResponse.json({ revalidated: true, all: true });
}
