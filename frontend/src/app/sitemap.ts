import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/"), changeFrequency: "monthly", priority: 1 },
    { url: absoluteUrl("/cadastro"), changeFrequency: "yearly", priority: 0.6 },
    { url: absoluteUrl("/entrar"), changeFrequency: "yearly", priority: 0.3 },
  ];
}
