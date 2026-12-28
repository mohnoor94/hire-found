/**
 * Greeting and craft copy helpers for Yasmin's Space.
 * Grounded in Yasmin Blasi's real world: speaking, workshops, honest interviews,
 * Jordan and the Gulf. No emojis, no em dashes, no generic fluff.
 */

export const GREETING_TEMPLATES: Array<(name: string) => string> = [
  (name) => `Good to see you, ${name}.`,
  (name) => `The room is set, ${name}.`,
  (name) => `Ready when you are, ${name}.`,
  (name) => `Your chairs are waiting, ${name}.`,
  (name) => `Quiet corner open, ${name}.`,
  (name) => `Welcome in, ${name}.`,
  (name) => `Your board is live, ${name}.`,
  (name) => `Take your chair, ${name}.`,
  (name) => `Calm day on the desk, ${name}.`,
  (name) => `One honest talk at a time, ${name}.`,
];

export const SUBTITLES = [
  "Arrange the chairs on /jobs, review drafts, and publish directly.",
  "Every role on this desk goes straight to candidates in Jordan and the Gulf.",
  "Two chairs and one honest talk. Everything starts from this floor.",
  "Move a seat backstage when you need quiet, or pull it forward when it is ready.",
  "Clear briefs bring better conversations before the first interview even starts.",
  "A calm place to shape open roles without noise or spreadsheets.",
  "Put out the seat you want filled, and let the right person find it.",
  "Your public board updates the moment you switch a chair into the room.",
] as const;

export const DAILY_AFFIRMATIONS = [
  "One thoughtful introduction beats fifty forwarded CVs every single time.",
  "The best hiring starts with understanding the person behind the CV and the team behind the role.",
  "Anyone can fill a seat. Finding the right person takes patience and an honest conversation.",
  "Good rooms feel unhurried. Protect your calendar for the roles that truly need a call.",
  "Clear expectations in the first paragraph save everyone three rounds of interviews.",
  "Candidates remember how clearly you spoke to them long after the role closes.",
  "When the brief is honest, the shortlist practically writes itself.",
  "From a stage to a workshop ring to two facing chairs, every format begins with listening.",
  "Keep the board small and sharp. A live seat is a real promise to whoever clicks it.",
  "Arabic and English together make a seat feel genuinely open across Amman and the Gulf.",
  "Confidential searches do not need loud listings. A clean email door keeps the talk private.",
  "Take a minute to read a draft out loud as if you were the person sitting across from you.",
  "Direct founder access is rare in recruitment. That is the whole reason people trust HireFound.",
  "When you move a closed role backstage, the remaining seats get the attention they deserve.",
] as const;

export const CELEBRATION_TOASTS = {
  create: [
    "Seat published. It is now live on /jobs.",
    "The new chair is out in the room.",
    "Published and open for candidates.",
    "Live on the Seating Room board.",
  ],
  activate: [
    "Back in the room on /jobs.",
    "Chair moved into the lit floor.",
    "Open for candidates again.",
    "Seat is now live.",
  ],
} as const;

export type CelebrationToastType = keyof typeof CELEBRATION_TOASTS;

export function formatAtelierDate(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    }).format(date);
  } catch {
    return "Today";
  }
}

export function extractFirstName(
  displayName: string | null | undefined,
): string {
  if (!displayName || !displayName.trim()) return "Yasmin";
  return displayName.trim().split(" ")[0]!;
}

export function splitTrailingEmoji(str: string): {
  text: string;
  emoji: string;
} {
  const emojiRegex =
    /(\s*(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{200D}\u{20E3}\u{E0020}-\u{E007F}]+\s*)*)$/u;
  const match = str.match(emojiRegex);
  if (match && match[0].trim()) {
    const emoji = match[0].trimStart();
    const text = str.slice(0, str.length - match[0].length);
    return { text: text.trimEnd(), emoji };
  }
  return { text: str, emoji: "" };
}

export type SanctuaryMood = "morning" | "afternoon" | "evening";

export function getTimeOfDayMood(date: Date = new Date()): {
  mood: SanctuaryMood;
  label: string;
} {
  const hour = date.getHours();
  if (hour >= 5 && hour <= 11) {
    return { mood: "morning", label: "Morning light" };
  }
  if (hour >= 12 && hour <= 16) {
    return { mood: "afternoon", label: "Afternoon glow" };
  }
  return { mood: "evening", label: "Evening calm" };
}

export function getGreeting(hour: number): string {
  if (hour >= 5 && hour <= 11) return "Good morning";
  if (hour >= 12 && hour <= 16) return "Good afternoon";
  return "Good evening";
}

export function getArabicGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour <= 11) return "صباح الخير يا ياسمين";
  if (hour >= 12 && hour <= 16) return "يعطيكِ العافية يا ياسمين";
  return "مساء الخير يا ياسمين";
}

export function truncateUserIdentifier(user: {
  displayName?: string | null;
  email?: string | null;
}): string {
  const identifier = user.displayName || user.email || "";
  if (identifier.length <= 30) return identifier;
  return identifier.substring(0, 30) + "…";
}

export function getContextualGreetings(
  date: Date = new Date(),
): Array<(name: string) => string> {
  const hour = date.getHours();
  const day = date.getDay();
  const greetings: Array<(name: string) => string> = [];

  if (hour >= 5 && hour <= 11) {
    greetings.push(
      (name) => `Good morning, ${name}.`,
      (name) => `Morning light on the floor, ${name}.`,
      (name) => `Fresh chairs for the day, ${name}.`,
    );
  } else if (hour >= 12 && hour <= 16) {
    greetings.push(
      (name) => `Good afternoon, ${name}.`,
      (name) => `Quiet afternoon on the desk, ${name}.`,
      (name) => `Midday check-in, ${name}.`,
    );
  } else {
    greetings.push(
      (name) => `Good evening, ${name}.`,
      (name) => `Evening calm in the room, ${name}.`,
      (name) => `Late check-in, ${name}.`,
    );
  }

  switch (day) {
    case 0:
      greetings.push((name) => `Easy Sunday start, ${name}.`);
      break;
    case 1:
      greetings.push((name) => `Fresh week ahead, ${name}.`);
      break;
    case 4:
      greetings.push((name) => `Rounding out the week, ${name}.`);
      break;
    case 5:
      greetings.push((name) => `Quiet Friday desk, ${name}.`);
      break;
    case 6:
      greetings.push((name) => `Weekend room check, ${name}.`);
      break;
    default:
      break;
  }

  return greetings;
}

export function pickGreeting(
  displayName: string | null | undefined,
  random = Math.random,
  date = new Date(),
): {
  greeting: string;
  subtitle: string;
  subtitleText: string;
  subtitleEmoji: string;
} {
  const firstName = extractFirstName(displayName);
  const contextual = getContextualGreetings(date);
  const useContextual = random() < 0.65;
  const pool =
    useContextual && contextual.length > 0
      ? contextual
      : [...contextual, ...GREETING_TEMPLATES];

  const template = pool[Math.floor(random() * pool.length)]!;
  const greeting = template(firstName);
  const subtitle = SUBTITLES[Math.floor(random() * SUBTITLES.length)]!;
  const { text: subtitleText, emoji: subtitleEmoji } =
    splitTrailingEmoji(subtitle);
  return { greeting, subtitle, subtitleText, subtitleEmoji };
}

export function pickAffirmation(random = Math.random): string {
  const index = Math.floor(random() * DAILY_AFFIRMATIONS.length);
  return DAILY_AFFIRMATIONS[index]!;
}

export function getCelebrationToast(
  type: CelebrationToastType,
  random = Math.random,
): string {
  const pool = CELEBRATION_TOASTS[type];
  const index = Math.floor(random() * pool.length);
  return pool[index]!;
}
