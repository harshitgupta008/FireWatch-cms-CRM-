/* THIS FILE WAS GENERATED AUTOMATICALLY BY PAYLOAD. */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import config from "@payload-config";
import { RootPage, generatePageMetadata } from "@payloadcms/next/views";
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

const Page = async ({ params, searchParams }: Args) => {
  const resolvedParams = await params;
  if (resolvedParams?.segments?.includes("forgot")) {
    redirect("/admin/login");
  }

  try {
    return await RootPage({ config, params, searchParams, importMap });
  } catch (err: unknown) {
    const error = err as Error;
    console.error("Payload Admin RootPage error:", error);
    return (
      <div style={{ padding: "40px", fontFamily: "sans-serif", backgroundColor: "#0e0e10", color: "#f3f4f6", minHeight: "100vh" }}>
        <h1 style={{ color: "#ef4444" }}>Payload Admin Error</h1>
        <p>An error occurred while loading this admin view:</p>
        <pre style={{ backgroundColor: "#1f2937", padding: "16px", borderRadius: "8px", overflow: "auto" }}>
          {error?.stack || error?.message || String(err)}
        </pre>
      </div>
    );
  }
};

export default Page;
