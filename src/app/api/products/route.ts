import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { z } from "zod";

export const dynamic = "force-dynamic";

const QuerySchema = z.object({
  q:         z.string().optional(),
  category:  z.string().optional(),
  minPrice:  z.coerce.number().optional(),
  maxPrice:  z.coerce.number().optional(),
  sort:      z.enum(["newest", "price_asc", "price_desc", "rating"]).optional().default("newest"),
  cursor:    z.string().optional(),
  limit:     z.coerce.number().int().min(1).max(100).optional().default(20),
  status:    z.string().optional(),
});

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const parsed = QuerySchema.safeParse(Object.fromEntries(searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query parameters" }, { status: 400 });
  }

  const { q, category, minPrice, maxPrice, sort, cursor, limit, status } = parsed.data;

  const where: Record<string, unknown> = {
    status: status ?? "ACTIVE",
  };

  if (q) {
    where.OR = [
      { name:        { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }
  if (category) {
    where.category = { slug: category };
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.priceInCents = {
      ...(minPrice !== undefined && { gte: minPrice * 100 }),
      ...(maxPrice !== undefined && { lte: maxPrice * 100 }),
    };
  }

  // Keyset pagination
  if (cursor) {
    const [cursorDate, cursorId] = cursor.split("_");
    where.OR = [
      { createdAt: { lt: new Date(cursorDate) } },
      { createdAt: new Date(cursorDate), id: { lt: cursorId } },
    ];
  }

  const orderBy =
    sort === "price_asc"  ? [{ priceInCents: "asc"  as const }] :
    sort === "price_desc" ? [{ priceInCents: "desc" as const }] :
    sort === "rating"     ? [{ rating: "desc"       as const }] :
                            [{ createdAt: "desc"    as const }, { id: "desc" as const }];

  const products = await db.product.findMany({
    where,
    orderBy,
    take: limit + 1,
    include: {
      images:   { orderBy: { position: "asc" }, take: 1 },
      vendor:   { select: { name: true, slug: true } },
      category: { select: { name: true, slug: true } },
    },
  });

  const hasMore    = products.length > limit;
  const items      = hasMore ? products.slice(0, limit) : products;
  const lastItem   = items[items.length - 1];
  const nextCursor = hasMore && lastItem
    ? `${lastItem.createdAt.toISOString()}_${lastItem.id}`
    : null;

  return NextResponse.json({ items, nextCursor, hasMore }, {
    headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" },
  });
}
