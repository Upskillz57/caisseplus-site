import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/privacy", destination: "/confidentialite", permanent: true },
      { source: "/terms", destination: "/conditions", permanent: true },
      { source: "/cgu", destination: "/conditions", permanent: true },
      { source: "/data-deletion", destination: "/suppression-donnees", permanent: true },
    ];
  },
};

export default nextConfig;
