import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const connectionString =
  process.env.DATABASE_URL ?? "postgresql://postgres:password@localhost:5432/campusmart";
const adapter = new PrismaPg({ connectionString });
const db = new PrismaClient({ adapter });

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

const PRODUCT_IMAGES: Record<string, string[]> = {
  electronics:   ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&fit=crop","https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&fit=crop"],
  books:         ["https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&fit=crop","https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&fit=crop"],
  clothing:      ["https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&fit=crop","https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=600&fit=crop"],
  furniture:     ["https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&fit=crop","https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&fit=crop"],
  stationery:    ["https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=600&fit=crop","https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=600&fit=crop"],
  "food-drinks": ["https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&fit=crop","https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&fit=crop"],
  sports:        ["https://images.unsplash.com/photo-1517649763962-0c623066013b?w=600&fit=crop","https://images.unsplash.com/photo-1529543544282-ea669407fca3?w=600&fit=crop"],
  accessories:   ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&fit=crop","https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600&fit=crop"],
};

const VENDOR_NAMES = [
  "TechHub Store","Campus Books","Dorm Essentials","Campus Style","Art Club Shop",
  "MakerSpace","StatStore","Fresh Bakes","Gear Lab","Print & Design",
  "Campus Sounds","Study Corner","Fit Campus","Green Lab","Design Studio",
  "Campus Eats","Note Perfect","Pixel Works","Campus Craft","Swift Notes",
  "EduTech PK","Campus Buzz","Bright Ideas","Study Fuel","Campus Connect",
  "Spark Electronics","Uni Threads","Campus Creatives","Book Haven","Gadget Zone",
  "Campus Kitchen","Sports Den","Campus Wellness","Eco Store","Campus Hub",
  "Digital Desk","Campus Fashion","Study Buddy","Campus Life","Tech Nest",
  "Campus Tools","Art Supplies Co","Campus Fit","Digital Creatives","Campus Market",
  "Student Tech","Campus Vibes","Uni Shop","Campus Plus","Student Mart",
];

const PRODUCT_NAMES: Record<string, string[]> = {
  electronics:   ["Wireless Headphones","Scientific Calculator","USB-C Hub","Laptop Stand","Portable Charger","Mechanical Keyboard","Webcam HD","Bluetooth Speaker","Smart Watch","LED Desk Lamp","Arduino Kit","Raspberry Pi","Soldering Iron","Multimeter","Oscilloscope","Flash Drive","Mouse Pad","Cable Organizer","Screen Protector","Phone Case"],
  books:         ["Organic Chemistry 8th Ed","Data Structures Textbook","Calculus Early Transcendentals","Physics Halliday","Introduction to Algorithms","Operating Systems Concepts","Database Management","Software Engineering","Computer Networks","Discrete Mathematics","Linear Algebra","Probability & Statistics","Machine Learning","Digital Logic Design","Signals & Systems","C++ Primer","Python Crash Course","Clean Code","Design Patterns","The Pragmatic Programmer"],
  clothing:      ["University Hoodie","Campus T-Shirt","Zipper Jacket","Sweatpants","Cap & Hat","Sports Jersey","Polo Shirt","Casual Shorts","Track Suit","Windbreaker","Printed Tee","Cargo Pants","Fleece Jacket","Denim Jacket","Campus Scarf","Beanie Hat","Gym Shorts","Training Top","Logo Hoodie","Varsity Jacket"],
  furniture:     ["Ergonomic Study Chair","Adjustable Desk Lamp","Bookshelf Unit","Foldable Table","Bedside Organizer","Whiteboard","Drawer Cabinet","Monitor Stand","Bean Bag","Floor Mat","Storage Box","Wardrobe Organizer","Shoe Rack","Wall Shelves","Study Table","Reading Chair","Footstool","Desk Organizer","File Cabinet","Folding Chair"],
  stationery:    ["Ballpoint Pens Pack","Highlighter Set","A4 Notebook","Graph Paper Pad","Stapler","Tape Dispenser","Sticky Notes","Binder Clips","Index Cards","Manila Folders","Correction Fluid","Ruler Set","Compass Set","Protractor","Eraser Pack","Pencil Case","Art Markers","Gel Pens","Spiral Notebook","Planner 2026"],
  "food-drinks": ["Instant Coffee Pack","Energy Drink Box","Protein Bar Pack","Green Tea Bags","Honey Jar","Mixed Nuts","Dark Chocolate","Oat Cookies","Fruit Chips","Rice Crackers","Granola Bars","Almond Milk","Peanut Butter","Dried Fruits","Seed Mix","Instant Noodles","Herbal Tea","Coconut Water","Trail Mix","Vitamin Gummies"],
  sports:        ["Football","Cricket Bat","Badminton Set","Yoga Mat","Jump Rope","Resistance Bands","Water Bottle","Sports Bag","Gym Gloves","Ankle Weights","Skipping Rope","Tennis Racket","Swim Goggles","Cycling Helmet","Running Shoes","Compression Socks","Foam Roller","Pull-Up Bar","Kettlebell","Dumbbell Set"],
  accessories:   ["Laptop Backpack","Crossbody Bag","Cable Bag","Umbrella","Sunglasses","Watch Strap","Phone Wallet","Keychain","Luggage Tag","Passport Holder","Ear Plugs","Travel Pillow","Hand Sanitizer","Face Mask Pack","Reusable Bag","Wallet","Belt","Lanyard","ID Card Holder","Sticker Pack"],
};

function rand(min: number, max: number) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }

function slugify(str: string, suffix: string) {
  return `${str}-${suffix}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

async function main() {
  console.log("🌱 Seeding CampusMart database...");

  // Clean existing data
  await db.orderItem.deleteMany();
  await db.order.deleteMany();
  await db.review.deleteMany();
  await db.wishlistItem.deleteMany();
  await db.productImage.deleteMany();
  await db.product.deleteMany();
  await db.vendor.deleteMany();
  await db.category.deleteMany();
  await db.user.deleteMany();

  // ── Categories ────────────────────────────────────────────────────────────
  const categories = await Promise.all(
    CATEGORIES.map(c => db.category.create({ data: c }))
  );
  console.log(`✅ Created ${categories.length} categories`);

  // ── Admin user ────────────────────────────────────────────────────────────
  const adminHash = await bcrypt.hash("Admin@123!", 12);
  await db.user.create({
    data: { email: "admin@campusmart.edu", passwordHash: adminHash, firstName: "Admin", lastName: "CampusMart", role: "ADMIN" },
  });

  // ── 500 users ─────────────────────────────────────────────────────────────
  const buyerHash = await bcrypt.hash("Student@123!", 12);
  const firstNames = ["Ali","Sara","Ahmed","Fatima","Usman","Ayesha","Hassan","Zara","Omar","Hina","Bilal","Nadia","Raza","Sana","Tariq","Amna","Kamran","Maryam","Shahid","Rabia","Faisal","Sadia","Imran","Noor","Hamza"];
  const lastNames  = ["Khan","Ahmed","Malik","Shah","Qureshi","Hussain","Chaudhry","Baig","Sheikh","Siddiqui","Akhtar","Rana","Mirza","Abbasi","Javed","Butt","Cheema","Dar","Niazi","Bhatti"];

  const userIds: string[] = [];
  const BATCH = 50;
  for (let b = 0; b < 10; b++) {
    const batch = await Promise.all(
      Array.from({ length: BATCH }, (_, i) => {
        const idx   = b * BATCH + i;
        const fn    = pick(firstNames);
        const ln    = pick(lastNames);
        return db.user.create({
          data: { email: `student${idx + 1}@uni.edu`, passwordHash: buyerHash, firstName: fn, lastName: ln, role: "BUYER" },
        });
      })
    );
    userIds.push(...batch.map((u: { id: string }) => u.id));
  }
  console.log(`✅ Created ${userIds.length} buyer users`);

  // ── 50 vendors ────────────────────────────────────────────────────────────
  const vendorHash = await bcrypt.hash("Vendor@123!", 12);
  const vendorIds: string[] = [];

  for (let i = 0; i < 50; i++) {
    const name = VENDOR_NAMES[i] ?? `Vendor ${i + 1}`;
    const user = await db.user.create({
      data: {
        email:        `vendor${i + 1}@uni.edu`,
        passwordHash: vendorHash,
        firstName:    name.split(" ")[0],
        lastName:     name.split(" ")[1] ?? "Store",
        role:         "VENDOR",
      },
    });
    const vendor = await db.vendor.create({
      data: {
        userId:      user.id,
        name,
        slug:        slugify(name, `v${i + 1}`),
        description: `${name} — a trusted student vendor on CampusMart.`,
        status:      "APPROVED",
      },
    });
    vendorIds.push(vendor.id);
  }
  console.log(`✅ Created 50 vendors`);

  // ── 2000 products ─────────────────────────────────────────────────────────
  const productIds: string[] = [];
  const catSlugs = categories.map((c: { slug: string }) => c.slug);
  void catSlugs; // used for reference only

  for (let i = 0; i < 2000; i++) {
    const cat = pick(categories) as { id: string; name: string; slug: string; icon: string | null };
    const names   = PRODUCT_NAMES[cat.slug] ?? ["Generic Product"];
    const baseName = pick(names);
    const name    = `${baseName} ${rand(1, 999)}`;
    const imgs    = PRODUCT_IMAGES[cat.slug] ?? [];
    const imgUrl  = pick(imgs.length ? imgs : ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&fit=crop"]);

    const product = await db.product.create({
      data: {
        vendorId:    pick(vendorIds),
        categoryId:  cat.id,
        name,
        slug:        slugify(baseName, `p${i + 1}`),
        description: `High-quality ${cat.name.toLowerCase()} product. Perfect for university students.`,
        priceInCents: rand(100, 500) * 100, // PKR 100–50000
        stock:        rand(0, 50),
        status:       "ACTIVE",
        rating:       Math.round(rand(30, 50)) / 10,
        reviewCount:  rand(0, 200),
        images:      { create: [{ url: imgUrl, position: 0 }] },
      },
    });
    productIds.push(product.id);
  }
  console.log(`✅ Created 2000 products`);

  // ── 5000 orders ───────────────────────────────────────────────────────────
  const statuses = ["PENDING","CONFIRMED","PROCESSING","READY","COMPLETED","CANCELLED"] as Array<"PENDING"|"CONFIRMED"|"PROCESSING"|"READY"|"COMPLETED"|"CANCELLED">;
  const orderBatch = 100;

  for (let b = 0; b < 50; b++) {
    await Promise.all(
      Array.from({ length: orderBatch }, async () => {
        const userId     = pick(userIds);
        const productId  = pick(productIds);
        const product    = await db.product.findUnique({ where: { id: productId }, select: { priceInCents: true } });
        const price      = product?.priceInCents ?? 50000;
        const qty        = rand(1, 3);
        return db.order.create({
          data: {
            userId,
            status:       pick(statuses),
            totalInCents: price * qty,
            items:        { create: [{ productId, quantity: qty, priceInCents: price }] },
          },
        });
      })
    );
  }
  console.log(`✅ Created 5000 orders`);

  console.log("\n🎉 Seed complete!");
  console.log("Admin login: admin@campusmart.edu / Admin@123!");
  console.log("Vendor login: vendor1@uni.edu / Vendor@123!");
  console.log("Buyer login:  student1@uni.edu / Student@123!");
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
