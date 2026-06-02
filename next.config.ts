import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  serverExternalPackages: ["bcryptjs"],
  allowedDevOrigins: ["192.168.10.31", "*.local", "localhost"],
};

export default nextConfig;
