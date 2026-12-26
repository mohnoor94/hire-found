import { DEFAULTS } from "@/lib/jobs/types";

/** Her public talks and conversations, all on YouTube. */
export const VIDEOS = {
  tedx: { id: "J_LioE5yWlU", title: "No One Cares About You, TEDxZarqaUniversity" },
  malaf1: { id: "6hTNEl-XRMs", title: "Malaf podcast, episode 1: manager or employee" },
  malaf2: { id: "XKqXQu7iGoE", title: "Malaf podcast, episode 2: the generations" },
  iskandar: { id: "VKvVQRrDA5c", title: "Iskandar podcast: the curse of perfectionism" },
  degree: { id: "gn2shzqR1oQ", title: "Al Mamlaka TV: degrees and promotions" },
  professional: { id: "qibgOnAK3Ws", title: "Al Mamlaka TV: what being professional means" },
} as const;

export type Video = (typeof VIDEOS)[keyof typeof VIDEOS];

export const embed = ({ id }: Video) =>
  `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
export const poster = ({ id }: Video) =>
  `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;

export const LINKEDIN = "https://www.linkedin.com/in/yasminblasi";
export const INSTAGRAM = "https://www.instagram.com/hirefound";
export const EMAIL = `mailto:${DEFAULTS.email}`;

export function whatsApp(message = "Hi Yasmin! I found you through your website.") {
  return `https://wa.me/${DEFAULTS.whatsApp}?text=${encodeURIComponent(message)}`;
}
