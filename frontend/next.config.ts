import type { NextConfig } from "next";

const APP_NAME = "Academia";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.*.*"],
  env: { APP_NAME },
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
