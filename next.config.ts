import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Everything is free now, so the old shop address points at the free pages.
  async redirects() {
    return [{ source: "/shop", destination: "/freebies", permanent: true }];
  },

  /**
   * A file under /files is something somebody asked to download, so the response
   * says so and the browser saves it. Without this, a phone opens a PDF in its
   * viewer first and the visitor has to find a second button to keep the file.
   * The previews under /previews are shown, not taken, so they are left alone.
   */
  async headers() {
    return [
      {
        source: "/files/:path*",
        headers: [{ key: "Content-Disposition", value: "attachment" }],
      },
    ];
  },
};

export default nextConfig;
