import type { MetadataRoute } from "next";
import { OPEN_ROLES_ENABLED } from "@/lib/flags";
import { HOME_MODIFIED, MAKING_DATES, MAKING_URL, SITE } from "@/lib/seo/structured-data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE}/`, lastModified: HOME_MODIFIED },
    ...(OPEN_ROLES_ENABLED ? [{ url: `${SITE}/jobs/` }] : []),
    { url: MAKING_URL, lastModified: MAKING_DATES.modified },
  ];
}
