import { Words } from "@/components/site/words";
import { BookButton } from "./book-button";

export function Hero() {
  return (
    <section
      id="hero"
      data-act="rows"
      data-tone="dark"
      className="act hero"
    >
      <div className="hero-hold">
        <h1>
          <span>Take a</span> <span>seat.</span>
        </h1>
        <div className="hero-who">
          <p className="hero-who-lead">
            I’m Yasmin Blasi, Founder of HireFound,{" "}
            <span className="hero-keep">TEDx speaker</span> and{" "}
            <span className="hero-keep">professional trainer</span>.
          </p>
          <p className="hero-who-sub">
            I help businesses <em>hire smarter</em>, teams{" "}
            <em>grow stronger</em>, and people{" "}
            <em>navigate their careers</em> with confidence.
          </p>
        </div>
        <div className="hero-do">
          <BookButton id="hero-book">Book a call</BookButton>
          <a href="#talk" className="link">
            Watch my TEDx talk
          </a>
        </div>
        <p className="hero-near">
          <span><Words>I have something</Words></span>{" "}
          <span><Words from={3}>to tell you.</Words></span>
        </p>
      </div>
    </section>
  );
}
