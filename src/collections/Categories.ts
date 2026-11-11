import type { CollectionConfig } from "payload";

export const Categories: CollectionConfig = {
  slug: "categories",
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "slug", "order"],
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
        if (data.imageFile) {
          try {
            const mediaId = typeof data.imageFile === "object" ? data.imageFile.id : data.imageFile;
            const mediaDoc = await req.payload.findByID({
              collection: "media",
              id: mediaId,
            });
            if (mediaDoc?.url) {
              data.image = mediaDoc.url;
            }
          } catch {
            // keep existing image
          }
        }
        return data;
      },
    ],
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
    },
    {
      name: "order",
      type: "number",
      defaultValue: 0,
    },
    {
      name: "number",
      type: "text",
      admin: {
        description: "Display number (e.g. 01, 02, 03)",
      },
    },
    {
      name: "description",
      type: "textarea",
      admin: {
        description: "Category description displayed on /products page",
      },
    },
    {
      name: "imageFile",
      type: "upload",
      relationTo: "media",
      label: "Drag & Drop Image",
      admin: {
        description: "Drag and drop image here (stores in public/assets/uploads and serves at /assets/uploads/*)",
      },
    },
    {
      name: "image",
      type: "text",
      label: "Image Path / URL",
      admin: {
        description: "Image path (e.g. /assets/home/producit 1.webp). Automatically filled when you drop a file above.",
      },
    },
    {
      name: "isDark",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description: "Dark card theme style (used on first card)",
      },
    },
    {
      name: "legacyId",
      type: "number",
      admin: {
        readOnly: true,
        description: "Original ID from product.json",
      },
    },
  ],
};
