import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Hero } from "./sections/Hero";
import { Story } from "./sections/Story";
import { Listen } from "./sections/Listen";
import { YourTurn } from "./sections/YourTurn";
import { Together } from "./sections/Together";
import { Trust } from "./sections/Trust";
import { CalDialogProvider } from "./cal-dialog";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("Homepage", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  async function render(node: React.ReactNode) {
    await act(async () => {
      root.render(<CalDialogProvider>{node}</CalDialogProvider>);
    });
  }

  async function click(selector: string) {
    await act(async () => {
      (container.querySelector(selector) as HTMLElement).click();
    });
  }

  const bookingState = () =>
    document.getElementById("booking-modal")?.getAttribute("data-state");

  it("opens with hello", async () => {
    await render(<Hero />);

    expect(container.querySelectorAll("h1").length).toBe(1);
    expect(container.querySelector("h1")?.textContent).toBe(
      "Hi, I’m Yasmin. I started before I was ready.",
    );
    expect(
      container.querySelector('img[src*="stage-yasmin"]')?.getAttribute("alt"),
    ).toContain("Yasmin Blasi");
    expect(container.querySelector("#hero-story")?.getAttribute("href")).toBe(
      "#story",
    );
  });

  it("tells how she started, with a list that is honest about it", async () => {
    await render(<Story />);
    const story = container.querySelector("section#story");
    expect(story?.querySelector("h2")?.textContent).toBe(
      "I kept putting off this website.",
    );
    expect(story?.textContent).toContain("more than ten years");
    const done = Array.from(story!.querySelectorAll(".s-list [data-done]"));
    expect(done.map((li) => li.textContent)).toEqual([
      "Make the website (done)Hi, you’re on it.",
      "Just start (done)",
    ]);
  });

  it("offers the talk, her podcast and her interviews", async () => {
    await render(<Listen />);
    expect(container.textContent).toContain("No one cares about you.");
    expect(container.querySelector("#podcast h3")?.textContent).toContain(
      "I co-host a podcast, Malaf",
    );
    const plays = Array.from(container.querySelectorAll(".s-play"));
    expect(plays.length).toBe(6);
    for (const play of plays) {
      expect(
        play.getAttribute("aria-label") || play.textContent,
      ).toBeTruthy();
    }
  });

  it("loads a video only after the visitor presses play", async () => {
    await render(<Listen />);
    expect(document.querySelector("iframe")).toBeNull();

    await click("#talk-play");
    await click("#podcast .s-play");
    expect(
      Array.from(document.querySelectorAll("iframe")).map((f) => f.src),
    ).toEqual([
      "https://www.youtube-nocookie.com/embed/J_LioE5yWlU?autoplay=1&rel=0",
      "https://www.youtube-nocookie.com/embed/6hTNEl-XRMs?autoplay=1&rel=0",
    ]);
  });

  it("answers the reason the visitor picks", async () => {
    await render(<YourTurn />);
    const asks = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".s-asks button"),
    );
    const answer = () => container.querySelector("[aria-live]")?.textContent;
    expect(asks.length).toBe(6);
    expect(answer()).toContain("It’s only perfect in your head.");

    await act(async () => asks[2].click());
    expect(asks[2].getAttribute("aria-pressed")).toBe("true");
    expect(answer()).toContain("If you never ask, it’s already a no.");
    expect(answer()).toContain("If you can live with that, go.");
  });

  it("offers speaking, training and hiring, in that order", async () => {
    await render(<Together />);
    const ways = Array.from(container.querySelectorAll("article"));
    expect(ways.map((way) => way.id)).toEqual(["talks", "training", "hiring"]);
    expect(
      container
        .querySelector("#services-whatsapp-employer")
        ?.getAttribute("href"),
    ).toContain("wa.me/962793001043");
    await click("#talks-book");
    expect(bookingState()).toBe("open");
  });

  it("keeps the unsigned trust section gated off by default", async () => {
    await render(<Trust />);
    expect(container.querySelector("#trust")).toBeNull();
  });
});
