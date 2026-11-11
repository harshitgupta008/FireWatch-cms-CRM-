import type { CollectionConfig } from "payload";

export const HomeProductRange: CollectionConfig = {
  slug: "home-product-range",
  labels: {
    singular: "Product Range Item",
    plural: "Our Product Range",
  },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["number", "title", "link", "order"],
    description: "Manage cards displayed in the 'Our Product Range' section on the homepage",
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
            const mediaId =
              typeof data.imageFile === "object" ? data.imageFile.id : data.imageFile;
            const mediaDoc = await req.payload.findByID({
              collection: "media",
              id: mediaId,
            });
            if (mediaDoc?.url) {
              data.image = mediaDoc.url;
            }
          } catch {
            // retain existing image
          }
        }
        return data;
      },
    ],
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      admin: {
        description: "Title of the system / range (e.g. Intelligent System)",
      },
    },
    {
      name: "number",
      type: "text",
      admin: {
        description: "Badge number (e.g. 01, 02, 03)",
      },
    },
    {
      name: "description",
      type: "textarea",
      required: true,
      admin: {
        description: "Brief summary shown on the card",
      },
    },
    {
      name: "imageFile",
      type: "upload",
      relationTo: "media",
      label: "Card Image Upload",
      admin: {
        description: "Upload an image or pick from Media library",
      },
    },
    {
      name: "image",
      type: "text",
      label: "Image Path / URL",
      admin: {
        description:
          "Direct image path (e.g. /assets/home/producit 1.webp). Automatically filled when you upload an image above.",
      },
    },
    {
      name: "link",
      type: "text",
      required: true,
      defaultValue: "/products",
      admin: {
        description: "Link destination (e.g. /products/intelligent-system)",
      },
    },
    {
      name: "isDark",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description: "Dark card theme style (typically enabled on the first card)",
      },
    },
    {
      name: "order",
      type: "number",
      defaultValue: 0,
      admin: {
        description: "Display order (lowest number appears first)",
      },
    },
  ],
};

