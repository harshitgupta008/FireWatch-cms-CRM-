import type { CollectionConfig } from "payload";

export const Certifications: CollectionConfig = {
  slug: "certifications",
  labels: {
    singular: "Certification Badge",
    plural: "Our Certifications",
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "order", "image", "updatedAt"],
    description:
      "Manage certification badges (UL Listed, FM Approved, NFPA, etc.) displayed in the website Footer.",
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
              typeof data.imageFile === "object"
                ? data.imageFile.id
                : data.imageFile;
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
      name: "name",
      type: "text",
      required: true,
      admin: {
        description: "Certification name (e.g. UL Listed, FM Approved, NFPA)",
      },
    },
    {
      name: "imageFile",
      type: "upload",
      relationTo: "media",
      label: "Certification Badge Logo",
      admin: {
        description:
          "Upload badge logo or select from Media library. Recommended height: ~70px.",
      },
    },
    {
      name: "image",
      type: "text",
      label: "Direct Image Path / URL",
      admin: {
        description:
          "Direct image path (e.g. /assets/footer/listed.webp). Automatically populated when an image is uploaded above.",
      },
    },
    {
      name: "order",
      type: "number",
      defaultValue: 0,
      admin: {
        description: "Display sort order (lowest number appears first)",
      },
    },
    {
      name: "link",
      type: "text",
      admin: {
        description:
          "Optional link when clicking the certification badge (e.g. https://www.ul.com)",
      },
    },
  ],
};

