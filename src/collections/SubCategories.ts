import type { CollectionConfig } from "payload";

export const SubCategories: CollectionConfig = {
  slug: "sub-categories",
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "slug", "category", "order"],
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
    },
    {
      name: "category",
      type: "relationship",
      relationTo: "categories",
      required: true,
      hasMany: false,
    },
    {
      name: "order",
      type: "number",
      defaultValue: 0,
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
        description: "Image path or external URL. Automatically populated when uploading above.",
      },
    },
    {
      name: "url",
      type: "text",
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
