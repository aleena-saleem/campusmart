import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

// ─── Curated real data ────────────────────────────────────────────────────────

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

// 3 real products per category with proper prices (in paisa = PKR * 100)
const PRODUCTS_PER_CATEGORY: Record<string, Array<{
  name: string; description: string; priceInCents: number; stock: number; image: string;
}>> = {
  electronics: [
    {
      name: "Wireless Noise-Cancelling Headphones",
      description: "Premium over-ear headphones with 30-hour battery life, active noise cancellation, and foldable design. Perfect for studying in noisy environments.",
      priceInCents: 850000, // PKR 8,500
      stock: 15,
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=600&fit=crop",
    },
    {
      name: "Casio FX-991ES Plus Scientific Calculator",
      description: "Advanced scientific calculator with 417 functions. Ideal for mathematics, physics, and engineering courses. Approved for all university exams.",
      priceInCents: 290000, // PKR 2,900
      stock: 30,
      image: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600&h=600&fit=crop",
    },
    {
      name: "Arduino Uno R3 Starter Kit",
      description: "Complete Arduino starter kit including UNO R3 board, breadboard, jumper wires, LEDs, resistors, and sensors. Great for CS and EE projects.",
      priceInCents: 480000, // PKR 4,800
      stock: 12,
      image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&h=600&fit=crop",
    },
  ],
  books: [
    {
      name: "Introduction to Algorithms (CLRS) 4th Edition",
      description: "The definitive textbook for data structures and algorithms. Covers sorting, graph algorithms, dynamic programming, and more. Essential for CS students.",
      priceInCents: 650000, // PKR 6,500
      stock: 8,
      image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&h=600&fit=crop",
    },
    {
      name: "Organic Chemistry by Clayden 2nd Edition",
      description: "Comprehensive guide to organic chemistry mechanisms and reactions. Used in second-year chemistry courses. Good condition, lightly highlighted.",
      priceInCents: 420000, // PKR 4,200
      stock: 5,
      image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&h=600&fit=crop",
    },
    {
      name: "Engineering Physics by Haliday & Resnick",
      description: "Classic physics textbook covering mechanics, electromagnetism, thermodynamics, and modern physics. Recommended for first-year engineering students.",
      priceInCents: 380000, // PKR 3,800
      stock: 10,
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=600&fit=crop",
    },
  ],
  clothing: [
    {
      name: "COMSATS University Official Hoodie",
      description: "Premium cotton-blend hoodie with embroidered university logo. Available in navy blue and grey. Machine washable. Sizes S to XXL.",
      priceInCents: 350000, // PKR 3,500
      stock: 25,
      image: "https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600&h=600&fit=crop",
    },
    {
      name: "Campus Polo Shirt — Dry Fit",
      description: "Lightweight dry-fit polo with university logo on chest. Perfect for campus events, presentations, and labs. Breathable and durable.",
      priceInCents: 180000, // PKR 1,800
      stock: 40,
      image: "https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=600&h=600&fit=crop",
    },
    {
      name: "Sports Track Suit — Full Set",
      description: "Comfortable track suit with zip-up jacket and matching pants. University colours with side stripes. Ideal for sports day and gym sessions.",
      priceInCents: 490000, // PKR 4,900
      stock: 18,
      image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&h=600&fit=crop",
    },
  ],
  furniture: [
    {
      name: "Ergonomic Mesh Study Chair",
      description: "Adjustable lumbar support, armrests, and seat height. Breathable mesh back. Recommended for 6-8 hours of daily study. Easy assembly.",
      priceInCents: 2800000, // PKR 28,000
      stock: 6,
      image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=600&fit=crop",
    },
    {
      name: "Foldable Laptop Study Desk",
      description: "Portable foldable desk with adjustable angle. Perfect for dorm rooms with limited space. Cup holder and phone slot included.",
      priceInCents: 650000, // PKR 6,500
      stock: 11,
      image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&h=600&fit=crop",
    },
    {
      name: "LED Desk Lamp with USB Charging Port",
      description: "Three lighting modes and five brightness levels. Built-in USB-A charging port. Touch control. Eye-care technology reduces blue light.",
      priceInCents: 160000, // PKR 1,600
      stock: 20,
      image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&h=600&fit=crop",
    },
  ],
  stationery: [
    {
      name: "Stabilo Boss Highlighter Set — 10 Colours",
      description: "Pastel and neon highlighters in 10 vibrant colours. Chisel tip for broad and fine lines. Ideal for textbook annotation and note-taking.",
      priceInCents: 85000, // PKR 850
      stock: 50,
      image: "https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=600&h=600&fit=crop",
    },
    {
      name: "A4 Spiral Notebook — 200 Pages",
      description: "High-quality ruled spiral notebook. Thick 80gsm paper prevents bleed-through. Durable hard cover. Pack of 3 notebooks.",
      priceInCents: 65000, // PKR 650
      stock: 60,
      image: "https://images.unsplash.com/photo-1517842645767-c639042777db?w=600&h=600&fit=crop",
    },
    {
      name: "Geometry Box — Full Set",
      description: "Complete geometry set with compass, protractor, ruler, set squares, and divider. Metal case. Suitable for engineering drawing and maths.",
      priceInCents: 45000, // PKR 450
      stock: 35,
      image: "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=600&h=600&fit=crop",
    },
  ],
  "food-drinks": [
    {
      name: "Nescafé Gold Instant Coffee — 200g",
      description: "Smooth and rich instant coffee for late-night study sessions. Just add hot water. Each tin makes approximately 100 cups.",
      priceInCents: 180000, // PKR 1,800
      stock: 25,
      image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&h=600&fit=crop",
    },
    {
      name: "Protein Bar Variety Pack — 12 Bars",
      description: "Mixed flavours including chocolate, peanut butter, and vanilla. 20g protein per bar. No artificial colours. Great for gym-goers and busy students.",
      priceInCents: 240000, // PKR 2,400
      stock: 20,
      image: "https://images.unsplash.com/photo-1561046623-93f570c5e9f7?w=600&h=600&fit=crop",
    },
    {
      name: "Green Tea Premium Bags — 50 Pack",
      description: "Organic green tea from Shogran Valley. Rich in antioxidants. Individually wrapped for freshness. Calming and great for focus during exams.",
      priceInCents: 95000, // PKR 950
      stock: 40,
      image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&h=600&fit=crop",
    },
  ],
  sports: [
    {
      name: "Cosco Football — Size 5",
      description: "FIFA-approved match ball. 32-panel design for consistent flight. Durable PU outer casing. Suitable for grass and artificial turf.",
      priceInCents: 220000, // PKR 2,200
      stock: 15,
      image: "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=600&h=600&fit=crop",
    },
    {
      name: "Yoga & Exercise Mat — 6mm Thick",
      description: "Non-slip TPE yoga mat with alignment lines. 6mm cushioning for joint protection. Lightweight and easy to roll up. Includes carrying strap.",
      priceInCents: 185000, // PKR 1,850
      stock: 22,
      image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&h=600&fit=crop",
    },
    {
      name: "Resistance Bands Set — 5 Levels",
      description: "Five resistance levels from 10 to 50 lbs. Latex-free and skin-safe. Ideal for home workouts, stretching, and physical therapy. Bag included.",
      priceInCents: 120000, // PKR 1,200
      stock: 30,
      image: "https://images.unsplash.com/photo-1598971639058-fab3c3109a00?w=600&h=600&fit=crop",
    },
  ],
  accessories: [
    {
      name: "15.6\" Laptop Backpack — Anti-Theft",
      description: "Water-resistant backpack with padded laptop compartment, hidden back pocket, USB charging port, and multiple organiser pockets. 30L capacity.",
      priceInCents: 580000, // PKR 5,800
      stock: 20,
      image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=600&fit=crop",
    },
    {
      name: "Noise-Isolating Earphones — In-Ear",
      description: "Wired earphones with microphone and volume control. Silicone ear tips in three sizes. Clear highs and punchy bass. Universal 3.5mm jack.",
      priceInCents: 95000, // PKR 950
      stock: 35,
      image: "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&h=600&fit=crop",
    },
    {
      name: "RFID-Blocking Slim Wallet",
      description: "Genuine leather slim wallet with RFID blocking technology. Holds 6 cards and cash. Available in black, brown, and navy. Great gift.",
      priceInCents: 145000, // PKR 1,450
      stock: 18,
      image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&h=600&fit=crop",
    },
  ],
};

function slugify(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

async function main() {
  console.log("🌱 Seeding CampusMart…");

  // ── 1. Categories (upsert — safe to re-run) ──────────────────────────────
  const categories: Array<{ id: string; name: string; slug: string }> = [];
  for (const cat of CATEGORIES) {
    const c = await db.category.upsert({
      where:  { slug: cat.slug },
      update: { icon: cat.icon },
      create: cat,
    });
    categories.push(c);
  }
  console.log(`✅ ${categories.length} categories`);

  // ── 2. Admin user ─────────────────────────────────────────────────────────
  const adminHash = await bcrypt.hash("Admin@123!", 12);
  const admin = await db.user.upsert({
    where:  { email: "admin@campusmart.edu" },
    update: {},
    create: {
      email:        "admin@campusmart.edu",
      passwordHash: adminHash,
      firstName:    "Admin",
      lastName:     "CampusMart",
      role:         "ADMIN",
    },
  });
  console.log(`✅ Admin: admin@campusmart.edu / Admin@123!`);

  // ── 3. Demo buyer ─────────────────────────────────────────────────────────
  const buyerHash = await bcrypt.hash("Student@123!", 12);
  await db.user.upsert({
    where:  { email: "student@uni.edu" },
    update: {},
    create: {
      email:        "student@uni.edu",
      passwordHash: buyerHash,
      firstName:    "Ali",
      lastName:     "Khan",
      role:         "BUYER",
    },
  });
  console.log(`✅ Demo buyer: student@uni.edu / Student@123!`);

  // ── 4. Demo vendor ────────────────────────────────────────────────────────
  const vendorHash = await bcrypt.hash("Vendor@123!", 12);
  const vendorUser = await db.user.upsert({
    where:  { email: "vendor@uni.edu" },
    update: {},
    create: {
      email:        "vendor@uni.edu",
      passwordHash: vendorHash,
      firstName:    "Campus",
      lastName:     "Store",
      role:         "VENDOR",
    },
  });

  const demoVendor = await db.vendor.upsert({
    where:  { userId: vendorUser.id },
    update: {},
    create: {
      userId:      vendorUser.id,
      name:        "Campus Store",
      slug:        "campus-store",
      description: "Your one-stop shop for all campus essentials — electronics, books, stationery, and more.",
      status:      "APPROVED",
    },
  });
  console.log(`✅ Demo vendor: vendor@uni.edu / Vendor@123!`);

  // ── 5. Products — 3 per category ─────────────────────────────────────────
  let productCount = 0;
  for (const cat of categories) {
    const items = PRODUCTS_PER_CATEGORY[cat.slug] ?? [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const slug = `${slugify(item.name)}-${cat.slug}`;

      const existing = await db.product.findUnique({ where: { slug } });
      if (existing) continue; // already seeded

      await db.product.create({
        data: {
          vendorId:    demoVendor.id,
          categoryId:  cat.id,
          name:        item.name,
          slug,
          description: item.description,
          priceInCents: item.priceInCents,
          stock:        item.stock,
          status:       "ACTIVE",
          rating:       4.0 + Math.random() * 0.9,          // 4.0–4.9
          reviewCount:  Math.floor(Math.random() * 80) + 5, // 5–85
          images: {
            create: [{ url: item.image, alt: item.name, position: 0 }],
          },
        },
      });
      productCount++;
    }
  }
  console.log(`✅ ${productCount} products created (3 per category)`);

  // ── 6. 10 extra demo buyers ───────────────────────────────────────────────
  const names = [
    ["Sara", "Ahmed"], ["Usman", "Malik"], ["Fatima", "Shah"],
    ["Hassan", "Qureshi"], ["Zara", "Hussain"], ["Omar", "Baig"],
    ["Hina", "Sheikh"], ["Bilal", "Siddiqui"], ["Nadia", "Rana"], ["Raza", "Mirza"],
  ];
  for (let i = 0; i < names.length; i++) {
    const [fn, ln] = names[i];
    await db.user.upsert({
      where:  { email: `demo${i + 1}@uni.edu` },
      update: {},
      create: {
        email:        `demo${i + 1}@uni.edu`,
        passwordHash: buyerHash,
        firstName:    fn!,
        lastName:     ln!,
        role:         "BUYER",
      },
    });
  }
  console.log(`✅ 10 demo buyer accounts`);

  console.log("\n🎉 Seed complete! Login credentials:");
  console.log("   Admin  → admin@campusmart.edu  / Admin@123!");
  console.log("   Vendor → vendor@uni.edu        / Vendor@123!");
  console.log("   Buyer  → student@uni.edu       / Student@123!");
}

main()
  .catch(e => { console.error("❌ Seed error:", e); process.exit(1); })
  .finally(() => db.$disconnect());
