import { Fragment } from "react";

/**
 * A headline whose words come up one after another, like people getting up from
 * a row of seats. The section says when: see "Words" in site.css.
 */
export function Words({ children, from = 0 }: { children: string; from?: number }) {
  return children.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="word">
        <span style={{ "--w": from + i } as React.CSSProperties}>{word}</span>
      </span>
    </Fragment>
  ));
}
