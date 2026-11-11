import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

// ── Auto-load .env ──────────────────────────────────────────────────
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

interface UserToSeed {
  email: string;
  password: string;
  name?: string;
}

function cleanArg(val: string): string {
  let cleaned = val.trim();
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1);
  }
  return cleaned.replace(/\\"/g, '"').replace(/^\\+|\\+$/g, "").trim();
}

// Parse command line arguments
function parseArgs(): Partial<UserToSeed> {
  const args = process.argv.slice(2);
  const result: Partial<UserToSeed> = {};

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg.startsWith("email=")) {
      result.email = cleanArg(arg.slice(6));
    } else if (arg.startsWith("password=")) {
      result.password = cleanArg(arg.slice(9));
    } else if (arg.startsWith("name=")) {
      result.name = cleanArg(arg.slice(5));
    } else if (arg === "--email" && i + 1 < args.length) {
      result.email = cleanArg(args[++i]);
    } else if (arg === "--password" && i + 1 < args.length) {
      result.password = cleanArg(args[++i]);
    } else if (arg === "--name" && i + 1 < args.length) {
      result.name = cleanArg(args[++i]);
    }
  }

  return result;
}

async function seedUsers() {
  console.log("========================================================");
  console.log("  FIRE WATCH - USER & ADMIN SEEDER");
  console.log("========================================================");

  const cliUser = parseArgs();
  const usersToSeed: UserToSeed[] = [];

  // 1. If CLI argument provided an email and password, prioritize it
  if (cliUser.email && cliUser.password) {
    usersToSeed.push({
      email: cliUser.email,
      password: cliUser.password,
      name: cliUser.name || "Admin User",
    });
    console.log(`\nFound command-line credentials for: ${cliUser.email}`);
  } else {
    // 2. Check if src/data/users.json exists
    const usersJsonPath = path.join(ROOT, "src", "data", "users.json");
    if (fs.existsSync(usersJsonPath)) {
      try {
        const fileContent = fs.readFileSync(usersJsonPath, "utf-8");
        const parsed = JSON.parse(fileContent);
        if (Array.isArray(parsed) && parsed.length > 0) {
          usersToSeed.push(...parsed);
          console.log(`\nLoaded ${parsed.length} user(s) from src/data/users.json`);
        }
      } catch (err) {
        console.warn("Could not read src/data/users.json:", err);
      }
    }

    // 3. Fallback: ensure .env ADMIN_EMAIL or default admin is included
    const defaultEmail = process.env.ADMIN_EMAIL || "harshitkumargupta03.hp@gmail.com";
    const defaultPassword = process.env.ADMIN_PASSWORD || "admin123456!";
    const defaultName = "Super Admin";

    const alreadyInList = usersToSeed.some(
      (u) => u.email.toLowerCase() === defaultEmail.toLowerCase()
    );
    if (!alreadyInList) {
      usersToSeed.push({
        email: defaultEmail,
        password: defaultPassword,
        name: defaultName,
      });
    }
  }

  console.log(`\nConnecting to Payload CMS (MongoDB)...`);
  const payload = await getPayload({ config });
  console.log(`✓ Connected to Payload & MongoDB.\n`);

  let createdCount = 0;
  let updatedCount = 0;

  for (const user of usersToSeed) {
    if (!user.email || !user.password) {
      console.warn(`⚠ Skipping invalid user entry (email and password required):`, user);
      continue;
    }

    const email = user.email.trim().toLowerCase();
    const password = user.password.trim();
    const name = user.name?.trim() || "Admin";

    const existing = await payload.find({
      collection: "users",
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true,
    });

    if (existing.totalDocs > 0) {
      const existingId = existing.docs[0].id;
      await payload.update({
        collection: "users",
        id: existingId,
        data: {
          password: password,
          name: name,
        },
        overrideAccess: true,
      });
      console.log(`  ↻ [UPDATED] ${email} (Name: "${name}") - Password reset`);
      updatedCount++;
    } else {
      await payload.create({
        collection: "users",
        data: {
          email: email,
          password: password,
          name: name,
        },
        overrideAccess: true,
      });
      console.log(`  + [CREATED] ${email} (Name: "${name}")`);
      createdCount++;
    }

    // Verify authentication immediately
    try {
      const authTest = await payload.login({
        collection: "users",
        data: {
          email: email,
          password: password,
        },
      });
      if (authTest.token) {
        console.log(`    ↳ Auth Verification: SUCCESS ✓ (JWT token issued)`);
      }
    } catch (err: any) {
      console.error(`    ↳ Auth Verification: FAILED ✗ (${err.message})`);
    }
  }

  console.log("\n========================================================");
  console.log("  SEEDING SUMMARY");
  console.log("========================================================");
  console.log(`✓ New users created:   ${createdCount}`);
  console.log(`✓ Users updated:       ${updatedCount}`);
  console.log(`✓ Total processed:     ${createdCount + updatedCount}`);
  console.log("========================================================");
  console.log("Log in at: http://localhost:3000/admin");
  console.log("========================================================\n");

  process.exit(0);
}

seedUsers().catch((err) => {
  console.error("Fatal error during user seeding:", err);
  process.exit(1);
});
