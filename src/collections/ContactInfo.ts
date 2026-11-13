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
      "phone",
      "emergencyPhone",
      "supportEmail",
      "salesEmail",
      "updatedAt",
    ],
    description:
      "Manage company contact details, emergency line, support & sales emails, headquarters address, Google Maps link, and footer messaging.",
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
    {
      type: "row",
      fields: [
        {
          name: "addressLine1",
          type: "text",
          required: true,
          defaultValue: "22982 La Cadena Dr. Suite 211",
          admin: {
            width: "50%",
            description: "Headquarters Address Line 1 (Street / Suite)",
          },
        },
        {
          name: "addressLine2",
          type: "text",
          required: true,
          defaultValue: "Laguna Hills, CA 92653 – USA",
          admin: {
            width: "50%",
            description: "Headquarters Address Line 2 (City, State, Zip, Country)",
          },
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

