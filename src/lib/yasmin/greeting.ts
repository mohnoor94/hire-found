/**
 * Greeting and encouragement helpers for Yasmin's Space.
 * Grounded in Yasmin Blasi's real world: building HireFound, honest conversations,
 * TEDx and workshop stages, Amman and the Gulf, coffee breaks, and carrying
 * founder days with grace. Zero emojis, zero em dashes.
 */

export type EncouragementMood = "keep-going" | "your-gift" | "take-a-breath";

export const ENCOURAGEMENT_MOODS: Array<{
  id: EncouragementMood;
  label: string;
  description: string;
}> = [
  {
    id: "keep-going",
    label: "Keep going",
    description: "Warm words for steady momentum on busy founder days.",
  },
  {
    id: "your-gift",
    label: "Your gift",
    description: "Reminders of what only you bring to every room and search.",
  },
  {
    id: "take-a-breath",
    label: "Take a breath",
    description: "Gentle permission to slow down, sip your coffee, and reset.",
  },
];

export const GREETING_TEMPLATES: Array<(name: string) => string> = [
  (name) => `So lovely to see you, ${name}.`,
  (name) => `Keep going, ${name}. You are doing something truly special.`,
  (name) => `You are doing wonderfully, ${name}.`,
  (name) => `Welcome home to your calm corner, ${name}.`,
  (name) => `One honest conversation at a time, ${name}.`,
  (name) => `You built something genuinely warm here, ${name}.`,
  (name) => `Your care makes every room feel lighter, ${name}.`,
  (name) => `Take a soft breath and begin gently, ${name}.`,
  (name) => `Good things are quietly growing here, ${name}.`,
  (name) => `Warm heart, steady steps, ${name}.`,
];

export const SUBTITLES = [
  "A simple, warm home to look after your open roles and keep moving gently forward.",
  "Every thoughtful listing you shape brings the right person closer to a chapter they will love.",
  "No rush and no noise here. Just honest roles, real conversations, and room to breathe.",
  "You make hiring feel deeply human across Jordan and the Gulf.",
  "Check on your open seats whenever you like, and pick up wherever feels lightest.",
  "Whether today feels full or quiet, you are showing up with so much grace.",
  "Clear briefs, kind communication, and steady trust: that is the HireFound way.",
  "Tuck a seat backstage when you need quiet, or welcome it forward when the timing feels right.",
] as const;

export const ENCOURAGEMENT_NOTES: Record<EncouragementMood, readonly string[]> = {
  "keep-going": [
    "Keep going, Yasmin. Every quiet day of planting seeds turns into the conversations that change someone's year.",
    "You do not have to carry the whole week before noon. One honest call, one clear brief, one kind reply is plenty.",
    "Building a boutique agency on trust takes patience, and yours is paying off in ways you cannot even see yet.",
    "When a search feels slow, remember that waiting for the right person is what protects your name and your heart.",
    "Some days are for big leaps, and some days are simply for keeping the light warm. Both count.",
    "The founders who come back to you do it because you tell them the truth kindly. Stay true to that.",
    "A single thoughtful introduction this week might become a career story someone tells for ten years.",
    "Progress is not always loud. Sometimes it looks like refining a draft, sending a warm reply, and trusting your timing.",
    "You have already walked through hard hiring weeks and made them look graceful. Today is no different.",
    "Keep your standards warm and your boundaries clear. The right clients always feel the difference.",
  ],
  "your-gift": [
    "Anyone can forward a stack of CVs. You notice the person behind the page and the heart behind the team.",
    "People leave conversations with you feeling seen, respected, and a little braver about their next chapter.",
    "Whether on a TEDx stage, inside a workshop circle, or across from one candidate, listening is your real superpower.",
    "Direct founder care is rare in recruitment. That personal honesty is the exact reason HireFound stands apart.",
    "Your instinct for fit comes from years of paying close attention. Trust that quiet sense when something clicks.",
    "Writing roles warmly in English and Arabic makes more people across Amman and the Gulf feel welcome to knock.",
    "You make rooms about work feel more human, more practical, and far less intimidating.",
    "The care you put into a first paragraph saves everyone tired rounds of interviews and builds trust from hello.",
    "Candidates remember how kindly you spoke to them long after a role closes. That warmth stays.",
    "You do not just fill seats. You bring good people and growing teams together so both can thrive.",
  ],
  "take-a-breath": [
    "Pause for a warm sip of coffee before the next message. The work will wait two quiet minutes for you.",
    "Soften your shoulders and take one slow breath. You are allowed to build something meaningful at a human pace.",
    "A calm desk makes clearer decisions. Tuck finished or paused roles backstage so your mind has open air.",
    "You give so much care to other people every day. Save a gentle piece of that kindness for yourself.",
    "Not every message is an emergency. Protect your quiet hours for the conversations that truly matter.",
    "If today feels scattered, pick one small thing that matters, finish it warmly, and call that a lovely win.",
    "Rest is part of the craft. Stepping away for an hour often brings the clearest answer of the whole week.",
    "You never have to prove your dedication through exhaustion. Consistency and warmth carry you much further.",
    "Close the tabs you do not need, take a deep breath, and give yourself credit for how far HireFound has come.",
    "Even on quiet days, your work matters. Let the stillness refill you before the next busy season arrives.",
  ],
};

export const DAILY_AFFIRMATIONS: readonly string[] = [
  ...ENCOURAGEMENT_NOTES["keep-going"],
  ...ENCOURAGEMENT_NOTES["your-gift"],
  ...ENCOURAGEMENT_NOTES["take-a-breath"],
];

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
      (name) => `Warm coffee and a gentle start, ${name}.`,
      (name) => `Soft morning light, ${name}.`,
    );
  } else if (hour >= 12 && hour <= 16) {
    greetings.push(
      (name) => `Good afternoon, ${name}.`,
      (name) => `You are doing wonderfully, ${name}.`,
      (name) => `Keep going, ${name}. You have got this.`,
    );
  } else {
    greetings.push(
      (name) => `Good evening, ${name}. You showed up well today.`,
      (name) => `Soft evening calm for you, ${name}.`,
      (name) => `Winding down gently, ${name}.`,
    );
  }

  switch (day) {
    case 0:
      greetings.push((name) => `Gentle Sunday start, ${name}.`);
      break;
    case 1:
      greetings.push((name) => `Steady Monday ahead, ${name}.`);
      break;
    case 4:
      greetings.push((name) => `Almost at the weekend, ${name}.`);
      break;
    case 5:
      greetings.push((name) => `Peaceful Friday corner, ${name}.`);
      break;
    case 6:
      greetings.push((name) => `Soft Saturday check-in, ${name}.`);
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

function getAffirmationPool(mood?: EncouragementMood): readonly string[] {
  if (mood) {
    return ENCOURAGEMENT_NOTES[mood];
  }
  return DAILY_AFFIRMATIONS;
}

export function pickAffirmation(
  random = Math.random,
  mood?: EncouragementMood,
): string {
  const pool = getAffirmationPool(mood);
  const index = Math.floor(random() * pool.length);
  return pool[index]!;
}

export function pickNextAffirmation(
  current: string,
  mood?: EncouragementMood,
  random = Math.random,
): string {
  const pool = getAffirmationPool(mood);
  if (pool.length <= 1) {
    return pool[0] ?? current;
  }
  const candidates = pool.filter((note) => note !== current);
  const nextPool = candidates.length > 0 ? candidates : pool;
  const index = Math.floor(random() * nextPool.length);
  return nextPool[index]!;
}

export function getDailyFeaturedAffirmation(
  date: Date = new Date(),
  mood: EncouragementMood = "keep-going",
): string {
  const pool = getAffirmationPool(mood);
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diffMs = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.max(0, Math.floor(diffMs / 86_400_000));
  return pool[dayOfYear % pool.length]!;
}

export function getCelebrationToast(
  type: CelebrationToastType,
  random = Math.random,
): string {
  const pool = CELEBRATION_TOASTS[type];
  const index = Math.floor(random() * pool.length);
  return pool[index]!;
}
