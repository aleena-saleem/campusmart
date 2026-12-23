/**
 * Idempotent, batched demo seed script for CampusMart (Prisma 7 + PostgreSQL / Supabase).
 *
 * Creates (without deleting or modifying existing application data):
 *   - 50 categories (10 root + 40 child categories; reusing any matching existing categories)
 *   - 200 vendor User accounts (role: VENDOR, bcryptjs cost 12 — matches src/lib/actions/auth.ts)
 *   - 200 Vendor profiles (status: APPROVED)
 *   - 5,000 unique Product records (status: ACTIVE, priceInCents = PKR * 100)
 *   - 4,250 valid ProductImage records (skipping known broken/unreachable URLs non-fatally)
 *   - 500 buyer User accounts (role: BUYER, bcryptjs cost 12, unique studentId & phone)
 *   - 500 demo Order records with 1–5 OrderItem rows each (valid totals & status mix)
 *
 * Generated login credentials are saved ONLY to gitignored local files:
 *   demo-vendor-credentials.local.csv
 *   demo-buyer-credentials.local.csv
 *
 * Usage:
 *   npm run db:seed:demo -- --dry-run
 *   npm run db:seed:demo -- --verify-images --dry-run
 *   npm run db:seed:demo -- --verify-images --confirm
 *   npm run db:seed:demo -- --env-file=.env.local --confirm
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  generateDemoDataset,
  KNOWN_BROKEN_IMAGE_URLS,
  type DemoBuyerSeed,
  type DemoCategorySpec,
  type DemoVendorSeed,
} from "./seed-demo-data";

const BCRYPT_ROUNDS = 12; // Exact cost factor used in src/lib/actions/auth.ts
const BATCH_SIZE = 250;
const QUERY_CHUNK_SIZE = 500;
const CREDENTIALS_FILENAME = "demo-vendor-credentials.local.csv";
const BUYER_CREDENTIALS_FILENAME = "demo-buyer-credentials.local.csv";

// ─── CLI Args ────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const VERIFY_IMAGES = args.includes("--verify-images");
const CONFIRMED = args.includes("--confirm");
const envFileArg = args.find((a) => a.startsWith("--env-file="));
const ENV_FILE = envFileArg ? envFileArg.slice("--env-file=".length) : ".env";

// Load env file explicitly without overriding already-set process env vars
const envPath = path.resolve(process.cwd(), ENV_FILE);
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath, override: false });
} else {
  dotenv.config({ override: false });
}

function maskDatabaseUrl(rawUrl: string | undefined): string {
  if (!rawUrl) return "(DATABASE_URL not set)";
  try {
    const parsed = new URL(rawUrl);
    const port = parsed.port || "5432";
    const dbName = parsed.pathname || "/";
    const params = Array.from(parsed.searchParams.keys());
    const querySuffix = params.length > 0 ? `?${params.join(",")}` : "";
    return `${parsed.protocol}//${parsed.hostname}:${port}${dbName}${querySuffix}`;
  } catch {
    return "(unparseable DATABASE_URL)";
  }
}

function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

function generateStrongPassword(): string {
  // Produces a 16-char password with uppercase, lowercase, digits, and a symbol.
  const token = crypto.randomBytes(9).toString("base64url");
  return `Cm!${token}9a`;
}

interface CredentialRow {
  vendorNumber: string;
  businessName: string;
  vendorSlug: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

function csvEscape(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function loadExistingCredentials(filePath: string): Map<string, CredentialRow> {
  const map = new Map<string, CredentialRow>();
  if (!fs.existsSync(filePath)) return map;

  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length <= 1) return map;

  for (const line of lines.slice(1)) {
    // Simple RFC-4180 CSV parser for quoted fields
    const fields: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          current += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          current += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        fields.push(current);
        current = "";
      } else {
        current += ch;
      }
    }
    fields.push(current);

    if (fields.length >= 7) {
      const row: CredentialRow = {
        vendorNumber: fields[0],
        businessName: fields[1],
        vendorSlug: fields[2],
        firstName: fields[3],
        lastName: fields[4],
        email: fields[5],
        password: fields[6],
      };
      map.set(row.email, row);
    }
  }
  return map;
}

interface BuyerCredentialRow {
  buyerNumber: string;
  studentId: string;
  phone: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      fields.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  fields.push(current);
  return fields;
}

function loadExistingBuyerCredentials(filePath: string): Map<string, BuyerCredentialRow> {
  const map = new Map<string, BuyerCredentialRow>();
  if (!fs.existsSync(filePath)) return map;

  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length <= 1) return map;

  for (const line of lines.slice(1)) {
    const fields = parseCsvLine(line);
    if (fields.length >= 7) {
      const row: BuyerCredentialRow = {
        buyerNumber: fields[0],
        studentId: fields[1],
        phone: fields[2],
        firstName: fields[3],
        lastName: fields[4],
        email: fields[5],
        password: fields[6],
      };
      map.set(row.email, row);
    }
  }
  return map;
}

function saveBuyerCredentials(filePath: string, rows: BuyerCredentialRow[]): void {
  const header = "buyer_number,student_id,phone,first_name,last_name,email,password";
  const body = rows.map((r) =>
    [
      r.buyerNumber,
      r.studentId,
      r.phone,
      r.firstName,
      r.lastName,
      r.email,
      r.password,
    ]
      .map(csvEscape)
      .join(",")
  );
  fs.writeFileSync(filePath, `${header}\n${body.join("\n")}\n`, { encoding: "utf8", mode: 0o600 });
}

function saveCredentials(filePath: string, rows: CredentialRow[]): void {
  const header = "vendor_number,business_name,vendor_slug,first_name,last_name,email,password";
  const body = rows.map((r) =>
    [
      r.vendorNumber,
      r.businessName,
      r.vendorSlug,
      r.firstName,
      r.lastName,
      r.email,
      r.password,
    ]
      .map(csvEscape)
      .join(",")
  );
  fs.writeFileSync(filePath, `${header}\n${body.join("\n")}\n`, { encoding: "utf8", mode: 0o600 });
}

async function verifyImageUrls(
  urls: string[],
  knownSkipped: ReadonlySet<string>
): Promise<{ validUrls: Set<string>; failedUrls: Set<string> }> {
  const urlsToCheck = urls.filter((u) => !knownSkipped.has(u));
  console.log(
    `\nChecking ${urlsToCheck.length} unique product image URLs (${knownSkipped.size} known broken URL(s) already skipped)...`
  );

  for (const skippedUrl of knownSkipped) {
    console.log(`  [SKIP] ${skippedUrl} -> known HTTP 404 (excluded from ProductImage)`);
  }

  const validUrls = new Set<string>();
  const failedUrls = new Set<string>(knownSkipped);
  const newlyFailed: Array<{ url: string; reason: string }> = [];

  for (const url of urlsToCheck) {
    try {
      let res = await fetch(url, { method: "HEAD", redirect: "follow" });
      if (res.status === 405 || res.status === 403) {
        res = await fetch(url, {
          method: "GET",
          headers: { Range: "bytes=0-0" },
          redirect: "follow",
        });
      }
      const contentType = res.headers.get("content-type") ?? "";
      if (!res.ok) {
        const reason = `HTTP ${res.status}`;
        failedUrls.add(url);
        newlyFailed.push({ url, reason });
        console.warn(`  [SKIP] ${url} -> ${reason}`);
      } else if (!contentType.startsWith("image/")) {
        const reason = `Unexpected content-type: ${contentType || "none"}`;
        failedUrls.add(url);
        newlyFailed.push({ url, reason });
        console.warn(`  [SKIP] ${url} -> ${reason}`);
      } else {
        validUrls.add(url);
        console.log(`  [OK] ${url}`);
      }
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      failedUrls.add(url);
      newlyFailed.push({ url, reason });
      console.warn(`  [SKIP] ${url} -> ${reason}`);
    }
  }

  if (newlyFailed.length > 0) {
    console.warn(
      `\nSkipped ${newlyFailed.length} additional unreachable/invalid image URL(s). ` +
      `Associated products will still be created without ProductImage records.`
    );
  }

  console.log(
    `Image verification finished: ${validUrls.size} valid, ${failedUrls.size} skipped (non-fatal).`
  );

  return { validUrls, failedUrls };
}

async function ensureCategories(
  db: PrismaClient,
  baseSpecs: DemoCategorySpec[],
  additionalSpecs: DemoCategorySpec[]
): Promise<{ categoryIdBySlug: Map<string, string>; createdCount: number; reusedCount: number }> {
  const existing = await db.category.findMany({
    select: { id: true, name: true, slug: true },
  });

  const bySlug = new Map(existing.map((c) => [c.slug.toLowerCase(), c]));
  const byName = new Map(existing.map((c) => [c.name.trim().toLowerCase(), c]));

  const categoryIdBySlug = new Map<string, string>();
  let createdCount = 0;
  let reusedCount = 0;

  // Pass 1: root/base categories; Pass 2: subcategories linked via parentId
  for (const spec of [...baseSpecs, ...additionalSpecs]) {
    const matchBySlug = bySlug.get(spec.slug.toLowerCase());
    const matchByName = byName.get(spec.name.trim().toLowerCase());
    const matchByAlias = spec.aliases
      .map((a) => bySlug.get(a.toLowerCase()) ?? byName.get(a.toLowerCase()))
      .find(Boolean);

    const match = matchBySlug ?? matchByName ?? matchByAlias;
    if (match) {
      categoryIdBySlug.set(spec.slug, match.id);
      reusedCount++;
      console.log(`  [REUSE] Category "${match.name}" (slug: ${match.slug}) -> ${spec.slug}`);
      continue;
    }

    const parentId = spec.parentSlug ? categoryIdBySlug.get(spec.parentSlug) ?? null : null;
    const created = await db.category.create({
      data: {
        name: spec.name,
        slug: spec.slug,
        icon: spec.icon,
        ...(parentId ? { parentId } : {}),
      },
    });
    bySlug.set(created.slug.toLowerCase(), created);
    byName.set(created.name.trim().toLowerCase(), created);
    categoryIdBySlug.set(spec.slug, created.id);
    createdCount++;
    console.log(
      `  [CREATE] Category "${created.name}" (slug: ${created.slug}` +
      `${spec.parentSlug ? `, parent: ${spec.parentSlug}` : ""})`
    );
  }

  return { categoryIdBySlug, createdCount, reusedCount };
}

async function main() {
  const dataset = generateDemoDataset();
  const maskedTarget = maskDatabaseUrl(process.env.DATABASE_URL);
  const credentialsPath = path.resolve(process.cwd(), CREDENTIALS_FILENAME);
  const buyerCredentialsPath = path.resolve(process.cwd(), BUYER_CREDENTIALS_FILENAME);

  const skippedImageUrls = new Set<string>(KNOWN_BROKEN_IMAGE_URLS);

  const countPlannedImages = () =>
    dataset.products.filter((p) => !skippedImageUrls.has(p.imageUrl)).length;

  const totalPlannedOrderItems = dataset.orders.reduce((sum, o) => sum + o.items.length, 0);

  console.log("============================================================");
  console.log("CampusMart Demo Seed");
  console.log("============================================================");
  console.log(`Env file loaded   : ${fs.existsSync(envPath) ? envPath : "(fallback dotenv)"}`);
  console.log(`Database target   : ${maskedTarget}`);
  console.log(`Vendor creds file : ${credentialsPath} (gitignored)`);
  console.log(`Buyer creds file  : ${buyerCredentialsPath} (gitignored)`);
  console.log(`Mode              : ${DRY_RUN ? "DRY RUN (no DB writes)" : CONFIRMED ? "WRITE (--confirm)" : "PREVIEW (missing --confirm)"}`);
  console.log("------------------------------------------------------------");
  console.log(`Categories spec   : ${dataset.categories.length} (${dataset.baseCategories.length} root + ${dataset.additionalCategories.length} child)`);
  console.log(`Vendors planned   : ${dataset.vendors.length} users + ${dataset.vendors.length} APPROVED profiles`);
  console.log(`Buyers planned    : ${dataset.buyers.length} BUYER users`);
  console.log(`Products planned  : ${dataset.products.length} ACTIVE products (25/vendor, 500/root category)`);
  console.log(
    `Images planned    : ${countPlannedImages()} ProductImage rows ` +
    `(${dataset.uniqueImageUrls.length - skippedImageUrls.size} active URLs, ` +
    `${skippedImageUrls.size} known broken URL(s) skipped)`
  );
  console.log(`Orders planned    : ${dataset.orders.length} orders (${totalPlannedOrderItems} OrderItems, 1–5 per order)`);
  console.log("------------------------------------------------------------");

  if (VERIFY_IMAGES) {
    const { failedUrls } = await verifyImageUrls(dataset.uniqueImageUrls, skippedImageUrls);
    for (const url of failedUrls) {
      skippedImageUrls.add(url);
    }
    const finalPlannedImages = countPlannedImages();
    const withoutImages = dataset.products.length - finalPlannedImages;
    console.log(
      `Post-verify plan: ${finalPlannedImages} products with images, ` +
      `${withoutImages} products without images (${skippedImageUrls.size} URL(s) skipped).`
    );
  }

  if (DRY_RUN) {
    console.log("\nDry run completed successfully. No database connection opened or modified.");
    return;
  }

  if (!CONFIRMED) {
    console.error(
      "\nSafety check: refusing to write to the database without --confirm.\n" +
      "Review the database target above, then re-run with --confirm."
    );
    process.exitCode = 1;
    return;
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  // Prisma 7 requires driver adapter (matches src/lib/db.ts)
  const adapter = new PrismaPg({ connectionString, max: 5 });
  const db = new PrismaClient({ adapter, log: ["error"] });

  try {
    // Confirm live connectivity first
    await db.$queryRaw`SELECT 1`;
    console.log("\nConnected to PostgreSQL successfully.");

    // ── 1. Categories ────────────────────────────────────────────────────────
    console.log(
      `\n[1/7] Ensuring ${dataset.categories.length} categories ` +
      `(${dataset.baseCategories.length} root + ${dataset.additionalCategories.length} child, reusing existing)...`
    );
    const { categoryIdBySlug, createdCount: catCreated, reusedCount: catReused } =
      await ensureCategories(db, dataset.baseCategories, dataset.additionalCategories);
    console.log(`Categories ready: ${catReused} reused, ${catCreated} created.`);

    // ── 2. Vendor User Accounts ──────────────────────────────────────────────
    console.log("\n[2/7] Ensuring 200 vendor user accounts...");
    const allVendorEmails = dataset.vendors.map((v) => v.email);
    const existingUsers = await db.user.findMany({
      where: { email: { in: allVendorEmails } },
      select: { id: true, email: true, role: true },
    });
    const existingUserByEmail = new Map(existingUsers.map((u) => [u.email, u]));
    const existingCreds = loadExistingCredentials(credentialsPath);

    const missingVendorUsers = dataset.vendors.filter((v) => !existingUserByEmail.has(v.email));
    console.log(
      `Existing demo vendor users: ${existingUsers.length}. New accounts to create: ${missingVendorUsers.length}.`
    );

    const newUserRows: Array<{
      email: string;
      passwordHash: string;
      firstName: string;
      lastName: string;
      role: "VENDOR";
    }> = [];
    const generatedCredRows: CredentialRow[] = [];

    for (let i = 0; i < missingVendorUsers.length; i++) {
      const v: DemoVendorSeed = missingVendorUsers[i];
      const plainPassword = generateStrongPassword();
      const passwordHash = await bcrypt.hash(plainPassword, BCRYPT_ROUNDS);

      newUserRows.push({
        email: v.email,
        passwordHash,
        firstName: v.firstName,
        lastName: v.lastName,
        role: "VENDOR",
      });

      generatedCredRows.push({
        vendorNumber: String(v.index + 1).padStart(3, "0"),
        businessName: v.businessName,
        vendorSlug: v.slug,
        firstName: v.firstName,
        lastName: v.lastName,
        email: v.email,
        password: plainPassword,
      });

      if ((i + 1) % 25 === 0 || i === missingVendorUsers.length - 1) {
        console.log(`  Hashed passwords (bcryptjs cost ${BCRYPT_ROUNDS}): ${i + 1}/${missingVendorUsers.length}`);
      }
    }

    if (newUserRows.length > 0) {
      let insertedUsers = 0;
      for (const batch of chunkArray(newUserRows, BATCH_SIZE)) {
        const res = await db.user.createMany({ data: batch, skipDuplicates: true });
        insertedUsers += res.count;
      }
      console.log(`Inserted ${insertedUsers} new vendor user accounts.`);

      // Persist credentials merged with any previously saved rows
      const mergedMap = new Map(existingCreds);
      for (const row of generatedCredRows) {
        mergedMap.set(row.email, row);
      }
      const orderedCreds = Array.from(mergedMap.values()).sort((a, b) =>
        a.vendorNumber.localeCompare(b.vendorNumber)
      );
      saveCredentials(credentialsPath, orderedCreds);
      console.log(`Saved ${orderedCreds.length} vendor credential record(s) to ${CREDENTIALS_FILENAME} (gitignored).`);
    } else {
      console.log("All 200 demo vendor users already exist; passwords were not modified.");
    }

    // Reload all 200 users to get authoritative IDs
    const allUsers = await db.user.findMany({
      where: { email: { in: allVendorEmails } },
      select: { id: true, email: true, role: true },
    });
    const userIdByEmail = new Map(allUsers.map((u) => [u.email, u.id]));
    if (userIdByEmail.size !== dataset.vendors.length) {
      throw new Error(`Expected ${dataset.vendors.length} vendor users, found ${userIdByEmail.size}.`);
    }

    // ── 3. Vendor Profiles ───────────────────────────────────────────────────
    console.log("\n[3/7] Ensuring 200 APPROVED vendor profiles...");
    const allVendorSlugs = dataset.vendors.map((v) => v.slug);
    const existingVendors = await db.vendor.findMany({
      where: { slug: { in: allVendorSlugs } },
      select: { id: true, slug: true, userId: true },
    });
    const existingVendorBySlug = new Map(existingVendors.map((v) => [v.slug, v]));

    const missingVendorProfiles = dataset.vendors
      .filter((v) => !existingVendorBySlug.has(v.slug))
      .map((v) => {
        const userId = userIdByEmail.get(v.email);
        if (!userId) throw new Error(`Missing userId for ${v.email}`);
        return {
          userId,
          name: v.businessName,
          slug: v.slug,
          description: v.description,
          status: "APPROVED" as const,
        };
      });

    if (missingVendorProfiles.length > 0) {
      let insertedVendors = 0;
      for (const batch of chunkArray(missingVendorProfiles, BATCH_SIZE)) {
        const res = await db.vendor.createMany({ data: batch, skipDuplicates: true });
        insertedVendors += res.count;
      }
      console.log(`Inserted ${insertedVendors} new APPROVED vendor profiles.`);
    } else {
      console.log("All 200 demo vendor profiles already exist.");
    }

    const allVendors = await db.vendor.findMany({
      where: { slug: { in: allVendorSlugs } },
      select: { id: true, slug: true, status: true },
    });
    const vendorIdBySlug = new Map(allVendors.map((v) => [v.slug, v.id]));
    if (vendorIdBySlug.size !== dataset.vendors.length) {
      throw new Error(`Expected ${dataset.vendors.length} vendor profiles, found ${vendorIdBySlug.size}.`);
    }

    // ── 4. Products (5,000) ──────────────────────────────────────────────────
    console.log("\n[4/7] Ensuring 5,000 unique ACTIVE products...");
    const allProductSlugs = dataset.products.map((p) => p.slug);
    const existingProductSlugs = new Set<string>();
    for (const chunk of chunkArray(allProductSlugs, QUERY_CHUNK_SIZE)) {
      const found = await db.product.findMany({
        where: { slug: { in: chunk } },
        select: { slug: true },
      });
      for (const row of found) existingProductSlugs.add(row.slug);
    }

    const missingProducts = dataset.products
      .filter((p) => !existingProductSlugs.has(p.slug))
      .map((p) => {
        const vendorId = vendorIdBySlug.get(p.vendorSlug);
        const categoryId = categoryIdBySlug.get(p.categorySlug);
        if (!vendorId) throw new Error(`Missing vendorId for slug: ${p.vendorSlug}`);
        if (!categoryId) throw new Error(`Missing categoryId for slug: ${p.categorySlug}`);
        return {
          vendorId,
          categoryId,
          name: p.name,
          slug: p.slug,
          description: p.description,
          priceInCents: p.priceInCents,
          stock: p.stock,
          status: p.status,
          rating: p.rating,
          reviewCount: p.reviewCount,
        };
      });

    console.log(
      `Existing demo products: ${existingProductSlugs.size}. New products to insert: ${missingProducts.length}.`
    );

    if (missingProducts.length > 0) {
      let insertedProducts = 0;
      const batches = chunkArray(missingProducts, BATCH_SIZE);
      for (let i = 0; i < batches.length; i++) {
        const res = await db.product.createMany({ data: batches[i], skipDuplicates: true });
        insertedProducts += res.count;
        if ((i + 1) % 4 === 0 || i === batches.length - 1) {
          console.log(`  Product batches: ${i + 1}/${batches.length} (${insertedProducts} inserted)`);
        }
      }
    }

    // Load authoritative product IDs for all 5,000 slugs
    const productIdBySlug = new Map<string, string>();
    for (const chunk of chunkArray(allProductSlugs, QUERY_CHUNK_SIZE)) {
      const found = await db.product.findMany({
        where: { slug: { in: chunk } },
        select: { id: true, slug: true },
      });
      for (const row of found) productIdBySlug.set(row.slug, row.id);
    }

    // ── 5. ProductImage Records ──────────────────────────────────────────────
    const expectedImages = countPlannedImages();
    const productsWithoutValidImageCount = dataset.products.length - expectedImages;
    console.log(
      `\n[5/7] Ensuring ProductImage records (${expectedImages} with valid URLs, ` +
      `${productsWithoutValidImageCount} skipped without images)...`
    );
    const allProductIds = Array.from(productIdBySlug.values());
    const productIdsWithImages = new Set<string>();
    for (const chunk of chunkArray(allProductIds, QUERY_CHUNK_SIZE)) {
      const found = await db.productImage.findMany({
        where: { productId: { in: chunk } },
        select: { productId: true },
        distinct: ["productId"],
      });
      for (const row of found) productIdsWithImages.add(row.productId);
    }

    const missingImages = dataset.products
      .map((p) => {
        if (skippedImageUrls.has(p.imageUrl)) return null;
        const productId = productIdBySlug.get(p.slug);
        if (!productId || productIdsWithImages.has(productId)) return null;
        return {
          productId,
          url: p.imageUrl,
          alt: p.imageAlt,
          position: 0,
        };
      })
      .filter((row): row is NonNullable<typeof row> => row !== null);

    console.log(
      `Products already having images: ${productIdsWithImages.size}. ` +
      `New images to insert: ${missingImages.length}. ` +
      `Skipped products (broken/missing image URL): ${productsWithoutValidImageCount}.`
    );

    if (missingImages.length > 0) {
      let insertedImages = 0;
      const batches = chunkArray(missingImages, BATCH_SIZE);
      for (let i = 0; i < batches.length; i++) {
        const res = await db.productImage.createMany({ data: batches[i] });
        insertedImages += res.count;
        if ((i + 1) % 4 === 0 || i === batches.length - 1) {
          console.log(`  Image batches: ${i + 1}/${batches.length} (${insertedImages} inserted)`);
        }
      }
    }

    // ── 6. Buyer User Accounts (500) ─────────────────────────────────────────
    console.log(`\n[6/7] Ensuring ${dataset.buyers.length} demo BUYER user accounts...`);
    const allBuyerEmails = dataset.buyers.map((b) => b.email);
    const existingBuyers: Array<{ id: string; email: string }> = [];
    for (const chunk of chunkArray(allBuyerEmails, QUERY_CHUNK_SIZE)) {
      const found = await db.user.findMany({
        where: { email: { in: chunk } },
        select: { id: true, email: true },
      });
      existingBuyers.push(...found);
    }
    const existingBuyerByEmail = new Map(existingBuyers.map((u) => [u.email, u]));
    const existingBuyerCreds = loadExistingBuyerCredentials(buyerCredentialsPath);

    const missingBuyers = dataset.buyers.filter((b) => !existingBuyerByEmail.has(b.email));
    console.log(
      `Existing demo buyer users: ${existingBuyers.length}. New accounts to create: ${missingBuyers.length}.`
    );

    if (missingBuyers.length > 0) {
      const newBuyerRows: Array<{
        email: string;
        passwordHash: string;
        firstName: string;
        lastName: string;
        role: "BUYER";
        studentId: string;
        phone: string;
      }> = [];
      const generatedBuyerCredRows: BuyerCredentialRow[] = [];

      for (let i = 0; i < missingBuyers.length; i++) {
        const b: DemoBuyerSeed = missingBuyers[i];
        const plainPassword = generateStrongPassword();
        const passwordHash = await bcrypt.hash(plainPassword, BCRYPT_ROUNDS);

        newBuyerRows.push({
          email: b.email,
          passwordHash,
          firstName: b.firstName,
          lastName: b.lastName,
          role: "BUYER",
          studentId: b.studentId,
          phone: b.phone,
        });

        generatedBuyerCredRows.push({
          buyerNumber: String(b.index + 1).padStart(3, "0"),
          studentId: b.studentId,
          phone: b.phone,
          firstName: b.firstName,
          lastName: b.lastName,
          email: b.email,
          password: plainPassword,
        });

        if ((i + 1) % 25 === 0 || i === missingBuyers.length - 1) {
          console.log(`  Hashed buyer passwords (bcryptjs cost ${BCRYPT_ROUNDS}): ${i + 1}/${missingBuyers.length}`);
        }
      }

      let insertedBuyers = 0;
      for (const batch of chunkArray(newBuyerRows, BATCH_SIZE)) {
        const res = await db.user.createMany({ data: batch, skipDuplicates: true });
        insertedBuyers += res.count;
      }
      console.log(`Inserted ${insertedBuyers} new demo buyer accounts.`);

      const mergedBuyerCreds = new Map(existingBuyerCreds);
      for (const row of generatedBuyerCredRows) {
        mergedBuyerCreds.set(row.email, row);
      }
      const orderedBuyerCreds = Array.from(mergedBuyerCreds.values()).sort((a, b) =>
        a.buyerNumber.localeCompare(b.buyerNumber)
      );
      saveBuyerCredentials(buyerCredentialsPath, orderedBuyerCreds);
      console.log(
        `Saved ${orderedBuyerCreds.length} buyer credential record(s) to ` +
        `${BUYER_CREDENTIALS_FILENAME} (gitignored).`
      );
    } else {
      console.log("All 500 demo buyer accounts already exist; passwords were not modified.");
    }

    const allBuyerRecords: Array<{ id: string; email: string }> = [];
    for (const chunk of chunkArray(allBuyerEmails, QUERY_CHUNK_SIZE)) {
      const found = await db.user.findMany({
        where: { email: { in: chunk } },
        select: { id: true, email: true },
      });
      allBuyerRecords.push(...found);
    }
    const buyerIdByEmail = new Map(allBuyerRecords.map((u) => [u.email, u.id]));
    if (buyerIdByEmail.size !== dataset.buyers.length) {
      throw new Error(`Expected ${dataset.buyers.length} demo buyers, found ${buyerIdByEmail.size}.`);
    }

    // ── 7. Demo Orders & OrderItems (500 orders) ─────────────────────────────
    console.log(`\n[7/7] Ensuring ${dataset.orders.length} demo orders & OrderItem records...`);

    // Load authoritative DB id + priceInCents for all referenced products
    const referencedSlugs = Array.from(
      new Set(dataset.orders.flatMap((o) => o.items.map((it) => it.productSlug)))
    );
    const productInfoBySlug = new Map<string, { id: string; priceInCents: number; status: string }>();
    for (const chunk of chunkArray(referencedSlugs, QUERY_CHUNK_SIZE)) {
      const found = await db.product.findMany({
        where: { slug: { in: chunk } },
        select: { id: true, slug: true, priceInCents: true, status: true },
      });
      for (const row of found) {
        productInfoBySlug.set(row.slug, {
          id: row.id,
          priceInCents: row.priceInCents,
          status: row.status,
        });
      }
    }

    const allOrderIds = dataset.orders.map((o) => o.id);
    const existingOrderIds = new Set<string>();
    for (const chunk of chunkArray(allOrderIds, QUERY_CHUNK_SIZE)) {
      const found = await db.order.findMany({
        where: { id: { in: chunk } },
        select: { id: true },
      });
      for (const row of found) existingOrderIds.add(row.id);
    }

    const allOrderItemIds = dataset.orders.flatMap((o) => o.items.map((it) => it.id));
    const existingOrderItemIds = new Set<string>();
    for (const chunk of chunkArray(allOrderItemIds, QUERY_CHUNK_SIZE)) {
      const found = await db.orderItem.findMany({
        where: { id: { in: chunk } },
        select: { id: true },
      });
      for (const row of found) existingOrderItemIds.add(row.id);
    }

    const missingOrderRows: Array<{
      id: string;
      userId: string;
      status: "PENDING" | "CONFIRMED" | "PROCESSING" | "READY" | "COMPLETED" | "CANCELLED";
      totalInCents: number;
      note: string | null;
      createdAt: Date;
      updatedAt: Date;
    }> = [];

    const missingOrderItemRows: Array<{
      id: string;
      orderId: string;
      productId: string;
      quantity: number;
      priceInCents: number;
    }> = [];

    for (const order of dataset.orders) {
      const userId = buyerIdByEmail.get(order.buyerEmail);
      if (!userId) throw new Error(`Missing buyer userId for ${order.buyerEmail}`);

      let totalInCents = 0;
      for (const item of order.items) {
        const prod = productInfoBySlug.get(item.productSlug);
        if (!prod || prod.status !== "ACTIVE") {
          throw new Error(`Referenced product missing or not ACTIVE: ${item.productSlug}`);
        }
        totalInCents += prod.priceInCents * item.quantity;

        if (!existingOrderItemIds.has(item.id)) {
          missingOrderItemRows.push({
            id: item.id,
            orderId: order.id,
            productId: prod.id,
            quantity: item.quantity,
            priceInCents: prod.priceInCents,
          });
        }
      }

      if (!existingOrderIds.has(order.id)) {
        missingOrderRows.push({
          id: order.id,
          userId,
          status: order.status,
          totalInCents,
          note: order.note,
          createdAt: order.createdAt,
          updatedAt: order.updatedAt,
        });
      }
    }

    console.log(
      `Existing demo orders: ${existingOrderIds.size}. New orders to insert: ${missingOrderRows.length}.`
    );
    if (missingOrderRows.length > 0) {
      let insertedOrders = 0;
      for (const batch of chunkArray(missingOrderRows, BATCH_SIZE)) {
        const res = await db.order.createMany({ data: batch, skipDuplicates: true });
        insertedOrders += res.count;
      }
      console.log(`Inserted ${insertedOrders} new demo orders.`);
    }

    console.log(
      `Existing demo order items: ${existingOrderItemIds.size}. New order items to insert: ${missingOrderItemRows.length}.`
    );
    if (missingOrderItemRows.length > 0) {
      let insertedOrderItems = 0;
      for (const batch of chunkArray(missingOrderItemRows, BATCH_SIZE)) {
        const res = await db.orderItem.createMany({ data: batch, skipDuplicates: true });
        insertedOrderItems += res.count;
      }
      console.log(`Inserted ${insertedOrderItems} new demo order items.`);
    }

    // ── Final Verification ───────────────────────────────────────────────────
    console.log("\nRunning post-seed verification checks...");
    const skippedUrlList = Array.from(skippedImageUrls);
    const [
      demoBuyerCount,
      demoVendorUserCount,
      demoVendorApprovedCount,
      demoProductCount,
      demoProductWithImageCount,
      demoBrokenImageCount,
      demoOrderCount,
      demoOrderItemCount,
      demoOrdersByStatus,
      totalUsers,
      totalBuyers,
      totalVendors,
      totalVendorUsers,
      totalCategories,
      totalProducts,
      totalImages,
      totalOrders,
      totalOrderItems,
      totalReviews,
      totalWishlistItems,
    ] = await Promise.all([
      db.user.count({ where: { email: { in: allBuyerEmails }, role: "BUYER" } }),
      db.user.count({ where: { email: { in: allVendorEmails }, role: "VENDOR" } }),
      db.vendor.count({ where: { slug: { in: allVendorSlugs }, status: "APPROVED" } }),
      db.product.count({ where: { slug: { in: allProductSlugs }, status: "ACTIVE" } }),
      db.product.count({ where: { slug: { in: allProductSlugs }, images: { some: {} } } }),
      skippedUrlList.length > 0
        ? db.productImage.count({
            where: {
              product: { slug: { in: allProductSlugs } },
              url: { in: skippedUrlList },
            },
          })
        : Promise.resolve(0),
      db.order.count({ where: { id: { in: allOrderIds } } }),
      db.orderItem.count({ where: { id: { in: allOrderItemIds } } }),
      db.order.groupBy({
        by: ["status"],
        where: { id: { in: allOrderIds } },
        _count: { status: true },
        orderBy: { status: "asc" },
      }),
      db.user.count(),
      db.user.count({ where: { role: "BUYER" } }),
      db.vendor.count(),
      db.user.count({ where: { role: "VENDOR" } }),
      db.category.count(),
      db.product.count(),
      db.productImage.count(),
      db.order.count(),
      db.orderItem.count(),
      db.review.count(),
      db.wishlistItem.count(),
    ]);

    const demoProductsWithoutImageCount = demoProductCount - demoProductWithImageCount;
    const demoCategoryMatchedCount = categoryIdBySlug.size;

    console.log("============================================================");
    console.log("Verification Summary");
    console.log("============================================================");
    console.log(`Demo buyers (BUYER)              : ${demoBuyerCount} / ${dataset.buyers.length}`);
    console.log(`Demo vendor users (VENDOR)       : ${demoVendorUserCount} / ${dataset.vendors.length}`);
    console.log(`Demo vendor profiles (APPROVED)  : ${demoVendorApprovedCount} / ${dataset.vendors.length}`);
    console.log(`Demo categories matched/present  : ${demoCategoryMatchedCount} / ${dataset.categories.length}`);
    console.log(`Demo products (ACTIVE)           : ${demoProductCount} / ${dataset.products.length}`);
    console.log(`Demo products with >= 1 image    : ${demoProductWithImageCount} / ${expectedImages} expected valid`);
    console.log(`Demo products without images     : ${demoProductsWithoutImageCount} (skipped broken URLs)`);
    console.log(`Demo broken-URL ProductImages    : ${demoBrokenImageCount} (expected 0)`);
    console.log(`Demo orders                      : ${demoOrderCount} / ${dataset.orders.length}`);
    console.log(`Demo order items                 : ${demoOrderItemCount} / ${allOrderItemIds.length}`);
    console.log("Demo orders by status:");
    for (const row of demoOrdersByStatus) {
      console.log(`  - ${row.status.padEnd(11)}: ${row._count.status}`);
    }
    console.log("------------------------------------------------------------");
    console.log(`Total DB users                   : ${totalUsers}`);
    console.log(`Total DB buyer users             : ${totalBuyers}`);
    console.log(`Total DB vendor users            : ${totalVendorUsers}`);
    console.log(`Total DB vendor profiles         : ${totalVendors}`);
    console.log(`Total DB categories              : ${totalCategories}`);
    console.log(`Total DB products                : ${totalProducts}`);
    console.log(`Total DB product images          : ${totalImages}`);
    console.log(`Total DB orders                  : ${totalOrders}`);
    console.log(`Total DB order items             : ${totalOrderItems}`);
    console.log(`Total DB reviews (unchanged)     : ${totalReviews}`);
    console.log(`Total DB wishlist (unchanged)    : ${totalWishlistItems}`);
    console.log("============================================================");

    if (
      demoBuyerCount !== dataset.buyers.length ||
      demoVendorUserCount !== dataset.vendors.length ||
      demoVendorApprovedCount !== dataset.vendors.length ||
      demoCategoryMatchedCount !== dataset.categories.length ||
      demoProductCount !== dataset.products.length ||
      demoProductWithImageCount < expectedImages ||
      demoBrokenImageCount !== 0 ||
      demoOrderCount !== dataset.orders.length ||
      demoOrderItemCount !== allOrderItemIds.length
    ) {
      throw new Error("Post-seed verification count mismatch! Check logs above.");
    }

    console.log("Demo seed completed and verified successfully.");
  } finally {
    await db.$disconnect();
  }
}

main().catch((err) => {
  console.error("\nSeed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
