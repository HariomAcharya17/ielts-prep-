import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages read the signed-in user from a cookie on every request, so they render
  // dynamically. Cache Components is left off to keep data loading simple.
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
