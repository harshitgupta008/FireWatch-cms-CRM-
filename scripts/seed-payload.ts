import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { getPayload } from "payload";
import config from "../src/payload.config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

// Load .env
if (fs.existsSync(path.join(ROOT, ".env"))) {
  const envContent = fs.readFileSync(path.join(ROOT, ".env"), "utf-8");
  for (const line of envContent.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const [key, ...vals] = trimmed.split("=");
    if (key && vals.length > 0) {
      const val = vals.join("=").replace(/^["']|["']$/g, "").trim();
      if (!process.env[key.trim()]) {
        process.env[key.trim()] = val;
      }
    }
  }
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

const CATEGORY_VISUAL: Record<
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

async function seed() {
  console.log("Initializing Payload CMS client...");
  const payload = await getPayload({ config });

  // 1. Ensure Admin User
  const adminEmail = process.env.ADMIN_EMAIL || "harshitkumargupta03.hp@gmail.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123456!";

  console.log(`Checking for admin user (${adminEmail})...`);
  const users = await payload.find({
    collection: "users",
    where: { email: { equals: adminEmail } },
    overrideAccess: true,
    limit: 1,
  });

  if (users.totalDocs === 0) {
    console.log(`Creating initial admin user: ${adminEmail}`);
    await payload.create({
      collection: "users",
      data: {
        email: adminEmail,
        password: adminPassword,
        name: "Admin",
      },
      overrideAccess: true,
    });
    console.log("✓ Admin user created successfully.");
  } else {
    console.log("✓ Admin user already exists.");
  }

  // 2. Read product.json
  const productJsonPath = path.join(ROOT, "src", "data", "product.json");
  if (!fs.existsSync(productJsonPath)) {
    console.error("product.json not found at:", productJsonPath);
    process.exit(1);
  }

  const rawData = fs.readFileSync(productJsonPath, "utf-8");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const categoriesData: any[] = JSON.parse(rawData);

  console.log(`Found ${categoriesData.length} categories in product.json. Seeding into Payload...`);

  let totalCategories = 0;
  let totalSubCategories = 0;
  let totalProducts = 0;

  for (let cIdx = 0; cIdx < categoriesData.length; cIdx++) {
    const cat = categoriesData[cIdx];
    const categorySlug = slugify(cat.name);

    const visual = CATEGORY_VISUAL[categorySlug] || {
      description: "Explore our range of fire protection products.",
      image: cat.image || "/assets/home/producit 1.webp",
      isDark: false,
    };

    let catDocId: string | number;
    const existingCat = await payload.find({
      collection: "categories",
      where: { slug: { equals: categorySlug } },
      overrideAccess: true,
      limit: 1,
    });

    if (existingCat.totalDocs > 0) {
      catDocId = existingCat.docs[0].id;
      // Update with fresh data
      await payload.update({
        collection: "categories",
        id: catDocId,
        data: {
          name: cat.name,
          number: `0${cIdx + 1}`,
          order: cIdx + 1,
          description: visual.description,
          image: visual.image,
          isDark: visual.isDark,
          legacyId: cat.id,
        },
        overrideAccess: true,
      });
      console.log(`[Category] Updated: ${cat.name} (id: ${catDocId})`);
    } else {
      const createdCat = await payload.create({
        collection: "categories",
        data: {
          name: cat.name,
          slug: categorySlug,
          number: `0${cIdx + 1}`,
          order: cIdx + 1,
          description: visual.description,
          image: visual.image,
          isDark: visual.isDark,
          legacyId: cat.id,
        },
        overrideAccess: true,
      });
      catDocId = createdCat.id;
      totalCategories++;
      console.log(`[Category] Created: ${cat.name} (id: ${catDocId})`);
    }

    // Subcategories
    const subCats = cat.subCategories || [];
    for (let sIdx = 0; sIdx < subCats.length; sIdx++) {
      const subCat = subCats[sIdx];
      const subCategorySlug = slugify(subCat.name);

      let subCatDocId: string | number;
      const existingSub = await payload.find({
        collection: "sub-categories",
        where: {
          and: [
            { slug: { equals: subCategorySlug } },
            { category: { equals: catDocId } },
          ],
        },
        overrideAccess: true,
        limit: 1,
      });

      if (existingSub.totalDocs > 0) {
        subCatDocId = existingSub.docs[0].id;
        await payload.update({
          collection: "sub-categories",
          id: subCatDocId,
          data: {
            name: subCat.name,
            order: sIdx + 1,
            image: subCat.image || "",
            url: subCat.url || "",
            legacyId: subCat.id,
          },
          overrideAccess: true,
        });
      } else {
        const createdSub = await payload.create({
          collection: "sub-categories",
          data: {
            name: subCat.name,
            slug: subCategorySlug,
            category: catDocId,
            order: sIdx + 1,
            image: subCat.image || "",
            url: subCat.url || "",
            legacyId: subCat.id,
          },
          overrideAccess: true,
        });
        subCatDocId = createdSub.id;
        totalSubCategories++;
      }

      // Products
      const prods = subCat.products || [];
      for (const prod of prods) {
        const productSlug = slugify(prod.name);
        const { partNumber } = parseProductTitle(prod.name);

        // Filter out junk scraped icons from gallery (check.svg, logo.svg, pdf.svg)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const cleanImages = (prod.images || [])
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .filter((img: any) => img.src && !img.src.includes("check.svg") && !img.src.includes("logo.svg") && !img.src.includes("pdf.svg"))
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map((img: any) => ({
            src: img.src,
            alt: img.alt || "",
          }));

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const cleanDocuments = (prod.documents || []).map((d: any) => ({
          title: d.title || "Datasheet",
          url: d.url || "",
          localUrl: d.localUrl || "",
        }));

        const cleanFeatures = (prod.features || []).map((f: string) => ({ text: f }));

        const existingProd = await payload.find({
          collection: "products",
          where: {
            and: [
              { slug: { equals: productSlug } },
              { subCategory: { equals: subCatDocId } },
            ],
          },
          overrideAccess: true,
          limit: 1,
        });

        if (existingProd.totalDocs > 0) {
          const prodDocId = existingProd.docs[0].id;
          await payload.update({
            collection: "products",
            id: prodDocId,
            data: {
              name: prod.name,
              partNumber: partNumber || "",
              image: prod.image || "",
              listingDescription: prod.listingDescription || "",
              description: prod.description || "",
              features: cleanFeatures,
              documents: cleanDocuments,
              images: cleanImages,
              url: prod.url || "",
              legacyId: prod.id,
            },
            overrideAccess: true,
          });
          totalProducts++;
        } else {
          await payload.create({
            collection: "products",
            data: {
              name: prod.name,
              slug: productSlug,
              category: catDocId,
              subCategory: subCatDocId,
              partNumber: partNumber || "",
              image: prod.image || "",
              listingDescription: prod.listingDescription || "",
              description: prod.description || "",
              features: cleanFeatures,
              documents: cleanDocuments,
              images: cleanImages,
              url: prod.url || "",
              legacyId: prod.id,
            },
            overrideAccess: true,
          });
          totalProducts++;
        }
      }
    }
  }

  console.log(`\n✓ Seeding finished successfully!`);
  console.log(`- Categories synchronized: ${categoriesData.length}`);
  console.log(`- Products synchronized: ${totalProducts}`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Error seeding Payload CMS:", err);
  process.exit(1);
});
