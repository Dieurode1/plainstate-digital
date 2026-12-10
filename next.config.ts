import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  async redirects() {
    return [
      { source: "/services/ai-readiness", destination: "/services/data-cleanup", permanent: true },
      { source: "/services/ai-business-intelligence", destination: "/services/reporting-and-forecasting", permanent: true },
      { source: "/services/ai-agents", destination: "/services/back-office-support", permanent: true },
      { source: "/services/ai-automation", destination: "/services/workflow-automation", permanent: true },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
