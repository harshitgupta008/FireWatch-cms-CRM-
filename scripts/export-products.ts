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
const PRODUCT_JSON_PATH = path.join(ROOT, "src", "data", "product.json");

async function exportProducts() {
  console.log("\n========================================================");
  console.log("  FIRE WATCH - EXPORT MONGODB PRODUCTS TO JSON");
  console.log("========================================================\n");

  console.log("Connecting to Payload CMS...");
  const payload = await getPayload({ config });

  console.log("Fetching categories, subcategories, and products from MongoDB...");
  const categoriesRes = await payload.find({
    collection: "categories",
    limit: 100,
    sort: "order",
    depth: 1,
    overrideAccess: true,
  });

  const subCatsRes = await payload.find({
    collection: "sub-categories",
    limit: 500,
    sort: "order",
    depth: 1,
    overrideAccess: true,
  });

  const productsRes = await payload.find({
    collection: "products",
    limit: 2000,
    depth: 1,
    overrideAccess: true,
  });

  // Map products by subCategory ID
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const productsBySubCat = new Map<string, any[]>();
  for (const p of productsRes.docs) {
    const subCatId =
      typeof p.subCategory === "object" && p.subCategory
        ? p.subCategory.id
        : p.subCategory;
    if (!subCatId) continue;
    const strId = String(subCatId);
    if (!productsBySubCat.has(strId)) {
      productsBySubCat.set(strId, []);
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const cleanP: any = p;
    productsBySubCat.get(strId)!.push({
      id: cleanP.legacyId || cleanP.id,
      name: cleanP.name,
      image: cleanP.image || "",
      url: cleanP.url || "",
      description: cleanP.description || "",
      listingDescription: cleanP.listingDescription || "",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      features: (cleanP.features || []).map((f: any) =>
        typeof f === "string" ? f : f?.text || ""
      ),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      documents: (cleanP.documents || []).map((d: any) => ({
        title: d.title || "",
        url: d.url || "",
        localUrl: d.localUrl || "",
      })),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      images: (cleanP.images || []).map((img: any) => ({
        src: img.src || "",
        alt: img.alt || "",
      })),
    });
  }

  // Map subcategories by category ID
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const subCatsByCat = new Map<string, any[]>();
  for (const s of subCatsRes.docs) {
    const catId =
      typeof s.category === "object" && s.category ? s.category.id : s.category;
    if (!catId) continue;
    const strId = String(catId);
    if (!subCatsByCat.has(strId)) {
      subCatsByCat.set(strId, []);
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const cleanS: any = s;
    const prods = productsBySubCat.get(String(cleanS.id)) || [];
    subCatsByCat.get(strId)!.push({
      id: cleanS.legacyId || cleanS.id,
      name: cleanS.name,
      image: cleanS.image || "",
      url: cleanS.url || "",
      products: prods,
    });
  }

  // Build full tree
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const exportTree = categoriesRes.docs.map((c: any) => ({
    id: c.legacyId || c.id,
    name: c.name,
    image: c.image || "",
    subCategories: subCatsByCat.get(String(c.id)) || [],
  }));

  // Create a backup of existing product.json first
  if (fs.existsSync(PRODUCT_JSON_PATH)) {
    fs.copyFileSync(PRODUCT_JSON_PATH, `${PRODUCT_JSON_PATH}.backup`);
  }

  fs.writeFileSync(
    PRODUCT_JSON_PATH,
    JSON.stringify(exportTree, null, 2),
    "utf-8"
  );

  console.log("\n========================================================");
  console.log("  EXPORT SUMMARY");
  console.log("========================================================");
  console.log(`✓ Categories exported:     ${categoriesRes.totalDocs}`);
  console.log(`✓ Subcategories exported:  ${subCatsRes.totalDocs}`);
  console.log(`✓ Products exported:       ${productsRes.totalDocs}`);
  console.log(`✓ Exported to:             ${path.relative(ROOT, PRODUCT_JSON_PATH)}`);
  console.log("========================================================\n");

  process.exit(0);
}

exportProducts().catch((err) => {
  console.error("❌ Fatal export error:", err);
  process.exit(1);
});
