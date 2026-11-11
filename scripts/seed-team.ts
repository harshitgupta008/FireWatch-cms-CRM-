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

export async function seedTeamMembers() {
  console.log("\n========================================================");
  console.log("  FIRE WATCH - SEED TEAM MEMBERS TO PAYLOAD CMS");
  console.log("========================================================");
  console.log(`Connecting to database at ${process.env.DATABASE_URI || "mongodb://127.0.0.1:27017/firewatch"}...`);

  const payload = await getPayload({ config });
  console.log("✓ Connected to Payload CMS & MongoDB.\n");

  let seededCount = 0;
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
      console.log(`✓ Updated team member: ${member.name} (${member.role})`);
    } else {
      await payload.create({
        collection: "team-members" as any,
        data: member,
        overrideAccess: true,
      });
      console.log(`+ Created team member: ${member.name} (${member.role})`);
    }
    seededCount++;
  }

  console.log("\n========================================================");
  console.log(`✓ Successfully seeded ${seededCount} team members.`);
  console.log("========================================================\n");
}

if (process.argv[1] && process.argv[1].endsWith("seed-team.ts")) {
  seedTeamMembers()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("❌ Fatal error seeding team members:", err);
      process.exit(1);
    });
}
