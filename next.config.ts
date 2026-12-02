import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Allow LAN hosts to load Next.js HMR assets in development */
  allowedDevOrigins: ["172.16.0.24", "172.26.0.1", "localhost"],
  cacheComponents: true,
  partialPrefetching: true,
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
