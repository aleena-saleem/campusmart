/**
 * Deterministic generator for CampusMart demo dataset:
 * - 10 categories (reusing existing categories when present in DB)
 * - 200 unique vendor users & 200 unique vendor profiles (APPROVED)
 * - 5,000 unique products (500 per category, 25 per vendor)
 * - ProductImage HTTPS URLs (category-matched, Unsplash CDN)
 *
 * Pure module: no database calls, no plaintext passwords.
 */

export const DEMO_VENDOR_COUNT = 200;
export const DEMO_BUYER_COUNT = 500;
export const DEMO_PRODUCTS_PER_CATEGORY = 500;
export const DEMO_ORDER_COUNT = 500;
export const DEMO_EMAIL_DOMAIN = "campusmart-demo.edu.pk";

export type DemoOrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "READY"
  | "COMPLETED"
  | "CANCELLED";

export interface DemoCategorySpec {
  name: string;
  slug: string;
  icon: string;
  aliases: string[];
  parentSlug?: string;
}

export interface DemoBuyerSeed {
  index: number;
  firstName: string;
  lastName: string;
  email: string;
  studentId: string;
  phone: string;
}

export interface DemoOrderItemSpec {
  id: string;
  productSlug: string;
  quantity: number;
}

export interface DemoOrderSeed {
  index: number;
  id: string;
  buyerEmail: string;
  status: DemoOrderStatus;
  note: string | null;
  createdAt: Date;
  updatedAt: Date;
  items: DemoOrderItemSpec[];
}

export interface DemoVendorSeed {
  index: number;
  firstName: string;
  lastName: string;
  email: string;
  businessName: string;
  slug: string;
  description: string;
  specialtySlug: string;
}

export interface DemoProductSeed {
  index: number;
  vendorSlug: string;
  categorySlug: string;
  name: string;
  slug: string;
  description: string;
  priceInCents: number;
  stock: number;
  status: "ACTIVE";
  rating: number;
  reviewCount: number;
  imageUrl: string;
  imageAlt: string;
}

export const DEMO_CATEGORIES: DemoCategorySpec[] = [
  { name: "Electronics", slug: "electronics", icon: "💻", aliases: ["electronics", "tech"] },
  { name: "Fashion", slug: "fashion", icon: "👕", aliases: ["fashion", "apparel"] },
  { name: "Shoes", slug: "shoes", icon: "👟", aliases: ["shoes", "footwear"] },
  { name: "Books", slug: "books", icon: "📚", aliases: ["books", "textbooks"] },
  { name: "Stationery", slug: "stationery", icon: "✏️", aliases: ["stationery"] },
  { name: "Accessories", slug: "accessories", icon: "🎒", aliases: ["accessories"] },
  { name: "Beauty", slug: "beauty", icon: "✨", aliases: ["beauty", "skincare", "cosmetics"] },
  { name: "Sports", slug: "sports", icon: "⚽", aliases: ["sports", "fitness"] },
  {
    name: "Home and Living",
    slug: "home-and-living",
    icon: "🏠",
    aliases: ["home and living", "home & living", "home-living", "home-and-living"],
  },
  { name: "Others", slug: "others", icon: "📦", aliases: ["others", "other", "misc"] },
];

// 40 additional categories (10 base + 40 new = 50 total categories)
export const DEMO_ADDITIONAL_CATEGORIES: DemoCategorySpec[] = [
  { name: "Mobile Phones", slug: "mobile-phones", icon: "📱", aliases: ["mobile phones", "smartphones"], parentSlug: "electronics" },
  { name: "Laptops", slug: "laptops", icon: "💻", aliases: ["laptops", "notebooks-pc"], parentSlug: "electronics" },
  { name: "Tablets", slug: "tablets", icon: "📲", aliases: ["tablets", "ipads"], parentSlug: "electronics" },
  { name: "Headphones", slug: "headphones", icon: "🎧", aliases: ["headphones", "earphones", "audio"], parentSlug: "electronics" },
  { name: "Smartwatches", slug: "smartwatches", icon: "⌚", aliases: ["smartwatches", "smart watches"], parentSlug: "electronics" },
  { name: "Gaming", slug: "gaming", icon: "🎮", aliases: ["gaming", "video games"], parentSlug: "electronics" },
  { name: "Computer Accessories", slug: "computer-accessories", icon: "🖱️", aliases: ["computer accessories", "pc accessories"], parentSlug: "electronics" },
  { name: "Cameras", slug: "cameras", icon: "📷", aliases: ["cameras", "photography"], parentSlug: "electronics" },
  { name: "Men's Clothing", slug: "mens-clothing", icon: "👔", aliases: ["men's clothing", "mens clothing", "menswear"], parentSlug: "fashion" },
  { name: "Women's Clothing", slug: "womens-clothing", icon: "👗", aliases: ["women's clothing", "womens clothing", "womenswear"], parentSlug: "fashion" },
  { name: "Traditional Wear", slug: "traditional-wear", icon: "🧥", aliases: ["traditional wear", "ethnic wear"], parentSlug: "fashion" },
  { name: "Bags", slug: "bags", icon: "👜", aliases: ["bags", "backpacks"], parentSlug: "accessories" },
  { name: "Watches", slug: "watches", icon: "🕰️", aliases: ["watches", "wristwatches"], parentSlug: "accessories" },
  { name: "Jewelry", slug: "jewelry", icon: "💍", aliases: ["jewelry", "jewellery"], parentSlug: "accessories" },
  { name: "Sneakers", slug: "sneakers", icon: "👟", aliases: ["sneakers", "trainers"], parentSlug: "shoes" },
  { name: "Sandals", slug: "sandals", icon: "🩴", aliases: ["sandals", "slippers", "slides"], parentSlug: "shoes" },
  { name: "Formal Shoes", slug: "formal-shoes", icon: "👞", aliases: ["formal shoes", "dress shoes"], parentSlug: "shoes" },
  { name: "Textbooks", slug: "textbooks", icon: "📖", aliases: ["textbooks", "course books"], parentSlug: "books" },
  { name: "Engineering Books", slug: "engineering-books", icon: "📐", aliases: ["engineering books"], parentSlug: "books" },
  { name: "Programming Books", slug: "programming-books", icon: "📘", aliases: ["programming books", "coding books"], parentSlug: "books" },
  { name: "Notebooks", slug: "notebooks", icon: "📓", aliases: ["notebooks", "journals"], parentSlug: "stationery" },
  { name: "Pens", slug: "pens", icon: "🖊️", aliases: ["pens", "markers"], parentSlug: "stationery" },
  { name: "Art Supplies", slug: "art-supplies", icon: "🎨", aliases: ["art supplies", "craft supplies"], parentSlug: "stationery" },
  { name: "Skincare", slug: "skincare", icon: "🧴", aliases: ["skincare", "skin care"], parentSlug: "beauty" },
  { name: "Makeup", slug: "makeup", icon: "💄", aliases: ["makeup", "cosmetics"], parentSlug: "beauty" },
  { name: "Haircare", slug: "haircare", icon: "🪮", aliases: ["haircare", "hair care"], parentSlug: "beauty" },
  { name: "Perfumes", slug: "perfumes", icon: "🌸", aliases: ["perfumes", "fragrances"], parentSlug: "beauty" },
  { name: "Fitness Equipment", slug: "fitness-equipment", icon: "🏋️", aliases: ["fitness equipment", "gym gear"], parentSlug: "sports" },
  { name: "Sportswear", slug: "sportswear", icon: "🏃", aliases: ["sportswear", "activewear"], parentSlug: "sports" },
  { name: "Football", slug: "football", icon: "⚽", aliases: ["football", "soccer"], parentSlug: "sports" },
  { name: "Cricket", slug: "cricket", icon: "🏏", aliases: ["cricket"], parentSlug: "sports" },
  { name: "Cycling", slug: "cycling", icon: "🚴", aliases: ["cycling", "bikes"], parentSlug: "sports" },
  { name: "Kitchen Essentials", slug: "kitchen-essentials", icon: "🍳", aliases: ["kitchen essentials", "kitchenware"], parentSlug: "home-and-living" },
  { name: "Furniture", slug: "furniture", icon: "🪑", aliases: ["furniture"], parentSlug: "home-and-living" },
  { name: "Bedding", slug: "bedding", icon: "🛏️", aliases: ["bedding", "linens"], parentSlug: "home-and-living" },
  { name: "Lighting", slug: "lighting", icon: "💡", aliases: ["lighting", "lamps"], parentSlug: "home-and-living" },
  { name: "Room Decor", slug: "room-decor", icon: "🪴", aliases: ["room decor", "home decor", "decor"], parentSlug: "home-and-living" },
  { name: "Storage", slug: "storage", icon: "🗄️", aliases: ["storage", "organizers"], parentSlug: "home-and-living" },
  { name: "Cleaning Supplies", slug: "cleaning-supplies", icon: "🧹", aliases: ["cleaning supplies", "cleaning"], parentSlug: "home-and-living" },
  { name: "Musical Instruments", slug: "musical-instruments", icon: "🎸", aliases: ["musical instruments", "music"], parentSlug: "others" },
];

export const ALL_DEMO_CATEGORIES: DemoCategorySpec[] = [
  ...DEMO_CATEGORIES,
  ...DEMO_ADDITIONAL_CATEGORIES,
];

// ─── Deterministic PRNG (Mulberry32) ─────────────────────────────────────────
function createRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function roundPricePkr(raw: number): number {
  if (raw < 500) return Math.max(100, Math.round(raw / 50) * 50);
  if (raw < 5000) return Math.round(raw / 100) * 100;
  return Math.round(raw / 250) * 250;
}

// ─── Vendor Names (Pakistani Campus Context) ─────────────────────────────────
const FIRST_NAMES = [
  "Ahmed", "Ali", "Ayesha", "Bilal", "Danish", "Emaan", "Faisal", "Fatima",
  "Hamza", "Hassan", "Hira", "Hussain", "Ibrahim", "Imran", "Iqra", "Junaid",
  "Kamran", "Khadija", "Laiba", "Maham", "Mariam", "Mina", "Muhammad", "Nadia",
  "Nimra", "Noman", "Omar", "Rabia", "Rafay", "Raza", "Saad", "Saba",
  "Sana", "Sara", "Shahzaib", "Shayan", "Sohaib", "Taha", "Talha", "Tayyab",
  "Umar", "Usman", "Waleed", "Yasir", "Zain", "Zainab", "Zara", "Zeeshan",
  "Areeba", "Asad", "Basit", "Farhan", "Haris", "Jawad", "Komal", "Mehwish",
  "Munib", "Nabeel", "Qasim", "Rida", "Salman", "Samina", "Shahid", "Tania",
];

const LAST_NAMES = [
  "Abbasi", "Afridi", "Ahmed", "Akhtar", "Alam", "Anwar", "Arshad", "Aslam",
  "Aziz", "Baig", "Bhatti", "Butt", "Chaudhry", "Dar", "Farooq", "Ghafoor",
  "Gilani", "Habib", "Hameed", "Haq", "Hashmi", "Hussain", "Iqbal", "Javed",
  "Kamal", "Kazmi", "Khan", "Lodhi", "Mahmood", "Malik", "Mansoor", "Mirza",
  "Mufti", "Nadeem", "Naqvi", "Nawaz", "Niazi", "Pasha", "Qureshi", "Raja",
  "Rana", "Rashid", "Rehman", "Rizvi", "Saeed", "Sattar", "Shah", "Sheikh",
  "Siddiqui", "Sohail", "Sultan", "Syed", "Tahir", "Tariq", "Usmani", "Yousaf",
];

const STORE_PREFIXES: Record<string, string[]> = {
  electronics: ["TechHub", "ByteZone", "CircuitCraft", "VoltEdge", "PixelPeak"],
  fashion: ["CampusThreads", "UrbanLoom", "DesiVogue", "StyleOrbit", "CottonCraft"],
  shoes: ["StrideLab", "SoleCraft", "KicksPoint", "StepVista", "FootwearCo"],
  books: ["PageTurner", "ScholarShelf", "BookNook", "ReadMore", "CampusPress"],
  stationery: ["InkWell", "NoteCraft", "DeskMates", "PenPal", "PaperMint"],
  accessories: ["CarryAll", "ModishEdge", "AuraGoods", "PocketLine", "StrapStudio"],
  beauty: ["GlowCorner", "PureBotanics", "VelvetSkin", "LumeCare", "BloomBox"],
  sports: ["PeakPlay", "ActiveZone", "MatchPoint", "FitForge", "ArenaGear"],
  "home-and-living": ["DormHaven", "CozyNest", "HomeCraft", "RoomVibe", "WarmSpace"],
  others: ["UniFinds", "CampusBazaar", "EverydayMart", "QuickPick", "SmartVault"],
};

const STORE_SUFFIXES = [
  "Store", "Mart", "Hub", "Corner", "Studio", "Collective", "Outlet", "Exchange",
  "Goods", "Supply", "Gallery", "Boutique", "Depot", "Emporium", "Shop", "Traders",
  "Point", "House", "Works", "Direct",
];

const CAMPUS_TAGS = [
  "Main Campus", "Hostel Block", "Student Centre", "Gate 2", "Faculty Wing",
  "Engineering Block", "CS Lounge", "Business School", "Library Plaza", "South Campus",
];

const SPECIALTY_BLURBS: Record<string, string> = {
  electronics: "Curated tech gadgets, lab components, audio gear, and study-ready accessories tested for student life.",
  fashion: "Everyday campus apparel, hoodies, kurtas, and casual layers chosen for comfort across every semester.",
  shoes: "Reliable sneakers, formal shoes, runners, and slides sourced for daily campus walks and events.",
  books: "New and lightly-used university textbooks, programming references, fiction, and exam prep guides.",
  stationery: "Quality notebooks, pens, art supplies, geometry kits, and desk essentials for organized studying.",
  accessories: "Durable backpacks, watches, wallets, eyewear, and everyday carry items built for busy students.",
  beauty: "Authentic skincare, fragrances, haircare, and personal grooming essentials with campus-friendly pricing.",
  sports: "Match-grade balls, rackets, gym gear, and hydration bottles supporting campus athletics and fitness.",
  "home-and-living": "Practical dorm furniture, lamps, mugs, storage organizers, and cozy decor for hostel and room setups.",
  others: "Handy everyday campus finds, travel kits, snacks, organizers, and student-made essentials.",
};

// ─── Category Product Catalogs (20 items × 5 brands × 5 variants = 500 each) ──
interface BaseProductItem {
  title: string;
  minPkr: number;
  maxPkr: number;
  summary: string;
  imageIndex: number;
}

interface CategoryCatalog {
  brands: string[];
  variants: string[];
  images: string[];
  items: BaseProductItem[];
}

// Unsplash URLs verified as HTTP 404 on live check — kept here (rather than shifting
// catalog image indices) so products referencing them are seeded without ProductImage rows.
export const KNOWN_BROKEN_IMAGE_URLS: ReadonlySet<string> = new Set([
  "https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600&h=600&fit=crop",
  "https://images.unsplash.com/photo-1533867617858-e7d9790cfe0a?w=600&h=600&fit=crop",
  "https://images.unsplash.com/photo-1608248597359-994689729d7ad?w=600&h=600&fit=crop",
  "https://images.unsplash.com/photo-1561046623-93f570c5e9f7?w=600&h=600&fit=crop",
]);

// Every URL below is HTTPS on images.unsplash.com (supported by next.config.ts).
// Use `npm run db:seed:demo -- --verify-images` to verify URLs and skip any failing ones.
export const CATEGORY_CATALOGS: Record<string, CategoryCatalog> = {
  electronics: {
    brands: ["AnkerTech", "SoundPeak", "VoltCore", "NovaGear", "LogiPro"],
    variants: ["Black Edition", "Silver Pro", "Compact Series", "2026 Model", "Campus Bundle"],
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600&h=600&fit=crop",
    ],
    items: [
      { title: "Wireless Over-Ear Headphones", minPkr: 4500, maxPkr: 14500, summary: "Balanced bass, padded earcups, and long battery life for quiet library study sessions.", imageIndex: 0 },
      { title: "Bluetooth Earbuds with Mic", minPkr: 2400, maxPkr: 8500, summary: "Clear call pickup, quick-charge pocket case, and stable wireless pairing for classes.", imageIndex: 1 },
      { title: "Wired Studio Monitoring Headphones", minPkr: 3200, maxPkr: 9800, summary: "Crisp acoustic isolation with detachable 3.5mm cable suited for editing and music.", imageIndex: 1 },
      { title: "USB-C Multi-Port Hub", minPkr: 2200, maxPkr: 6500, summary: "Adds HDMI, USB 3.0, and SD card expansion for thin university laptops.", imageIndex: 2 },
      { title: "Adjustable Aluminium Laptop Stand", minPkr: 1900, maxPkr: 4800, summary: "Ergonomic ventilated riser that reduces neck strain during long coding nights.", imageIndex: 2 },
      { title: "Portable SSD External Drive 512GB", minPkr: 11500, maxPkr: 19500, summary: "Shock-resistant high-speed storage for lecture recordings, CAD files, and backups.", imageIndex: 2 },
      { title: "Mechanical Wireless Keyboard", minPkr: 5200, maxPkr: 13500, summary: "Tactile switches, compact desk footprint, and multi-device Bluetooth connectivity.", imageIndex: 2 },
      { title: "Ergonomic Optical Mouse", minPkr: 1400, maxPkr: 4900, summary: "Contoured grip with adjustable DPI and silent clicks for quiet study halls.", imageIndex: 2 },
      { title: "Arduino Starter Learning Kit", minPkr: 3600, maxPkr: 7800, summary: "Microcontroller board, breadboard, sensors, and jumper wires for EE and CS labs.", imageIndex: 3 },
      { title: "Raspberry Pi Sensor Expansion Pack", minPkr: 2800, maxPkr: 6900, summary: "Plug-and-play ultrasonic, temperature, and motion modules for semester projects.", imageIndex: 3 },
      { title: "Digital Soldering Iron Kit", minPkr: 1800, maxPkr: 5200, summary: "Adjustable temperature control with stand, solder wire, and precision tweezers.", imageIndex: 3 },
      { title: "Logic Breadboard Prototyping Set", minPkr: 1200, maxPkr: 3400, summary: "830-point boards with power rail module and color-coded wiring for circuit design.", imageIndex: 3 },
      { title: "Scientific Engineering Calculator", minPkr: 2100, maxPkr: 4500, summary: "Exam-approved multi-line display supporting matrices, calculus, and statistics.", imageIndex: 4 },
      { title: "Fast Charging Power Bank 20000mAh", minPkr: 3800, maxPkr: 8200, summary: "Dual USB outputs with PD fast charging to keep phones powered all day on campus.", imageIndex: 4 },
      { title: "65W GaN Laptop Wall Charger", minPkr: 3500, maxPkr: 7600, summary: "Foldable compact adapter capable of charging laptops, tablets, and smartphones.", imageIndex: 4 },
      { title: "1080p Autofocus USB Webcam", minPkr: 2900, maxPkr: 7200, summary: "Wide-angle lens with built-in noise-reducing mic for online vivas and meetings.", imageIndex: 2 },
      { title: "Portable Mini Bluetooth Speaker", minPkr: 2000, maxPkr: 5800, summary: "Punchy 360-degree sound with water-resistant shell for hostel rooms and outings.", imageIndex: 0 },
      { title: "Smart Digital Desk Clock", minPkr: 1500, maxPkr: 3800, summary: "Clear LED readout with alarm, temperature gauge, and Pomodoro timer presets.", imageIndex: 4 },
      { title: "Noise-Cancelling USB Microphone", minPkr: 4200, maxPkr: 11200, summary: "Cardioid pickup ideal for podcasts, presentations, and voiceover recordings.", imageIndex: 1 },
      { title: "Digital Multimeter Tester", minPkr: 1900, maxPkr: 5400, summary: "Auto-ranging AC/DC voltage, current, and resistance meter with backlit display.", imageIndex: 3 },
    ],
  },
  fashion: {
    brands: ["LoomCraft", "PakWeave", "CampusFit", "DuskLine", "BreezeCotton"],
    variants: ["Charcoal", "Navy Blue", "Olive Green", "Stone Grey", "Classic Fit"],
    images: [
      "https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&h=600&fit=crop",
    ],
    items: [
      { title: "Fleece Pullover Hoodie", minPkr: 2600, maxPkr: 5200, summary: "Brushed cotton-fleece warmth with kangaroo pocket and double-lined hood.", imageIndex: 0 },
      { title: "Heavyweight Drop-Shoulder Hoodie", minPkr: 3000, maxPkr: 5800, summary: "Relaxed silhouette in breathable 320gsm jersey for crisp winter mornings.", imageIndex: 0 },
      { title: "Zip-Up Campus Sweatshirt", minPkr: 2500, maxPkr: 4900, summary: "Easy layering zipper top with ribbed cuffs and durable stitching.", imageIndex: 0 },
      { title: "Crewneck Everyday Sweatshirt", minPkr: 2000, maxPkr: 4200, summary: "Soft interior lining that pairs easily with jeans or chinos for lectures.", imageIndex: 0 },
      { title: "Dry-Fit Campus Polo Shirt", minPkr: 1500, maxPkr: 3100, summary: "Moisture-wicking pique fabric keeping you cool during presentations and labs.", imageIndex: 1 },
      { title: "Combed Cotton Basic T-Shirt", minPkr: 950, maxPkr: 2100, summary: "Pre-shrunk breathable tee crafted for everyday layering across seasons.", imageIndex: 1 },
      { title: "Oversized Graphic Street Tee", minPkr: 1300, maxPkr: 2600, summary: "Relaxed cut with fade-resistant campus-inspired front print.", imageIndex: 1 },
      { title: "Oxford Button-Down Shirt", minPkr: 2200, maxPkr: 4400, summary: "Smart-casual woven cotton ideal for internships, vivas, and society events.", imageIndex: 1 },
      { title: "Linen Summer Kurta", minPkr: 2400, maxPkr: 4800, summary: "Airy tailored kurta with wooden buttons suited for warm afternoons and Fridays.", imageIndex: 1 },
      { title: "Embroidered Cotton Lawn Shirt", minPkr: 2800, maxPkr: 5600, summary: "Soft breathable lawn with subtle neckline detailing and vibrant finish.", imageIndex: 1 },
      { title: "Athletic Tracksuit Full Set", minPkr: 3600, maxPkr: 6800, summary: "Matching zip jacket and tapered joggers designed for comfort and mobility.", imageIndex: 2 },
      { title: "Slim-Fit Chino Trousers", minPkr: 2200, maxPkr: 4500, summary: "Stretch-twill chinos featuring deep pockets and crease-resistant finish.", imageIndex: 2 },
      { title: "Relaxed Fit Denim Jeans", minPkr: 2800, maxPkr: 5400, summary: "Mid-weight washed denim built to handle daily commuting and wear.", imageIndex: 2 },
      { title: "Cargo Utility Joggers", minPkr: 2400, maxPkr: 4700, summary: "Multi-pocket cotton twill joggers with drawstring waist and ankle cuffs.", imageIndex: 2 },
      { title: "Lightweight Bomber Jacket", minPkr: 3800, maxPkr: 7500, summary: "Wind-resistant shell with smooth lining perfect for evening rides.", imageIndex: 2 },
      { title: "Denim Trucker Jacket", minPkr: 4200, maxPkr: 8200, summary: "Classic button-front outer layer that holds shape wash after wash.", imageIndex: 0 },
      { title: "Knitted Cardigan Sweater", minPkr: 2600, maxPkr: 5200, summary: "Soft mid-weight knitwear offering neat warmth for lecture halls.", imageIndex: 0 },
      { title: "Padded Winter Puffer Vest", minPkr: 3200, maxPkr: 6400, summary: "Insulated sleeveless jacket giving core warmth without restricting movement.", imageIndex: 2 },
      { title: "Classic Cotton Shalwar Kameez", minPkr: 3400, maxPkr: 6800, summary: "Stitched wash-and-wear suit tailored for campus ceremonies and gatherings.", imageIndex: 1 },
      { title: "Casual Check Flannel Shirt", minPkr: 1900, maxPkr: 3800, summary: "Brushed plaid button-up that doubles as a light overshirt.", imageIndex: 1 },
    ],
  },
  shoes: {
    brands: ["StridePK", "ApexSole", "UrbanStep", "TrailWalk", "VelocityFoot"],
    variants: ["Size 39–40", "Size 41–42", "Size 43–44", "Matte Black", "Cloud White"],
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1533867617858-e7d9790cfe0a?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600&h=600&fit=crop",
    ],
    items: [
      { title: "Breathable Mesh Running Shoes", minPkr: 3800, maxPkr: 9200, summary: "Responsive foam midsole and airy upper made for jogging and brisk walks.", imageIndex: 0 },
      { title: "Low-Top Classic Street Sneakers", minPkr: 3200, maxPkr: 7800, summary: "Clean stitched upper with grippy rubber sole matching everyday outfits.", imageIndex: 1 },
      { title: "High-Top Canvas Sneakers", minPkr: 2800, maxPkr: 6200, summary: "Timeless lace-up ankle profile with reinforced toe cap and cushioned insole.", imageIndex: 1 },
      { title: "Lightweight Gym Training Shoes", minPkr: 4000, maxPkr: 8800, summary: "Stable flat heel base offering lateral support for workouts and cardio.", imageIndex: 0 },
      { title: "Slip-On Knit Walkers", minPkr: 2600, maxPkr: 5600, summary: "Sock-like stretch fit ideal for rushing between classes.", imageIndex: 0 },
      { title: "Suede Penny Loafers", minPkr: 4200, maxPkr: 8600, summary: "Refined slip-on loafers suited for presentations, interviews, and dinners.", imageIndex: 2 },
      { title: "Formal Leather Derby Shoes", minPkr: 4800, maxPkr: 9800, summary: "Polished stitched sole dress shoes built for smart office and seminar attire.", imageIndex: 2 },
      { title: "Handcrafted Peshawari Chappal", minPkr: 3400, maxPkr: 7200, summary: "Traditional double-sole leather sandal providing sturdy comfort for events.", imageIndex: 2 },
      { title: "Leather Chelsea Ankle Boots", minPkr: 5500, maxPkr: 11800, summary: "Elastic side-gore winter boots combining weather resistance with sleek styling.", imageIndex: 3 },
      { title: "Trail Grip Hiking Boots", minPkr: 6200, maxPkr: 12900, summary: "Deep-lug traction and padded collar ready for northern campus trips.", imageIndex: 3 },
      { title: "Retro Chunky Court Trainers", minPkr: 3900, maxPkr: 8400, summary: "Layered synthetic and mesh paneling with shock-absorbing heel pod.", imageIndex: 1 },
      { title: "Indoor Futsal Grip Shoes", minPkr: 3200, maxPkr: 6900, summary: "Non-marking gum outsole engineered for quick turns on campus courts.", imageIndex: 0 },
      { title: "Cushioned Recovery Slides", minPkr: 1200, maxPkr: 2800, summary: "Waterproof contoured EVA footbed ideal for hostel rooms and post-gym wear.", imageIndex: 1 },
      { title: "Minimalist Driving Moccasins", minPkr: 3800, maxPkr: 7600, summary: "Soft flexible upper with pebbled rubber grips for all-day ease.", imageIndex: 2 },
      { title: "Strappy Flat Daily Sandals", minPkr: 1900, maxPkr: 4100, summary: "Lightweight warm-weather footwear with soft cushioned arch support.", imageIndex: 2 },
      { title: "Waterproof Rain Boots", minPkr: 3400, maxPkr: 6500, summary: "Sealed seam construction keeping feet dry during monsoon campus commutes.", imageIndex: 3 },
      { title: "Badminton Court Shoes", minPkr: 4200, maxPkr: 8900, summary: "High-traction pivot zones with breathable tongue for fast rallies.", imageIndex: 0 },
      { title: "Classic Oxford Brogues", minPkr: 4900, maxPkr: 9900, summary: "Perforated cap-toe dress shoe crafted for formal ceremonies and weddings.", imageIndex: 2 },
      { title: "Casual Boat Shoes", minPkr: 3400, maxPkr: 6900, summary: "Contrast stitching and slip-resistant outsole for effortless weekend wear.", imageIndex: 2 },
      { title: "Arch-Support Marathon Trainers", minPkr: 5200, maxPkr: 11200, summary: "Dual-density cushioning built to sustain high weekly mileage comfortably.", imageIndex: 0 },
    ],
  },
  books: {
    brands: ["OxfordEd", "PearsonPK", "CampusPress", "TechReads", "ClassicHouse"],
    variants: ["Paperback", "Hardcover", "Revised Edition", "Student Copy", "Annotated Edition"],
    images: [
      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&h=600&fit=crop",
    ],
    items: [
      { title: "Data Structures & Algorithms Guide", minPkr: 1800, maxPkr: 6200, summary: "Step-by-step coverage of trees, graphs, sorting, and complexity analysis.", imageIndex: 0 },
      { title: "Clean Software Engineering Handbook", minPkr: 1600, maxPkr: 4800, summary: "Practical design principles, refactoring patterns, and readable code practices.", imageIndex: 1 },
      { title: "Calculus & Analytic Geometry", minPkr: 1900, maxPkr: 5400, summary: "First-year engineering mathematics with worked exercises and problem sets.", imageIndex: 0 },
      { title: "Organic Chemistry Principles", minPkr: 2100, maxPkr: 5800, summary: "Reaction mechanisms, stereochemistry, and spectroscopy explained clearly.", imageIndex: 1 },
      { title: "Fundamentals of University Physics", minPkr: 2200, maxPkr: 6100, summary: "Mechanics, electromagnetism, optics, and thermodynamics with diagrams.", imageIndex: 0 },
      { title: "Database Systems & SQL Design", minPkr: 1700, maxPkr: 4900, summary: "Relational modeling, normalization, indexing, and transaction processing.", imageIndex: 1 },
      { title: "Operating Systems Concepts", minPkr: 1900, maxPkr: 5300, summary: "Processes, concurrency, memory management, and file system architecture.", imageIndex: 0 },
      { title: "Machine Learning Foundations", minPkr: 2400, maxPkr: 6500, summary: "Supervised, unsupervised, and neural modeling with intuitive math derivations.", imageIndex: 1 },
      { title: "Digital Logic & Computer Design", minPkr: 1500, maxPkr: 4200, summary: "Boolean algebra, combinational circuits, flip-flops, and FSM synthesis.", imageIndex: 0 },
      { title: "Principles of Macroeconomics", minPkr: 1400, maxPkr: 3900, summary: "Monetary policy, inflation, GDP dynamics, and international trade basics.", imageIndex: 1 },
      { title: "Financial Accounting Essentials", minPkr: 1600, maxPkr: 4500, summary: "Ledger entries, balance sheets, cash flows, and ratio analysis examples.", imageIndex: 0 },
      { title: "Introduction to Psychology", minPkr: 1700, maxPkr: 4600, summary: "Cognitive behavior, memory, motivation, and social research case studies.", imageIndex: 1 },
      { title: "World History Concise Atlas", minPkr: 1300, maxPkr: 3600, summary: "Chronological timelines and historical maps spanning ancient to modern eras.", imageIndex: 0 },
      { title: "Modern South Asian Literature", minPkr: 950, maxPkr: 2600, summary: "Selected short stories and novels from celebrated regional authors.", imageIndex: 1 },
      { title: "Atomic Productivity Workbook", minPkr: 850, maxPkr: 2200, summary: "Actionable habit frameworks tailored for focused exam preparation.", imageIndex: 0 },
      { title: "IELTS & GRE Verbal Prep Manual", minPkr: 1500, maxPkr: 3900, summary: "Practice tests, high-frequency vocabulary lists, and essay scoring rubrics.", imageIndex: 1 },
      { title: "Probability & Statistics for Engineers", minPkr: 1800, maxPkr: 4900, summary: "Distributions, hypothesis testing, regression, and applied engineering problems.", imageIndex: 0 },
      { title: "Computer Networking Top-Down Approach", minPkr: 2000, maxPkr: 5600, summary: "TCP/IP protocols, routing algorithms, HTTP, DNS, and network security.", imageIndex: 1 },
      { title: "Startup Strategy & Lean Playbook", minPkr: 1200, maxPkr: 3200, summary: "Customer discovery, MVP validation, and campus entrepreneurship lessons.", imageIndex: 0 },
      { title: "Urdu Poetry Selected Anthology", minPkr: 800, maxPkr: 2400, summary: "Classic ghazals and nazms with glossary notes for literature lovers.", imageIndex: 1 },
    ],
  },
  stationery: {
    brands: ["NoteCraft", "StabiloLine", "PilotEdge", "PaperMint", "InkMaster"],
    variants: ["Pack of 3", "Assorted Colours", "Pastel Set", "Classic Black", "Student Value"],
    images: [
      "https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1517842645767-c639042777db?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=600&h=600&fit=crop",
    ],
    items: [
      { title: "A4 Spiral Ruled Notebook 200 Pages", minPkr: 450, maxPkr: 1200, summary: "Thick 80gsm bleed-resistant paper with tough laminated cover for lectures.", imageIndex: 1 },
      { title: "Dot-Grid Bullet Journal", minPkr: 650, maxPkr: 1600, summary: "Lay-flat stitched binding with numbered pages and ribbon bookmark.", imageIndex: 1 },
      { title: "Chisel-Tip Highlighter Set", minPkr: 550, maxPkr: 1400, summary: "Smudge-free pastel and bright inks suited for dense textbook annotation.", imageIndex: 0 },
      { title: "0.5mm Gel Ink Rollerball Pens", minPkr: 350, maxPkr: 1100, summary: "Quick-drying smooth flow preventing ink smears during fast note-taking.", imageIndex: 2 },
      { title: "Metal Case Engineering Geometry Box", minPkr: 450, maxPkr: 1300, summary: "Precision compass, divider, protractor, and set squares for drawing labs.", imageIndex: 2 },
      { title: "Sticky Notes & Index Tab Organizer", minPkr: 300, maxPkr: 850, summary: "Repositionable neon page markers for textbook chapters and revision.", imageIndex: 0 },
      { title: "Mechanical Drafting Pencil 0.7mm", minPkr: 400, maxPkr: 1200, summary: "Weighted grip barrel with spare HB leads and built-in eraser cap.", imageIndex: 2 },
      { title: "Fine-Liner Sketch & Diagram Pens", minPkr: 700, maxPkr: 1800, summary: "Consistent archival tips ideal for architecture sketches and graphs.", imageIndex: 0 },
      { title: "Accordion File Folder 12-Pocket", minPkr: 650, maxPkr: 1500, summary: "Water-resistant expanding organizer separating handouts by course code.", imageIndex: 0 },
      { title: "Academic Weekly Desk Planner", minPkr: 550, maxPkr: 1400, summary: "Undated semester layout tracking assignments, quizzes, and deadlines.", imageIndex: 1 },
      { title: "Acrylic Paint & Brush Art Set", minPkr: 1200, maxPkr: 3200, summary: "Rich pigmented tubes with flat and round brushes for studio projects.", imageIndex: 0 },
      { title: "A3 Drawing Pad 160gsm", minPkr: 600, maxPkr: 1600, summary: "Textured acid-free sheets designed for charcoal, ink, and graphite work.", imageIndex: 1 },
      { title: "Stainless Steel Craft Ruler & Cutter", minPkr: 350, maxPkr: 900, summary: "Sharp straight-edge toolkit for poster boards and model making.", imageIndex: 2 },
      { title: "Hardcover Lab Record Register", minPkr: 400, maxPkr: 950, summary: "Graph-ruled facing pages formatted for science and engineering experiments.", imageIndex: 1 },
      { title: "Dry-Erase Whiteboard Marker Set", minPkr: 450, maxPkr: 1100, summary: "Low-odor bold ink markers with magnetic cap eraser for study rooms.", imageIndex: 2 },
      { title: "Heavy-Duty Desk Stapler Kit", minPkr: 500, maxPkr: 1250, summary: "Includes staple remover and 1,000 pins for binding printed reports.", imageIndex: 0 },
      { title: "Mesh Pencil Pouch Organizer", minPkr: 350, maxPkr: 950, summary: "Multi-compartment zippered case holding pens, USB drives, and rulers.", imageIndex: 0 },
      { title: "Fountain Pen with Ink Cartridges", minPkr: 750, maxPkr: 2400, summary: "Smooth medium nib delivering crisp handwriting for exams and letters.", imageIndex: 2 },
      { title: "Binder Clips & Paperclip Caddy", minPkr: 250, maxPkr: 650, summary: "Assorted metal clips neatly packed for keeping loose notes together.", imageIndex: 0 },
      { title: "Flashcards Revision Ring Pack", minPkr: 300, maxPkr: 800, summary: "300 thick ruled study cards bound on removable metal rings.", imageIndex: 1 },
    ],
  },
  accessories: {
    brands: ["CarryCo", "LeatherCraft", "ModishPK", "EverLine", "NomadGear"],
    variants: ["Obsidian Black", "Saddle Brown", "Olive Canvas", "Slate Grey", "Minimal Edition"],
    images: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&h=600&fit=crop",
    ],
    items: [
      { title: "Anti-Theft Laptop Backpack 15.6\"", minPkr: 3200, maxPkr: 7800, summary: "Water-resistant fabric with padded tech sleeve and hidden passport pocket.", imageIndex: 0 },
      { title: "Canvas University Tote Bag", minPkr: 1400, maxPkr: 3200, summary: "Spacious stitched tote carrying textbooks, water bottle, and tablet easily.", imageIndex: 0 },
      { title: "Crossbody Messenger Sling Bag", minPkr: 1900, maxPkr: 4400, summary: "Compact everyday carry organizer with adjustable strap and quick-access zip.", imageIndex: 0 },
      { title: "RFID Slim Leather Wallet", minPkr: 1200, maxPkr: 3100, summary: "Compact bifold holding six cards and cash while blocking contactless skimming.", imageIndex: 1 },
      { title: "Minimalist Card Holder Sleeve", minPkr: 850, maxPkr: 2100, summary: "Front-pocket friendly leather sleeve with pull-tab card eject slot.", imageIndex: 1 },
      { title: "Padded Laptop Sleeve 14\"", minPkr: 1500, maxPkr: 3400, summary: "Soft fleece interior protecting ultrabooks from scratches inside backpacks.", imageIndex: 0 },
      { title: "Classic Analog Wristwatch", minPkr: 2800, maxPkr: 7900, summary: "Clean minimalist dial with durable strap and splash-resistant casing.", imageIndex: 1 },
      { title: "UV400 Polarized Sunglasses", minPkr: 1300, maxPkr: 3600, summary: "Lightweight frame reducing campus glare with hard protective carrying case.", imageIndex: 1 },
      { title: "Full-Grain Leather Belt", minPkr: 1400, maxPkr: 3400, summary: "Brushed metal buckle suited for both formal trousers and casual jeans.", imageIndex: 1 },
      { title: "Tech Cable Travel Organizer", minPkr: 950, maxPkr: 2400, summary: "Elastic loops neatly storing chargers, earbuds, flash drives, and adapters.", imageIndex: 0 },
      { title: "Weatherproof Backpack Rain Cover", minPkr: 600, maxPkr: 1400, summary: "Elasticated reflective cover keeping books and laptops dry in downpours.", imageIndex: 0 },
      { title: "Structured Hard-Shell Glasses Case", minPkr: 550, maxPkr: 1300, summary: "Crush-proof exterior with microfiber cleaning cloth included.", imageIndex: 1 },
      { title: "Key Organizer Carabiner Clip", minPkr: 450, maxPkr: 1200, summary: "Quiet pocket key stacker preventing torn linings and jingling.", imageIndex: 1 },
      { title: "Cotton Baseball Cap", minPkr: 750, maxPkr: 1800, summary: "Curved brim sun protection with breathable eyelets and brass adjuster.", imageIndex: 0 },
      { title: "Knit Winter Beanie Hat", minPkr: 650, maxPkr: 1500, summary: "Soft stretch rib-knit keeping ears warm during chilly morning commutes.", imageIndex: 0 },
      { title: "University Lanyard & ID Holder", minPkr: 250, maxPkr: 650, summary: "Breakaway clasp strap with clear waterproof sleeve for student cards.", imageIndex: 0 },
      { title: "Foldable Compact Umbrella", minPkr: 1100, maxPkr: 2600, summary: "Wind-vented canopy fitting neatly inside side backpack pockets.", imageIndex: 0 },
      { title: "Zippered Travel Dopp Kit", minPkr: 1300, maxPkr: 2900, summary: "Wipe-clean toiletry pouch ideal for hostel stays and weekend trips.", imageIndex: 1 },
      { title: "Weekender Gym Duffel Bag", minPkr: 2600, maxPkr: 5800, summary: "Dedicated shoe compartment with padded shoulder strap for easy travel.", imageIndex: 0 },
      { title: "Beaded & Leather Bracelet Set", minPkr: 600, maxPkr: 1800, summary: "Stacked casual wrist accessories with adjustable sliding knot clasp.", imageIndex: 1 },
    ],
  },
  beauty: {
    brands: ["PureGlow", "BotanicaPK", "VelvetAura", "DermaCare", "LumeBeauty"],
    variants: ["50ml Travel", "100ml Classic", "Sensitive Skin", "Hydrating Formula", "Daily Care"],
    images: [
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1608248597359-994689729d7ad?w=600&h=600&fit=crop",
    ],
    items: [
      { title: "Vitamin C Brightening Facial Serum", minPkr: 1600, maxPkr: 3800, summary: "Lightweight antioxidant dropper helping even skin tone and add natural glow.", imageIndex: 3 },
      { title: "Hyaluronic Acid Hydration Serum", minPkr: 1500, maxPkr: 3600, summary: "Oil-free moisture booster absorbing smoothly under daily sunscreen.", imageIndex: 3 },
      { title: "Broad-Spectrum SPF 50 Sunscreen", minPkr: 1200, maxPkr: 2900, summary: "No white-cast matte gel ideal for sunny campus walks.", imageIndex: 3 },
      { title: "Gentle Foaming Face Cleanser", minPkr: 950, maxPkr: 2400, summary: "Soap-free daily wash removing dust and excess oil without drying.", imageIndex: 3 },
      { title: "Ceramide Barrier Moisturizer", minPkr: 1400, maxPkr: 3200, summary: "Non-comedogenic cream keeping skin balanced across dry and humid weather.", imageIndex: 0 },
      { title: "Niacinamide Pore Refining Drops", minPkr: 1450, maxPkr: 3100, summary: "Soothing formula targeting blemishes and uneven surface texture.", imageIndex: 3 },
      { title: "Eau De Parfum Citrus Musk", minPkr: 2200, maxPkr: 5800, summary: "Fresh long-lasting daytime scent balanced with warm woody base notes.", imageIndex: 2 },
      { title: "Oud & Amber Pocket Perfume", minPkr: 1400, maxPkr: 3900, summary: "Compact atomizer spray ideal for campus events and evening wear.", imageIndex: 2 },
      { title: "Fresh Linen Body Mist", minPkr: 850, maxPkr: 2100, summary: "Light crisp fragrance perfect for refreshing between lectures.", imageIndex: 2 },
      { title: "Velvet Matte Lip Tint", minPkr: 750, maxPkr: 1900, summary: "Comfortable smudge-resistant pigment with soft blurring finish.", imageIndex: 1 },
      { title: "Tinted Moisturizing Lip Balm", minPkr: 550, maxPkr: 1350, summary: "Shea butter nourishment delivering a sheer natural everyday tint.", imageIndex: 1 },
      { title: "Precision Liquid Eyeliner", minPkr: 650, maxPkr: 1600, summary: "Waterproof felt tip enabling crisp lines that last all day.", imageIndex: 1 },
      { title: "Pro Blending Makeup Brush Set", minPkr: 1300, maxPkr: 3400, summary: "Soft cruelty-free synthetic bristles packed in a travel pouch.", imageIndex: 0 },
      { title: "Rosewater Soothing Facial Mist", minPkr: 600, maxPkr: 1450, summary: "Distilled floral toner calming tired skin after long outdoor days.", imageIndex: 3 },
      { title: "Argan Oil Hair Repair Serum", minPkr: 1100, maxPkr: 2600, summary: "Tames frizz and boosts shine with non-greasy fast absorption.", imageIndex: 3 },
      { title: "Sulfate-Free Herbal Shampoo", minPkr: 950, maxPkr: 2200, summary: "Gentle scalp cleanser enriched with botanical extracts for daily use.", imageIndex: 0 },
      { title: "Clay Detox Face Mask", minPkr: 850, maxPkr: 2100, summary: "Weekly deep-clean treatment drawing out impurities gently.", imageIndex: 0 },
      { title: "Hand Cream Duo with Shea", minPkr: 600, maxPkr: 1500, summary: "Pocket-sized balm relieving dry hands without sticky residue.", imageIndex: 0 },
      { title: "Beard Grooming Oil & Comb", minPkr: 1100, maxPkr: 2600, summary: "Nourishing cedar-scented blend softening coarse hair neatly.", imageIndex: 2 },
      { title: "Micellar Cleansing Water", minPkr: 800, maxPkr: 1900, summary: "No-rinse gentle makeup and sunscreen remover for busy hostel nights.", imageIndex: 3 },
    ],
  },
  sports: {
    brands: ["SialkotPro", "ActivePeak", "MatchReady", "IronGrip", "PulseSport"],
    variants: ["Pro Grade", "Training Series", "Red Accent", "Black Stealth", "Match Edition"],
    images: [
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1598971639058-fab3c3109a00?w=600&h=600&fit=crop",
    ],
    items: [
      { title: "Hand-Stitched Match Football Size 5", minPkr: 1800, maxPkr: 4400, summary: "Durable PU casing crafted for true flight on grass and artificial turf.", imageIndex: 0 },
      { title: "Hard-Ball Cricket Bat (English Willow Style)", minPkr: 3600, maxPkr: 9500, summary: "Balanced sweet spot with cane handle and cushioned grip tape.", imageIndex: 0 },
      { title: "Tape-Ball Street Cricket Bat", minPkr: 1500, maxPkr: 3600, summary: "Lightweight coconut-wood blade tailored for hostel courtyard matches.", imageIndex: 0 },
      { title: "Indoor Basketball Official Size 7", minPkr: 2200, maxPkr: 4900, summary: "Deep pebble channels ensuring consistent bounce and firm palm grip.", imageIndex: 0 },
      { title: "Carbon Badminton Racket Pair", minPkr: 2600, maxPkr: 6400, summary: "Lightweight strung frames including zipper cover and shuttle tube.", imageIndex: 0 },
      { title: "Table Tennis Paddle & Balls Kit", minPkr: 1400, maxPkr: 3400, summary: "Spin-friendly rubber blades ideal for common-room tournaments.", imageIndex: 0 },
      { title: "Non-Slip TPE Yoga Mat 6mm", minPkr: 1500, maxPkr: 3400, summary: "Joint-cushioning surface with alignment guides and carry strap.", imageIndex: 1 },
      { title: "Foam Roller Muscle Recovery", minPkr: 1300, maxPkr: 2900, summary: "High-density textured cylinder easing soreness after workouts.", imageIndex: 1 },
      { title: "Resistance Loop Bands 5-Level Set", minPkr: 950, maxPkr: 2400, summary: "Color-coded latex-free bands spanning light warmups to heavy strength.", imageIndex: 2 },
      { title: "Adjustable Rubber Hex Dumbbells", minPkr: 3200, maxPkr: 7800, summary: "Compact anti-roll design suited for dorm and home strength training.", imageIndex: 2 },
      { title: "Speed Bearing Jump Rope", minPkr: 650, maxPkr: 1700, summary: "Tangle-free coated cable with adjustable length for cardio intervals.", imageIndex: 2 },
      { title: "Insulated Stainless Sports Bottle 1L", minPkr: 1100, maxPkr: 2600, summary: "Leak-proof flip lid keeping water cold through long afternoon practices.", imageIndex: 2 },
      { title: "Protein Shaker Bottle 700ml", minPkr: 550, maxPkr: 1400, summary: "BPA-free mixer ball container with clear ounce and ml markings.", imageIndex: 2 },
      { title: "Padded Gym Lifting Gloves", minPkr: 850, maxPkr: 2100, summary: "Breathable mesh back with wrist wraps protecting palms on bars.", imageIndex: 2 },
      { title: "Microfiber Quick-Dry Sports Towel", minPkr: 600, maxPkr: 1500, summary: "Compact absorbent towel packing neatly inside any kit bag.", imageIndex: 1 },
      { title: "Cricket Batting Pads & Gloves", minPkr: 2900, maxPkr: 6800, summary: "High-density foam protection with breathable ventilation panels.", imageIndex: 0 },
      { title: "Volleyball Soft-Touch Match Ball", minPkr: 1900, maxPkr: 4200, summary: "Stitched microfiber panel minimizing sting during outdoor rallies.", imageIndex: 0 },
      { title: "Hand Gripper Strength Trainer", minPkr: 550, maxPkr: 1350, summary: "Adjustable tension dial building forearm endurance at your desk.", imageIndex: 2 },
      { title: "Pull-Up Doorway Horizontal Bar", minPkr: 2400, maxPkr: 5200, summary: "Tool-free padded frame mount supporting daily upper-body sessions.", imageIndex: 2 },
      { title: "Athletic Knee Support Sleeve", minPkr: 750, maxPkr: 1800, summary: "Compression knit stabilizing joints during running and court play.", imageIndex: 1 },
    ],
  },
  "home-and-living": {
    brands: ["DormCraft", "AuraHome", "NestLine", "WarmSpace", "CivicLiving"],
    variants: ["Warm Beige", "Walnut Finish", "Matte White", "Sage Olive", "Compact Fit"],
    images: [
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&h=600&fit=crop",
    ],
    items: [
      { title: "Ergonomic Mesh Study Chair", minPkr: 14500, maxPkr: 32000, summary: "Breathable lumbar support engineered for long daily study sessions.", imageIndex: 0 },
      { title: "Foldable Bed Laptop Study Table", minPkr: 2200, maxPkr: 5400, summary: "Sturdy angled legs with built-in phone groove and cup holder slot.", imageIndex: 0 },
      { title: "LED Eye-Care Desk Lamp with USB", minPkr: 1400, maxPkr: 3800, summary: "Touch dimmer offering three colour temperatures and phone charging port.", imageIndex: 1 },
      { title: "Minimalist Bedside Ambient Lamp", minPkr: 1800, maxPkr: 4600, summary: "Soft warm diffuser globe casting cozy late-night reading light.", imageIndex: 1 },
      { title: "Handmade Ceramic Coffee Mug", minPkr: 650, maxPkr: 1650, summary: "Kiln-fired stoneware mug keeping chai and coffee warm longer.", imageIndex: 2 },
      { title: "Double-Wall Insulated Travel Tumbler", minPkr: 1300, maxPkr: 3100, summary: "Spill-resistant lid fitting car holders and backpack side pockets.", imageIndex: 2 },
      { title: "Stackable Desk Storage Organizer", minPkr: 950, maxPkr: 2400, summary: "Modular drawers sorting stationery, remotes, and everyday clutter.", imageIndex: 0 },
      { title: "Cotton Throw Cushion Cover Pair", minPkr: 1100, maxPkr: 2600, summary: "Hidden zipper woven covers refreshing hostel beds and sofas instantly.", imageIndex: 0 },
      { title: "Soft Fleece Bed Blanket", minPkr: 2200, maxPkr: 5200, summary: "Lightweight breathable warmth easy to fold and machine wash.", imageIndex: 0 },
      { title: "Wall-Mounted Floating Bookshelf", minPkr: 2400, maxPkr: 5800, summary: "Space-saving timber shelf ideal for compact student rooms.", imageIndex: 0 },
      { title: "Stainless Steel Electric Kettle 1.8L", minPkr: 2800, maxPkr: 5900, summary: "Rapid boil with auto shut-off for noodles, green tea, and instant coffee.", imageIndex: 2 },
      { title: "Glass Food Storage Meal Containers", minPkr: 1400, maxPkr: 3400, summary: "Snap-lock leak-proof lids ideal for hostel fridge meal prep.", imageIndex: 2 },
      { title: "Collapsible Laundry Basket Hamper", minPkr: 900, maxPkr: 2200, summary: "Breathable fabric sides with sturdy carry handles for laundry runs.", imageIndex: 0 },
      { title: "Aromatic Soy Wax Scented Candle", minPkr: 750, maxPkr: 1900, summary: "Clean-burning jar candle calming room ambiance during exam weeks.", imageIndex: 1 },
      { title: "Under-Bed Zippered Storage Bag", minPkr: 1100, maxPkr: 2600, summary: "Dust-proof clear window organizer stowing seasonal jackets and quilts.", imageIndex: 0 },
      { title: "Non-Slip Floor Accent Rug", minPkr: 2600, maxPkr: 6400, summary: "Low-pile washable weave adding warmth alongside hostel beds.", imageIndex: 0 },
      { title: "Clip-On Reading Book Light", minPkr: 850, maxPkr: 1950, summary: "Rechargeable gooseneck lamp illuminating pages without waking roommates.", imageIndex: 1 },
      { title: "Minimal Ceramic Pour-Over Carafe", minPkr: 1900, maxPkr: 4400, summary: "Ribbed dripper brew set crafting smooth morning coffee at home.", imageIndex: 2 },
      { title: "Blackout Window Curtain Pair", minPkr: 2500, maxPkr: 5900, summary: "Thermal-lined eyelets blocking midday glare for restful naps.", imageIndex: 0 },
      { title: "Silent Sweep Wall Clock", minPkr: 1200, maxPkr: 2900, summary: "Tick-free quartz movement with bold high-contrast numerals.", imageIndex: 1 },
    ],
  },
  others: {
    brands: ["UniFinds", "CampusCraft", "DailyPick", "PantryPK", "SmartChoice"],
    variants: ["Value Pack", "Gift Edition", "Standard Size", "Fresh Batch", "Campus Special"],
    images: [
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1561046623-93f570c5e9f7?w=600&h=600&fit=crop",
    ],
    items: [
      { title: "Instant Gold Coffee Jar 200g", minPkr: 1400, maxPkr: 2900, summary: "Smooth freeze-dried roast fuelling late-night assignment sprints.", imageIndex: 0 },
      { title: "Dark Roast Ground Coffee Beans", minPkr: 1200, maxPkr: 2600, summary: "Small-batch aromatic blend suited for French press and drip brewers.", imageIndex: 0 },
      { title: "Organic Green Tea Bags 50-Count", minPkr: 650, maxPkr: 1450, summary: "Antioxidant-rich mountain leaves individually sealed for freshness.", imageIndex: 1 },
      { title: "Cardamom Masala Chai Premix", minPkr: 550, maxPkr: 1300, summary: "Traditional aromatic blend ready with hot water or milk in minutes.", imageIndex: 1 },
      { title: "High-Protein Energy Bar Box", minPkr: 1500, maxPkr: 3200, summary: "Low-sugar oat and nut bars keeping focus sharp between lectures.", imageIndex: 2 },
      { title: "Roasted Almond & Trail Mix Pouch", minPkr: 850, maxPkr: 1950, summary: "Crunchy healthy desk snack packed with nuts, seeds, and raisins.", imageIndex: 2 },
      { title: "Artisan Honey Jar 500g", minPkr: 1100, maxPkr: 2400, summary: "Unfiltered floral honey perfect for tea, toast, and morning oats.", imageIndex: 1 },
      { title: "Matcha Ceremonial Tea Tin", minPkr: 1600, maxPkr: 3500, summary: "Fine stone-milled green tea delivering steady calm energy.", imageIndex: 1 },
      { title: "Campus Exam Survival Snack Box", minPkr: 1800, maxPkr: 3900, summary: "Assorted coffee sachets, biscuits, nuts, and dark chocolate squares.", imageIndex: 2 },
      { title: "Handmade Gift Greeting Card Bundle", minPkr: 400, maxPkr: 950, summary: "Illustrated blank cards with kraft envelopes for student occasions.", imageIndex: 2 },
      { title: "Portable Mini Sewing Repair Kit", minPkr: 350, maxPkr: 850, summary: "Threads, needles, buttons, and scissors tucked inside a pocket case.", imageIndex: 2 },
      { title: "Reusable Steel Straw & Brush Set", minPkr: 400, maxPkr: 950, summary: "Eco-friendly angled straws stored inside a slim linen sleeve.", imageIndex: 1 },
      { title: "Stainless Lunch Tiffin 3-Tier", minPkr: 1400, maxPkr: 3100, summary: "Stacked compartments keeping homemade lunches separate and fresh.", imageIndex: 2 },
      { title: "Pocket Hand Sanitizer Gel Trio", minPkr: 450, maxPkr: 1050, summary: "Clip-on moisturizing gel bottles convenient for bus commutes.", imageIndex: 1 },
      { title: "Compact First-Aid Travel Pouch", minPkr: 850, maxPkr: 1950, summary: "Bandages, antiseptic wipes, and essentials sized for hostel drawers.", imageIndex: 2 },
      { title: "Cold Brew Coffee Concentrate Bottle", minPkr: 950, maxPkr: 2100, summary: "Smooth low-acid concentrate pouring instantly over iced milk.", imageIndex: 0 },
      { title: "Herbal Chamomile Sleep Tea", minPkr: 700, maxPkr: 1600, summary: "Caffeine-free calming blossoms helping unwind after evening study.", imageIndex: 1 },
      { title: "Peanut Butter Crunchy Jar 500g", minPkr: 850, maxPkr: 1850, summary: "Single-ingredient roasted peanuts with zero added palm oil.", imageIndex: 2 },
      { title: "Decorative Vinyl Laptop Stickers Pack", minPkr: 350, maxPkr: 850, summary: "Waterproof matte campus and tech decals leaving zero sticky residue.", imageIndex: 2 },
      { title: "Mini Desk Humidifier USB", minPkr: 1200, maxPkr: 2800, summary: "Whisper-quiet mist diffuser adding comfort to air-conditioned rooms.", imageIndex: 0 },
    ],
  },
};

const STUDENT_SEMESTERS = ["FA22", "SP23", "FA23", "SP24", "FA24", "SP25", "FA25", "SP26"];
const STUDENT_DEPARTMENTS = ["BCS", "BSE", "BEE", "BBA", "BSM", "BAR", "BCH", "BPH", "BTY", "BMD"];

const ORDER_STATUS_PLAN: Array<{ status: DemoOrderStatus; count: number }> = [
  { status: "COMPLETED", count: 225 }, // 45%
  { status: "PENDING", count: 75 },    // 15%
  { status: "CONFIRMED", count: 70 },  // 14%
  { status: "PROCESSING", count: 50 }, // 10%
  { status: "READY", count: 40 },      // 8%
  { status: "CANCELLED", count: 40 },  // 8%
];

const ORDER_NOTES = [
  "Pickup near Main Campus gate after 2 PM.",
  "Please message before coming to Student Centre.",
  "Prefer pickup between 11 AM and 1 PM at Library Plaza.",
  "Collecting outside Engineering Block after lab.",
  "Cash on campus pickup.",
  "Needed before Friday presentation.",
  "Hostel Block pickup works best in the evening.",
  null,
  null,
  null,
];

export interface GeneratedDemoDataset {
  categories: DemoCategorySpec[];
  baseCategories: DemoCategorySpec[];
  additionalCategories: DemoCategorySpec[];
  vendors: DemoVendorSeed[];
  buyers: DemoBuyerSeed[];
  products: DemoProductSeed[];
  orders: DemoOrderSeed[];
  uniqueImageUrls: string[];
}

export function generateDemoDataset(seed = 20261223): GeneratedDemoDataset {
  const rng = createRng(seed);

  // ── 1. Generate 200 unique vendors ─────────────────────────────────────────
  const vendors: DemoVendorSeed[] = [];
  const usedEmails = new Set<string>();
  const usedVendorSlugs = new Set<string>();
  const usedVendorNames = new Set<string>();

  for (let i = 0; i < DEMO_VENDOR_COUNT; i++) {
    const num = String(i + 1).padStart(3, "0");
    const catSpec = DEMO_CATEGORIES[i % DEMO_CATEGORIES.length];
    const firstName = FIRST_NAMES[(i * 7 + Math.floor(i / 8)) % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(i * 11 + Math.floor(i / 6)) % LAST_NAMES.length];

    const emailBase = `${slugify(firstName)}.${slugify(lastName)}.v${num}`;
    const email = `${emailBase}@${DEMO_EMAIL_DOMAIN}`;
    if (usedEmails.has(email)) {
      throw new Error(`Duplicate generated vendor email: ${email}`);
    }
    usedEmails.add(email);

    const prefixes = STORE_PREFIXES[catSpec.slug] ?? ["Campus"];
    const prefix = prefixes[Math.floor(i / DEMO_CATEGORIES.length) % prefixes.length];
    const suffix = STORE_SUFFIXES[Math.floor(i / 5) % STORE_SUFFIXES.length];
    const campusTag = CAMPUS_TAGS[i % CAMPUS_TAGS.length];

    let businessName = `${prefix} ${suffix} ${num}`;
    // Drop numeric suffix when base name is unique for a cleaner storefront look
    const cleanCandidate = `${prefix} ${suffix}`;
    const taggedCandidate = `${prefix} ${campusTag} ${suffix}`;
    if (!usedVendorNames.has(cleanCandidate)) {
      businessName = cleanCandidate;
    } else if (!usedVendorNames.has(taggedCandidate)) {
      businessName = taggedCandidate;
    }
    usedVendorNames.add(businessName);

    const slug = `${slugify(businessName)}-v${num}`;
    if (usedVendorSlugs.has(slug)) {
      throw new Error(`Duplicate generated vendor slug: ${slug}`);
    }
    usedVendorSlugs.add(slug);

    const blurb = SPECIALTY_BLURBS[catSpec.slug] ?? "Verified student-run campus marketplace store.";
    const description = `${businessName} (managed by ${firstName} ${lastName}, ${campusTag}). ${blurb} Fast on-campus pickup and reliable reservations.`;

    vendors.push({
      index: i,
      firstName,
      lastName,
      email,
      businessName,
      slug,
      description,
      specialtySlug: catSpec.slug,
    });
  }

  // ── 2. Generate 5,000 unique products (500/category, 25/vendor) ────────────
  // Map specialty vendors so products naturally align with vendor storefronts
  const vendorsBySpecialty = new Map<string, DemoVendorSeed[]>();
  for (const cat of DEMO_CATEGORIES) {
    vendorsBySpecialty.set(cat.slug, vendors.filter((v) => v.specialtySlug === cat.slug));
  }

  const products: DemoProductSeed[] = [];
  const usedProductSlugs = new Set<string>();
  const usedProductNames = new Set<string>();
  const uniqueImageSet = new Set<string>();
  let globalIdx = 0;

  for (const cat of DEMO_CATEGORIES) {
    const catalog = CATEGORY_CATALOGS[cat.slug];
    if (!catalog) {
      throw new Error(`Missing catalog for category: ${cat.slug}`);
    }

    const expected = catalog.items.length * catalog.brands.length * catalog.variants.length;
    if (expected !== DEMO_PRODUCTS_PER_CATEGORY) {
      throw new Error(`Category ${cat.slug} generates ${expected} items, expected ${DEMO_PRODUCTS_PER_CATEGORY}`);
    }

    const specialistVendors = vendorsBySpecialty.get(cat.slug) ?? [];
    if (specialistVendors.length === 0) {
      throw new Error(`No specialist vendors found for category: ${cat.slug}`);
    }

    let localIdx = 0;
    for (const item of catalog.items) {
      for (const brand of catalog.brands) {
        for (const variant of catalog.variants) {
          // 500 items / 20 specialist vendors = exact 25 products per vendor!
          const vendor = specialistVendors[localIdx % specialistVendors.length];
          const name = `${brand} ${item.title} — ${variant}`;
          const slug = `${slugify(brand)}-${slugify(item.title)}-${slugify(variant)}-${cat.slug}`;

          if (usedProductNames.has(name)) {
            throw new Error(`Duplicate generated product name: ${name}`);
          }
          if (usedProductSlugs.has(slug)) {
            throw new Error(`Duplicate generated product slug: ${slug}`);
          }
          usedProductNames.add(name);
          usedProductSlugs.add(slug);

          const priceRatio = rng();
          const pricePkr = roundPricePkr(item.minPkr + (item.maxPkr - item.minPkr) * priceRatio);
          // CampusMart convention: priceInCents stores paisa (PKR × 100)
          const priceInCents = pricePkr * 100;

          // Realistic stock distribution: ~3% OOS, ~10% low stock (1-5), rest 6-60
          const stockRoll = rng();
          let stock: number;
          if (stockRoll < 0.03) {
            stock = 0;
          } else if (stockRoll < 0.13) {
            stock = Math.floor(rng() * 5) + 1;
          } else {
            stock = Math.floor(rng() * 55) + 6;
          }

          const imageUrl = catalog.images[item.imageIndex % catalog.images.length];
          uniqueImageSet.add(imageUrl);

          const description = `${item.summary} Edition: ${brand} (${variant}). Sold by ${vendor.businessName} with on-campus pickup and instant stock reservation on CampusMart.`;

          products.push({
            index: globalIdx,
            vendorSlug: vendor.slug,
            categorySlug: cat.slug,
            name,
            slug,
            description,
            priceInCents,
            stock,
            status: "ACTIVE",
            // Keep honest defaults since no fake Review rows are generated
            rating: 0,
            reviewCount: 0,
            imageUrl,
            imageAlt: name,
          });

          localIdx++;
          globalIdx++;
        }
      }
    }
  }

  // ── 3. Generate 500 unique buyer accounts (deterministic separate RNG) ─────
  const buyerRng = createRng(seed + 1);
  const buyers: DemoBuyerSeed[] = [];
  const usedBuyerEmails = new Set<string>();
  const usedStudentIds = new Set<string>();
  const usedPhones = new Set<string>();

  for (let i = 0; i < DEMO_BUYER_COUNT; i++) {
    const num = String(i + 1).padStart(3, "0");
    const firstName = FIRST_NAMES[(i * 5 + Math.floor(i / 7) + 3) % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(i * 13 + Math.floor(i / 9) + 5) % LAST_NAMES.length];

    const email = `${slugify(firstName)}.${slugify(lastName)}.b${num}@${DEMO_EMAIL_DOMAIN}`;
    if (usedBuyerEmails.has(email) || usedEmails.has(email)) {
      throw new Error(`Duplicate generated buyer email: ${email}`);
    }
    usedBuyerEmails.add(email);

    const sem = STUDENT_SEMESTERS[i % STUDENT_SEMESTERS.length];
    const dept = STUDENT_DEPARTMENTS[(i * 3 + Math.floor(i / 8)) % STUDENT_DEPARTMENTS.length];
    const studentId = `${sem}-${dept}-${num}`;
    if (usedStudentIds.has(studentId)) {
      throw new Error(`Duplicate generated student ID: ${studentId}`);
    }
    usedStudentIds.add(studentId);

    const operatorPrefix = 300 + (i % 50);
    let subscriber: number;
    let phone: string;
    do {
      subscriber = Math.floor(buyerRng() * 9000000) + 1000000;
      phone = `+92 ${operatorPrefix}-${subscriber}`;
    } while (usedPhones.has(phone));
    usedPhones.add(phone);

    buyers.push({
      index: i,
      firstName,
      lastName,
      email,
      studentId,
      phone,
    });
  }

  // ── 4. Generate 500 demo orders (1–5 distinct items each) ──────────────────
  const orderRng = createRng(seed + 2);
  const statusPool: DemoOrderStatus[] = [];
  for (const entry of ORDER_STATUS_PLAN) {
    for (let k = 0; k < entry.count; k++) statusPool.push(entry.status);
  }
  if (statusPool.length !== DEMO_ORDER_COUNT) {
    throw new Error(`Order status plan totals ${statusPool.length}, expected ${DEMO_ORDER_COUNT}`);
  }
  // Fisher-Yates deterministic shuffle for status distribution
  for (let i = statusPool.length - 1; i > 0; i--) {
    const j = Math.floor(orderRng() * (i + 1));
    [statusPool[i], statusPool[j]] = [statusPool[j], statusPool[i]];
  }

  // Anchor dates to the past 120 days up to 2026-12-23T08:00:00Z
  const anchorMs = Date.parse("2026-12-23T08:00:00.000Z");
  const windowMs = 120 * 24 * 60 * 60 * 1000;

  const orders: DemoOrderSeed[] = [];
  let itemGlobalSeq = 1;

  for (let i = 0; i < DEMO_ORDER_COUNT; i++) {
    const orderSeq = String(i + 1).padStart(5, "0");
    const orderId = `cmdemoord${orderSeq}`;
    // Spread across buyers realistically (some buyers have 1-2 orders, others 0)
    const buyer = buyers[Math.floor(orderRng() * buyers.length)];
    const status = statusPool[i];
    const note = ORDER_NOTES[Math.floor(orderRng() * ORDER_NOTES.length)];

    // Completed & cancelled orders lean slightly older; pending/ready lean recent
    const ageFraction =
      status === "PENDING"
        ? orderRng() * 0.15
        : status === "CONFIRMED" || status === "PROCESSING" || status === "READY"
          ? orderRng() * 0.35
          : 0.05 + orderRng() * 0.95;

    const createdAtMs = anchorMs - Math.floor(ageFraction * windowMs);
    const maxLagMs =
      status === "PENDING"
        ? 30 * 60 * 1000
        : status === "CONFIRMED"
          ? 6 * 60 * 60 * 1000
          : status === "PROCESSING" || status === "READY"
            ? 24 * 60 * 60 * 1000
            : 5 * 24 * 60 * 60 * 1000;
    const updatedAtMs = Math.min(anchorMs, createdAtMs + Math.floor(orderRng() * maxLagMs));

    const itemCount = Math.floor(orderRng() * 5) + 1; // 1 to 5 items per order
    const pickedProductSlugs = new Set<string>();
    const items: DemoOrderItemSpec[] = [];

    for (let j = 0; j < itemCount; j++) {
      let product = products[Math.floor(orderRng() * products.length)];
      while (pickedProductSlugs.has(product.slug)) {
        product = products[Math.floor(orderRng() * products.length)];
      }
      pickedProductSlugs.add(product.slug);

      const qtyRoll = orderRng();
      const quantity = qtyRoll < 0.65 ? 1 : qtyRoll < 0.9 ? 2 : 3;

      items.push({
        id: `cmdemoitem${String(itemGlobalSeq++).padStart(5, "0")}`,
        productSlug: product.slug,
        quantity,
      });
    }

    orders.push({
      index: i,
      id: orderId,
      buyerEmail: buyer.email,
      status,
      note,
      createdAt: new Date(createdAtMs),
      updatedAt: new Date(updatedAtMs),
      items,
    });
  }

  return {
    categories: ALL_DEMO_CATEGORIES,
    baseCategories: DEMO_CATEGORIES,
    additionalCategories: DEMO_ADDITIONAL_CATEGORIES,
    vendors,
    buyers,
    products,
    orders,
    uniqueImageUrls: Array.from(uniqueImageSet),
  };
}
