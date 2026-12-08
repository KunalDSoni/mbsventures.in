import type { NextConfig } from "next";

// Static export for GitHub Pages (no server). Cache Components are not supported with export.
const nextConfig: NextConfig = {
  output: "export",
  // Project pages are served from /<repo>; set in the deploy workflow.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  images: { unoptimized: true },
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
