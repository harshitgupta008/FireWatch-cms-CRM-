import type { CollectionConfig } from "payload";

export const Products: CollectionConfig = {
  slug: "products",
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "partNumber", "subCategory", "category"],
  },
  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true,
  },
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        // Sync primary image
        if (data.imageFile) {
          try {
            const mediaId = typeof data.imageFile === "object" ? data.imageFile.id : data.imageFile;
            const mediaDoc = await req.payload.findByID({ collection: "media", id: mediaId });
            if (mediaDoc?.url) {
              data.image = mediaDoc.url;
            }
          } catch {}
        }
        // Sync gallery images
        if (Array.isArray(data.images)) {
          for (const img of data.images) {
            if (img.file && !img.src) {
              try {
                const mediaId = typeof img.file === "object" ? img.file.id : img.file;
                const mediaDoc = await req.payload.findByID({ collection: "media", id: mediaId });
                if (mediaDoc?.url) {
                  img.src = mediaDoc.url;
                }
              } catch {}
            }
          }
        }
        // Sync documents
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
              } catch {}
            }
          }
        }
        return data;
      },
    ],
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
                description: "Full product name (e.g. INFINITY UL FIRE Control Panel)",
              },
            },
            {
              name: "partNumber",
              type: "text",
              admin: {
                description: "Model / Part number (e.g. FW1810-12, FW0850-40)",
              },
            },
            {
              name: "slug",
              type: "text",
              required: true,
              admin: {
                description: "URL-friendly slug (e.g. infinity-ul-fire-control-panel)",
              },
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
                    width: "50%",
                  },
                },
                {
                  name: "subCategory",
                  type: "relationship",
                  relationTo: "sub-categories",
                  required: true,
                  hasMany: false,
                  admin: {
                    width: "50%",
                  },
                },
              ],
            },
          ],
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
                description:
                  "Drag & Drop or Choose Primary Product Image (PNG, JPG, WebP) - saved to /assets/uploads",
              },
            },
            {
              name: "image",
              type: "text",
              label: "Image Path / URL",
              admin: {
                description:
                  "Primary product image path (e.g. /assets/products/...) or external image URL. Auto-filled when uploading above.",
              },
            },
            {
              name: "images",
              type: "array",
              label: "Product Image Gallery",
              labels: {
                singular: "Gallery Photo",
                plural: "Gallery Photos",
              },
              admin: {
                description: "Additional photos or angle shots of this product",
              },
              fields: [
                {
                  name: "file",
                  type: "upload",
                  relationTo: "media",
                  label: "Upload Photo",
                  admin: {
                    description: "Drag & drop gallery photo",
                  },
                },
                {
                  name: "src",
                  type: "text",
                  label: "Photo URL / Path",
                  admin: {
                    description: "Image URL or asset path (auto-filled when uploading above)",
                  },
                },
                {
                  name: "alt",
                  type: "text",
                  admin: {
                    description: "Image caption / alt text",
                  },
                },
              ],
            },
          ],
        },
        {
          label: "Description & Specs",
          fields: [
            {
              name: "listingDescription",
              type: "textarea",
              admin: {
                description:
                  "Short summary displayed on search results and product list cards",
              },
            },
            {
              name: "description",
              type: "textarea",
              admin: {
                description:
                  "Full in-depth description displayed on the product detail page",
              },
            },
            {
              name: "features",
              type: "array",
              label: "Key Features & Highlights",
              labels: {
                singular: "Feature Bullet",
                plural: "Feature Bullets",
              },
              admin: {
                description:
                  "Bullet points highlighting key technical specifications and benefits",
              },
              fields: [
                {
                  name: "text",
                  type: "text",
                  required: true,
                  admin: {
                    placeholder: "e.g. UL Listed and compliant with NFPA 72 standards",
                  },
                },
              ],
            },
          ],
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
                plural: "Documents / Datasheets",
              },
              admin: {
                description:
                  "Attach technical datasheets, user manuals, and certificates",
              },
              fields: [
                {
                  name: "title",
                  type: "text",
                  required: true,
                  admin: {
                    placeholder: "e.g. Technical Datasheet (PDF)",
                  },
                },
                {
                  name: "file",
                  type: "upload",
                  relationTo: "media",
                  label: "Upload Document / PDF",
                  admin: {
                    description: "Drag & drop PDF datasheet or manual (stored in /assets/uploads)",
                  },
                },
                {
                  name: "url",
                  type: "text",
                  admin: {
                    description: "External PDF link",
                  },
                },
                {
                  name: "localUrl",
                  type: "text",
                  admin: {
                    description: "Local document path (e.g. /documents/products/... or auto-filled from upload above)",
                  },
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: "url",
      type: "text",
      admin: {
        position: "sidebar",
        description: "Original source URL (optional)",
      },
    },
    {
      name: "legacyId",
      type: "number",
      admin: {
        position: "sidebar",
        readOnly: true,
        description: "Original ID from product.json",
      },
    },
  ],
};
