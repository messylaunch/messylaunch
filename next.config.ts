import type { NextConfig } from "next";

// The first version of the public site had niche, case-study and funnel pages.
// They're gone; anyone holding an old link lands on the new front door.
// Temporary (307) on purpose, so a path can come back later with real content.
const RETIRED = ["/niches", "/niches/:path*", "/work", "/inside", "/go/:path*"];

const nextConfig: NextConfig = {
  images: {
    // Images generated with Higgsfield are served from this CDN.
    remotePatterns: [{ protocol: "https", hostname: "d8j0ntlcm91z4.cloudfront.net" }],
  },
  async redirects() {
    return [
      // One public address: the project's default Vercel address forwards to the
      // real domain. Only that exact host, so preview deploys keep working.
      {
        source: "/:path*",
        has: [{ type: "host" as const, value: "messylaunch\\.vercel\\.app" }],
        destination: "https://messylaunch.com/:path*",
        permanent: false,
      },
      ...RETIRED.map((source) => ({ source, destination: "/", permanent: false })),
    ];
  },
};

export default nextConfig;
