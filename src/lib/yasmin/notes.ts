/**
 * The encouraging line under Yasmin's greeting. One for each day, and another
 * whenever she asks. Written for her, about the work: never state something
 * about her that we do not know, and never invent praise from other people.
 */
export const NOTES: readonly string[] = [
  "Keep going. One honest conversation is enough for today.",
  "If it's not a yes yet, it can be a not yet.",
  "Not every message is an emergency. Coffee first.",
  "One good introduction can change someone's whole year.",
  "You don't have to carry the whole week before noon.",
  "Someone out there is hoping for exactly the role you're about to post.",
  "When a search feels slow, remember: you want the right person, not the first one.",
  "Pick one small thing, finish it, and call it a win.",
  "Behind every open role is someone's fresh start.",
  "Trust that quiet feeling when someone is right for the job.",
  "Quiet days count too.",
  "Anyone can forward a stack of CVs. You look for the person.",
  "Somebody will tell their family good news because of a call you make.",
  "Your pace is a good pace.",
  "A kind no is still a kindness. Send it and move on.",
  "The right person is worth one more week.",
  "Ask the question you're curious about. That's where the real answer is.",
  "You're allowed to close the laptop at a normal hour.",
  "Some days are for big steps. Some are for one good reply.",
  "A nervous candidate only needs one warm hello.",
  "Keep your standards high and your emails short.",
  "Take a breath. The good ones are worth the wait.",
  "Every great team started with one person saying yes.",
  "Say it simply. The right people will understand.",
  "You don't need a perfect day. You need a good next hour.",
  "The best interviews feel like a conversation. You know how to have one.",
  "You don't fill seats. You find the people who belong in them.",
  "Leave some room in the day for a good surprise.",
  "There's no such thing as a small role to the person who needs it.",
  "A clear role is half the search.",
  "Your name is on this. Be proud of that.",
  "One more call, then something sweet.",
  "You can care a lot and still say no.",
  "Let the unread messages wait. This one's for you: well done.",
  "Somewhere, a team is about to get much better.",
  "You already know which one matters most today. Start there.",
  "Good people remember how they were treated. That's your edge.",
  "It's fine to start slowly. Starting is the part that counts.",
  "A long shortlist isn't the goal. One right name is.",
  "Drink some water. Then go and change someone's career.",
  "You make room for people. Make a little for yourself too.",
  "The search that tests you is often the one you're proudest of.",
  "Today only needs you to show up as you are.",
  "Give people a real answer. They'll remember it.",
  "Be patient with yourself today.",
];

export function noteOfTheDay(date: Date): number {
  const day = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
  return day % NOTES.length;
}
