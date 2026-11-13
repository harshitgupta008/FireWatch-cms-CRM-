/* THIS FILE WAS GENERATED AUTOMATICALLY BY PAYLOAD. */
import config from "@payload-config";
import "@payloadcms/next/css";
import "./custom.css";
import type { ServerFunctionClient } from "payload";
import { handleServerFunctions, RootLayout } from "@payloadcms/next/layouts";
import React from "react";
import { importMap } from "./admin/importMap";

type Args = {
  children: React.ReactNode;
};

const serverFunction: ServerFunctionClient = async function (args) {
  "use server";
  return handleServerFunctions({
    ...args,
    config,
    importMap,
  });
};

const Layout = async ({ children }: Args) => {
  try {
    return (
      <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>
        {children}
      </RootLayout>
    );
  } catch (err: unknown) {
    const error = err as Error;
    console.error("Payload RootLayout error:", error);
    return (
      <html lang="en">
        <body style={{ padding: "40px", fontFamily: "sans-serif", backgroundColor: "#0e0e10", color: "#f3f4f6" }}>
          <h1 style={{ color: "#ef4444" }}>Payload RootLayout Error</h1>
          <pre style={{ backgroundColor: "#1f2937", padding: "16px", borderRadius: "8px", overflow: "auto" }}>
            {error?.stack || error?.message || String(err)}
          </pre>
        </body>
      </html>
    );
  }
};

export default Layout;
