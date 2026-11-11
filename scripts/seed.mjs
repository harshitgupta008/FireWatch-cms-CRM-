// scripts/seed-products.ts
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

// scripts/seed-products.ts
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
function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
function parseProductTitle(name) {
  const match = name.match(/^(.*?)\s+(\([^)]+\)|\bFW[-\w\d]+)$/i);
  if (match) {
    return {
      displayName: match[1].trim(),
      partNumber: match[2].trim()
    };
  }
  return { displayName: name, partNumber: null };
}
var CATEGORY_PRESETS = {
  "intelligent-system": {
    description: "Advanced addressable fire detection solutions designed for precise monitoring, faster response, and flexible system integration.",
    image: "/assets/home/producit 1.webp",
    isDark: true
  },
  "conventional-system": {
    description: "Reliable fire detection systems designed to provide dependable monitoring and straightforward protection for a wide range of applications.",
    image: "/assets/home/productit 2.webp",
    isDark: false
  },
  "gas-releasing-system": {
    description: "Specialized releasing systems designed to detect fire conditions and support the controlled activation of fixed firefighting installations.",
    image: "/assets/home/productit 3.webp",
    isDark: false
  }
};
var JUNK_IMAGE_PATTERNS = [
  /logo_\d+\.svg/i,
  /location\.webp/i,
  /phone\.webp/i,
  /email_white\.webp/i,
  /linked_in\.webp/i,
  /footer/i,
  /social_media/i,
  /icons\//i
];
function isJunkImage(src) {
  return JUNK_IMAGE_PATTERNS.some((pattern) => pattern.test(src));
}
async function seedProducts() {
  console.log("========================================================");
  console.log("  FIRE WATCH - SEED CATEGORIES, SUBCATEGORIES & PRODUCTS");
  console.log("========================================================\n");
  const jsonPath = path3.join(ROOT, "src", "data", "product.json");
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`product.json not found at ${jsonPath}`);
  }
  const rawData = fs.readFileSync(jsonPath, "utf-8");
  const categoriesData = JSON.parse(rawData);
  console.log(`Loaded ${categoriesData.length} top-level categories from product.json.`);
  console.log("Connecting to Payload CMS (MongoDB)...");
  const payload = await getPayload({ config: payload_config_default });
  console.log("\u2713 Connected to Payload & MongoDB.\n");
  const adminEmail = process.env.ADMIN_EMAIL || "harshitkumargupta03.hp@gmail.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123456!";
  const existingAdmin = await payload.find({
    collection: "users",
    where: { email: { equals: adminEmail } },
    limit: 1,
    overrideAccess: true
  });
  if (existingAdmin.totalDocs === 0) {
    await payload.create({
      collection: "users",
      data: {
        email: adminEmail,
        password: adminPassword,
        name: "Admin"
      },
      overrideAccess: true
    });
    console.log(`\u2713 Static Admin created: ${adminEmail}`);
  } else {
    console.log(`\u2713 Static Admin verified: ${adminEmail}`);
  }
  let totalCategories = 0;
  let totalSubCategories = 0;
  let totalProducts = 0;
  for (let catIdx = 0; catIdx < categoriesData.length; catIdx++) {
    const cat = categoriesData[catIdx];
    const catSlug = slugify(cat.name);
    const preset = CATEGORY_PRESETS[catSlug] || {
      description: "",
      image: cat.image || "",
      isDark: false
    };
    console.log(`
\u{1F4C1} [Category] ${cat.name} (${catSlug})`);
    const existingCat = await payload.find({
      collection: "categories",
      where: {
        or: [{ slug: { equals: catSlug } }, { legacyId: { equals: cat.id } }]
      },
      limit: 1,
      overrideAccess: true
    });
    const categoryFields = {
      name: cat.name,
      slug: catSlug,
      order: catIdx + 1,
      number: `0${catIdx + 1}`,
      description: preset.description,
      image: cat.image || preset.image,
      isDark: preset.isDark,
      legacyId: cat.id
    };
    let categoryId;
    if (existingCat.totalDocs > 0) {
      const updated = await payload.update({
        collection: "categories",
        id: existingCat.docs[0].id,
        data: categoryFields,
        overrideAccess: true
      });
      categoryId = String(updated.id);
    } else {
      const created = await payload.create({
        collection: "categories",
        data: categoryFields,
        overrideAccess: true
      });
      categoryId = String(created.id);
    }
    totalCategories++;
    const subCategories = cat.subCategories || [];
    for (let subIdx = 0; subIdx < subCategories.length; subIdx++) {
      const subCat = subCategories[subIdx];
      const subSlug = slugify(subCat.name);
      console.log(`  \u{1F4C2} [SubCategory] ${subCat.name} (${subSlug})`);
      const existingSub = await payload.find({
        collection: "sub-categories",
        where: {
          and: [
            { slug: { equals: subSlug } },
            { category: { equals: categoryId } }
          ]
        },
        limit: 1,
        overrideAccess: true
      });
      const subCategoryFields = {
        name: subCat.name,
        slug: subSlug,
        category: categoryId,
        order: subIdx + 1,
        image: subCat.image || "",
        url: subCat.url || "",
        legacyId: subCat.id
      };
      let subCategoryId;
      if (existingSub.totalDocs > 0) {
        const updated = await payload.update({
          collection: "sub-categories",
          id: existingSub.docs[0].id,
          data: subCategoryFields,
          overrideAccess: true
        });
        subCategoryId = String(updated.id);
      } else {
        const created = await payload.create({
          collection: "sub-categories",
          data: subCategoryFields,
          overrideAccess: true
        });
        subCategoryId = String(created.id);
      }
      totalSubCategories++;
      const products = subCat.products || [];
      for (const prod of products) {
        const prodSlug = slugify(prod.name);
        const { partNumber } = parseProductTitle(prod.name);
        const formattedFeatures = (prod.features || []).map((f) => ({
          text: f
        }));
        const formattedDocs = (prod.documents || []).map((d) => ({
          title: d.title || "Datasheet",
          url: d.url || "",
          localUrl: d.localUrl || ""
        }));
        const formattedImages = (prod.images || []).filter((img) => !isJunkImage(img.src || "")).map((img) => ({
          src: img.src || "",
          alt: img.alt || prod.name
        }));
        const existingProd = await payload.find({
          collection: "products",
          where: {
            and: [
              { slug: { equals: prodSlug } },
              { subCategory: { equals: subCategoryId } }
            ]
          },
          limit: 1,
          overrideAccess: true
        });
        const productFields = {
          name: prod.name,
          partNumber: partNumber || void 0,
          slug: prodSlug,
          category: categoryId,
          subCategory: subCategoryId,
          image: prod.image || "",
          url: prod.url || "",
          listingDescription: prod.listingDescription || "",
          description: prod.description || "",
          features: formattedFeatures,
          documents: formattedDocs,
          images: formattedImages,
          legacyId: prod.id
        };
        if (existingProd.totalDocs > 0) {
          await payload.update({
            collection: "products",
            id: existingProd.docs[0].id,
            data: productFields,
            overrideAccess: true
          });
        } else {
          await payload.create({
            collection: "products",
            data: productFields,
            overrideAccess: true
          });
        }
        totalProducts++;
        console.log(`    \u{1F4E6} [Product] ${prod.name} ${partNumber ? `(${partNumber})` : ""}`);
      }
    }
  }
  console.log("\n========================================================");
  console.log("  SEEDING COMPLETE");
  console.log("========================================================");
  console.log(`\u2713 Categories seeded:    ${totalCategories}`);
  console.log(`\u2713 Subcategories seeded: ${totalSubCategories}`);
  console.log(`\u2713 Products seeded:      ${totalProducts}`);
  console.log("========================================================\n");
  process.exit(0);
}
seedProducts().catch((err) => {
  console.error("\u274C Fatal seeding error:", err);
  process.exit(1);
});
