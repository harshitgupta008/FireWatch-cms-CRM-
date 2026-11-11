// scripts/reset-admin-password.ts
import path2 from "path";
import fs from "fs";
import { fileURLToPath as fileURLToPath2 } from "url";
import { getPayload } from "payload";

// src/payload.config.ts
import { mongooseAdapter } from "@payloadcms/db-mongodb";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import path from "path";
import { buildConfig } from "payload";
import { fileURLToPath } from "url";
import sharp from "sharp";

// src/collections/Users.ts
var Users = {
  slug: "users",
  admin: {
    useAsTitle: "email"
  },
  auth: true,
  access: {
    // Only 1 static admin: prevent creating new users or deleting the admin
    create: () => false,
    delete: () => false
  },
  fields: [
    {
      name: "name",
      type: "text"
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
      name: "image",
      type: "text",
      admin: {
        description: "Image path (e.g. /assets/home/producit 1.webp) or URL"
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
      name: "image",
      type: "text",
      admin: {
        description: "Image path or external URL"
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
              name: "image",
              type: "text",
              required: true,
              admin: {
                description: "Primary product image path (e.g. /assets/products/...) or external image URL"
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
                  name: "src",
                  type: "text",
                  required: true,
                  admin: {
                    description: "Image URL or asset path"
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
                    description: "Local document path (e.g. /documents/products/...)"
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
var filename = fileURLToPath(import.meta.url);
var dirname = path.dirname(filename);
var payload_config_default = buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname)
    }
  },
  collections: [Users, Categories, SubCategories, Products],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "firewatch-secret-key-change-in-production-123456",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts")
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

// scripts/reset-admin-password.ts
var __dirname = path2.dirname(fileURLToPath2(import.meta.url));
var ROOT = path2.resolve(__dirname, "..");
var envPath = path2.join(ROOT, ".env");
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
async function resetPassword() {
  const payload = await getPayload({ config: payload_config_default });
  const adminEmail = process.env.ADMIN_EMAIL || "harshitkumargupta03.hp@gmail.com";
  const newPassword = process.env.ADMIN_PASSWORD || "admin123456!";
  const existing = await payload.find({
    collection: "users",
    where: { email: { equals: adminEmail } },
    limit: 1,
    overrideAccess: true
  });
  if (existing.totalDocs > 0) {
    const userId = existing.docs[0].id;
    await payload.update({
      collection: "users",
      id: userId,
      data: {
        password: newPassword
      },
      overrideAccess: true
    });
    console.log(`\u2713 Password updated for user: ${adminEmail}`);
  } else {
    await payload.create({
      collection: "users",
      data: {
        email: adminEmail,
        password: newPassword,
        name: "Admin"
      },
      overrideAccess: true
    });
    console.log(`\u2713 User created: ${adminEmail}`);
  }
  try {
    const loginResult = await payload.login({
      collection: "users",
      data: {
        email: adminEmail,
        password: newPassword
      }
    });
    console.log(`\u2713 Login verified successfully! Token generated: ${Boolean(loginResult.token)}`);
  } catch (e) {
    console.error(`\u274C Login verification failed:`, e.message);
  }
  process.exit(0);
}
resetPassword().catch(console.error);
