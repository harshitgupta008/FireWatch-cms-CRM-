import type { CollectionConfig } from "payload";

export const News: CollectionConfig = {
  slug: "news",
  labels: {
    singular: "News Article",
    plural: "Latest News",
  },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "link", "order", "isHighlighted", "createdAt"],
    description: "Manage articles displayed under 'Latest From Fire Watch' on the homepage",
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
        description: "Article / update headline",
      },
    },
    {
      name: "description",
      type: "textarea",
      required: true,
      admin: {
        description: "Summary text shown on the card",
      },
    },
    {
      name: "imageFile",
      type: "upload",
      relationTo: "media",
      label: "Cover Image Upload",
      admin: {
        description: "Upload a cover picture or pick from Media library",
      },
    },
    {
      name: "image",
      type: "text",
      label: "Image Path / URL",
      admin: {
        description:
          "Direct image path (e.g. /assets/home/news 1.webp). Automatically filled when you upload an image above.",
      },
    },
    {
      name: "link",
      type: "text",
      required: true,
      defaultValue: "/products",
      admin: {
        description: "Destination URL when clicked (e.g. /careers, /products/detectors)",
      },
    },
    {
      name: "order",
      type: "number",
      defaultValue: 0,
      admin: {
        description: "Sort order (lowest number appears first)",
      },
    },
    {
      name: "isHighlighted",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description: "Highlight this article card",
      },
    },
  ],
};

