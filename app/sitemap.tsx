import type { MetadataRoute } from "next";
import { COMPANY_METADATA, SITE_CONFIG } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = COMPANY_METADATA.url.replace(/\/$/, "");
  const lastModified = new Date();

  // Finnish is the default locale (no prefix), English lives under /en.
  // Each page lists both language versions so search engines pair them.
  const pages: { fi: string; en: string; priority: number }[] = [
    { fi: baseUrl, en: `${baseUrl}/en`, priority: 1 },
    ...Object.values(SITE_CONFIG.i18n.routes).map((route) => ({
      fi: `${baseUrl}/${route.fi}`,
      en: `${baseUrl}/en/${route.en}`,
      priority: 0.8,
    })),
  ];

  const entries: MetadataRoute.Sitemap = pages.flatMap(({ fi, en, priority }) =>
    [fi, en].map((url) => ({
      url,
      lastModified,
      changeFrequency: "monthly" as const,
      priority,
      alternates: { languages: { fi, en, "x-default": fi } },
    })),
  );

  // Entity maps: the site's facts with source quotes (EntityMap v1.0)
  const entityMapEntries: MetadataRoute.Sitemap = ["/entitymap.html", "/entitymap-en.html"].map(
    (path) => ({
      url: `${baseUrl}${path}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    }),
  );

  return [...entries, ...entityMapEntries];
}
