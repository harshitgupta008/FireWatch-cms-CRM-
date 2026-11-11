import type { CollectionConfig } from "payload";
import path from "path";
import { fileURLToPath } from "url";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export const Media: CollectionConfig = {
  slug: "media",
  upload: {
    staticDir: path.resolve(dirname, "../../public/assets/uploads"),
    mimeTypes: ["image/*", "application/pdf"],
  },
  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true,
  },
  admin: {
    useAsTitle: "filename",
    defaultColumns: ["filename", "mimeType", "filesize", "createdAt"],
    description: "Uploaded media files stored in public/assets/uploads and served at /assets/uploads/*",
  },
  fields: [
    {
      name: "alt",
      type: "text",
      admin: {
        description: "Alternative text for screen readers and SEO",
      },
    },
  ],
};
