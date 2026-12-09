import type { NextConfig } from "next";

// Static export for GitHub Pages (no server). Cache Components are not supported with export.
const nextConfig: NextConfig = {
  output: "export",
  // Lets a second local dev server run beside the first without sharing build output.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Served from the mbsventures.in root; set a base path only for a /<repo> project-page URL.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  images: { unoptimized: true },
  // Hide the floating Next.js dev-tools badge.
  devIndicators: false,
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
