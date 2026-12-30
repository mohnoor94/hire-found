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
        <p className="hero-who">
          I’m Yasmin Blasi, founder of HireFound and TEDx speaker. I train
          teams and find the right person for the job.
        </p>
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
