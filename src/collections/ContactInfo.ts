import type { CollectionConfig } from "payload";

export const ContactInfo: CollectionConfig = {
  slug: "contact-info",
  labels: {
    singular: "Contact & Company Info",
    plural: "Contact & Company Info",
  },
  admin: {
    useAsTitle: "companyName",
    defaultColumns: [
      "companyName",
      "address",
      "phone",
      "emergencyPhone",
      "supportEmail",
      "salesEmail",
      "updatedAt",
    ],
    description:
      "Manage company contact details, emergency lines, support & sales emails, single or multiple office addresses, Google Maps link, and footer messaging.",
  },
  hooks: {
    beforeChange: [
      async ({ data }) => {
        if (!data) return data;
        // Keep address field in sync with primary office address
        if (Array.isArray(data.addresses) && data.addresses.length > 0) {
          const primary =
            data.addresses.find((a: any) => a?.isPrimary) || data.addresses[0];
          const parts = [primary?.addressLine1, primary?.addressLine2].filter(Boolean);
          if (parts.length > 0) {
            data.address = parts.join(", ");
            data.addressLine1 = primary.addressLine1 || data.addressLine1;
            data.addressLine2 = primary.addressLine2 || data.addressLine2;
          }
        } else if (data.address && !data.addressLine1 && !data.addressLine2) {
          data.addressLine1 = data.address;
        } else if (data.addressLine1 || data.addressLine2) {
          data.address = [data.addressLine1, data.addressLine2].filter(Boolean).join(", ");
        }
        return data;
      },
    ],
  },
  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true,
  },
  fields: [
    {
      name: "companyName",
      type: "text",
      required: true,
      defaultValue: "Fire Watch",
      admin: {
        description: "Company or Organization Name",
      },
    },
    {
      name: "address",
      type: "text",
      label: "Address",
      defaultValue: "22982 La Cadena Dr. Suite 211, Laguna Hills, CA 92653 – USA",
      admin: {
        description:
          "Primary office address (displayed in the dashboard table and website)",
      },
    },
    {
      type: "row",
      fields: [
        {
          name: "phone",
          type: "text",
          required: true,
          defaultValue: "+1 (559) 425 0042",
          admin: {
            width: "50%",
            description: "Main phone number (used on Contact Us page & Footer)",
          },
        },
        {
          name: "emergencyPhone",
          type: "text",
          required: true,
          defaultValue: "+1 (559) 425 0042",
          admin: {
            width: "50%",
            description:
              "24/7 Monitoring & Emergency phone (used in Contact Modal Popup)",
          },
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "supportEmail",
          type: "text",
          required: true,
          defaultValue: "info@fire-watch.co",
          admin: {
            width: "50%",
            description: "Technical Support & Info email (e.g. info@fire-watch.co)",
          },
        },
        {
          name: "salesEmail",
          type: "text",
          required: true,
          defaultValue: "sales@fire-watch.co",
          admin: {
            width: "50%",
            description: "General Inquiries & Sales email (e.g. sales@fire-watch.co)",
          },
        },
      ],
    },

    // ── MULTIPLE OFFICE ADDRESSES ──────────────────────────────────────────
    {
      name: "addresses",
      type: "array",
      label: "Office & Location Addresses (Multiple)",
      labels: {
        singular: "Office Address",
        plural: "Office Addresses",
      },
      admin: {
        description:
          "Add one or multiple office/branch addresses. Click '+ Add Office Address' to add more locations.",
      },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "title",
              type: "text",
              label: "Location Title",
              defaultValue: "Our Headquarters",
              admin: {
                width: "60%",
                description:
                  "e.g. Our Headquarters, Regional Office, Dubai Branch, California Office",
              },
            },
            {
              name: "isPrimary",
              type: "checkbox",
              label: "Primary Headquarters",
              defaultValue: false,
              admin: {
                width: "40%",
                description: "Check if this is the main headquarters location",
              },
            },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "addressLine1",
              type: "text",
              required: true,
              label: "Address Line 1",
              defaultValue: "22982 La Cadena Dr. Suite 211",
              admin: {
                width: "50%",
                description: "Street / Suite / Building name",
              },
            },
            {
              name: "addressLine2",
              type: "text",
              label: "Address Line 2",
              defaultValue: "Laguna Hills, CA 92653 – USA",
              admin: {
                width: "50%",
                description: "City, State, Zip, Country",
              },
            },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "phone",
              type: "text",
              label: "Branch Phone (Optional)",
              admin: {
                width: "50%",
                description:
                  "Optional phone number specific to this branch (leave empty to use main phone)",
              },
            },
            {
              name: "email",
              type: "text",
              label: "Branch Email (Optional)",
              admin: {
                width: "50%",
                description:
                  "Optional email address specific to this branch (leave empty to use main email)",
              },
            },
          ],
        },
        {
          name: "mapsUrl",
          type: "text",
          label: "Google Maps URL (Optional)",
          admin: {
            description: "Direct Google Maps link for this specific location",
          },
        },
      ],
    },

    // ── FALLBACK SINGLE ADDRESS FIELDS (FOR BACKWARD COMPATIBILITY) ──────
    {
      type: "collapsible",
      label: "Legacy Single Address (Fallback)",
      admin: {
        initCollapsed: true,
        description:
          "Used as fallback only if no entries are added to the 'Office & Location Addresses' array above.",
      },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "addressLine1",
              type: "text",
              defaultValue: "22982 La Cadena Dr. Suite 211",
              admin: {
                width: "50%",
                description: "Headquarters Address Line 1",
              },
            },
            {
              name: "addressLine2",
              type: "text",
              defaultValue: "Laguna Hills, CA 92653 – USA",
              admin: {
                width: "50%",
                description: "Headquarters Address Line 2",
              },
            },
          ],
        },
      ],
    },

    {
      name: "mapsEmbedUrl",
      type: "textarea",
      defaultValue:
        "https://maps.google.com/maps?q=22982%20La%20Cadena%20Dr%20Suite%20211,%20Laguna%20Hills,%20CA%2092653&t=&z=15&ie=UTF8&iwloc=&output=embed",
      admin: {
        description: "Google Maps embed iframe URL shown on the Contact page",
      },
    },
    {
      name: "footerReliableTitle",
      type: "text",
      defaultValue: "RELIABLE FIRE PROTECTION",
      admin: {
        description: "Footer section title (default: RELIABLE FIRE PROTECTION)",
      },
    },
    {
      name: "footerReliableDescription",
      type: "textarea",
      defaultValue:
        "Fire watch is a Progressive and Reliable company that offers superior fire detection and suppression systems with excellent local support.",
      admin: {
        description:
          "Footer section description shown under the certifications block",
      },
    },
  ],
};
