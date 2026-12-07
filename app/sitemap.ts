import type { MetadataRoute } from "next";

const SITE = "https://www.plainstatedigital.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "", priority: 1 },
    { path: "/services/ai-readiness", priority: 0.9 },
    { path: "/services/ai-business-intelligence", priority: 0.9 },
    { path: "/services/ai-agents", priority: 0.9 },
    { path: "/services/ai-automation", priority: 0.9 },
    { path: "/how-it-works", priority: 0.7 },
    { path: "/contact", priority: 0.8 },
    { path: "/privacy", priority: 0.3 },
  ];
  return pages.map((p) => ({
    url: SITE + p.path,
    changeFrequency: "monthly",
    priority: p.priority,
  }));
}
