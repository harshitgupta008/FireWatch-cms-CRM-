/* THIS FILE WAS GENERATED AUTOMATICALLY BY PAYLOAD. */
import type { Metadata } from "next";
import config from "@payload-config";
import { NotFoundPage, generatePageMetadata } from "@payloadcms/next/views";
import { importMap } from "../importMap";

type Args = {
  params: Promise<{
    segments: string[];
  }>;
  searchParams: Promise<{
    [key: string]: string | string[];
  }>;
};

function sanitizeMetadataString(str: unknown): string | undefined {
  if (typeof str !== "string") return undefined;
  return str
    .replace(/\s*-\s*Payload\b/gi, " - Fire Watch")
    .replace(/\bPayload\s*App\b/gi, "Fire Watch")
    .replace(/\bPayload\b/gi, "Fire Watch");
}

function sanitizeMetadataTitle(t: unknown): any {
  if (typeof t === "string") return sanitizeMetadataString(t);
  if (t && typeof t === "object") {
    const res: Record<string, any> = { ...t };
    if (typeof res.default === "string") res.default = sanitizeMetadataString(res.default);
    if (typeof res.template === "string") res.template = sanitizeMetadataString(res.template);
    if (typeof res.absolute === "string") res.absolute = sanitizeMetadataString(res.absolute);
    return res;
  }
  return t;
}

export const generateMetadata = async ({ params, searchParams }: Args): Promise<Metadata> => {
  const meta = await generatePageMetadata({ config, params, searchParams });
  return {
    ...meta,
    title: sanitizeMetadataTitle(meta?.title),
    openGraph: meta?.openGraph
      ? {
          ...meta.openGraph,
          title: sanitizeMetadataTitle(meta.openGraph.title),
          siteName: "Fire Watch",
        }
      : undefined,
  };
};

const NotFound = ({ params, searchParams }: Args) =>
  NotFoundPage({ config, params, searchParams, importMap });

export default NotFound;
