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

export const generateMetadata = ({ params, searchParams }: Args): Promise<Metadata> =>
  generatePageMetadata({ config, params, searchParams });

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
