import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages at hirefound.com (custom domain, root basePath "").
 * Override with NEXT_PUBLIC_BASE_PATH="/hire-found" when deploying to project Pages.
 * No Next.js server, API routes, or middleware.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

function isFlagEnabled(value: string | undefined): boolean {
  if (!value) return false;
  const v = value.trim().toLowerCase();
  return v === "1" || v === "true" || v === "yes" || v === "on";
}

// Keep hidden routes (src/app/jobs/page.roles.tsx, src/app/yasmin/page.yasmin.tsx)
// in source control, and compile them only when their env flags are enabled.
const pageExtensions = ["tsx", "ts", "jsx", "js"];
if (isFlagEnabled(process.env.NEXT_PUBLIC_ENABLE_OPEN_ROLES)) {
  pageExtensions.unshift("roles.tsx");
}
if (isFlagEnabled(process.env.NEXT_PUBLIC_ENABLE_YASMIN_PAGE)) {
  pageExtensions.unshift("yasmin.tsx");
}

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  pageExtensions,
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
