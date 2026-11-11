import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

// Auto-load .env
const envPath = path.join(ROOT, ".env");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  for (const line of envContent.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx !== -1) {
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

import { getPayload } from "payload";
import config from "../src/payload.config";
const BACKUPS_DIR = path.join(ROOT, "src", "data", "backups");

if (!fs.existsSync(BACKUPS_DIR)) {
  fs.mkdirSync(BACKUPS_DIR, { recursive: true });
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function parseProductTitle(name: string): { displayName: string; partNumber: string | null } {
  const match = name.match(/^(.*?)\s+(\([^)]+\)|\bFW[-\w\d]+)$/i);
  if (match) {
    return {
      displayName: match[1].trim(),
      partNumber: match[2].trim(),
    };
  }
  return { displayName: name, partNumber: null };
}

async function migrateProducts() {
  console.log("========================================================");
  console.log("  FIRE WATCH - PRODUCT DATA MIGRATION & REPAIR");
  console.log("========================================================\n");

  console.log("Connecting to Payload CMS and MongoDB...");
  const payload = await getPayload({ config });
  console.log("✓ Connected.\n");

  // 1. Fetch current database snapshot for backup
  console.log("1. Generating database snapshot backup...");
  const [allCategories, allSubCategories, allProducts] = await Promise.all([
    payload.find({ collection: "categories", limit: 500, overrideAccess: true }),
    payload.find({ collection: "sub-categories", limit: 500, overrideAccess: true }),
    payload.find({ collection: "products", limit: 2000, overrideAccess: true }),
  ]);

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupFilePath = path.join(BACKUPS_DIR, `products-backup-${timestamp}.json`);

  fs.writeFileSync(
    backupFilePath,
    JSON.stringify(
      {
        backupDate: new Date().toISOString(),
        categoriesCount: allCategories.totalDocs,
        subCategoriesCount: allSubCategories.totalDocs,
        productsCount: allProducts.totalDocs,
        categories: allCategories.docs,
        subCategories: allSubCategories.docs,
        products: allProducts.docs,
      },
      null,
      2
    ),
    "utf-8"
  );
  console.log(`✓ Backup saved to: ${path.relative(ROOT, backupFilePath)}\n`);

  // 2. Validate and migrate products
  console.log(`2. Inspecting and migrating ${allProducts.docs.length} products...\n`);

  let updatedCount = 0;

  for (const p of allProducts.docs) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updates: Record<string, any> = {};

    // Validate Slug
    if (!p.slug) {
      updates.slug = slugify(p.name);
    }

    // Extract Part Number if empty
    if (!p.partNumber) {
      const { partNumber } = parseProductTitle(p.name);
      if (partNumber) {
        updates.partNumber = partNumber;
      }
    }

    // Ensure features array format
    if (p.features && Array.isArray(p.features)) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const normalizedFeatures = p.features.map((f: any) =>
        typeof f === "string" ? { text: f } : f
      );
      if (JSON.stringify(normalizedFeatures) !== JSON.stringify(p.features)) {
        updates.features = normalizedFeatures;
      }
    }

    // Apply updates if any
    if (Object.keys(updates).length > 0) {
      await payload.update({
        collection: "products",
        id: p.id,
        data: updates,
        overrideAccess: true,
      });
      updatedCount++;
      console.log(`  🔧 Migrated: ${p.name} [Fields: ${Object.keys(updates).join(", ")}]`);
    }
  }

  console.log("\n========================================================");
  console.log("  MIGRATION SUMMARY");
  console.log("========================================================");
  console.log(`✓ Total products evaluated:    ${allProducts.docs.length}`);
  console.log(`✓ Products modified/migrated:  ${updatedCount}`);
  console.log(`✓ Backup saved to:             ${path.relative(ROOT, backupFilePath)}`);
  console.log("========================================================\n");

  process.exit(0);
}

migrateProducts().catch((err) => {
  console.error("❌ Fatal migration error:", err);
  process.exit(1);
});
