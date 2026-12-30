import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages at hirefound.com (custom domain, root basePath "").
 * Override with NEXT_PUBLIC_BASE_PATH="/hire-found" when deploying to project Pages.
 * No Next.js server, API routes, or middleware - see docs/platform-plan.md.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  assetPrefix: basePath || undefined,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    agentUpgrade: "security",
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
