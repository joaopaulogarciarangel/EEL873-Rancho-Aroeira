import type { NextConfig } from "next";

const basePath = "/EEL873-Rancho-Aroeira/prototipo";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
