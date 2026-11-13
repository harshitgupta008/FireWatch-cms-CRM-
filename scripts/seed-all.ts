import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

// ── Auto-load .env ────────────────────────────────────────────────────────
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
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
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

// ── Helpers ───────────────────────────────────────────────────────────────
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

// ── Team Members ──────────────────────────────────────────────────────────
export const STATIC_TEAM_MEMBERS = [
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

// ── Home Sections ─────────────────────────────────────────────────────────
export const STATIC_PRODUCT_RANGE = [
  {
    number: "01",
    title: "Intelligent System",
    description:
      "Advanced addressable fire detection solutions designed for precise monitoring, faster response, and flexible system integration.",
    image: "/assets/home/producit 1.webp",
    link: "/products/intelligent-system",
    isDark: true,
    order: 1,
  },
  {
    number: "02",
    title: "Conventional System",
    description:
      "Reliable fire detection systems designed to provide dependable monitoring and straightforward protection for a wide range of applications.",
    image: "/assets/home/productit 2.webp",
    link: "/products/conventional-system",
    isDark: false,
    order: 2,
  },
  {
    number: "03",
    title: "Gas Releasing System",
    description:
      "Specialized releasing systems designed to detect fire conditions and support the controlled activation of fixed firefighting installations.",
    image: "/assets/home/productit 3.webp",
    link: "/products/gas-releasing-system",
    isDark: false,
    order: 3,
  },
];

export const STATIC_NEWS_ITEMS = [
  {
    title: "Join Our Team",
    description:
      "FIRE WATCH is continuously seeking to optimize our workforce targeting new talents. We are more not just a workplace, we are your big family. Please Submit your CV here.",
    image: "/assets/home/team.webp",
    link: "/careers",
    isHighlighted: true,
    order: 1,
  },
  {
    title: "FIREWATCH Smoke / Heat Detector",
    description:
      "Smoke/Heat Sensor is particularly suited to detecting optically dense smoke/heat typical of fires involving materials such as soft furnishings, plastic, foam or other similar materials.",
    image: "/assets/home/smoke-detector.webp",
    link: "/products/detectors",
    isHighlighted: false,
    order: 2,
  },
  {
    title: "FIREWATCH at INTERSEC Dubai 2025",
    description:
      "Join us this January at INTERSEC Dubai 2025 as we showcase our latest fire detection solutions. Don't miss to visit our at Stand 3-B22, DWTC, from 14 - 16 Jan, 2025.",
    image: "/assets/home/firewatch.webp",
    link: "/events/intersec-2025",
    isHighlighted: false,
    order: 3,
  },
  {
    title: "Fire Detection And Notification",
    description:
      "FW supplies products that will provide fire detection systems in accordance with Civil Defense regulations. We design our products to satisfy our system requirements of our customers.",
    image: "/assets/home/firepanel2.webp",
    link: "/products/notification",
    isHighlighted: false,
    order: 4,
  },
];

export const STATIC_CONTACT_INFO = {
  companyName: "Fire Watch",
  phone: "+1 (559) 425 0042",
  emergencyPhone: "+1 (559) 425 0042",
  supportEmail: "info@fire-watch.co",
  salesEmail: "sales@fire-watch.co",
  address: "22982 La Cadena Dr. Suite 211, Laguna Hills, CA 92653 – USA",
  addressLine1: "22982 La Cadena Dr. Suite 211",
  addressLine2: "Laguna Hills, CA 92653 – USA",
  addresses: [
    {
      title: "Our Headquarters",
      addressLine1: "22982 La Cadena Dr. Suite 211",
      addressLine2: "Laguna Hills, CA 92653 – USA",
      isPrimary: true,
      mapsUrl:
        "https://maps.google.com/maps?q=22982%20La%20Cadena%20Dr%20Suite%20211,%20Laguna%20Hills,%20CA%2092653",
    },
  ],
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=22982%20La%20Cadena%20Dr%20Suite%20211,%20Laguna%20Hills,%20CA%2092653&t=&z=15&ie=UTF8&iwloc=&output=embed",
  footerReliableTitle: "RELIABLE FIRE PROTECTION",
  footerReliableDescription:
    "Fire watch is a Progressive and Reliable company that offers superior fire detection and suppression systems with excellent local support.",
};

export const STATIC_CERTIFICATIONS = [
  {
    name: "UL Listed",
    image: "/assets/footer/listed.webp",
    order: 1,
  },
  {
    name: "FM Approved",
    image: "/assets/footer/approved.webp",
    order: 2,
  },
  {
    name: "NFPA",
    image: "/assets/footer/nfpa.webp",
    order: 3,
  },
];

// ── Main Seeder ───────────────────────────────────────────────────────────
export async function seedAll() {
  const dbUri = process.env.DATABASE_URI || process.env.MONGODB_URI || "";
  const maskedUri = dbUri.replace(/:[^:@]+@/, ":****@");

  console.log("========================================================");
  console.log("  🔥 FIRE WATCH - MASTER SEED SCRIPT (FULL DATABASE)");
  console.log("========================================================");
  console.log(`Target Database: ${maskedUri || "Not configured"}`);
  console.log("Connecting to Payload CMS & MongoDB...\n");

  const payload = await getPayload({ config });
  console.log("✓ Connected successfully to MongoDB.\n");

  // ── PHASE 1: ADMIN & USERS ──────────────────────────────────────────────
  console.log("--------------------------------------------------------");
  console.log("  PHASE 1: Seeding Admin & User Accounts");
  console.log("--------------------------------------------------------");

  const usersToSeed = [];
  const usersJsonPath = path.join(ROOT, "src", "data", "users.json");
  if (fs.existsSync(usersJsonPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(usersJsonPath, "utf-8"));
      if (Array.isArray(parsed)) usersToSeed.push(...parsed);
    } catch {
      // fallback
    }
  }

  const defaultEmail = process.env.ADMIN_EMAIL || "harshitkumargupta03.hp@gmail.com";
  const defaultPassword = process.env.ADMIN_PASSWORD || "admin123456!";
  if (!usersToSeed.some((u) => u.email.toLowerCase() === defaultEmail.toLowerCase())) {
    usersToSeed.push({
      email: defaultEmail,
      password: defaultPassword,
      name: "Super Admin",
    });
  }

  let usersCount = 0;
  for (const user of usersToSeed) {
    const email = user.email.trim().toLowerCase();
    const existing = await payload.find({
      collection: "users",
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true,
    });

    if (existing.totalDocs > 0) {
      await payload.update({
        collection: "users",
        id: existing.docs[0].id,
        data: {
          password: user.password,
          name: user.name || "Admin",
        },
        overrideAccess: true,
      });
      console.log(`  ↻ [User] Updated: ${email}`);
    } else {
      await payload.create({
        collection: "users",
        data: {
          email: email,
          password: user.password,
          name: user.name || "Admin",
        },
        overrideAccess: true,
      });
      console.log(`  + [User] Created: ${email}`);
    }
    usersCount++;
  }

  // ── PHASE 2: CATEGORIES, SUBCATEGORIES & PRODUCTS ───────────────────────
  console.log("\n--------------------------------------------------------");
  console.log("  PHASE 2: Seeding Categories, Subcategories & Products");
  console.log("--------------------------------------------------------");

  const productJsonPath = path.join(ROOT, "src", "data", "product.json");
  if (!fs.existsSync(productJsonPath)) {
    throw new Error(`product.json not found at ${productJsonPath}`);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const categoriesData: any[] = JSON.parse(fs.readFileSync(productJsonPath, "utf-8"));
  let totalCategories = 0;
  let totalSubCategories = 0;
  let totalProducts = 0;

  for (let catIdx = 0; catIdx < categoriesData.length; catIdx++) {
    const cat = categoriesData[catIdx];
    const catSlug = slugify(cat.name);
    const preset = CATEGORY_PRESETS[catSlug] || {
      description: "",
      image: cat.image || "",
      isDark: false,
    };

    console.log(`\n📁 [Category] ${cat.name} (${catSlug})`);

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
      image: preset.image || cat.image || "",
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

    const subCategories = cat.subCategories || [];
    for (let subIdx = 0; subIdx < subCategories.length; subIdx++) {
      const subCat = subCategories[subIdx];
      const subSlug = slugify(subCat.name);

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

      const products = subCat.products || [];
      for (const prod of products) {
        const prodSlug = slugify(prod.name);
        const { partNumber } = parseProductTitle(prod.name);

        const formattedFeatures = (prod.features || []).map((f: string) => ({
          text: f,
        }));

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const formattedDocs = (prod.documents || []).map((d: any) => ({
          title: d.title || "Datasheet",
          url: d.url || "",
          localUrl: d.localUrl || "",
        }));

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
      }
      console.log(`  📂 [SubCategory] ${subCat.name} (${products.length} products)`);
    }
  }

  // ── PHASE 3: TEAM MEMBERS ───────────────────────────────────────────────
  console.log("\n--------------------------------------------------------");
  console.log("  PHASE 3: Seeding Team Members");
  console.log("--------------------------------------------------------");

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
      console.log(`  ↻ [Team] Updated: ${member.name}`);
    } else {
      await payload.create({
        collection: "team-members" as any,
        data: member,
        overrideAccess: true,
      });
      console.log(`  + [Team] Created: ${member.name}`);
    }
    totalTeam++;
  }

  // ── PHASE 4: OUR PRODUCT RANGE (HOMEPAGE) ───────────────────────────────
  console.log("\n--------------------------------------------------------");
  console.log("  PHASE 4: Seeding Our Product Range (Homepage Cards)");
  console.log("--------------------------------------------------------");

  let totalProductRange = 0;
  for (const item of STATIC_PRODUCT_RANGE) {
    const existing = await payload.find({
      collection: "home-product-range" as any,
      where: { number: { equals: item.number } },
      limit: 1,
      overrideAccess: true,
    });

    if (existing.totalDocs > 0) {
      await payload.update({
        collection: "home-product-range" as any,
        id: existing.docs[0].id,
        data: item,
        overrideAccess: true,
      });
      console.log(`  ↻ [Product Range] Updated: ${item.number} - ${item.title}`);
    } else {
      await payload.create({
        collection: "home-product-range" as any,
        data: item,
        overrideAccess: true,
      });
      console.log(`  + [Product Range] Created: ${item.number} - ${item.title}`);
    }
    totalProductRange++;
  }

  // ── PHASE 5: LATEST NEWS (HOMEPAGE) ─────────────────────────────────────
  console.log("\n--------------------------------------------------------");
  console.log("  PHASE 5: Seeding Latest News & Insights (Homepage Cards)");
  console.log("--------------------------------------------------------");

  let totalNews = 0;
  for (const item of STATIC_NEWS_ITEMS) {
    const existing = await payload.find({
      collection: "news" as any,
      where: { title: { equals: item.title } },
      limit: 1,
      overrideAccess: true,
    });

    if (existing.totalDocs > 0) {
      await payload.update({
        collection: "news" as any,
        id: existing.docs[0].id,
        data: item,
        overrideAccess: true,
      });
      console.log(`  ↻ [News] Updated: ${item.title}`);
    } else {
      await payload.create({
        collection: "news" as any,
        data: item,
        overrideAccess: true,
      });
      console.log(`  + [News] Created: ${item.title}`);
    }
    totalNews++;
  }

  // ── PHASE 6: CONTACT & COMPANY INFO ─────────────────────────────────────
  console.log("\n--------------------------------------------------------");
  console.log("  PHASE 6: Seeding Contact & Company Info");
  console.log("--------------------------------------------------------");

  let totalContact = 0;
  const existingContact = await payload.find({
    collection: "contact-info" as any,
    limit: 1,
    overrideAccess: true,
  });

  if (existingContact.totalDocs > 0) {
    await payload.update({
      collection: "contact-info" as any,
      id: existingContact.docs[0].id,
      data: STATIC_CONTACT_INFO,
      overrideAccess: true,
    });
    console.log(`  ↻ [Contact Info] Updated company contact details`);
  } else {
    await payload.create({
      collection: "contact-info" as any,
      data: STATIC_CONTACT_INFO,
      overrideAccess: true,
    });
    console.log(`  + [Contact Info] Created company contact details`);
  }
  totalContact++;

  // ── PHASE 7: CERTIFICATIONS (FOOTER) ────────────────────────────────────
  console.log("\n--------------------------------------------------------");
  console.log("  PHASE 7: Seeding Certifications (Footer Badges)");
  console.log("--------------------------------------------------------");

  let totalCerts = 0;
  for (const cert of STATIC_CERTIFICATIONS) {
    const existingCert = await payload.find({
      collection: "certifications" as any,
      where: { name: { equals: cert.name } },
      limit: 1,
      overrideAccess: true,
    });

    if (existingCert.totalDocs > 0) {
      await payload.update({
        collection: "certifications" as any,
        id: existingCert.docs[0].id,
        data: cert,
        overrideAccess: true,
      });
      console.log(`  ↻ [Certifications] Updated: ${cert.name}`);
    } else {
      await payload.create({
        collection: "certifications" as any,
        data: cert,
        overrideAccess: true,
      });
      console.log(`  + [Certifications] Created: ${cert.name}`);
    }
    totalCerts++;
  }

  // ── SUMMARY REPORT ──────────────────────────────────────────────────────
  console.log("\n========================================================");
  console.log("  🎉 FULL SEEDING COMPLETE");
  console.log("========================================================");
  console.log(`  ✓ Users / Admins:        ${usersCount}`);
  console.log(`  ✓ Categories:            ${totalCategories}`);
  console.log(`  ✓ SubCategories:         ${totalSubCategories}`);
  console.log(`  ✓ Products:              ${totalProducts}`);
  console.log(`  ✓ Team Members:          ${totalTeam}`);
  console.log(`  ✓ Home Product Range:    ${totalProductRange}`);
  console.log(`  ✓ News & Updates:        ${totalNews}`);
  console.log(`  ✓ Contact & Company Info: ${totalContact}`);
  console.log(`  ✓ Certifications:        ${totalCerts}`);
  console.log("========================================================");
  console.log("  Admin Login: http://localhost:3000/admin");
  console.log(`  Default Admin: ${defaultEmail}`);
  console.log(`  Password:      ${defaultPassword}`);
  console.log("========================================================\n");
}

if (process.argv[1] && process.argv[1].endsWith("seed-all.ts")) {
  seedAll()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("❌ Fatal error during seedAll:", err);
      process.exit(1);
    });
}

