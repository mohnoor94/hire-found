"use client";

import { withBasePath } from "@/lib/base-path";
import { Seats } from "@/components/site/seats";
import { Words } from "@/components/site/words";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { BookButton } from "./book-button";

const GROUPS = [
  {
    who: "For companies",
    scene: "workshop",
    learn: [
      "Recruitment and talent acquisition",
      "Competency-based interviewing",
      "Candidate assessment and selection",
      "Managing across generations, Gen Z included",
      "Workplace communication and feedback",
      "Personal branding",
    ],
  },
  {
    who: "For universities",
    scene: "lecture",
    learn: [
      "Career readiness and employability",
      "CV writing and LinkedIn",
      "Interview skills",
      "Personal branding",
      "From university to the workplace",
    ],
  },
] as const;

export function Training() {
  const ref = useScrollReveal<HTMLElement>({ staggerMs: 60 });

  return (
    <>
      <section data-act="ring" data-tone="light" className="act circle">
        <span id="training" className="act-mark" />
        <div className="act-hold">
          <h2>
            <span><Words>I train teams.</Words></span>
          </h2>
          <p className="lead">
            Now we move the chairs. In my workshops everyone takes part, and
            nobody hides in the back row.
          </p>
          <div className="actions">
            <BookButton id="training-room-book">Plan a workshop</BookButton>
            <a className="link" href="#topics">
              See the topics
            </a>
          </div>
        </div>
      </section>

      <section id="topics" ref={ref} data-tone="light" className="solid sheet practise">
        <figure className="practise-photo reveal-on-scroll">
          <img
            src={withBasePath("/assets/yasmin/portrait.webp")}
            alt="Yasmin Blasi in a black blazer, looking straight at the camera"
            width={1020}
            height={1440}
            loading="lazy"
            decoding="async"
          />
        </figure>
        <div className="practise-say">
          <h2 className="big reveal-on-scroll"><Words>You learn it by doing it.</Words></h2>
          <p className="lead reveal-on-scroll">
            No generic slides. Real scenarios and practical exercises, built
            around the people in the room.
          </p>
          <div className="practise-groups">
            {GROUPS.map((group) => (
              <div key={group.who} className="reveal-on-scroll">
                <div className="practise-who">
                  <Seats scene={group.scene} />
                  <h3>{group.who}</h3>
                </div>
                <ul>
                  {group.learn.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="reveal-on-scroll">
            <BookButton id="training-book">Plan a workshop</BookButton>
          </div>
        </div>
      </section>
    </>
  );
}
