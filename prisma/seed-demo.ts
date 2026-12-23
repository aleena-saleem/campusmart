/**
 * Idempotent, batched demo seed script for CampusMart (Prisma 7 + PostgreSQL / Supabase).
 *
 * Creates (without deleting or modifying existing application data):
 *   - 10 categories (reusing any matching existing categories)
 *   - 200 vendor User accounts (role: VENDOR, bcryptjs cost 12 — matches src/lib/actions/auth.ts)
 *   - 200 Vendor profiles (status: APPROVED)
 *   - 5,000 unique Product records (status: ACTIVE, priceInCents = PKR * 100)
 *   - 5,000 ProductImage records (1 primary HTTPS image per product)
 *
 * Generated vendor login credentials are saved ONLY to the gitignored local file:
 *   demo-vendor-credentials.local.csv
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
  type DemoCategorySpec,
  type DemoVendorSeed,
} from "./seed-demo-data";

const BCRYPT_ROUNDS = 12; // Exact cost factor used in src/lib/actions/auth.ts
const BATCH_SIZE = 250;
const QUERY_CHUNK_SIZE = 500;
const CREDENTIALS_FILENAME = "demo-vendor-credentials.local.csv";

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
  specs: DemoCategorySpec[]
): Promise<{ categoryIdBySlug: Map<string, string>; createdCount: number; reusedCount: number }> {
  const existing = await db.category.findMany({
    select: { id: true, name: true, slug: true },
  });

  const bySlug = new Map(existing.map((c) => [c.slug.toLowerCase(), c]));
  const byName = new Map(existing.map((c) => [c.name.trim().toLowerCase(), c]));

  const categoryIdBySlug = new Map<string, string>();
  let createdCount = 0;
  let reusedCount = 0;

  for (const spec of specs) {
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

    const created = await db.category.create({
      data: {
        name: spec.name,
        slug: spec.slug,
        icon: spec.icon,
      },
    });
    bySlug.set(created.slug.toLowerCase(), created);
    byName.set(created.name.trim().toLowerCase(), created);
    categoryIdBySlug.set(spec.slug, created.id);
    createdCount++;
    console.log(`  [CREATE] Category "${created.name}" (slug: ${created.slug})`);
  }

  return { categoryIdBySlug, createdCount, reusedCount };
}

async function main() {
  const dataset = generateDemoDataset();
  const maskedTarget = maskDatabaseUrl(process.env.DATABASE_URL);
  const credentialsPath = path.resolve(process.cwd(), CREDENTIALS_FILENAME);

  const skippedImageUrls = new Set<string>(KNOWN_BROKEN_IMAGE_URLS);

  const countPlannedImages = () =>
    dataset.products.filter((p) => !skippedImageUrls.has(p.imageUrl)).length;

  console.log("============================================================");
  console.log("CampusMart Demo Seed");
  console.log("============================================================");
  console.log(`Env file loaded : ${fs.existsSync(envPath) ? envPath : "(fallback dotenv)"}`);
  console.log(`Database target : ${maskedTarget}`);
  console.log(`Credentials file: ${credentialsPath} (gitignored)`);
  console.log(`Mode            : ${DRY_RUN ? "DRY RUN (no DB writes)" : CONFIRMED ? "WRITE (--confirm)" : "PREVIEW (missing --confirm)"}`);
  console.log("------------------------------------------------------------");
  console.log(`Categories spec : ${dataset.categories.length}`);
  console.log(`Vendors planned : ${dataset.vendors.length} users + ${dataset.vendors.length} APPROVED profiles`);
  console.log(`Products planned: ${dataset.products.length} ACTIVE products (25/vendor, 500/category)`);
  console.log(
    `Images planned  : ${countPlannedImages()} ProductImage rows ` +
    `(${dataset.uniqueImageUrls.length - skippedImageUrls.size} active URLs, ` +
    `${skippedImageUrls.size} known broken URL(s) skipped)`
  );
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
    console.log("\n[1/5] Ensuring categories (reusing existing, no duplicates)...");
    const { categoryIdBySlug, createdCount: catCreated, reusedCount: catReused } =
      await ensureCategories(db, dataset.categories);
    console.log(`Categories ready: ${catReused} reused, ${catCreated} created.`);

    // ── 2. Vendor User Accounts ──────────────────────────────────────────────
    console.log("\n[2/5] Ensuring 200 vendor user accounts...");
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
    console.log("\n[3/5] Ensuring 200 APPROVED vendor profiles...");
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
    console.log("\n[4/5] Ensuring 5,000 unique ACTIVE products...");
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
      `\n[5/5] Ensuring ProductImage records (${expectedImages} with valid URLs, ` +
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

    // ── Final Verification ───────────────────────────────────────────────────
    console.log("\nRunning post-seed verification checks...");
    const skippedUrlList = Array.from(skippedImageUrls);
    const [
      demoVendorUserCount,
      demoVendorApprovedCount,
      demoProductCount,
      demoProductWithImageCount,
      demoBrokenImageCount,
      totalUsers,
      totalVendors,
      totalCategories,
      totalProducts,
      totalImages,
      totalOrders,
      totalReviews,
    ] = await Promise.all([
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
      db.user.count(),
      db.vendor.count(),
      db.category.count(),
      db.product.count(),
      db.productImage.count(),
      db.order.count(),
      db.review.count(),
    ]);

    const demoProductsWithoutImageCount = demoProductCount - demoProductWithImageCount;

    console.log("============================================================");
    console.log("Verification Summary");
    console.log("============================================================");
    console.log(`Demo vendor users (VENDOR)       : ${demoVendorUserCount} / ${dataset.vendors.length}`);
    console.log(`Demo vendor profiles (APPROVED)  : ${demoVendorApprovedCount} / ${dataset.vendors.length}`);
    console.log(`Demo products (ACTIVE)           : ${demoProductCount} / ${dataset.products.length}`);
    console.log(`Demo products with >= 1 image    : ${demoProductWithImageCount} / ${expectedImages} expected valid`);
    console.log(`Demo products without images     : ${demoProductsWithoutImageCount} (skipped broken URLs)`);
    console.log(`Demo broken-URL ProductImages    : ${demoBrokenImageCount} (expected 0)`);
    console.log("------------------------------------------------------------");
    console.log(`Total DB users                   : ${totalUsers}`);
    console.log(`Total DB vendors                 : ${totalVendors}`);
    console.log(`Total DB categories              : ${totalCategories}`);
    console.log(`Total DB products                : ${totalProducts}`);
    console.log(`Total DB product images          : ${totalImages}`);
    console.log(`Total DB orders (unchanged)      : ${totalOrders}`);
    console.log(`Total DB reviews (unchanged)     : ${totalReviews}`);
    console.log("============================================================");

    if (
      demoVendorUserCount !== dataset.vendors.length ||
      demoVendorApprovedCount !== dataset.vendors.length ||
      demoProductCount !== dataset.products.length ||
      demoProductWithImageCount < expectedImages ||
      demoBrokenImageCount !== 0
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
