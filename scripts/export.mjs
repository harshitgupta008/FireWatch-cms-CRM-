// scripts/export-products.ts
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

// scripts/export-products.ts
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
var PRODUCT_JSON_PATH = path3.join(ROOT, "src", "data", "product.json");
async function exportProducts() {
  console.log("\n========================================================");
  console.log("  FIRE WATCH - EXPORT MONGODB PRODUCTS TO JSON");
  console.log("========================================================\n");
  console.log("Connecting to Payload CMS...");
  const payload = await getPayload({ config: payload_config_default });
  console.log("Fetching categories, subcategories, and products from MongoDB...");
  const categoriesRes = await payload.find({
    collection: "categories",
    limit: 100,
    sort: "order",
    depth: 1,
    overrideAccess: true
  });
  const subCatsRes = await payload.find({
    collection: "sub-categories",
    limit: 500,
    sort: "order",
    depth: 1,
    overrideAccess: true
  });
  const productsRes = await payload.find({
    collection: "products",
    limit: 2e3,
    depth: 1,
    overrideAccess: true
  });
  const productsBySubCat = /* @__PURE__ */ new Map();
  for (const p of productsRes.docs) {
    const subCatId = typeof p.subCategory === "object" && p.subCategory ? p.subCategory.id : p.subCategory;
    if (!subCatId) continue;
    const strId = String(subCatId);
    if (!productsBySubCat.has(strId)) {
      productsBySubCat.set(strId, []);
    }
    const cleanP = p;
    productsBySubCat.get(strId).push({
      id: cleanP.legacyId || cleanP.id,
      name: cleanP.name,
      image: cleanP.image || "",
      url: cleanP.url || "",
      description: cleanP.description || "",
      listingDescription: cleanP.listingDescription || "",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      features: (cleanP.features || []).map(
        (f) => typeof f === "string" ? f : f?.text || ""
      ),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      documents: (cleanP.documents || []).map((d) => ({
        title: d.title || "",
        url: d.url || "",
        localUrl: d.localUrl || ""
      })),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      images: (cleanP.images || []).map((img) => ({
        src: img.src || "",
        alt: img.alt || ""
      }))
    });
  }
  const subCatsByCat = /* @__PURE__ */ new Map();
  for (const s of subCatsRes.docs) {
    const catId = typeof s.category === "object" && s.category ? s.category.id : s.category;
    if (!catId) continue;
    const strId = String(catId);
    if (!subCatsByCat.has(strId)) {
      subCatsByCat.set(strId, []);
    }
    const cleanS = s;
    const prods = productsBySubCat.get(String(cleanS.id)) || [];
    subCatsByCat.get(strId).push({
      id: cleanS.legacyId || cleanS.id,
      name: cleanS.name,
      image: cleanS.image || "",
      url: cleanS.url || "",
      products: prods
    });
  }
  const exportTree = categoriesRes.docs.map((c) => ({
    id: c.legacyId || c.id,
    name: c.name,
    image: c.image || "",
    subCategories: subCatsByCat.get(String(c.id)) || []
  }));
  if (fs.existsSync(PRODUCT_JSON_PATH)) {
    fs.copyFileSync(PRODUCT_JSON_PATH, `${PRODUCT_JSON_PATH}.backup`);
  }
  fs.writeFileSync(
    PRODUCT_JSON_PATH,
    JSON.stringify(exportTree, null, 2),
    "utf-8"
  );
  console.log("\n========================================================");
  console.log("  EXPORT SUMMARY");
  console.log("========================================================");
  console.log(`\u2713 Categories exported:     ${categoriesRes.totalDocs}`);
  console.log(`\u2713 Subcategories exported:  ${subCatsRes.totalDocs}`);
  console.log(`\u2713 Products exported:       ${productsRes.totalDocs}`);
  console.log(`\u2713 Exported to:             ${path3.relative(ROOT, PRODUCT_JSON_PATH)}`);
  console.log("========================================================\n");
  process.exit(0);
}
exportProducts().catch((err) => {
  console.error("\u274C Fatal export error:", err);
  process.exit(1);
});
