import type { NextConfig } from "next";
const config: NextConfig = {
  output: "export",
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: { unoptimized: true },
  trailingSlash: true,
};
export default config;
