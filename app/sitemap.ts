import type { MetadataRoute } from "next";

const SITE = "https://www.plainstatedigital.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "", priority: 1 },
    { path: "/services/data-cleanup", priority: 0.9 },
    { path: "/services/reporting-and-forecasting", priority: 0.9 },
    { path: "/services/back-office-support", priority: 0.9 },
    { path: "/services/workflow-automation", priority: 0.9 },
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
