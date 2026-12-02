import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // the dev server is opened as 127.0.0.1:3004; let HMR through for that host
  allowedDevOrigins: ["127.0.0.1"],
};

export default nextConfig;
