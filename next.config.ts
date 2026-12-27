import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Everything is free now, so the old shop address points at the free pages.
  async redirects() {
    return [{ source: "/shop", destination: "/freebies", permanent: true }];
  },
};

export default nextConfig;
