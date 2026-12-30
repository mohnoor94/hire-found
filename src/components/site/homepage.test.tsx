import { existsSync } from "node:fs";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Hero } from "./home/hero";
import { About } from "./home/about";
import { Speaking } from "./home/speaking";
import { Training } from "./home/training";
import { Hiring } from "./home/hiring";
import { YourSeat } from "./home/your-seat";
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

vi.mock("@/lib/jobs", async () => {
  const actual = await vi.importActual<typeof import("@/lib/jobs")>(
    "@/lib/jobs",
  );
  return {
    ...actual,
    fetchJobs: vi.fn().mockResolvedValue([
      {
        id: "job-1",
        title: "Senior Barista",
        slug: "senior-barista",
        category: "hospitality",
        location: "Amman, Jordan",
        employmentType: "full-time",
        shortDescription: "Lead barista for boutique cafe.",
        createdAt: new Date("2026-03-01"),
        updatedAt: null,
        expiresAt: null,
        isActive: true,
      },
    ]),
  };
});

describe("Homepage", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    // jsdom has no media queries.
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    vi.unstubAllGlobals();
  });

  const show = (node: React.ReactNode) =>
    act(async () => {
      root.render(<CalDialogProvider>{node}</CalDialogProvider>);
    });
  const press = (selector: string) =>
    act(async () => {
      container.querySelector<HTMLElement>(selector)!.click();
    });

  it("opens with one title, who she is and one clear action", async () => {
    await show(<Hero />);
    expect(container.querySelector("h1")?.textContent).toBe("Take a seat.");
    expect(container.textContent).toContain(
      "I’m Yasmin Blasi, Founder of HireFound, TEDx speaker and professional trainer.",
    );
    expect(container.textContent).toContain(
      "I help businesses hire smarter, teams grow stronger, and people navigate their careers with confidence.",
    );
    await press("#hero-book");
    expect(document.getElementById("booking-modal")?.dataset.state).toBe("open");
  });

  it("puts speaking, training and hiring in that order, each with a way to ask", async () => {
    await show(
      <>
        <Speaking />
        <Training />
        <Hiring />
      </>,
    );
    const ids = [...container.querySelectorAll("[id]")].map((el) => el.id);
    const order = ["speaking", "training", "hiring"].map((id) => ids.indexOf(id));
    expect(order.every((at) => at >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(container.querySelector("#vacancies")).toBeNull();
    for (const id of ["speaking-book", "training-book", "hiring-book"]) {
      expect(container.querySelector(`#${id}`)).not.toBeNull();
    }
  });

  it("says what each room offers, with a way to act on it", async () => {
    await show(
      <>
        <Training />
        <Hiring />
      </>,
    );
    const circle = container.querySelector(".circle")!;
    expect(circle.querySelector("h2")?.textContent).toBe("I train teams.");
    expect(circle.querySelector("#training-room-book")).not.toBeNull();
    expect(circle.querySelector(".actions a")?.getAttribute("href")).toBe("#topics");
    expect(container.querySelector("#topics")).not.toBeNull();

    const pair = container.querySelector(".pair")!;
    expect(pair.querySelector("h2")?.textContent).toBe("I find the right person.");
    expect(pair.textContent).toContain("HireFound, my recruitment agency");
    expect(pair.querySelector("#hiring-room-book")).not.toBeNull();
    expect(pair.querySelector('a[href*="/jobs"]')).toBeNull();
    await press("#hiring-room-book");
    expect(document.getElementById("booking-modal")?.dataset.state).toBe("open");
  });

  it("shows a scene of chairs on every service card, and the picture exists", async () => {
    await show(<Hiring />);
    const cards = [...container.querySelectorAll(".services li")];
    expect(cards).toHaveLength(4);
    for (const card of cards) {
      const pictures = [...card.querySelectorAll("img")];
      expect(pictures).toHaveLength(2);
      for (const picture of pictures) {
        const file = picture.getAttribute("src")!.replace(/^.*\/assets\//, "public/assets/");
        expect(existsSync(file)).toBe(true);
      }
    }
  });

  it("brings the topic you pick to the front row, and books a call about that one", async () => {
    await show(<Speaking />);
    const rows = () =>
      [...container.querySelectorAll<HTMLElement>(".topics li")]
        .sort((a, b) => Number(a.dataset.row) - Number(b.dataset.row))
        .map((row) => row.textContent);
    const button = () => container.querySelector("#topic-book")?.textContent;
    expect(button()).toBe("Invite me to talk about careers");
    await press(".topics li:nth-child(2) button");
    expect(rows()).toEqual([
      "Both sides of the interview",
      "Leadership and work culture",
      "Building a personal brand",
      "From university to work",
      "How careers really go",
      "Gen Z and the future of work",
    ]);
    expect(button()).toBe("Invite me to talk about Gen Z");
    expect(container.querySelectorAll('.topics [aria-pressed="true"]')).toHaveLength(1);
    await press("#topic-book");
    const calendar = document.querySelector<HTMLIFrameElement>("#booking-cal-container")!;
    expect(new URL(calendar.src).searchParams.get("notes")).toBe("Talk topic: Gen Z and the future of work");
  });

  it("loads the TEDx player only when it is pressed", async () => {
    await show(<Speaking />);
    expect(container.querySelector("iframe")).toBeNull();
    const film = vi.fn();
    document.addEventListener("room:film", film);
    await press(".talk-film");
    document.removeEventListener("room:film", film);
    expect(film).toHaveBeenCalledOnce();
    expect(container.querySelector("iframe")?.src).toContain("J_LioE5yWlU");
  });

  it("plays one video at a time", async () => {
    await show(<Speaking />);
    await press(".watch li:nth-child(1) .film");
    await press(".watch li:nth-child(3) .film");
    expect(container.querySelectorAll("iframe")).toHaveLength(1);
    expect(container.querySelector(".watch li:nth-child(3) iframe")).not.toBeNull();
    await press(".talk-film");
    expect(container.querySelectorAll("iframe")).toHaveLength(1);
    expect(container.querySelector(".talk iframe")).not.toBeNull();
  });

  it("credits every video with a link to where it lives", async () => {
    await show(<Speaking />);
    const cards = [...container.querySelectorAll(".watch li")];
    expect(cards).toHaveLength(6);
    for (const card of cards) {
      const link = card.querySelector("p a");
      expect(link?.getAttribute("href")).toMatch(/^https:\/\/www\.youtube\.com\//);
      expect(link?.getAttribute("rel")).toContain("noopener");
    }
    const follow = [...container.querySelectorAll(".watch-more a")].map((a) => a.getAttribute("href"));
    expect(follow).toEqual([
      "https://www.linkedin.com/in/yasminblasi",
      "https://www.instagram.com/hirefound",
    ]);
    // Nothing here has a date on it, so nothing goes stale.
    expect(container.querySelector(".watch")?.textContent).not.toMatch(/december|\bnext,? live/i);
  });

  it("sets out the room for what the visitor picks, and writes the message", async () => {
    const asked: string[] = [];
    const listen = (event: Event) => asked.push((event as CustomEvent).detail);
    document.addEventListener("room:ask", listen);
    await show(<YourSeat />);
    const workshop = [...container.querySelectorAll<HTMLElement>("button.choice")].find(
      (button) => button.textContent === "A workshop",
    )!;
    await act(async () => workshop.click());
    document.removeEventListener("room:ask", listen);

    expect(asked).toEqual(["ring"]);
    expect(workshop.getAttribute("aria-pressed")).toBe("true");
    const link = container.querySelector("#seat-whatsapp")?.getAttribute("href") ?? "";
    expect(decodeURIComponent(link)).toContain("plan a workshop");
  });

  it("hides the job choice when open roles are disabled", async () => {
    await show(<YourSeat />);
    const choices = [...container.querySelectorAll<HTMLElement>("button.choice")].map(
      (button) => button.textContent,
    );
    expect(choices).toEqual(["A speaker", "A workshop", "Someone to hire"]);
    expect(container.querySelector("#seat-book")).not.toBeNull();
    expect(container.querySelector("#seat-jobs")).toBeNull();
    expect(container.querySelector('a[href*="/jobs"]')).toBeNull();
  });

  it("introduces her in her own voice", async () => {
    await show(<About />);
    expect(container.querySelector("h2")?.textContent).toBe("Over ten years of working with people.");
    expect(container.querySelector("img")?.alt).toContain("Yasmin Blasi");
  });

  it("switches between her rooms and keeps every photo on disk", async () => {
    await show(<About />);
    const photos = [...container.querySelectorAll<HTMLImageElement>(".about-frame img")];
    expect(photos).toHaveLength(4);
    for (const photo of photos) {
      const file = photo.getAttribute("src")!.replace(/^.*\/assets\//, "public/assets/");
      expect(existsSync(file)).toBe(true);
    }
    expect(container.querySelector(".about-count")?.textContent?.replace(/\s+/g, " ")).toBe("01 / 04");
    expect(photos[0].hasAttribute("data-active")).toBe(true);

    await press(".about-list li:nth-child(2) button");
    expect(container.querySelector(".about-list li:nth-child(2) button")?.getAttribute("aria-pressed")).toBe("true");
    expect(container.querySelector(".about-list li:nth-child(1) button")?.getAttribute("aria-pressed")).toBe("false");
    expect(photos[1].hasAttribute("data-active")).toBe(true);
    expect(photos[0].hasAttribute("data-active")).toBe(false);
    expect(container.querySelector(".about-count")?.textContent?.replace(/\s+/g, " ")).toBe("02 / 04");
  });
});
