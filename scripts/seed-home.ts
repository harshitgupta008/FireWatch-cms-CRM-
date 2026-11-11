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

export async function seedHomeSections() {
  console.log("\n========================================================");
  console.log("  FIRE WATCH - SEED HOME SECTIONS (PRODUCT RANGE & NEWS)");
  console.log("========================================================");
  console.log(
    `Connecting to database at ${
      process.env.DATABASE_URI || "mongodb://127.0.0.1:27017/firewatch"
    }...`
  );

  const payload = await getPayload({ config });
  console.log("✓ Connected to Payload CMS & MongoDB.\n");

  // 1. Seed Product Range
  console.log("--- Seeding 'Our Product Range' ---");
  for (const item of STATIC_PRODUCT_RANGE) {
    const existing = await payload.find({
      collection: "home-product-range" as any,
      where: { title: { equals: item.title } },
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
      console.log(`✓ Updated Product Range item: ${item.title}`);
    } else {
      await payload.create({
        collection: "home-product-range" as any,
        data: item,
        overrideAccess: true,
      });
      console.log(`+ Created Product Range item: ${item.title}`);
    }
  }

  // 2. Seed News Items
  console.log("\n--- Seeding 'Latest From Fire Watch' News ---");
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
      console.log(`✓ Updated News item: ${item.title}`);
    } else {
      await payload.create({
        collection: "news" as any,
        data: item,
        overrideAccess: true,
      });
      console.log(`+ Created News item: ${item.title}`);
    }
  }

  console.log("\n========================================================");
  console.log("✓ Successfully seeded Product Range & News collections.");
  console.log("========================================================\n");
}

if (process.argv[1] && process.argv[1].endsWith("seed-home.ts")) {
  seedHomeSections()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("❌ Fatal error seeding home sections:", err);
      process.exit(1);
    });
}

