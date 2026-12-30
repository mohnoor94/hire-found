# HireFound

Live site: [hirefound.com](https://hirefound.com)

The website for Yasmin Blasi: TEDx speaker, workshop trainer, and founder of HireFound, a boutique executive search and recruitment practice based in Jordan and serving the Gulf.

The public site is built around a single idea: *take a seat*. One interactive 3D room rearranges its chairs as you scroll through speaking, training, hiring, her story, and booking a call.

## Tech Stack

- **Framework:** Next.js 16 (App Router, static export with `output: "export"`)
- **UI:** React 19, TypeScript, Tailwind CSS v4, Radix UI / shadcn primitives
- **3D scene:** Three.js for the interactive chair room
- **Jobs & Admin (feature-flagged):** Firebase Auth, Cloud Firestore (client SDK only), and Tiptap rich text editing
- **Testing & Quality:** Vitest, jsdom, fast-check, ESLint
- **Hosting:** GitHub Pages with custom domain `hirefound.com`

## Routes & Feature Flags

The live production build ships only the homepage and 404 page. The open roles board and Yasmin's admin studio remain in the repo behind build-time flags:

| Route | Purpose | Env Flag | Production |
| --- | --- | --- | --- |
| `/` | Public homepage (3D room, TEDx talk & media, training, hiring, about, booking modal) | Always on | Live |
| `/jobs/` | Open roles board loaded client-side from Firestore (`?id=<slug>` for detail view) | `NEXT_PUBLIC_ENABLE_OPEN_ROLES=1` | Hidden |
| `/yasmin/` | Yasmin's private studio for creating, editing, and managing roles | `NEXT_PUBLIC_ENABLE_YASMIN_PAGE=1` | Hidden |

Other build-time configuration:

- `NEXT_PUBLIC_BASE_PATH`: Defaults to `""` for the custom domain `hirefound.com`. Set to `"/hire-found"` when deploying to GitHub project Pages.
- After `next build`, the `postbuild` script (`scripts/prune-hidden-routes.mjs`) deletes `out/jobs` and `out/yasmin` whenever their flags are not enabled, keeping them out of the deployed artifact.

## Project Structure

```text
src/
  app/                 App Router routes (/ , /jobs, /yasmin, 404) and stylesheets
  components/
    site/              Public homepage sections, navigation, footer, Cal.com dialog, 3D room
    jobs/              Open roles list, detail view, seat map, and empty/error states
    yasmin/            Admin studio auth, dashboard, job editor, and Tiptap integration
    ui/                Shared UI primitives (button, dialog, switch)
    illustrations/     Booking dialog phone illustration and shared SVG props type
  hooks/               Admin auth, focus revalidation, and scroll reveal hooks
  lib/                 Firebase init, flags, base path, job domain logic, and Yasmin helpers
public/
  CNAME                Custom domain record for GitHub Pages (hirefound.com)
  assets/              Logos, OG preview images, room photos, portraits, and rendered seat scenes
scripts/
  generate-chair.mjs   Renders chair WebP scenes from the Three.js model
  generate-og.mjs      Renders Open Graph share cards (og-home.jpg, og-roles.jpg) via Puppeteer
  og/                  Source portrait asset (yasmin.webp) used by generate-og.mjs
  prune-hidden-routes.mjs  Removes disabled routes from out/ during postbuild
docs/
  brand.md             Visual concept, chair metaphor, motion, and voice guide
PRODUCT.md             Product context, audience, and constraints
firestore.rules        Cloud Firestore security rules for the jobs collection
```

## Local Development

Install dependencies and start the dev server:

```bash
npm ci
npm run dev
```

To preview the hidden routes locally:

```bash
NEXT_PUBLIC_ENABLE_OPEN_ROLES=1 NEXT_PUBLIC_ENABLE_YASMIN_PAGE=1 npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the static export into `out/` and prune disabled routes |
| `npm run start` | Serve the Next.js app locally |
| `npm run lint` | Run ESLint across the repo |
| `npm test` | Run the Vitest test suite once |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run generate:chair` | Re-render `public/assets/yasmin/chair-turn.webp` and `seats/*.webp` via Puppeteer and Three.js |
| `npm run generate:og` | Render `public/assets/og-home.jpg` and `og-roles.jpg` via Puppeteer using `scripts/og/yasmin.webp` and `public/assets/yasmin/chair.webp` (no dev server required) |
| `npm run firebase:deploy-rules` | Deploy `firestore.rules` to Firebase |

## Deployment

- **Production:** Pushes to `main` trigger [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which runs `npm test`, builds the static export with `NEXT_PUBLIC_ENABLE_OPEN_ROLES=0` and `NEXT_PUBLIC_ENABLE_YASMIN_PAGE=0`, verifies `out/` (including `out/CNAME` = `hirefound.com` and absence of hidden routes), and deploys to GitHub Pages.
- **CI:** Pushes and pull requests targeting `main` trigger [`.github/workflows/ci.yml`](.github/workflows/ci.yml) to run lint, tests, and a static export build check.

## Docs & Writing Rules

- [`docs/brand.md`](docs/brand.md): Brand concept, chair layout metaphors, motion principles, and copy tone.
- [`PRODUCT.md`](PRODUCT.md): Audience, positioning, and site constraints.
- [`AGENTS.md`](AGENTS.md): Repository rules, including the Next.js agent notes and the typography rule: do not use em dashes in copy, UI text, docs, or code comments.

## Made By

`hirefound.com` was designed, written, and built by **[Mohammad Noor Abu Khlaif](https://bynoor.io/)**, a software engineer in Amman, Jordan who speaks and teaches in Arabic and English.

- Website: [bynoor.io](https://bynoor.io/)
- LinkedIn: [linkedin.com/in/mohnoor94](https://www.linkedin.com/in/mohnoor94)
- Instagram: [@bynoor.io](https://www.instagram.com/bynoor.io)
