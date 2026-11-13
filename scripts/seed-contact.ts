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

export async function seedContact() {
  console.log("========================================================");
  console.log("  FIRE WATCH - SEED CONTACT INFO & CERTIFICATIONS");
  console.log("========================================================\n");

  const payload = await getPayload({ config });
  console.log("✓ Connected to Payload & MongoDB.\n");

  // 1. Seed Contact Info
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
    console.log(`✓ Updated Contact & Company Info in MongoDB`);
  } else {
    await payload.create({
      collection: "contact-info" as any,
      data: STATIC_CONTACT_INFO,
      overrideAccess: true,
    });
    console.log(`+ Created Contact & Company Info in MongoDB`);
  }

  // 2. Seed Certifications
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
      console.log(`✓ Updated Certification: ${cert.name}`);
    } else {
      await payload.create({
        collection: "certifications" as any,
        data: cert,
        overrideAccess: true,
      });
      console.log(`+ Created Certification: ${cert.name}`);
    }
  }

  console.log("\n========================================================");
  console.log("✓ Seeding Contact Info & Certifications complete!");
  console.log("========================================================\n");
}

if (process.argv[1] && process.argv[1].endsWith("seed-contact.ts")) {
  seedContact()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("❌ Fatal error seeding contact & certifications:", err);
      process.exit(1);
    });
}

