import { mongooseAdapter } from "@payloadcms/db-mongodb";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import path from "path";
import { buildConfig } from "payload";
import { fileURLToPath } from "url";
import sharp from "sharp";

import { Users } from "./collections/Users";
import { Media } from "./collections/Media";
import { Categories } from "./collections/Categories";
import { SubCategories } from "./collections/SubCategories";
import { Products } from "./collections/Products";
import { TeamMembers } from "./collections/TeamMembers";
import { News } from "./collections/News";
import { HomeProductRange } from "./collections/HomeProductRange";
import { ContactInfo } from "./collections/ContactInfo";
import { Certifications } from "./collections/Certifications";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || "",
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: "- Fire Watch",
      description: "Fire Watch Admin Panel",
      icons: [
        {
          rel: "icon",
          type: "image/svg+xml",
          url: "/assets/home/favicon.svg",
        },
      ],
      openGraph: {
        title: "Fire Watch Admin",
        description: "Fire Watch Admin Dashboard",
        siteName: "Fire Watch",
      },
    },
    components: {
      graphics: {
        Logo: "./components/admin/Logo#Logo",
        Icon: "./components/admin/Icon#Icon",
      },
    },
  },
  collections: [
    Users,
    Media,
    Categories,
    SubCategories,
    Products,
    TeamMembers,
    News,
    HomeProductRange,
    ContactInfo,
    Certifications,
  ],
  plugins: [
    ...(process.env.BLOB_READ_WRITE_TOKEN
      ? [
          vercelBlobStorage({
            collections: {
              media: true,
            },
            token: process.env.BLOB_READ_WRITE_TOKEN,
          }),
        ]
      : []),
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "firewatch-secret-key-change-in-production-123456",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URI || "mongodb://127.0.0.1:27017/firewatch",
    connectOptions: {
      serverSelectionTimeoutMS: 10000,
    },
  }),
  sharp,
  onInit: async (payload) => {
    const adminEmail = process.env.ADMIN_EMAIL || "harshitkumargupta03.hp@gmail.com";
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123456!";

    try {
      const existing = await payload.find({
        collection: "users",
        where: { email: { equals: adminEmail } },
        limit: 1,
        overrideAccess: true,
      });

      if (existing.totalDocs === 0) {
        await payload.create({
          collection: "users",
          data: {
            email: adminEmail,
            password: adminPassword,
            name: "Admin",
          },
        });
        console.log(`[Payload] Static Admin initialized: ${adminEmail}`);
      }
    } catch (err) {
      console.error("[Payload] onInit admin check error:", err);
    }
  },
});
