import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Hero } from "./sections/Hero";
import { Story } from "./sections/Story";
import { Speaking } from "./sections/Speaking";
import { Training } from "./sections/Training";
import { Hiring } from "./sections/Hiring";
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

  it("says who she is and what she does", async () => {
    await render(<Hero />);

    expect(container.querySelectorAll("h1").length).toBe(1);
    expect(container.querySelector("h1")?.textContent).toBe(
      "Yasmin Blasi. I speak.",
    );
    expect(
      Array.from(container.querySelectorAll("h2")).map((h) => h.textContent),
    ).toEqual(["I train.", "I recruit."]);
    expect(container.querySelector('[lang="ar"]')?.textContent).toBe("ياسمين");
    for (const photo of container.querySelectorAll("img")) {
      expect(photo.getAttribute("alt")).toContain("Yasmin Blasi");
    }
    expect(container.querySelector("#hero-see")?.getAttribute("href")).toBe(
      "#talk",
    );

    await click("#i-train-book");
    expect(bookingState()).toBe("open");
  });

  it("tells her story in the words from her talk, in both languages", async () => {
    await render(<Story />);
    const story = container.querySelector("section#story");
    expect(story?.querySelector("h2")?.textContent).toBe(
      "What will people say?",
    );
    const doubts = Array.from(story!.querySelectorAll("li"));
    expect(doubts.length).toBe(3);
    for (const doubt of doubts) {
      expect(doubt.querySelector('[lang="ar"]')?.textContent).toBeTruthy();
    }
    expect(story?.textContent).toContain("I started anyway.");
    // Her years of experience are not confirmed, so the page does not claim any.
    expect(story?.textContent).not.toMatch(/ten years|10\+? years/i);
  });

  it("offers the talk, her topics, her podcast and her interviews", async () => {
    await render(<Speaking />);
    expect(container.textContent).toContain("No one cares about you.");
    expect(container.querySelectorAll(".s-topics li").length).toBe(4);
    expect(container.querySelector("#podcast h3")?.textContent).toContain(
      "I co-host Malaf.",
    );
    const plays = Array.from(container.querySelectorAll(".s-play"));
    expect(plays.length).toBe(6);
    for (const play of plays) {
      expect(
        play.getAttribute("aria-label") || play.textContent,
      ).toBeTruthy();
    }
    await click("#speaking-book");
    expect(bookingState()).toBe("open");
  });

  it("loads a video only after the visitor presses play", async () => {
    await render(<Speaking />);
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

  it("offers workshops for companies and for graduates", async () => {
    await render(<Training />);
    expect(
      Array.from(container.querySelectorAll("h3")).map((h) => h.textContent),
    ).toEqual(["For companies", "For universities and graduates"]);
    await click("#training-book");
    expect(bookingState()).toBe("open");
  });

  it("offers hiring through HireFound, by booking or WhatsApp", async () => {
    await render(<Hiring />);
    expect(container.querySelector("h2")?.textContent).toContain("HireFound");
    expect(
      container
        .querySelector("#services-whatsapp-employer")
        ?.getAttribute("href"),
    ).toContain("wa.me/962793001043");
    await click("#hiring-book");
    expect(bookingState()).toBe("open");
  });

  it("keeps the unsigned trust section gated off by default", async () => {
    await render(<Trust />);
    expect(container.querySelector("#trust")).toBeNull();
  });
});
