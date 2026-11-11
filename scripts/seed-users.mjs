// scripts/seed-users.ts
import path3 from "path";
import fs from "fs";
import { fileURLToPath as fileURLToPath3 } from "url";
import { getPayload } from "payload";

// src/payload.config.ts
import { mongooseAdapter } from "@payloadcms/db-mongodb";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import path2 from "path";
import { buildConfig } from "payload";
import { fileURLToPath as fileURLToPath2 } from "url";
import sharp from "sharp";

// src/collections/Users.ts
var Users = {
  slug: "users",
  admin: {
    useAsTitle: "email",
    defaultColumns: ["email", "name", "createdAt"]
  },
  auth: true,
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user)
  },
  fields: [
    {
      name: "name",
      type: "text"
    }
  ]
};

// src/collections/Media.ts
import path from "path";
import { fileURLToPath } from "url";
var filename = fileURLToPath(import.meta.url);
var dirname = path.dirname(filename);
var Media = {
  slug: "media",
  upload: {
    staticDir: path.resolve(dirname, "../../public/assets/uploads"),
    staticURL: "/assets/uploads",
    mimeTypes: ["image/*", "application/pdf"]
  },
  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true
  },
  admin: {
    useAsTitle: "filename",
    defaultColumns: ["filename", "mimeType", "filesize", "createdAt"],
    description: "Uploaded media files stored in public/assets/uploads and served at /assets/uploads/*"
  },
  fields: [
    {
      name: "alt",
      type: "text",
      admin: {
        description: "Alternative text for screen readers and SEO"
      }
    }
  ]
};

// src/collections/Categories.ts
var Categories = {
  slug: "categories",
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "slug", "order"]
  },
  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true
  },
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        if (data.imageFile) {
          try {
            const mediaId = typeof data.imageFile === "object" ? data.imageFile.id : data.imageFile;
            const mediaDoc = await req.payload.findByID({
              collection: "media",
              id: mediaId
            });
            if (mediaDoc?.url) {
              data.image = mediaDoc.url;
            }
          } catch {
          }
        }
        return data;
      }
    ]
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true
    },
    {
      name: "order",
      type: "number",
      defaultValue: 0
    },
    {
      name: "number",
      type: "text",
      admin: {
        description: "Display number (e.g. 01, 02, 03)"
      }
    },
    {
      name: "description",
      type: "textarea",
      admin: {
        description: "Category description displayed on /products page"
      }
    },
    {
      name: "imageFile",
      type: "upload",
      relationTo: "media",
      label: "Drag & Drop Image",
      admin: {
        description: "Drag and drop image here (stores in public/assets/uploads and serves at /assets/uploads/*)"
      }
    },
    {
      name: "image",
      type: "text",
      label: "Image Path / URL",
      admin: {
        description: "Image path (e.g. /assets/home/producit 1.webp). Automatically filled when you drop a file above."
      }
    },
    {
      name: "isDark",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description: "Dark card theme style (used on first card)"
      }
    },
    {
      name: "legacyId",
      type: "number",
      admin: {
        readOnly: true,
        description: "Original ID from product.json"
      }
    }
  ]
};

// src/collections/SubCategories.ts
var SubCategories = {
  slug: "sub-categories",
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "slug", "category", "order"]
  },
  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true
  },
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        if (data.imageFile) {
          try {
            const mediaId = typeof data.imageFile === "object" ? data.imageFile.id : data.imageFile;
            const mediaDoc = await req.payload.findByID({
              collection: "media",
              id: mediaId
            });
            if (mediaDoc?.url) {
              data.image = mediaDoc.url;
            }
          } catch {
          }
        }
        return data;
      }
    ]
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true
    },
    {
      name: "slug",
      type: "text",
      required: true
    },
    {
      name: "category",
      type: "relationship",
      relationTo: "categories",
      required: true,
      hasMany: false
    },
    {
      name: "order",
      type: "number",
      defaultValue: 0
    },
    {
      name: "imageFile",
      type: "upload",
      relationTo: "media",
      label: "Drag & Drop Image",
      admin: {
        description: "Drag and drop image here (stores in public/assets/uploads and serves at /assets/uploads/*)"
      }
    },
    {
      name: "image",
      type: "text",
      label: "Image Path / URL",
      admin: {
        description: "Image path or external URL. Automatically populated when uploading above."
      }
    },
    {
      name: "url",
      type: "text"
    },
    {
      name: "legacyId",
      type: "number",
      admin: {
        readOnly: true,
        description: "Original ID from product.json"
      }
    }
  ]
};

// src/collections/Products.ts
var Products = {
  slug: "products",
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "partNumber", "subCategory", "category"]
  },
  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true
  },
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        if (data.imageFile) {
          try {
            const mediaId = typeof data.imageFile === "object" ? data.imageFile.id : data.imageFile;
            const mediaDoc = await req.payload.findByID({ collection: "media", id: mediaId });
            if (mediaDoc?.url) {
              data.image = mediaDoc.url;
            }
          } catch {
          }
        }
        if (Array.isArray(data.images)) {
          for (const img of data.images) {
            if (img.file && !img.src) {
              try {
                const mediaId = typeof img.file === "object" ? img.file.id : img.file;
                const mediaDoc = await req.payload.findByID({ collection: "media", id: mediaId });
                if (mediaDoc?.url) {
                  img.src = mediaDoc.url;
                }
              } catch {
              }
            }
          }
        }
        if (Array.isArray(data.documents)) {
          for (const doc of data.documents) {
            if (doc.file && !doc.localUrl) {
              try {
                const mediaId = typeof doc.file === "object" ? doc.file.id : doc.file;
                const mediaDoc = await req.payload.findByID({ collection: "media", id: mediaId });
                if (mediaDoc?.url) {
                  doc.localUrl = mediaDoc.url;
                  doc.url = mediaDoc.url;
                }
              } catch {
              }
            }
          }
        }
        return data;
      }
    ]
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "General Info",
          fields: [
            {
              name: "name",
              type: "text",
              required: true,
              admin: {
                description: "Full product name (e.g. INFINITY UL FIRE Control Panel)"
              }
            },
            {
              name: "partNumber",
              type: "text",
              admin: {
                description: "Model / Part number (e.g. FW1810-12, FW0850-40)"
              }
            },
            {
              name: "slug",
              type: "text",
              required: true,
              admin: {
                description: "URL-friendly slug (e.g. infinity-ul-fire-control-panel)"
              }
            },
            {
              type: "row",
              fields: [
                {
                  name: "category",
                  type: "relationship",
                  relationTo: "categories",
                  required: true,
                  hasMany: false,
                  admin: {
                    width: "50%"
                  }
                },
                {
                  name: "subCategory",
                  type: "relationship",
                  relationTo: "sub-categories",
                  required: true,
                  hasMany: false,
                  admin: {
                    width: "50%"
                  }
                }
              ]
            }
          ]
        },
        {
          label: "Images & Gallery",
          fields: [
            {
              name: "imageFile",
              type: "upload",
              relationTo: "media",
              label: "Drag & Drop Primary Image",
              admin: {
                description: "Drag & Drop or Choose Primary Product Image (PNG, JPG, WebP) - saved to /assets/uploads"
              }
            },
            {
              name: "image",
              type: "text",
              label: "Image Path / URL",
              admin: {
                description: "Primary product image path (e.g. /assets/products/...) or external image URL. Auto-filled when uploading above."
              }
            },
            {
              name: "images",
              type: "array",
              label: "Product Image Gallery",
              labels: {
                singular: "Gallery Photo",
                plural: "Gallery Photos"
              },
              admin: {
                description: "Additional photos or angle shots of this product"
              },
              fields: [
                {
                  name: "file",
                  type: "upload",
                  relationTo: "media",
                  label: "Upload Photo",
                  admin: {
                    description: "Drag & drop gallery photo"
                  }
                },
                {
                  name: "src",
                  type: "text",
                  label: "Photo URL / Path",
                  admin: {
                    description: "Image URL or asset path (auto-filled when uploading above)"
                  }
                },
                {
                  name: "alt",
                  type: "text",
                  admin: {
                    description: "Image caption / alt text"
                  }
                }
              ]
            }
          ]
        },
        {
          label: "Description & Specs",
          fields: [
            {
              name: "listingDescription",
              type: "textarea",
              admin: {
                description: "Short summary displayed on search results and product list cards"
              }
            },
            {
              name: "description",
              type: "textarea",
              admin: {
                description: "Full in-depth description displayed on the product detail page"
              }
            },
            {
              name: "features",
              type: "array",
              label: "Key Features & Highlights",
              labels: {
                singular: "Feature Bullet",
                plural: "Feature Bullets"
              },
              admin: {
                description: "Bullet points highlighting key technical specifications and benefits"
              },
              fields: [
                {
                  name: "text",
                  type: "text",
                  required: true,
                  admin: {
                    placeholder: "e.g. UL Listed and compliant with NFPA 72 standards"
                  }
                }
              ]
            }
          ]
        },
        {
          label: "Datasheets & PDFs",
          fields: [
            {
              name: "documents",
              type: "array",
              label: "Downloadable Files & Manuals",
              labels: {
                singular: "Document / Datasheet",
                plural: "Documents / Datasheets"
              },
              admin: {
                description: "Attach technical datasheets, user manuals, and certificates"
              },
              fields: [
                {
                  name: "title",
                  type: "text",
                  required: true,
                  admin: {
                    placeholder: "e.g. Technical Datasheet (PDF)"
                  }
                },
                {
                  name: "file",
                  type: "upload",
                  relationTo: "media",
                  label: "Upload Document / PDF",
                  admin: {
                    description: "Drag & drop PDF datasheet or manual (stored in /assets/uploads)"
                  }
                },
                {
                  name: "url",
                  type: "text",
                  admin: {
                    description: "External PDF link"
                  }
                },
                {
                  name: "localUrl",
                  type: "text",
                  admin: {
                    description: "Local document path (e.g. /documents/products/... or auto-filled from upload above)"
                  }
                }
              ]
            }
          ]
        }
      ]
    },
    {
      name: "url",
      type: "text",
      admin: {
        position: "sidebar",
        description: "Original source URL (optional)"
      }
    },
    {
      name: "legacyId",
      type: "number",
      admin: {
        position: "sidebar",
        readOnly: true,
        description: "Original ID from product.json"
      }
    }
  ]
};

// src/payload.config.ts
var filename2 = fileURLToPath2(import.meta.url);
var dirname2 = path2.dirname(filename2);
var payload_config_default = buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path2.resolve(dirname2)
    }
  },
  collections: [Users, Media, Categories, SubCategories, Products],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "firewatch-secret-key-change-in-production-123456",
  typescript: {
    outputFile: path2.resolve(dirname2, "payload-types.ts")
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URI || "mongodb://127.0.0.1:27017/firewatch"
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
        overrideAccess: true
      });
      if (existing.totalDocs === 0) {
        await payload.create({
          collection: "users",
          data: {
            email: adminEmail,
            password: adminPassword,
            name: "Admin"
          }
        });
        console.log(`[Payload] Static Admin initialized: ${adminEmail}`);
      }
    } catch (err) {
      console.error("[Payload] onInit admin check error:", err);
    }
  }
});

// scripts/seed-users.ts
var __dirname = path3.dirname(fileURLToPath3(import.meta.url));
var ROOT = path3.resolve(__dirname, "..");
var envPath = path3.join(ROOT, ".env");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  for (const line of envContent.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx !== -1) {
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if (val.startsWith('"') && val.endsWith('"') || val.startsWith("'") && val.endsWith("'")) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}
function cleanArg(val) {
  let cleaned = val.trim();
  if (cleaned.startsWith('"') && cleaned.endsWith('"') || cleaned.startsWith("'") && cleaned.endsWith("'")) {
    cleaned = cleaned.slice(1, -1);
  }
  return cleaned.replace(/\\"/g, '"').replace(/^\\+|\\+$/g, "").trim();
}
function parseArgs() {
  const args = process.argv.slice(2);
  const result = {};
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
  const usersToSeed = [];
  if (cliUser.email && cliUser.password) {
    usersToSeed.push({
      email: cliUser.email,
      password: cliUser.password,
      name: cliUser.name || "Admin User"
    });
    console.log(`
Found command-line credentials for: ${cliUser.email}`);
  } else {
    const usersJsonPath = path3.join(ROOT, "src", "data", "users.json");
    if (fs.existsSync(usersJsonPath)) {
      try {
        const fileContent = fs.readFileSync(usersJsonPath, "utf-8");
        const parsed = JSON.parse(fileContent);
        if (Array.isArray(parsed) && parsed.length > 0) {
          usersToSeed.push(...parsed);
          console.log(`
Loaded ${parsed.length} user(s) from src/data/users.json`);
        }
      } catch (err) {
        console.warn("Could not read src/data/users.json:", err);
      }
    }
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
        name: defaultName
      });
    }
  }
  console.log(`
Connecting to Payload CMS (MongoDB)...`);
  const payload = await getPayload({ config: payload_config_default });
  console.log(`\u2713 Connected to Payload & MongoDB.
`);
  let createdCount = 0;
  let updatedCount = 0;
  for (const user of usersToSeed) {
    if (!user.email || !user.password) {
      console.warn(`\u26A0 Skipping invalid user entry (email and password required):`, user);
      continue;
    }
    const email = user.email.trim().toLowerCase();
    const password = user.password.trim();
    const name = user.name?.trim() || "Admin";
    const existing = await payload.find({
      collection: "users",
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true
    });
    if (existing.totalDocs > 0) {
      const existingId = existing.docs[0].id;
      await payload.update({
        collection: "users",
        id: existingId,
        data: {
          password,
          name
        },
        overrideAccess: true
      });
      console.log(`  \u21BB [UPDATED] ${email} (Name: "${name}") - Password reset`);
      updatedCount++;
    } else {
      await payload.create({
        collection: "users",
        data: {
          email,
          password,
          name
        },
        overrideAccess: true
      });
      console.log(`  + [CREATED] ${email} (Name: "${name}")`);
      createdCount++;
    }
    try {
      const authTest = await payload.login({
        collection: "users",
        data: {
          email,
          password
        }
      });
      if (authTest.token) {
        console.log(`    \u21B3 Auth Verification: SUCCESS \u2713 (JWT token issued)`);
      }
    } catch (err) {
      console.error(`    \u21B3 Auth Verification: FAILED \u2717 (${err.message})`);
    }
  }
  console.log("\n========================================================");
  console.log("  SEEDING SUMMARY");
  console.log("========================================================");
  console.log(`\u2713 New users created:   ${createdCount}`);
  console.log(`\u2713 Users updated:       ${updatedCount}`);
  console.log(`\u2713 Total processed:     ${createdCount + updatedCount}`);
  console.log("========================================================");
  console.log("Log in at: http://localhost:3000/admin");
  console.log("========================================================\n");
  process.exit(0);
}
seedUsers().catch((err) => {
  console.error("Fatal error during user seeding:", err);
  process.exit(1);
});
