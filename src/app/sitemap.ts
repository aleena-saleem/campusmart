import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "/", "/products", "/vendors", "/categories",
    "/help", "/login", "/register",
  ];

  return staticRoutes.map(route => ({
    url:             `${BASE}${route}`,
    lastModified:    new Date(),
    changeFrequency: route === "/" ? "daily" : "weekly",
    priority:        route === "/" ? 1 : 0.8,
  }));
}
