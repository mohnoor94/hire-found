import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SiteNav } from "./site-nav";
import { SiteFooter } from "./site-footer";
import { CalDialogProvider, useBookingModal } from "./cal-dialog";
import { LiveVacancies } from "./live-vacancies";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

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

    it("lists what she does, speaking first, then the open roles", async () => {
      await inProvider(<SiteNav />);
      const links = [...container.querySelectorAll("nav#navbar li a")].map(
        (a) => a.getAttribute("href"),
      );
      expect(links).toEqual(["#speaking", "#training", "#hiring", "#about", "/jobs/"]);
    });

    it("opens a menu on phones with the same links and both ways to reach her", async () => {
      await inProvider(<SiteNav />);
      const menu = container.querySelector(
        'button[aria-controls="mobile-nav"]',
      ) as HTMLButtonElement;
      await act(async () => menu.click());

      const drawer = document.getElementById("mobile-nav");
      expect(drawer?.querySelectorAll("li a").length).toBe(5);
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
  });

  describe("SiteFooter", () => {
    it("has every way to reach her", async () => {
      await inProvider(<SiteFooter />);
      const footer = container.querySelector("footer#contact")!;
      for (const href of [
        "wa.me/962793001043",
        "linkedin.com",
        "instagram.com",
        "mailto:yasmin@hirefound.com",
        "/jobs/",
      ]) {
        expect(footer.querySelector(`a[href*="${href}"]`)).not.toBeNull();
      }
      expect(footer.querySelector("#footer-book-a-call")).not.toBeNull();
    });
  });

  describe("LiveVacancies", () => {
    it("renders jobs and category filters", async () => {
      await act(async () => {
        root.render(<LiveVacancies />);
      });

      // Filter pills should be rendered when multiple categories exist
      const pills = container.querySelectorAll(".filter-pill");
      expect(pills.length).toBeGreaterThanOrEqual(2); // "All", "Hospitality", "Tech"

      // Job titles
      expect(container.textContent).toContain("Senior Barista");
      expect(container.textContent).toContain("Frontend Engineer");
    });

    it("does not offer speculative WhatsApp CV outreach when no jobs match or board is empty", async () => {
      fetchJobsMock.mockResolvedValueOnce([]);
      await act(async () => {
        root.render(<LiveVacancies />);
      });

      expect(container.textContent).toContain("Every seat is taken.");
      expect(container.textContent).not.toContain("Submit CV");
      const emptyGrid = container.querySelector("#vacancy-grid");
      expect(emptyGrid?.querySelector('a[href*="wa.me"]')).toBeNull();
    });

    it("renders board pause state when jobs fetch fails and allows reloading", async () => {
      fetchJobsMock
        .mockRejectedValueOnce(new Error("network error"))
        .mockResolvedValueOnce([
          {
            id: "barista-1",
            title: "Senior Barista",
            slug: "senior-barista",
            category: "hospitality",
            location: "Amman, Jordan",
            employmentType: "full-time",
            isActive: true,
          },
        ]);

      await act(async () => {
        root.render(<LiveVacancies />);
      });

      expect(container.textContent).toContain("The board is taking a breath");
      expect(container.textContent).toContain(
        "We are having trouble connecting to live roles right now",
      );

      const checkAgainBtn = container.querySelector(
        'button[aria-label="Check again for open roles"]',
      ) as HTMLButtonElement;
      expect(checkAgainBtn).not.toBeNull();

      await act(async () => {
        checkAgainBtn.click();
      });

      expect(container.textContent).toContain("Senior Barista");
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
});
