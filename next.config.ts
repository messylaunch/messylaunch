import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Sketch illustrations made with Higgsfield (see lib/content.ts → ART)
    remotePatterns: [{ protocol: "https", hostname: "d8j0ntlcm91z4.cloudfront.net" }],
  },
  async redirects() {
    // Old niche URLs from the first version of the site
    return [
      { source: "/niches/barbershops", destination: "/niches/barbers-beauty", permanent: true },
      { source: "/niches/nails-beauty", destination: "/niches/barbers-beauty", permanent: true },
    ];
  },
};

export default nextConfig;
