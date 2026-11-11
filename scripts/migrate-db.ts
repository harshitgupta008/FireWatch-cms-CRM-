import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { MongoClient } from "mongodb";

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

function parseCliArgs(): { from?: string; to?: string } {
  const args = process.argv.slice(2);
  const result: { from?: string; to?: string } = {};
  for (const arg of args) {
    if (arg.startsWith("--from=")) result.from = arg.slice(7).trim();
    if (arg.startsWith("--to=")) result.to = arg.slice(5).trim();
  }
  return result;
}

export async function migrateDb() {
  const cliArgs = parseCliArgs();

  // Target database is always DATABASE_URI from .env unless overridden with --to
  const targetUri = cliArgs.to || process.env.DATABASE_URI || process.env.MONGODB_URI;
  // Source database is SOURCE_DATABASE_URI or default local database
  const sourceUri = cliArgs.from || process.env.SOURCE_DATABASE_URI || "mongodb://127.0.0.1:27017/firewatch";

  if (!targetUri) {
    console.error("❌ No target DATABASE_URI found in .env or passed via --to=<uri>");
    process.exit(1);
  }

  const mask = (uri: string) => uri.replace(/:[^:@]+@/, ":****@");

  console.log("========================================================");
  console.log("  🚀 FIRE WATCH - DATABASE CLONE / MIGRATION TOOL");
  console.log("========================================================");
  console.log(`Source DB: ${mask(sourceUri)}`);
  console.log(`Target DB: ${mask(targetUri)}`);
  console.log("========================================================\n");

  const sourceClient = new MongoClient(sourceUri);
  const targetClient = new MongoClient(targetUri);

  try {
    await sourceClient.connect();
    console.log("✓ Connected to Source database.");
    await targetClient.connect();
    console.log("✓ Connected to Target database.\n");

    const sourceDb = sourceClient.db();
    const targetDb = targetClient.db();

    const collections = await sourceDb.listCollections().toArray();
    console.log(`Found ${collections.length} collections in source:\n`);

    for (const collInfo of collections) {
      const name = collInfo.name;
      if (name.startsWith("system.")) continue;

      const sourceColl = sourceDb.collection(name);
      const targetColl = targetDb.collection(name);

      const docs = await sourceColl.find({}).toArray();
      console.log(`📦 [${name}] Migrating ${docs.length} documents...`);

      if (docs.length > 0) {
        // Clear destination collection to avoid duplicate _id conflicts
        await targetColl.deleteMany({});
        await targetColl.insertMany(docs);
        console.log(`   ✓ Successfully written ${docs.length} documents.`);
      } else {
        console.log(`   - Empty collection, skipped.`);
      }
    }

    console.log("\n========================================================");
    console.log("  TARGET DATABASE VERIFICATION");
    console.log("========================================================");
    const targetCollections = await targetDb.listCollections().toArray();
    for (const c of targetCollections) {
      const count = await targetDb.collection(c.name).countDocuments();
      console.log(`  Target > ${c.name}: ${count} documents`);
    }
    console.log("========================================================");
    console.log("  MIGRATION COMPLETED SUCCESSFULLY! ✓");
    console.log("========================================================\n");
  } finally {
    await sourceClient.close();
    await targetClient.close();
  }
}

if (process.argv[1] && process.argv[1].endsWith("migrate-db.ts")) {
  migrateDb()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("❌ Fatal migration error:", err);
      process.exit(1);
    });
}

