import type { MetadataRoute } from "next";
import { SITE_URL } from "@/components/site/seo";

const ROUTES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/servicos", priority: 0.9, changeFrequency: "weekly" },
  { path: "/galeria", priority: 0.7, changeFrequency: "weekly" },
  { path: "/espaco", priority: 0.6, changeFrequency: "monthly" },
  { path: "/sobre", priority: 0.6, changeFrequency: "monthly" },
  { path: "/contato", priority: 0.7, changeFrequency: "monthly" },
  { path: "/privacidade", priority: 0.3, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((r) => ({
    url: `${SITE_URL}${r.path === "/" ? "" : r.path}`,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
