import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SiteNav } from "./site-nav";
import { SiteFooter } from "./site-footer";
import { CalDialogProvider, safeCalLink, useBookingModal } from "./cal-dialog";
import { OpenSeats } from "./home/open-seats";

// jsdom does not measure anything, so there is nothing to watch.
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    disconnect() {}
  },
);

// Mock next/navigation
const notFoundMock = vi.fn(() => {
  throw new Error("NEXT_HTTP_ERROR_FALLBACK;404");
});
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  notFound: () => notFoundMock(),
}));

vi.mock("next/font/google", () => ({
  Lora: () => ({ variable: "--font-kind" }),
  Inter: () => ({ variable: "--font-inter" }),
  DM_Serif_Display: () => ({ variable: "--font-dm-serif" }),
  Noto_Sans_Arabic: () => ({ variable: "--font-noto-arabic" }),
}));

vi.mock("@/app/yasmin/yasmin.css", () => ({}));
vi.mock("@/app/jobs/jobs.css", () => ({}));

// Mock next/link to render a simple anchor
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

const { fetchJobsMock } = vi.hoisted(() => ({
  fetchJobsMock: vi.fn().mockResolvedValue([
    {
      id: "job-1",
      title: "Senior Barista",
      titleAr: "باريستا أول",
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
    {
      id: "job-2",
      title: "Frontend Engineer",
      slug: "frontend-engineer",
      category: "tech",
      location: "Remote",
      employmentType: "full-time",
      shortDescription: "React and Next.js developer.",
      createdAt: new Date("2026-03-02"),
      updatedAt: null,
      expiresAt: null,
      isActive: true,
    },
  ]),
}));

vi.mock("@/lib/jobs", async () => {
  const actual = await vi.importActual<typeof import("@/lib/jobs")>(
    "@/lib/jobs",
  );
  return {
    ...actual,
    fetchJobs: fetchJobsMock,
  };
});

describe("Phase 3 Site Components Parity", () => {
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
    vi.clearAllMocks();
  });

  const inProvider = (node: React.ReactNode) =>
    act(async () => {
      root.render(<CalDialogProvider>{node}</CalDialogProvider>);
    });

  describe("SiteNav", () => {
    it("stays away through small bounces and returns on a real scroll up", async () => {
      Object.defineProperty(document.documentElement, "scrollHeight", {
        configurable: true,
        value: 9000,
      });
      await inProvider(<SiteNav />);
      const away = async (y: number) => {
        await act(async () => {
          Object.defineProperty(window, "scrollY", { configurable: true, value: y });
          window.dispatchEvent(new Event("scroll"));
        });
        return container.querySelector("#navbar")!.hasAttribute("data-away");
      };
      expect(await away(100)).toBe(false);
      expect(await away(600)).toBe(true);
      expect(await away(560)).toBe(true);
      expect(await away(900)).toBe(true);
      expect(await away(800)).toBe(true);
      expect(await away(700)).toBe(false);
      expect(await away(0)).toBe(false);
      Reflect.deleteProperty(window, "scrollY");
      Reflect.deleteProperty(document.documentElement, "scrollHeight");
    });

    it("lists what she does, speaking first, without hidden open roles", async () => {
      await inProvider(<SiteNav />);
      const links = [...container.querySelectorAll("nav#navbar li a")].map(
        (a) => a.getAttribute("href"),
      );
      expect(links).toEqual(["#speaking", "#training", "#hiring", "#about"]);
    });

    it("marks the link for the part of the page the visitor is in", async () => {
      const marks = [["speaking", -900], ["training", 100], ["hiring", 2000]] as const;
      const added = marks.map(([id, top]) => {
        const mark = document.body.appendChild(document.createElement("div"));
        mark.id = id;
        mark.getBoundingClientRect = () => ({ top }) as DOMRect;
        return mark;
      });
      await inProvider(<SiteNav />);
      const here = container.querySelectorAll("#navbar li [aria-current]");
      expect([...here].map((a) => a.textContent)).toEqual(["Training"]);
      added.forEach((mark) => mark.remove());
    });

    it("opens a menu on phones with the same links and both ways to reach her", async () => {
      await inProvider(<SiteNav />);
      const menu = container.querySelector(
        'button[aria-controls="mobile-nav"]',
      ) as HTMLButtonElement;
      await act(async () => menu.click());

      const drawer = document.getElementById("mobile-nav");
      expect(drawer?.querySelectorAll("li a").length).toBe(4);
      expect(drawer?.querySelector('a[href*="/jobs"]')).toBeNull();
      expect(document.getElementById("nav-book-a-call-mobile")).not.toBeNull();
      expect(
        document.getElementById("nav-whatsapp-mobile")?.getAttribute("href"),
      ).toContain("wa.me/962793001043");
    });

    it("opens the booking dialog", async () => {
      await inProvider(<SiteNav />);
      const book = container.querySelector(
        "#nav-book-a-call-desktop",
      ) as HTMLButtonElement;
      await act(async () => book.click());
      expect(document.getElementById("booking-modal")).not.toBeNull();
    });

    it("keeps the chair from reverting while focus moves between menu links", async () => {
      const marks = [["speaking", -900], ["training", 100], ["hiring", 2000]] as const;
      const added = marks.map(([id, top]) => {
        const mark = document.body.appendChild(document.createElement("div"));
        mark.id = id;
        mark.getBoundingClientRect = () => ({ top }) as DOMRect;
        return mark;
      });
      try {
        await inProvider(<SiteNav />);
        const training = container.querySelector<HTMLAnchorElement>(
          '#navbar li a[data-to="#training"]',
        )!;
        const hiring = container.querySelector<HTMLAnchorElement>(
          '#navbar li a[data-to="#hiring"]',
        )!;
        const book = container.querySelector<HTMLButtonElement>(
          "#nav-book-a-call-desktop",
        )!;

        // Focus Training while scrolled into Speaking.
        await act(async () => training.focus());
        const svgOnTraining = container.querySelector(".nav-chair svg");
        expect(svgOnTraining).not.toBeNull();

        // Moving focus out of Training toward Hiring must not reset the chair first.
        await act(async () => {
          training.dispatchEvent(
            new FocusEvent("focusout", { bubbles: true, relatedTarget: hiring }),
          );
        });
        expect(container.querySelector(".nav-chair svg")).toBe(svgOnTraining);

        // Moving focus onto Hiring hops the chair to Hiring.
        await act(async () => hiring.focus());
        const svgOnHiring = container.querySelector(".nav-chair svg");
        expect(svgOnHiring).not.toBe(svgOnTraining);

        // Leaving the list resets the chair back to the active scroll section.
        await act(async () => {
          hiring.dispatchEvent(
            new FocusEvent("focusout", { bubbles: true, relatedTarget: book }),
          );
        });
        expect(container.querySelector(".nav-chair svg")).not.toBe(svgOnHiring);
      } finally {
        added.forEach((mark) => mark.remove());
      }
    });

    it("keeps .nav-chair excluded from pointer-events overrides in site.css", () => {
      const css = readFileSync(
        resolve(process.cwd(), "src/app/site.css"),
        "utf8",
      );
      expect(css).not.toMatch(/#navbar\s*>\s*\*\s*\{/);
      expect(css).toMatch(/#navbar\s*>\s*:not\(\.nav-chair\)\s*\{\s*pointer-events:\s*auto;/);
      expect(css).toMatch(/\.nav-chair\s*\{[^}]*pointer-events:\s*none;/);
    });
  });

  describe("SiteFooter", () => {
    it("has every way to reach her without hidden open roles", async () => {
      await inProvider(<SiteFooter />);
      const footer = container.querySelector("footer#contact")!;
      for (const href of [
        "wa.me/962793001043",
        "linkedin.com",
        "instagram.com",
        "mailto:yasmin@hirefound.com",
      ]) {
        expect(footer.querySelector(`a[href*="${href}"]`)).not.toBeNull();
      }
      expect(footer.querySelector('a[href*="/jobs"]')).toBeNull();
      expect(footer.querySelector("#footer-book-a-call")).not.toBeNull();
    });

    it("renders the maker credit link with accessible copy", async () => {
      await inProvider(<SiteFooter />);
      const footer = container.querySelector("footer#contact")!;
      const maker = footer.querySelector<HTMLAnchorElement>("a.footer-maker");
      expect(maker).not.toBeNull();
      expect(maker?.getAttribute("href")).toBe("https://bynoor.io/");
      expect(maker?.getAttribute("target")).toBe("_blank");
      expect(maker?.getAttribute("rel")).toBe("noopener noreferrer");
      expect(maker?.textContent?.trim()).toBe("Mohammad Noor Abu Khlaif");
      expect(footer.textContent?.replace(/\s+/g, " ")).toContain(
        "Built with love by Mohammad Noor Abu Khlaif",
      );
      expect(footer.querySelector('a[href*="/finding-the-seat"]')).not.toBeNull();
    });
  });

  describe("OpenSeats", () => {
    const line = async () => {
      await act(async () => {
        root.render(<OpenSeats />);
      });
      return container.querySelector<HTMLAnchorElement>("#vacancies a")!;
    };

    it("counts every open role and links to their page", async () => {
      const link = await line();
      expect(link.textContent).toContain("2 seats open right now.");
      expect(link.getAttribute("href")).toBe("/jobs/");
      // The number is the whole list, not the first few.
      expect(fetchJobsMock.mock.lastCall?.[0]?.limit).toBeUndefined();
    });

    it("says seat for a single role", async () => {
      fetchJobsMock.mockResolvedValueOnce([{ id: "one" }]);
      expect((await line()).textContent).toContain("1 seat open right now.");
    });

    it("still points to the roles page when there are none or they fail to load", async () => {
      fetchJobsMock.mockResolvedValueOnce([]);
      expect((await line()).textContent).toContain("Looking for a job?");
      await act(async () => root.render(null));
      fetchJobsMock.mockRejectedValueOnce(new Error("network error"));
      const link = await line();
      expect(link.textContent).toContain("Looking for a job?");
      expect(link.getAttribute("href")).toBe("/jobs/");
    });
  });

  describe("CalDialog", () => {
    function TestTrigger() {
      const { open } = useBookingModal();
      return (
        <button id="test-open" onClick={(e) => open(e.currentTarget)}>
          Open Modal
        </button>
      );
    }

    it("opens a Cal.com embed and closes on Escape without polling", async () => {
      const interval = vi.spyOn(window, "setInterval");
      await act(async () => {
        root.render(
          <CalDialogProvider>
            <TestTrigger />
          </CalDialogProvider>,
        );
      });

      expect(document.getElementById("booking-modal")).toBeNull();
      expect(window.BookingModal).toBeDefined();

      const trigger = container.querySelector("#test-open") as HTMLButtonElement;
      await act(async () => {
        trigger.click();
      });

      const modal = document.getElementById("booking-modal");
      expect(modal?.getAttribute("data-state")).toBe("open");
      const iframe = modal?.querySelector("iframe");
      const src = iframe?.getAttribute("src") ?? "";
      expect(src).toContain("https://cal.com/yasminblasi");
      expect(src).toContain("embed=true");
      expect(src).toContain("brandColor=7A1E4A");
      expect(interval).not.toHaveBeenCalled();

      await act(async () => {
        document.dispatchEvent(
          new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
        );
      });

      expect(document.getElementById("booking-modal")).toBeNull();
      expect(document.activeElement).toBe(trigger);
      interval.mockRestore();
    });

    it("hands the animation name from the button to the window, and survives a skipped animation", async () => {
      const named = () =>
        [...document.querySelectorAll<HTMLElement>("[style]")]
          .filter((el) => el.style.getPropertyValue("view-transition-name") || el.style.viewTransitionName)
          .map((el) => el.id);
      let before: string[] = [];
      let during: string[] = [];
      let end = () => {};
      Object.assign(document, {
        startViewTransition: (change: () => void) => {
          before = [...container.querySelectorAll<HTMLElement>("#test-open")]
            .filter((el) => el.style.viewTransitionName)
            .map((el) => el.id);
          change();
          during = document.getElementById("booking-modal") ? ["booking-modal"] : [];
          return {
            ready: Promise.reject(new Error("skipped")),
            finished: new Promise<void>((resolve) => (end = resolve)),
          };
        },
      });
      try {
        await act(async () => {
          root.render(
            <CalDialogProvider>
              <TestTrigger />
            </CalDialogProvider>,
          );
        });
        const trigger = container.querySelector("#test-open") as HTMLButtonElement;
        await act(async () => trigger.click());
        expect(before).toEqual(["test-open"]);
        expect(during).toEqual(["booking-modal"]);
        expect(trigger.style.viewTransitionName).toBeFalsy();
        await act(async () => end());
        expect(named()).toEqual([]);
      } finally {
        delete (document as Partial<Document>).startViewTransition;
      }
    });

    it("displays executive consultation title and does not show job seeker banner", async () => {
      await act(async () => {
        root.render(
          <CalDialogProvider>
            <TestTrigger />
          </CalDialogProvider>,
        );
      });

      const trigger = container.querySelector("#test-open") as HTMLButtonElement;
      await act(async () => {
        trigger.click();
      });

      const modal = document.getElementById("booking-modal");
      expect(modal?.textContent).toContain("Book time with Yasmin");
      expect(modal?.textContent).toContain("Hiring, speaking, or a workshop.");
      expect(modal?.textContent).not.toContain("Job seeker?");
      expect(modal?.textContent).not.toContain("browse our open roles");
    });
  });

  describe("Hidden routes and NotFound", () => {
    it("renders NotFound without a link to open roles", async () => {
      const { default: NotFound } = await import("@/app/not-found");
      await inProvider(<NotFound />);
      expect(container.textContent).toContain("Back to the start");
      expect(container.querySelector('a[href*="/jobs"]')).toBeNull();
    });

    it("gates JobsPage with notFound() when open roles are disabled", async () => {
      const { default: JobsPage } = await import("@/app/jobs/page.roles");
      expect(() => JobsPage()).toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
      expect(notFoundMock).toHaveBeenCalledTimes(1);
    });

    it("gates YasminPage with notFound() when the yasmin page is disabled", async () => {
      const { default: YasminPage } = await import("@/app/yasmin/page.yasmin");
      expect(() => YasminPage()).toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
      expect(notFoundMock).toHaveBeenCalledTimes(1);
    });
  });

  describe("safeCalLink", () => {
    it("allows https cal.com and subdomain URLs", () => {
      expect(safeCalLink("https://cal.com/yasminblasi")).toBe(
        "https://cal.com/yasminblasi",
      );
      expect(safeCalLink("https://app.cal.com/team/intro")).toBe(
        "https://app.cal.com/team/intro",
      );
    });

    it("falls back for unsafe protocols or non-cal.com hosts", () => {
      const fallback = "https://cal.com/yasminblasi";
      expect(safeCalLink("javascript:alert(1)")).toBe(fallback);
      expect(safeCalLink("http://cal.com/foo")).toBe(fallback);
      expect(safeCalLink("https://evil.example/phish")).toBe(fallback);
      expect(safeCalLink("not-a-url")).toBe(fallback);
    });
  });
});
