/**
 * Minimal seed — only creates categories.
 * Run this first so the navigation works immediately.
 * Full seed (npm run db:seed) adds 50 vendors, 2000 products, etc.
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const CATEGORIES = [
  { name: "Electronics",   slug: "electronics",   icon: "💻" },
  { name: "Books",         slug: "books",         icon: "📚" },
  { name: "Clothing",      slug: "clothing",      icon: "👕" },
  { name: "Furniture",     slug: "furniture",     icon: "🪑" },
  { name: "Stationery",    slug: "stationery",    icon: "✏️" },
  { name: "Food & Drinks", slug: "food-drinks",   icon: "☕" },
  { name: "Sports",        slug: "sports",        icon: "⚽" },
  { name: "Accessories",   slug: "accessories",   icon: "🎒" },
];

async function main() {
  for (const cat of CATEGORIES) {
    await db.category.upsert({
      where:  { slug: cat.slug },
      update: { icon: cat.icon },
      create: cat,
    });
  }
  console.log("✅ Categories seeded");
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
