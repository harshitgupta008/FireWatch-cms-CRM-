import { getPayload } from "payload";
import config from "@payload-config";
import type { Category, SubCategory, Product } from "@/components/product/types";
import { matchSlug, slugify } from "@/lib/slugify";
import staticCategories from "@/data/product.json";
import { MEET_OUR_TEAM_DATA } from "@/components/team/constants";
import type { TeamMemberItem } from "@/components/team/types";
import { PRODUCTS, NEWS_ITEMS, type ProductItem, type NewsItem } from "@/components/home/constants";

// Cached payload instance
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let cachedPayload: any = null;

export async function getPayloadClient() {
  if (!cachedPayload) {
    cachedPayload = await getPayload({ config });
  }
  return cachedPayload;
}

// In-memory cache with 60s TTL for fast navigation
interface CacheEntry<T> {
  data: T;
  timestamp: number;
}
const CACHE_TTL_MS = 60 * 1000; // 60 seconds

let categoriesCache: CacheEntry<Category[]> | null = null;
let teamCache: CacheEntry<TeamMemberItem[]> | null = null;
let newsCache: CacheEntry<NewsItem[]> | null = null;
let homeProductRangeCache: CacheEntry<ProductItem[]> | null = null;
let contactInfoCache: CacheEntry<ContactInfoData> | null = null;
let certificationsCache: CacheEntry<CertificationItem[]> | null = null;

export function clearPayloadCache() {
  categoriesCache = null;
  teamCache = null;
  newsCache = null;
  homeProductRangeCache = null;
  contactInfoCache = null;
  certificationsCache = null;
}

// Helper to resolve image path or URL
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function resolveImage(doc: any): string | null {
  if (doc?.imageFile) {
    if (typeof doc.imageFile === "object" && doc.imageFile.url) {
      return doc.imageFile.url;
    }
  }
  if (doc?.image) {
    if (typeof doc.image === "object" && doc.image.url) {
      return doc.image.url;
    }
    return doc.image;
  }
  return null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapProduct(doc: any): Product {
  const mainImage = resolveImage(doc);

  return {
    id: doc.legacyId || doc.id,
    name: doc.name,
    image: mainImage,
    url: doc.url || `/product/${doc.id}-${slugify(doc.name)}`,
    description: doc.description || "",
    listingDescription: doc.listingDescription || "",
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    features: (doc.features || []).map((f: any) =>
      typeof f === "string" ? f : f?.text || ""
    ),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    documents: (doc.documents || []).map((d: any) => {
      const docUrl = (typeof d.file === "object" && d.file?.url) || d.localUrl || d.url || "";
      return {
        title: d.title || "",
        url: docUrl,
        localUrl: docUrl,
      };
    }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    images: (doc.images || []).map((img: any) => ({
      src: (typeof img.file === "object" && img.file?.url) || img.src || "",
      alt: img.alt || "",
    })),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapSubCategory(doc: any, products: Product[] = []): SubCategory {
  return {
    id: doc.legacyId || doc.id,
    name: doc.name,
    image: resolveImage(doc),
    url: doc.url || `/products/${slugify(doc.name)}`,
    products,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapCategory(doc: any, subCategories: SubCategory[] = []): Category {
  return {
    id: doc.legacyId || doc.id,
    name: doc.name,
    image: resolveImage(doc),
    url: `/products/${doc.slug || slugify(doc.name)}`,
    subCategories,
  };
}

export async function getCategoriesDynamic(): Promise<Category[]> {
  const now = Date.now();
  if (categoriesCache && now - categoriesCache.timestamp < CACHE_TTL_MS) {
    return categoriesCache.data;
  }

  try {
    const payload = await getPayloadClient();
    const categoriesResult = await payload.find({
      collection: "categories",
      limit: 100,
      depth: 1,
      sort: "order",
      overrideAccess: true,
    });

    if (!categoriesResult?.docs || categoriesResult.docs.length === 0) {
      return staticCategories as Category[];
    }

    const subCatsResult = await payload.find({
      collection: "sub-categories",
      limit: 500,
      depth: 1,
      sort: "order",
      overrideAccess: true,
    });

    const productsResult = await payload.find({
      collection: "products",
      limit: 2000,
      depth: 1,
      overrideAccess: true,
    });

    // Group products by subCategory ID
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const productsBySubCat = new Map<string | number, Product[]>();
    for (const p of productsResult.docs) {
      const subCatId =
        typeof p.subCategory === "object" && p.subCategory
          ? p.subCategory.id
          : p.subCategory;
      if (!productsBySubCat.has(subCatId)) {
        productsBySubCat.set(subCatId, []);
      }
      productsBySubCat.get(subCatId)!.push(mapProduct(p));
    }

    // Group subcategories by category ID
    const subCatsByCategory = new Map<string | number, SubCategory[]>();
    for (const s of subCatsResult.docs) {
      const catId =
        typeof s.category === "object" && s.category ? s.category.id : s.category;
      if (!subCatsByCategory.has(catId)) {
        subCatsByCategory.set(catId, []);
      }
      const prods = productsBySubCat.get(s.id) || [];
      subCatsByCategory.get(catId)!.push(mapSubCategory(s, prods));
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = categoriesResult.docs.map((c: any) => {
      const subCats = subCatsByCategory.get(c.id) || [];
      const mapped = mapCategory(c, subCats);
      // Retain custom admin properties like number, description, isDark
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (mapped as any).number = c.number;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (mapped as any).description = c.description;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (mapped as any).isDark = c.isDark;
      return mapped;
    });

    categoriesCache = { data: result, timestamp: now };
    return result;
  } catch (err) {
    console.error("Payload CMS query fallback to static data:", err);
    return staticCategories as Category[];
  }
}

export async function getCategoryBySlugDynamic(
  slug: string
): Promise<Category | undefined> {
  const allCategories = await getCategoriesDynamic();
  return allCategories.find((c) => matchSlug(c.name, slug));
}

export async function getSubCategoryBySlugDynamic(
  categorySlug: string,
  subCategorySlug: string
): Promise<{ subCategory: SubCategory; category: Category } | undefined> {
  const category = await getCategoryBySlugDynamic(categorySlug);
  if (!category) return undefined;

  const subCategory = (category.subCategories || []).find((s) =>
    matchSlug(s.name, subCategorySlug)
  );
  if (!subCategory) return undefined;

  return { subCategory, category };
}

export async function getProductBySlugDynamic(
  categorySlug: string,
  subCategorySlug: string,
  productSlug: string
): Promise<
  { product: Product; subCategory: SubCategory; category: Category } | undefined
> {
  const result = await getSubCategoryBySlugDynamic(
    categorySlug,
    subCategorySlug
  );
  if (!result) return undefined;

  const { subCategory, category } = result;
  const product = (subCategory.products || []).find((p) =>
    matchSlug(p.name, productSlug)
  );
  if (!product) return undefined;

  return { product, subCategory, category };
}

export async function getTeamMembersDynamic(): Promise<TeamMemberItem[]> {
  const now = Date.now();
  if (teamCache && now - teamCache.timestamp < CACHE_TTL_MS) {
    return teamCache.data;
  }

  try {
    const payload = await getPayloadClient();
    const result = await payload.find({
      collection: "team-members",
      limit: 100,
      sort: "order",
      overrideAccess: true,
    });

    if (!result?.docs || result.docs.length === 0) {
      return MEET_OUR_TEAM_DATA.members;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const members = result.docs.map((doc: any) => ({
      id: String(doc.id),
      name: doc.name || "",
      role: doc.role || "",
      email: doc.email || "",
      image: resolveImage(doc) || doc.image || "/assets/home/favicon.svg",
    }));

    teamCache = { data: members, timestamp: now };
    return members;
  } catch (err) {
    console.error("Payload CMS getTeamMembersDynamic fallback to static data:", err);
    return MEET_OUR_TEAM_DATA.members;
  }
}

function normalizeNewsImage(rawImage: string | null | undefined, index: number): string {
  let img = rawImage || "";
  if (img.includes("news 1.webp")) img = "/assets/home/team.webp";
  else if (img.includes("news 2.webp")) img = "/assets/home/smoke-detector.webp";
  else if (img.includes("news 3.webp")) img = "/assets/home/firewatch.webp";
  else if (img.includes("news 4.webp")) img = "/assets/home/firepanel2.webp";

  if (!img) {
    img = NEWS_ITEMS[index % NEWS_ITEMS.length]?.image || "/assets/home/team.webp";
  }
  return img;
}

function normalizeProductRangeImage(rawImage: string | null | undefined, index: number): string {
  let img = rawImage || "";
  if (img.includes("producit 2.webp")) img = "/assets/home/productit 2.webp";
  else if (img.includes("producit 3.webp")) img = "/assets/home/productit 3.webp";

  if (!img) {
    img = PRODUCTS[index % PRODUCTS.length]?.image || "/assets/home/producit 1.webp";
  }
  return img;
}

export async function getNewsDynamic(): Promise<NewsItem[]> {
  const now = Date.now();
  if (newsCache && now - newsCache.timestamp < CACHE_TTL_MS) {
    return newsCache.data;
  }

  try {
    const payload = await getPayloadClient();
    const result = await payload.find({
      collection: "news" as any,
      limit: 100,
      sort: "order",
      overrideAccess: true,
    });

    if (!result?.docs || result.docs.length === 0) {
      return NEWS_ITEMS;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const items = result.docs.map((doc: any, index: number) => ({
      id: String(doc.id),
      title: doc.title || "",
      description: doc.description || "",
      image: normalizeNewsImage(resolveImage(doc) || doc.image, index),
      link: doc.link || "/products",
      isHighlighted: Boolean(doc.isHighlighted),
    }));

    newsCache = { data: items, timestamp: now };
    return items;
  } catch (err) {
    console.error("Payload CMS getNewsDynamic fallback to static data:", err);
    return NEWS_ITEMS;
  }
}

export async function getHomeProductRangeDynamic(): Promise<ProductItem[]> {
  const now = Date.now();
  if (homeProductRangeCache && now - homeProductRangeCache.timestamp < CACHE_TTL_MS) {
    return homeProductRangeCache.data;
  }

  try {
    const payload = await getPayloadClient();
    const result = await payload.find({
      collection: "home-product-range" as any,
      limit: 100,
      sort: "order",
      overrideAccess: true,
    });

    if (!result?.docs || result.docs.length === 0) {
      return PRODUCTS;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const items = result.docs.map((doc: any, index: number) => ({
      id: doc.number || String(doc.id),
      title: doc.title || "",
      description: doc.description || "",
      image: normalizeProductRangeImage(resolveImage(doc) || doc.image, index),
      link: doc.link || "/products",
      isDark: Boolean(doc.isDark),
    }));

    homeProductRangeCache = { data: items, timestamp: now };
    return items;
  } catch (err) {
    console.error("Payload CMS getHomeProductRangeDynamic fallback to static data:", err);
    return PRODUCTS;
  }
}

// ── Contact & Company Info ────────────────────────────────────────────────
export interface OfficeAddressItem {
  id?: string;
  title?: string;
  addressLine1: string;
  addressLine2?: string;
  isPrimary?: boolean;
  phone?: string;
  email?: string;
  mapsUrl?: string;
}

export interface ContactInfoData {
  companyName: string;
  phone: string;
  emergencyPhone: string;
  supportEmail: string;
  salesEmail: string;
  address?: string;
  addressLine1: string;
  addressLine2: string;
  addresses: OfficeAddressItem[];
  mapsEmbedUrl: string;
  footerReliableTitle: string;
  footerReliableDescription: string;
}

export const DEFAULT_CONTACT_INFO: ContactInfoData = {
  companyName: "Fire Watch",
  phone: "+1 (559) 425 0042",
  emergencyPhone: "+1 (559) 425 0042",
  supportEmail: "info@fire-watch.co",
  salesEmail: "sales@fire-watch.co",
  address: "22982 La Cadena Dr. Suite 211, Laguna Hills, CA 92653 – USA",
  addressLine1: "22982 La Cadena Dr. Suite 211",
  addressLine2: "Laguna Hills, CA 92653 – USA",
  addresses: [
    {
      title: "Our Headquarters",
      addressLine1: "22982 La Cadena Dr. Suite 211",
      addressLine2: "Laguna Hills, CA 92653 – USA",
      isPrimary: true,
      mapsUrl:
        "https://maps.google.com/maps?q=22982%20La%20Cadena%20Dr%20Suite%20211,%20Laguna%20Hills,%20CA%2092653",
    },
  ],
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=22982%20La%20Cadena%20Dr%20Suite%20211,%20Laguna%20Hills,%20CA%2092653&t=&z=15&ie=UTF8&iwloc=&output=embed",
  footerReliableTitle: "RELIABLE FIRE PROTECTION",
  footerReliableDescription:
    "Fire watch is a Progressive and Reliable company that offers superior fire detection and suppression systems with excellent local support.",
};

export async function getContactInfoDynamic(): Promise<ContactInfoData> {
  const now = Date.now();
  if (contactInfoCache && now - contactInfoCache.timestamp < CACHE_TTL_MS) {
    return contactInfoCache.data;
  }

  try {
    const payload = await getPayloadClient();
    const result = await payload.find({
      collection: "contact-info" as any,
      limit: 1,
      overrideAccess: true,
    });

    if (!result?.docs || result.docs.length === 0) {
      return DEFAULT_CONTACT_INFO;
    }

    const doc = result.docs[0] as any;

    // Resolve multiple addresses from addresses array or fallback to addressLine1/2
    const rawAddresses: OfficeAddressItem[] =
      Array.isArray(doc.addresses) && doc.addresses.length > 0
        ? doc.addresses.map((a: any) => ({
            id: a.id || String(a._id || ""),
            title: a.title || "Office",
            addressLine1: a.addressLine1 || "",
            addressLine2: a.addressLine2 || "",
            isPrimary: Boolean(a.isPrimary),
            phone: a.phone || undefined,
            email: a.email || undefined,
            mapsUrl: a.mapsUrl || undefined,
          }))
        : [
            {
              title: "Our Headquarters",
              addressLine1: doc.addressLine1 || DEFAULT_CONTACT_INFO.addressLine1,
              addressLine2: doc.addressLine2 || DEFAULT_CONTACT_INFO.addressLine2,
              isPrimary: true,
            },
          ];

    // Primary address or first address
    const primaryAddr =
      rawAddresses.find((a) => a.isPrimary) || rawAddresses[0] || {
        addressLine1: DEFAULT_CONTACT_INFO.addressLine1,
        addressLine2: DEFAULT_CONTACT_INFO.addressLine2,
      };

    const computedAddress =
      doc.address ||
      [primaryAddr.addressLine1, primaryAddr.addressLine2]
        .filter(Boolean)
        .join(", ");

    const data: ContactInfoData = {
      companyName: doc.companyName || DEFAULT_CONTACT_INFO.companyName,
      phone: doc.phone || DEFAULT_CONTACT_INFO.phone,
      emergencyPhone: doc.emergencyPhone || DEFAULT_CONTACT_INFO.emergencyPhone,
      supportEmail: doc.supportEmail || DEFAULT_CONTACT_INFO.supportEmail,
      salesEmail: doc.salesEmail || DEFAULT_CONTACT_INFO.salesEmail,
      address: computedAddress,
      addressLine1: primaryAddr.addressLine1,
      addressLine2: primaryAddr.addressLine2 || "",
      addresses: rawAddresses,
      mapsEmbedUrl: doc.mapsEmbedUrl || DEFAULT_CONTACT_INFO.mapsEmbedUrl,
      footerReliableTitle:
        doc.footerReliableTitle || DEFAULT_CONTACT_INFO.footerReliableTitle,
      footerReliableDescription:
        doc.footerReliableDescription ||
        DEFAULT_CONTACT_INFO.footerReliableDescription,
    };

    contactInfoCache = { data, timestamp: now };
    return data;
  } catch (err) {
    console.error("Payload CMS getContactInfoDynamic fallback to static data:", err);
    return DEFAULT_CONTACT_INFO;
  }
}

// ── Certifications ────────────────────────────────────────────────────────
export interface CertificationItem {
  id: string;
  name: string;
  image: string;
  order?: number;
  link?: string;
}

export const DEFAULT_CERTIFICATIONS: CertificationItem[] = [
  {
    id: "cert-1",
    name: "UL Listed",
    image: "/assets/footer/listed.webp",
    order: 1,
  },
  {
    id: "cert-2",
    name: "FM Approved",
    image: "/assets/footer/approved.webp",
    order: 2,
  },
  {
    id: "cert-3",
    name: "NFPA",
    image: "/assets/footer/nfpa.webp",
    order: 3,
  },
];

export async function getCertificationsDynamic(): Promise<CertificationItem[]> {
  const now = Date.now();
  if (certificationsCache && now - certificationsCache.timestamp < CACHE_TTL_MS) {
    return certificationsCache.data;
  }

  try {
    const payload = await getPayloadClient();
    const result = await payload.find({
      collection: "certifications" as any,
      limit: 100,
      sort: "order",
      overrideAccess: true,
    });

    if (!result?.docs || result.docs.length === 0) {
      return DEFAULT_CERTIFICATIONS;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const items = result.docs.map((doc: any, index: number) => ({
      id: String(doc.id),
      name: doc.name || "",
      image:
        resolveImage(doc) ||
        doc.image ||
        DEFAULT_CERTIFICATIONS[index % DEFAULT_CERTIFICATIONS.length]?.image ||
        "/assets/home/favicon.svg",
      order: doc.order ?? index + 1,
      link: doc.link || undefined,
    }));

    certificationsCache = { data: items, timestamp: now };
    return items;
  } catch (err) {
    console.error("Payload CMS getCertificationsDynamic fallback to static data:", err);
    return DEFAULT_CERTIFICATIONS;
  }
}
