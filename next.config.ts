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
    return RETIRED.map((source) => ({ source, destination: "/", permanent: false }));
  },
};

export default nextConfig;
