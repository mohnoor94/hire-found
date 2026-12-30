import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { Reveal } from "@/components/making/reveal";
import { Versions } from "@/components/making/versions";
import { withBasePath } from "@/lib/base-path";
import { MAKING_DATES, MAKING_URL, makingJsonLd, NOOR } from "@/lib/seo/structured-data";
import "./making.css";

const title = `How hirefound.com was made, by ${NOOR.name}`;
const share = {
  title: "Finding the seat: how hirefound.com was made",
  description: "Six real versions of the site, from April 2026 to today, and the chair that was in the photo all along.",
};
const card = {
  url: "https://hirefound.com/assets/og-finding-the-seat.jpg",
  width: 1200,
  height: 630,
  alt: `Finding the seat: a lamp over the last chair in a row. How hirefound.com was made, by ${NOOR.name}`,
};

export const metadata: Metadata = {
  title,
  description: makingJsonLd.description,
  authors: [{ name: NOOR.name, url: NOOR.url }],
  alternates: { canonical: MAKING_URL },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  openGraph: {
    ...share,
    type: "article",
    url: MAKING_URL,
    siteName: "HireFound",
    locale: "en_US",
    images: [card],
    publishedTime: MAKING_DATES.published,
    modifiedTime: MAKING_DATES.modified,
    authors: [NOOR.url],
  },
  twitter: { card: "summary_large_image", ...share, images: [{ url: card.url, alt: card.alt }] },
};

const ROOMS = [
  {
    scene: "lecture",
    size: [900, 420],
    title: "A talk is rows",
    before: "For Yasmin’s ",
    link: { to: "/#speaking", label: "speaking" },
    after: ", everyone faces the stage, and the lights go down for her TEDx talk.",
  },
  {
    scene: "workshop",
    size: [900, 640],
    title: "A workshop is a ring",
    before: "For her ",
    link: { to: "/#training", label: "training" },
    after: ", the rows break up. Nobody hides at the back.",
  },
  {
    scene: "assessment",
    size: [900, 400],
    title: "An interview is two",
    before: "For ",
    link: { to: "/#hiring", label: "hiring" },
    after: ", two chairs face each other. That’s HireFound, her recruitment agency.",
  },
] as const;

const KIT = [
  {
    name: "Next.js and React",
    what: "Every page is written out as plain HTML, so search engines and AI tools can read it without running any code.",
  },
  {
    name: "Three.js",
    what: "Draws the room and every chair in it. The chairs on this page come from the same model.",
  },
  { name: "Cal.com", what: "Books a call with Yasmin without leaving the page." },
  { name: "GitHub Pages", what: "Serves hirefound.com as static files, with no server to look after." },
] as const;

/** The maker's chair: the footer's chair in lamplight, with his name on its back. */
function MakersChair() {
  return (
    <div className="making-lit" aria-hidden="true">
      <i />
      <svg viewBox="0 0 320 300">
        <rect x="32" width="256" height="420" rx="78" fill="#ffe7ab" />
        <text x="160" y="86">
          Mohammad
        </text>
        <text x="160" y="130">
          Noor
        </text>
        <rect x="70" y="250" width="180" height="130" fill="#c99f45" />
        <rect x="83" y="206" width="154" height="88" rx="28" fill="#fff3d2" />
        <rect y="150" width="84" height="280" rx="42" fill="#ecc866" />
        <rect x="236" y="150" width="84" height="280" rx="42" fill="#ecc866" />
      </svg>
    </div>
  );
}

export default function FindingTheSeatPage() {
  return (
    <div className="making">
      <JsonLd data={makingJsonLd} />
      <noscript>
        {/* Without the lamp, the versions are a plain list. */}
        <style>{`.making .reveal-on-scroll{opacity:1;transform:none}.making .making-row{display:none}.making .making-play,.making .making-versions,.making .making-versions li{display:block}.making .making-versions li{margin-top:2.5rem}.making .making-versions img{opacity:1}.making .making-versions p{visibility:visible;opacity:1;margin-top:.9rem}`}</style>
      </noscript>
      <Reveal>
        <article>
          <div className="making-hall">
            <Link className="making-home" href="/">
              hirefound.com
            </Link>
            <div className="making-play">
              <header>
                <h1>Finding the seat</h1>
                <p>
                  I’m {NOOR.name}. This is how I made hirefound.com for Yasmin Blasi, a speaker, trainer and
                  recruiter in Jordan. Move the light along the row.
                </p>
              </header>
              <Versions />
            </div>
          </div>

          <section className="making-photo">
            <div className="making-two">
              <h2 className="reveal-on-scroll">The chair was there all along</h2>
              <div className="reveal-on-scroll">
                <p>
                  I kept looking for an idea to put on top of Yasmin’s work. It was under her the whole time, in a
                  photo from the Digital Graduates Industry Meetup that I’d been using since October.
                </p>
                <p>
                  It was in the words, too. The first version had a small card about how she recruits. Eight months
                  later, that card is the site.
                </p>
              </div>
            </div>
            <figure className="reveal-on-scroll">
              <img
                src={withBasePath("/assets/making/stage.webp")}
                alt="Yasmin Blasi smiling in a white armchair on stage, wearing a headset microphone"
                width={1800}
                height={1012}
                loading="lazy"
                decoding="async"
              />
              <figcaption>Yasmin Blasi on a panel at the Digital Graduates Industry Meetup</figcaption>
            </figure>
            <p className="making-april reveal-on-scroll">April: “Matchmaking, Not Seat-Filling.”</p>
            <p className="making-now reveal-on-scroll">
              Take a <span>seat.</span>
            </p>
          </section>

          <section className="making-rooms">
            <div className="making-two">
              <h2 className="reveal-on-scroll">Everything she does is chairs</h2>
              <p className="reveal-on-scroll">
                Once I saw it, the site planned itself. It’s one 3D room that rearranges as you scroll, and one
                bright chair stays with you from the first screen to the last.
              </p>
            </div>
            <ul>
              {ROOMS.map(({ scene, size: [width, height], title: name, before, link, after }) => (
                <li key={scene} className="reveal-on-scroll">
                  <div className="making-seats" aria-hidden="true">
                    {[scene, `${scene}-yours`].map((file) => (
                      <img
                        key={file}
                        src={withBasePath(`/assets/yasmin/seats/${file}.webp`)}
                        alt=""
                        width={width}
                        height={height}
                        loading="lazy"
                        decoding="async"
                      />
                    ))}
                  </div>
                  <h3>{name}</h3>
                  <p>
                    {before}
                    <Link href={link.to}>{link.label}</Link>
                    {after}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="making-out making-two">
            <h2 className="reveal-on-scroll">Then I put things away</h2>
            <div className="reveal-on-scroll">
              <p>
                Dark mode lasted two hours and 41 minutes on October 10. A floating button that covered the text is
                gone, and so are the boxes around the services.
              </p>
              <p>
                I also built a version where the house lights come up at the start. I set it aside the same
                afternoon. The room was better when you could just walk in and sit down.
              </p>
            </div>
          </section>

          <section className="making-kit">
            <h2 className="reveal-on-scroll">What holds it up</h2>
            <dl>
              {KIT.map(({ name, what }) => (
                <div key={name} className="reveal-on-scroll">
                  <dt>{name}</dt>
                  <dd>{what}</dd>
                </div>
              ))}
            </dl>
          </section>

          <footer className="making-maker">
            <div>
              <h2 className="reveal-on-scroll">Made by {NOOR.name}</h2>
              <p className="reveal-on-scroll">
                Noor is Arabic for light. Yasmin has the chair, and I pointed the light at it: the design, the words
                and the code. I’m a software engineer in Amman, and I speak and teach in Arabic and English.
              </p>
              <ul className="reveal-on-scroll">
                <li>
                  <a href={NOOR.url}>See my work at bynoor.io</a>
                </li>
                <li>
                  <a href="https://areej.io/noise-to-signal">Read how I made areej.io</a>
                </li>
                <li>
                  <a href={NOOR.linkedIn}>Find me on LinkedIn</a>
                </li>
                <li>
                  <a href={NOOR.instagram}>Follow @bynoor.io on Instagram</a>
                </li>
                <li>
                  <Link href="/">Take a seat at hirefound.com</Link>
                </li>
              </ul>
            </div>
            <MakersChair />
          </footer>
        </article>
      </Reveal>
    </div>
  );
}
