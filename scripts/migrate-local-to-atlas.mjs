import { MongoClient } from "mongodb";

const LOCAL_URI = "mongodb://127.0.0.1:27017/firewatch";
const ATLAS_URI = process.env.DATABASE_URI;

if (!ATLAS_URI) {
  console.error("No DATABASE_URI found in environment");
  process.exit(1);
}

async function migrate() {
  console.log("Connecting to Local MongoDB:", LOCAL_URI);
  const localClient = new MongoClient(LOCAL_URI);
  await localClient.connect();
  const localDb = localClient.db();

  console.log("Connecting to Atlas MongoDB:", ATLAS_URI.replace(/:[^:@]+@/, ":****@"));
  const atlasClient = new MongoClient(ATLAS_URI);
  await atlasClient.connect();
  const atlasDb = atlasClient.db();

  const collections = await localDb.listCollections().toArray();
  console.log(`Found ${collections.length} collections in local database:`);

  for (const collInfo of collections) {
    const collName = collInfo.name;
    if (collName.startsWith("system.")) continue;

    const localColl = localDb.collection(collName);
    const atlasColl = atlasDb.collection(collName);

    const docs = await localColl.find({}).toArray();
    console.log(`- Migrating "${collName}": ${docs.length} documents...`);

    if (docs.length > 0) {
      // Clear existing to avoid duplicate key errors
      await atlasColl.deleteMany({});
      await atlasColl.insertMany(docs);
      console.log(`  ✓ Migrated ${docs.length} documents to Atlas.`);
    } else {
      console.log(`  - 0 documents, skipping insert.`);
    }
  }

  console.log("\n=============================================");
  console.log("  ALL COLLECTIONS SUCCESSFULLY MIGRATED TO ATLAS!");
  console.log("=============================================");

  // Verify Atlas counts
  const atlasCollections = await atlasDb.listCollections().toArray();
  for (const c of atlasCollections) {
    const count = await atlasDb.collection(c.name).countDocuments();
    console.log(`  Atlas > ${c.name}: ${count} documents`);
  }

  await localClient.close();
  await atlasClient.close();
}

migrate().catch((err) => {
  console.error("Migration error:", err);
  process.exit(1);
});

