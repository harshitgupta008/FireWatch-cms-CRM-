import type { CollectionConfig } from "payload";

export const TeamMembers: CollectionConfig = {
  slug: "team-members",
  labels: {
    singular: "Team Member",
    plural: "Team Members",
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "role", "email", "order"],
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
      name: "name",
      type: "text",
      required: true,
      admin: {
        description: "Full name of the team member",
      },
    },
    {
      name: "role",
      type: "text",
      required: true,
      admin: {
        description: "Job title / designation (e.g. Commercial Director)",
      },
    },
    {
      name: "email",
      type: "email",
      required: true,
      admin: {
        description: "Email address for contact inquiries",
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
      name: "imageFile",
      type: "upload",
      relationTo: "media",
      label: "Profile Picture Upload",
      admin: {
        description: "Upload a photo or choose from Media library",
      },
    },
    {
      name: "image",
      type: "text",
      label: "Image Path / URL",
      admin: {
        description:
          "Direct image path (e.g. /assets/team/adel.webp). Auto-filled if you upload an image above.",
      },
    },
  ],
};

