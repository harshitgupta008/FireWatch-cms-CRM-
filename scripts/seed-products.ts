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

// ── Slugify ──────────────────────────────────────────────────────────
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// ── Model / Part Number Parser ──────────────────────────────────────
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

// ── Category Presets ────────────────────────────────────────────────
const CATEGORY_PRESETS: Record<
  string,
  { description: string; image: string; isDark: boolean }
> = {
  "intelligent-system": {
    description:
      "Advanced addressable fire detection solutions designed for precise monitoring, faster response, and flexible system integration.",
    image: "/assets/home/producit 1.webp",
    isDark: true,
  },
  "conventional-system": {
    description:
      "Reliable fire detection systems designed to provide dependable monitoring and straightforward protection for a wide range of applications.",
    image: "/assets/home/productit 2.webp",
    isDark: false,
  },
  "gas-releasing-system": {
    description:
      "Specialized releasing systems designed to detect fire conditions and support the controlled activation of fixed firefighting installations.",
    image: "/assets/home/productit 3.webp",
    isDark: false,
  },
};

// Filter out scraped web icons from gallery
const JUNK_IMAGE_PATTERNS = [
  /logo_\d+\.svg/i,
  /location\.webp/i,
  /phone\.webp/i,
  /email_white\.webp/i,
  /linked_in\.webp/i,
  /footer/i,
  /social_media/i,
  /icons\//i,
];

function isJunkImage(src: string): boolean {
  return JUNK_IMAGE_PATTERNS.some((pattern) => pattern.test(src));
}

// ── Main Seeder ─────────────────────────────────────────────────────
async function seedProducts() {
  console.log("========================================================");
  console.log("  FIRE WATCH - SEED CATEGORIES, SUBCATEGORIES & PRODUCTS");
  console.log("========================================================\n");

  const jsonPath = path.join(ROOT, "src", "data", "product.json");
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`product.json not found at ${jsonPath}`);
  }

  const rawData = fs.readFileSync(jsonPath, "utf-8");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const categoriesData: any[] = JSON.parse(rawData);

  console.log(`Loaded ${categoriesData.length} top-level categories from product.json.`);
  console.log("Connecting to Payload CMS (MongoDB)...");

  const payload = await getPayload({ config });
  console.log("✓ Connected to Payload & MongoDB.\n");

  // 1. Ensure Static Admin User Exists
  const adminEmail = process.env.ADMIN_EMAIL || "harshitkumargupta03.hp@gmail.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123456!";

  const existingAdmin = await payload.find({
    collection: "users",
    where: { email: { equals: adminEmail } },
    limit: 1,
    overrideAccess: true,
  });

  if (existingAdmin.totalDocs === 0) {
    await payload.create({
      collection: "users",
      data: {
        email: adminEmail,
        password: adminPassword,
        name: "Admin",
      },
      overrideAccess: true,
    });
    console.log(`✓ Static Admin created: ${adminEmail}`);
  } else {
    console.log(`✓ Static Admin verified: ${adminEmail}`);
  }

  let totalCategories = 0;
  let totalSubCategories = 0;
  let totalProducts = 0;

  // 2. Iterate Categories
  for (let catIdx = 0; catIdx < categoriesData.length; catIdx++) {
    const cat = categoriesData[catIdx];
    const catSlug = slugify(cat.name);
    const preset = CATEGORY_PRESETS[catSlug] || {
      description: "",
      image: cat.image || "",
      isDark: false,
    };

    console.log(`\n📁 [Category] ${cat.name} (${catSlug})`);

    // Upsert Category
    const existingCat = await payload.find({
      collection: "categories",
      where: {
        or: [{ slug: { equals: catSlug } }, { legacyId: { equals: cat.id } }],
      },
      limit: 1,
      overrideAccess: true,
    });

    const categoryFields = {
      name: cat.name,
      slug: catSlug,
      order: catIdx + 1,
      number: `0${catIdx + 1}`,
      description: preset.description,
      image: cat.image || preset.image,
      isDark: preset.isDark,
      legacyId: cat.id,
    };

    let categoryId: string;
    if (existingCat.totalDocs > 0) {
      const updated = await payload.update({
        collection: "categories",
        id: existingCat.docs[0].id,
        data: categoryFields,
        overrideAccess: true,
      });
      categoryId = String(updated.id);
    } else {
      const created = await payload.create({
        collection: "categories",
        data: categoryFields,
        overrideAccess: true,
      });
      categoryId = String(created.id);
    }
    totalCategories++;

    // 3. Iterate SubCategories
    const subCategories = cat.subCategories || [];
    for (let subIdx = 0; subIdx < subCategories.length; subIdx++) {
      const subCat = subCategories[subIdx];
      const subSlug = slugify(subCat.name);

      console.log(`  📂 [SubCategory] ${subCat.name} (${subSlug})`);

      const existingSub = await payload.find({
        collection: "sub-categories",
        where: {
          and: [
            { slug: { equals: subSlug } },
            { category: { equals: categoryId } },
          ],
        },
        limit: 1,
        overrideAccess: true,
      });

      const subCategoryFields = {
        name: subCat.name,
        slug: subSlug,
        category: categoryId,
        order: subIdx + 1,
        image: subCat.image || "",
        url: subCat.url || "",
        legacyId: subCat.id,
      };

      let subCategoryId: string;
      if (existingSub.totalDocs > 0) {
        const updated = await payload.update({
          collection: "sub-categories",
          id: existingSub.docs[0].id,
          data: subCategoryFields,
          overrideAccess: true,
        });
        subCategoryId = String(updated.id);
      } else {
        const created = await payload.create({
          collection: "sub-categories",
          data: subCategoryFields,
          overrideAccess: true,
        });
        subCategoryId = String(created.id);
      }
      totalSubCategories++;

      // 4. Iterate Products
      const products = subCat.products || [];
      for (const prod of products) {
        const prodSlug = slugify(prod.name);
        const { partNumber } = parseProductTitle(prod.name);

        // Format features
        const formattedFeatures = (prod.features || []).map((f: string) => ({
          text: f,
        }));

        // Format documents
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const formattedDocs = (prod.documents || []).map((d: any) => ({
          title: d.title || "Datasheet",
          url: d.url || "",
          localUrl: d.localUrl || "",
        }));

        // Format gallery images (filtering out scraped website icons)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const formattedImages = (prod.images || [])
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .filter((img: any) => !isJunkImage(img.src || ""))
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map((img: any) => ({
            src: img.src || "",
            alt: img.alt || prod.name,
          }));

        const existingProd = await payload.find({
          collection: "products",
          where: {
            and: [
              { slug: { equals: prodSlug } },
              { subCategory: { equals: subCategoryId } },
            ],
          },
          limit: 1,
          overrideAccess: true,
        });

        const productFields = {
          name: prod.name,
          partNumber: partNumber || undefined,
          slug: prodSlug,
          category: categoryId,
          subCategory: subCategoryId,
          image: prod.image || "",
          url: prod.url || "",
          listingDescription: prod.listingDescription || "",
          description: prod.description || "",
          features: formattedFeatures,
          documents: formattedDocs,
          images: formattedImages,
          legacyId: prod.id,
        };

        if (existingProd.totalDocs > 0) {
          await payload.update({
            collection: "products",
            id: existingProd.docs[0].id,
            data: productFields,
            overrideAccess: true,
          });
        } else {
          await payload.create({
            collection: "products",
            data: productFields,
            overrideAccess: true,
          });
        }

        totalProducts++;
        console.log(`    📦 [Product] ${prod.name} ${partNumber ? `(${partNumber})` : ""}`);
      }
    }
  }

  console.log("\n========================================================");
  console.log("  SEEDING TEAM MEMBERS");
  console.log("========================================================");
  const STATIC_TEAM_MEMBERS = [
    {
      name: "Adel Elassal",
      role: "Global Business Development Director",
      email: "aelassal@fire-watch.co",
      image: "/assets/team/adel.webp",
      order: 1,
    },
    {
      name: "Mohammed AL-Maraghi",
      role: "Commercial Director",
      email: "m.maraghi@fire-watch.co",
      image: "/assets/team/maraghi.webp",
      order: 2,
    },
    {
      name: "Biswarup Chakraborty",
      role: "Sales Account Manager",
      email: "bchakraborty@fire-watch.co",
      image: "/assets/team/biswarub.webp",
      order: 3,
    },
    {
      name: "Ahmed Emara",
      role: "Regional Sales Manager",
      email: "aemara@fire-watch.co",
      image: "/assets/team/emara.webp",
      order: 4,
    },
    {
      name: "Suzan Dsouza",
      role: "Supply Chain Specialist",
      email: "logistics@fire-watch.co",
      image: "/assets/team/suzan.webp",
      order: 5,
    },
  ];

  let totalTeam = 0;
  for (const member of STATIC_TEAM_MEMBERS) {
    const existing = await payload.find({
      collection: "team-members" as any,
      where: { email: { equals: member.email } },
      limit: 1,
      overrideAccess: true,
    });
    if (existing.totalDocs > 0) {
      await payload.update({
        collection: "team-members" as any,
        id: existing.docs[0].id,
        data: member,
        overrideAccess: true,
      });
    } else {
      await payload.create({
        collection: "team-members" as any,
        data: member,
        overrideAccess: true,
      });
    }
    totalTeam++;
    console.log(`  👤 [Team] ${member.name} (${member.role})`);
  }

  console.log("\n========================================================");
  console.log("  SEEDING COMPLETE");
  console.log("========================================================");
  console.log(`✓ Categories seeded:    ${totalCategories}`);
  console.log(`✓ Subcategories seeded: ${totalSubCategories}`);
  console.log(`✓ Products seeded:      ${totalProducts}`);
  console.log(`✓ Team members seeded:  ${totalTeam}`);
  console.log("========================================================\n");

  process.exit(0);
}

seedProducts().catch((err) => {
  console.error("❌ Fatal seeding error:", err);
  process.exit(1);
});
