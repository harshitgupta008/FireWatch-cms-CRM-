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

async function resetPassword() {
  const payload = await getPayload({ config });
  const adminEmail = process.env.ADMIN_EMAIL || "harshitkumargupta03.hp@gmail.com";
  const newPassword = process.env.ADMIN_PASSWORD || "admin123456!";

  const existing = await payload.find({
    collection: "users",
    where: { email: { equals: adminEmail } },
    limit: 1,
    overrideAccess: true,
  });

  if (existing.totalDocs > 0) {
    const userId = existing.docs[0].id;
    await payload.update({
      collection: "users",
      id: userId,
      data: {
        password: newPassword,
      },
      overrideAccess: true,
    });
    console.log(`✓ Password updated for user: ${adminEmail}`);
  } else {
    await payload.create({
      collection: "users",
      data: {
        email: adminEmail,
        password: newPassword,
        name: "Admin",
      },
      overrideAccess: true,
    });
    console.log(`✓ User created: ${adminEmail}`);
  }

  // Verify login operation directly
  try {
    const loginResult = await payload.login({
      collection: "users",
      data: {
        email: adminEmail,
        password: newPassword,
      },
    });
    console.log(`✓ Login verified successfully! Token generated: ${Boolean(loginResult.token)}`);
  } catch (e: any) {
    console.error(`❌ Login verification failed:`, e.message);
  }

  process.exit(0);
}

resetPassword().catch(console.error);
