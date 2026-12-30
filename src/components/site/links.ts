import { DEFAULTS } from "@/lib/jobs/types";

/** Her public talks and conversations, all on YouTube. */
export const VIDEOS = {
  tedx: { id: "J_LioE5yWlU", title: "No One Cares About You, TEDxZarqaUniversity" },
  malaf1: { id: "6hTNEl-XRMs", title: "Malaf podcast, episode 1: manager or employee" },
  malaf2: { id: "XKqXQu7iGoE", title: "Malaf podcast, episode 2: the generations" },
  hiring: { id: "UXsGWJiSX6o", title: "Donya Ya Donya, Roya TV: what decides a hiring decision" },
  degree: { id: "gn2shzqR1oQ", title: "Al Mamlaka TV: degrees and promotions" },
  professional: { id: "qibgOnAK3Ws", title: "Al Mamlaka TV: what being professional means" },
  brand: { id: "oLgGZoHtVV0", title: "E-NAS Studio: turning experience into a personal brand" },
} as const;

export type Video = (typeof VIDEOS)[keyof typeof VIDEOS];

/** Where a video lives, for anyone who wants to share it or see the rest. */
export const onYouTube = (video: Video) => `https://www.youtube.com/watch?v=${video.id}`;
export const MALAF = "https://www.youtube.com/@MalafPodcast";

export const LINKEDIN = "https://www.linkedin.com/in/yasminblasi";
export const INSTAGRAM = "https://www.instagram.com/hirefound";
export const EMAIL = `mailto:${DEFAULTS.email}`;

export function whatsApp(message = "Hi Yasmin! I found you through your website.") {
  return `https://wa.me/${DEFAULTS.whatsApp}?text=${encodeURIComponent(message)}`;
}
