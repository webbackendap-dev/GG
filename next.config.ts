import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Gives `next dev` local copies of the Cloudflare bindings (R2 media bucket etc.).
initOpenNextCloudflareForDev();

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Admin uploads (reel previews, Halal Beats files) go through server actions; 40 MB + form overhead.
    serverActions: { bodySizeLimit: "41mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
