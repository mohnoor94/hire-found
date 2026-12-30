# Yasmin Blasi - Brand

## The idea: take a seat

Everything Yasmin does is an arrangement of chairs. A talk is rows, a workshop is a ring, an interview is two chairs facing each other. The site is one 3D room that rearranges as you scroll, and one bright chair, yours, stays in it from the first screen to the last.

1. **Take a seat.** Yasmin on stage in her white armchair, with rows in front. As you scroll, the camera comes up to her: "I have something to tell you."
2. **"No one cares about you."** The lights go down, and you watch her TEDx talk from your chair. They dim further when it plays. Then topics, the Malaf podcast and her interviews, where the visitor's chair pulls up beside the headline and sits at whichever video is playing.
3. **I train teams.** "Now we move the chairs." You've listened, now you try it. The rows become a ring.
4. **I find the right person.** "Two chairs, one honest talk." The room gets small. Hiring and HireFound, then one line with the number of open roles. The list itself lives on the open roles page, because the homepage is for people who hire her.
5. **Over ten years of working with people.** Same conversation, different chairs. About her.
6. **This one's yours.** You've seen every room. Picking a speaker, a workshop, a hire or a job sets out the room for it.
7. **"Comfortable? Let's talk."** The footer stands that chair on the bottom edge of the page, drawn flat, with her name on its back and HireFound on the label.

In a room that sells something, the headline says what she does, in the same words as the first screen. The chairs are the line under it, then one button.

Each part should hand over to the next. Nothing floats over the page: only the bar at the top follows you.

## No boxes

- Services, workshops and roles stand on one open floor. Each has a scene of chairs that shows what it is about: a place filled in a row, one chair on a stage, two facing chairs, a line in order. No card backgrounds and no icons.
- The floor stays calm and the chairs bring the colour, so the citron chair is always the brightest thing on it.
- The visitor's citron chair drops into its place last. A role carries the open chair itself, and when there are no roles every chair is taken.
- `npm run generate:chair` makes the pictures from the room's own model. Add a scene there and in `seats.tsx`.

## Motion

- The scene follows the scroll a moment behind, so wheel clicks never show. The camera keeps moving inside every room.
- Chairs move first, then the words arrive. Words leave before the room does.
- Any change starts from where the chairs are now. Nothing jumps.
- A room is already in its own colour when it comes into view.

`تفضّلوا` is what you say in Jordan when you offer someone a seat.

## Words

Words are set out like the chairs.

- "Take a seat." The last word sits lower than the others.
- What she talks about stands in rows, seen from the stage. The nearest is the largest. Picking a topic brings it to the front row, and the others step back. `ems` in `topics.tsx` is the measured width of each line, so measure it again when a line changes.
- "I find the right person." is two lines that face each other, like the two chairs under them.
- "Anyone can fill a seat." has the chair in place of the word. The picture's alt text says "seat".
- In the top bar the visitor's citron chair takes the place of an underline: it sits by her name, then under the link for the part of the page they are in. In the phone menu each link has its own chairs beside it.
- On a phone every line of text starts on the left edge. Centre text only on wide screens, and only where the chairs or rows are symmetrical around it.
- On wide screens the second column of text starts at the same place in every section: two equal columns.
- Headlines come up word by word with `<Words>`. Everything else fades in quietly.

## Buttons

- The main action is large, flat and citron on every background. No edges, shadows or 3D. On hover it turns white on dark sections and plum on light ones. Use `.btn`.
- A second choice beside it is a bold underlined `.link`. When it has to be a button, add `.btn-quiet`, the same button in blush.

## Look

- Colours live in `src/app/site.css`: plum, berry, apricot, blush, paper. Citron is kept for the visitor's chair and the main action.
- White is Yasmin's chair: on stage, at the front when someone asks for a speaker, and across from the visitor.
- One typeface, Familjen Grotesk, with Rubik for Arabic. Six sizes, `--t-room` to `--t-small` in `site.css`. Use one of them before adding another.
- The room is in `src/components/site/room/`: `layouts.ts` places the chairs, `scene.ts` draws them.
- With reduced motion the room changes without travel. Without WebGL her photo and flat colour stand in.
- The admin (`/yasmin`) keeps its own look.

## Voice

First person, short and warm. No em dashes. Never add an event, number or quote she has not given us.

## How the site was made

`/finding-the-seat/` tells the story of the site and credits its maker, Mohammad Noor Abu Khlaif. Noor means light, so a lamp moves along a row of chairs and each lit chair shows a real past version. It is written in his voice, not Yasmin's. Every date comes from the git history. Noor's own chair, near the end, is shaped like ن, the first letter of نور: a seat with a light above it (`src/components/making/noon-scene.ts`). From the front it must always read as the letter, so check it there first after any change. `npm run generate:making` makes the chairs and the share card.

## Search and AI tools

- Who Yasmin is, what HireFound is and who made the site: `src/lib/seo/structured-data.ts`. It connects bidirectionally to `https://bynoor.io/#person` and `https://bynoor.io/#website` (shared with `bynoor.io` and `areej.io`), so keep those `@id`s intact.
- `public/llms.txt` (short index), `public/llms-full.txt` (full knowledge base), `public/robots.txt` (explicit AI crawler allowlist), and `public/site.webmanifest` mirror the same verified facts. Change them together when a fact changes, and update the dates in `structured-data.ts`, which the sitemap uses.

## Social cards

They are photographs of the site. Start it, then run `npm run generate:og <url>`.

## Sources

- TEDx, "No One Cares About You": https://www.youtube.com/watch?v=J_LioE5yWlU
- Malaf podcast, co-host: https://www.youtube.com/watch?v=6hTNEl-XRMs and https://www.youtube.com/watch?v=XKqXQu7iGoE
- Iskandar podcast: https://www.youtube.com/watch?v=VKvVQRrDA5c
- Al Mamlaka TV: https://www.youtube.com/watch?v=qibgOnAK3Ws and https://www.youtube.com/watch?v=gn2shzqR1oQ
- E-NAS Studio, live on 29 December 2026 and then a recording: https://www.youtube.com/watch?v=oLgGZoHtVV0

## Waiting on Yasmin

- Approve the wording. Only the talk title is hers word for word.
- Confirm her years of experience. Her notes are unclear, so the site gives no number.
- Send testimonials and photos of a real workshop.
