import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@payloadcms/storage-vercel-blob"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "fire-watch.co",
      },
    ],
    qualities: [100],
  },
};

export default withPayload(nextConfig);
