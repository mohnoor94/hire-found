/**
 * Greeting, daylight and celebration copy for Yasmin's Space.
 * Zero emojis, zero em dashes.
 */

export const CELEBRATION_TOASTS = {
  create: [
    "Beautifully done. Your new seat is live and welcoming candidates on /jobs.",
    "Out in the light. May the right person find this chair soon.",
    "Published with care. Another warm door is open on /jobs.",
    "All set and live. Thank you for putting another thoughtful role into the world.",
  ],
  activate: [
    "Welcome back to the live board. Open for thoughtful conversations again.",
    "Back on /jobs and shining softly for the right fit.",
    "Live again. Good things start with one clear seat.",
    "Ready for candidates whenever they knock.",
  ],
} as const;

export type CelebrationToastType = keyof typeof CELEBRATION_TOASTS;

export type TimeOfDay = "morning" | "afternoon" | "evening";

const SUNRISE = 5;
const SUNSET = 17;

/** The light in her room. `sun` runs from 0 at sunrise to 1 at sunset. */
export function getDaylight(date: Date): {
  time: TimeOfDay;
  greeting: string;
  sun: number;
} {
  const hour = date.getHours() + date.getMinutes() / 60;
  const time: TimeOfDay =
    hour < SUNRISE || hour >= SUNSET
      ? "evening"
      : hour < 12
        ? "morning"
        : "afternoon";
  return {
    time,
    greeting: `Good ${time}`,
    sun:
      time === "evening" ? 1 : (hour - SUNRISE) / (SUNSET - SUNRISE),
  };
}

export function truncateUserIdentifier(user: {
  displayName?: string | null;
  email?: string | null;
}): string {
  const identifier = user.displayName || user.email || "";
  if (identifier.length <= 30) return identifier;
  return identifier.substring(0, 30) + "…";
}

export function getCelebrationToast(
  type: CelebrationToastType,
  random = Math.random,
): string {
  const pool = CELEBRATION_TOASTS[type];
  const index = Math.floor(random() * pool.length);
  return pool[index]!;
}
