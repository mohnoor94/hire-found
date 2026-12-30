import type { MetadataRoute } from "next";
import { OPEN_ROLES_ENABLED } from "@/lib/flags";
import { HOME_MODIFIED, MAKING_DATES, MAKING_URL, SITE } from "@/lib/seo/structured-data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE}/`,
      lastModified: HOME_MODIFIED,
      changeFrequency: "monthly",
      priority: 1.0,
      images: [
        `${SITE}/assets/og-hirefound-yasmin-blasi.jpg`,
        `${SITE}/assets/yasmin/portrait.webp`,
        `${SITE}/assets/room/tedx.webp`,
        `${SITE}/assets/room/panel.webp`,
        `${SITE}/assets/room/mamlaka.webp`,
        `${SITE}/assets/room/expo.webp`,
      ],
    },
    ...(OPEN_ROLES_ENABLED
      ? [
          {
            url: `${SITE}/jobs/`,
            changeFrequency: "weekly" as const,
            priority: 0.7,
            images: [`${SITE}/assets/og-roles.jpg`],
          },
        ]
      : []),
    {
      url: MAKING_URL,
      lastModified: MAKING_DATES.modified,
      changeFrequency: "monthly",
      priority: 0.8,
      images: [
        `${SITE}/assets/og-finding-the-seat.jpg`,
        `${SITE}/assets/making/stage.webp`,
        `${SITE}/assets/making/6-take-a-seat.webp`,
        `${SITE}/assets/making/noon-chair.webp`,
      ],
    },
  ];
}
