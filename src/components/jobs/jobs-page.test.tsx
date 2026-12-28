import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { JobsPageClient } from "./jobs-page-client";
import { JobDetail } from "./job-detail";
import { BookingModalProvider } from "@/components/site/cal-dialog";
import type { Job } from "@/lib/jobs";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

let mockSearchParams = new URLSearchParams();

const { sampleJobs, fetchJobsMock } = vi.hoisted(() => {
  const jobs: Job[] = [
    {
      id: "job-1",
      title: "Senior Barista",
      titleAr: "باريستا أول",
      slug: "senior-barista",
      category: "hospitality",
      location: "Amman, Jordan",
      employmentType: "full-time",
      salary: "JOD 900 - 1,200 / month",
      shortDescription: "Lead barista for boutique cafe.",
      fullDescription: "<p>Make great coffee.</p>",
      fullDescriptionAr: "<p>اصنع قهوة رائعة.</p>",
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
      employmentType: "contract",
      shortDescription: "React and Next.js developer.",
      tallyFormId: "abc123",
      contactWhatsApp: "962700000000",
      contactEmail: "jobs@hirefound.com",
      createdAt: new Date("2026-03-02"),
      updatedAt: null,
      expiresAt: null,
      isActive: true,
    },
  ];
  return {
    sampleJobs: jobs,
    fetchJobsMock: vi.fn().mockResolvedValue(jobs),
  };
});

vi.mock("next/navigation", () => ({
  useSearchParams: () => mockSearchParams,
}));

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
    fetchJobs: fetchJobsMock,
  };
});

function renderWithProviders(ui: React.ReactElement) {
  return <BookingModalProvider>{ui}</BookingModalProvider>;
}

async function flushEffects() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

describe("Phase 4 Jobs page", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    mockSearchParams = new URLSearchParams();
    fetchJobsMock.mockReset();
    fetchJobsMock.mockResolvedValue(sampleJobs);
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

  it("renders listing with category filters, salary, and cards", async () => {
    await act(async () => {
      root.render(renderWithProviders(<JobsPageClient />));
    });
    await flushEffects();

    expect(container.textContent).toContain("Find your seat.");
    expect(container.textContent).toContain("Senior Barista");
    expect(container.textContent).toContain("Frontend Engineer");
    expect(container.textContent).toContain("JOD 900 - 1,200 / month");
    expect(container.querySelector('[aria-label="Show all jobs"]')).toBeTruthy();
    expect(
      container.querySelector('[aria-label="Filter by hospitality"]'),
    ).toBeTruthy();
    expect(
      container.querySelector('a[href="/jobs/?id=senior-barista"]'),
    ).toBeTruthy();
    expect(container.textContent).toContain("باريستا أول");
  });

  it("loads ?demo=1 preview dataset without calling fetchJobs and preserves demo=1 links", async () => {
    mockSearchParams = new URLSearchParams("demo=1");

    await act(async () => {
      root.render(renderWithProviders(<JobsPageClient />));
    });
    await flushEffects();

    expect(fetchJobsMock).not.toHaveBeenCalled();
    expect(container.textContent).toContain("Preview mode: showing 6 sample open seats.");
    expect(container.textContent).toContain("Executive Chef, Design Boutique Hotel");
    const seatMap = container.querySelector(".seat-map")!;
    expect(seatMap).toBeTruthy();
    const seatButtons = Array.from(seatMap.querySelectorAll("button.seat-chair"));
    // All + Amman (2) + Doha + Dubai + Remote + Riyadh = 6 deduplicated area chairs
    expect(seatButtons.length).toBe(6);
    const ammanChair = seatButtons.find((btn) =>
      btn.getAttribute("aria-label")?.includes("Amman, Jordan, 2 open seats"),
    ) as HTMLButtonElement;
    expect(ammanChair).toBeTruthy();
    await act(async () => {
      ammanChair.click();
    });
    expect(ammanChair.getAttribute("aria-pressed")).toBe("true");
    expect(container.textContent).toContain("Executive Chef, Design Boutique Hotel");
    expect(container.textContent).toContain("Brand & Launch Lead");
    expect(container.textContent).not.toContain("Founding Product Designer");
    const links = Array.from(container.querySelectorAll("a")).map((a) => a.getAttribute("href"));
    expect(links).toContain("/jobs/?id=executive-chef-amman&demo=1");
  });

  it("hides location filter chairs when all openings share one area", async () => {
    fetchJobsMock.mockResolvedValueOnce([
      sampleJobs[0]!,
      {
        ...sampleJobs[1]!,
        location: "Amman, Jordan",
      },
    ]);

    await act(async () => {
      root.render(renderWithProviders(<JobsPageClient />));
    });
    await flushEffects();

    expect(container.querySelector(".seat-map")).toBeNull();
    expect(container.textContent).toContain("2 seats open in Amman, Jordan");
  });

  it("preserves demo=1 on detail back link and renders other open seats", async () => {
    mockSearchParams = new URLSearchParams("id=executive-chef-amman&demo=1");

    await act(async () => {
      root.render(renderWithProviders(<JobsPageClient />));
    });
    await flushEffects();

    expect(fetchJobsMock).not.toHaveBeenCalled();
    expect(container.querySelector("h1")?.textContent).toBe(
      "Executive Chef, Design Boutique Hotel",
    );
    expect(
      container.querySelector('[data-back-link="true"]')?.getAttribute("href"),
    ).toBe("/jobs/?demo=1");
    expect(container.textContent).toContain("Other open seats");
  });

  it("lets the job title own the detail heading", async () => {
    mockSearchParams = new URLSearchParams("id=senior-barista");

    await act(async () => {
      root.render(renderWithProviders(<JobsPageClient />));
    });
    await flushEffects();

    expect(container.querySelector("h1")?.textContent).toBe("Senior Barista");
    expect(container.querySelector("#job-search")).toBeNull();
    expect(container.textContent).toContain("About This Role");
    expect(container.textContent).toContain("JOD 900 - 1,200 / month");
    expect(fetchJobsMock).toHaveBeenCalledTimes(1);
  });

  it("filters cards by category, location, and employment type", async () => {
    await act(async () => {
      root.render(renderWithProviders(<JobsPageClient />));
    });
    await flushEffects();

    const techPill = container.querySelector(
      '[aria-label="Filter by tech"]',
    ) as HTMLButtonElement;
    await act(async () => {
      techPill.click();
    });

    expect(container.textContent).toContain("Frontend Engineer");
    expect(container.textContent).not.toContain("Senior Barista");

    const allPill = container.querySelector(
      '[aria-label="Show all jobs"]',
    ) as HTMLButtonElement;
    await act(async () => {
      allPill.click();
    });

    const locationGroup = container.querySelector(
      '[aria-label="Filter by location"]',
    )!;
    const remoteBtn = Array.from(locationGroup.querySelectorAll("button")).find(
      (btn) => btn.getAttribute("aria-label")?.startsWith("Remote,"),
    )!;
    await act(async () => {
      remoteBtn.click();
    });

    expect(container.textContent).toContain("Frontend Engineer");
    expect(container.textContent).not.toContain("Senior Barista");

    const allAreaBtn = Array.from(locationGroup.querySelectorAll("button")).find(
      (btn) => btn.getAttribute("aria-label")?.startsWith("All locations"),
    )!;
    const typeGroup = container.querySelector(
      '[aria-label="Filter by employment type"]',
    )!;
    const fullTimeBtn = Array.from(typeGroup.querySelectorAll("button")).find(
      (btn) => btn.textContent?.trim() === "Full Time",
    )!;
    await act(async () => {
      allAreaBtn.click();
      fullTimeBtn.click();
    });

    expect(container.textContent).toContain("Senior Barista");
    expect(container.textContent).not.toContain("Frontend Engineer");
  });

  it("shows empty listing state with warm next steps", async () => {
    fetchJobsMock.mockResolvedValueOnce([]);

    await act(async () => {
      root.render(renderWithProviders(<JobsPageClient />));
    });
    await flushEffects();

    expect(container.textContent).toContain("Every seat is taken.");
    expect(container.textContent).toContain("Follow me on LinkedIn");
    expect(container.textContent).not.toContain("Send a quick note on WhatsApp");
    const takenChairs = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".taken-chair"),
    );
    expect(takenChairs.length).toBe(5);
    expect(container.querySelector(".taken-tag")).toBeNull();
    expect(container.querySelector(".taken-hint")).toBeNull();

    await act(async () => {
      takenChairs[0]!.click();
    });
    expect(takenChairs[0]!.hasAttribute("data-active")).toBe(true);
    expect(container.querySelector(".taken-word[data-hop]")?.textContent).toBe(
      "Every",
    );

    await act(async () => {
      takenChairs[4]!.click();
    });
    expect(takenChairs[4]!.hasAttribute("data-active")).toBe(true);
    expect(container.querySelector(".taken-word[data-wink]")?.textContent).toBe(
      "seat",
    );
  });

  it("shows error state and retries", async () => {
    fetchJobsMock
      .mockRejectedValueOnce(new Error("network"))
      .mockResolvedValueOnce(sampleJobs);

    await act(async () => {
      root.render(renderWithProviders(<JobsPageClient />));
    });
    await flushEffects();

    expect(container.textContent).toContain("The board is taking a breath");

    const retry = container.querySelector(
      '[aria-label="Check again for open roles"]',
    ) as HTMLButtonElement;
    await act(async () => {
      retry.click();
    });
    await flushEffects();

    expect(container.textContent).toContain("Senior Barista");
    expect(fetchJobsMock).toHaveBeenCalledTimes(2);
  });

  it("shows not-found for unknown slug", async () => {
    mockSearchParams = new URLSearchParams("id=missing-role");

    await act(async () => {
      root.render(renderWithProviders(<JobsPageClient />));
    });
    await flushEffects();

    expect(container.textContent).toContain("Job Not Found");
    expect(container.querySelector("h1")?.textContent).toBe("Job Not Found");
    expect(container.querySelector("#job-search")).toBeNull();
  });

  it("toggles bilingual description between English, Arabic, and Both", async () => {
    await act(async () => {
      root.render(
        renderWithProviders(<JobDetail job={sampleJobs[0]!} />),
      );
    });
    await flushEffects();

    expect(container.querySelector('[data-desc-lang="en"]')).toBeTruthy();
    expect(container.querySelector('[data-desc-lang="ar"]')).toBeNull();

    const buttons = Array.from(
      container.querySelectorAll('[aria-label="Description language"] button'),
    ) as HTMLButtonElement[];
    const arBtn = buttons.find((b) => b.textContent === "العربية")!;
    const bothBtn = buttons.find((b) => b.textContent === "Both")!;

    await act(async () => {
      arBtn.click();
    });
    expect(container.querySelector('[data-desc-lang="ar"]')).toBeTruthy();
    expect(container.querySelector('[data-desc-lang="en"]')).toBeNull();

    await act(async () => {
      bothBtn.click();
    });
    expect(container.querySelector('[data-desc-lang="ar"]')).toBeTruthy();
    expect(container.querySelector('[data-desc-lang="en"]')).toBeTruthy();

    expect(container.textContent).toContain("Interested? Get in Touch");
    expect(
      container.querySelector('[aria-label="Contact via WhatsApp"]'),
    ).toBeTruthy();
    expect(
      container.querySelector('[aria-label="Book a call with Yasmin"]'),
    ).toBeNull();
    expect(container.querySelector("iframe")).toBeNull();
    expect(
      container.querySelector('[data-back-link="true"]')?.getAttribute("href"),
    ).toBe("/jobs/");
    expect(document.title).toBe("Senior Barista | HireFound");
  });

  it("embeds Tally when tallyFormId is set without employer booking", async () => {
    await act(async () => {
      root.render(
        renderWithProviders(<JobDetail job={sampleJobs[1]!} />),
      );
    });
    await flushEffects();

    expect(container.textContent).toContain("Apply Now");
    const iframe = container.querySelector("iframe");
    expect(iframe?.getAttribute("src")).toContain("tally.so/embed/abc123");
    expect(iframe?.getAttribute("src")).not.toContain("tally.so/embed/undefined");
    expect(
      container
        .querySelector('a[href="https://tally.so/r/abc123"]')
        ?.textContent,
    ).toContain("Open application form in a new tab");
    expect(container.textContent).toContain("Have Questions?");
    expect(
      container.querySelector('[aria-label="Book a call with Yasmin"]'),
    ).toBeNull();
    expect(
      container.querySelector('[aria-label="Contact via WhatsApp"]'),
    ).toBeTruthy();
    expect(container.querySelector('[aria-label="Send an email"]')).toBeTruthy();
  });

  it("copies the share URL to clipboard", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    await act(async () => {
      root.render(
        renderWithProviders(<JobDetail job={sampleJobs[0]!} />),
      );
    });
    await flushEffects();

    const share = container.querySelector(
      '[aria-label="Share this job - copy URL to clipboard"]',
    ) as HTMLButtonElement;
    await act(async () => {
      share.click();
    });
    await flushEffects();

    expect(writeText).toHaveBeenCalled();
    expect(container.textContent).toContain("Link copied");
  });

  it("searches English, Arabic, and location, and clears filters from empty state", async () => {
    await act(async () => {
      root.render(renderWithProviders(<JobsPageClient />));
    });
    await flushEffects();

    const input = container.querySelector("#job-search") as HTMLInputElement;
    expect(input).toBeTruthy();

    await act(async () => {
      setNativeValue(input, "باريستا");
    });
    expect(container.textContent).toContain("Senior Barista");
    expect(container.textContent).not.toContain("Frontend Engineer");

    await act(async () => {
      setNativeValue(input, "Remote");
    });
    expect(container.textContent).toContain("Frontend Engineer");
    expect(container.textContent).not.toContain("Senior Barista");

    await act(async () => {
      setNativeValue(input, "no-such-role");
    });
    expect(container.textContent).toContain("No roles match that search.");

    const clearBtn = Array.from(container.querySelectorAll("button")).find(
      (btn) => btn.textContent?.trim() === "Clear filters",
    )!;
    expect(clearBtn).toBeTruthy();

    await act(async () => {
      clearBtn.click();
    });
    expect(container.textContent).toContain("Senior Barista");
    expect(container.textContent).toContain("Frontend Engineer");
  });

  it("renders Email-only apply CTA and hides WhatsApp and booking", async () => {
    const emailOnlyJob: Job = {
      ...sampleJobs[0]!,
      allowWhatsApp: false,
      allowEmail: true,
      allowBooking: false,
    };

    await act(async () => {
      root.render(
        renderWithProviders(<JobDetail job={emailOnlyJob} />),
      );
    });
    await flushEffects();

    expect(container.textContent).toContain("Apply by email");
    expect(
      container.querySelector('[aria-label="Send an email"]'),
    ).toBeTruthy();
    expect(
      container.querySelector('[aria-label="Contact via WhatsApp"]'),
    ).toBeNull();
    expect(
      container.querySelector('[aria-label="Book an intro call for this role"]'),
    ).toBeNull();
  });

  it("renders Book an intro call for executive roles and opens tailored modal", async () => {
    const execJob: Job = {
      ...sampleJobs[0]!,
      title: "Regional Director of F&B Operations",
      allowWhatsApp: false,
      allowEmail: true,
      allowBooking: true,
      bookingLink: "https://cal.com/yasminblasi/intro",
    };

    await act(async () => {
      root.render(
        renderWithProviders(<JobDetail job={execJob} />),
      );
    });
    await flushEffects();

    expect(
      container.querySelector('[aria-label="Contact via WhatsApp"]'),
    ).toBeNull();

    const bookBtn = container.querySelector(
      '[aria-label="Book an intro call for this role"]',
    ) as HTMLButtonElement;
    expect(bookBtn).toBeTruthy();

    await act(async () => {
      bookBtn.click();
    });

    const modal = document.getElementById("booking-modal");
    expect(modal?.getAttribute("data-state")).toBe("open");
    expect(modal?.textContent).toContain("Book an intro call");
    expect(modal?.textContent).toContain("Regional Director of F&B Operations");
    expect(modal?.querySelector("iframe")?.getAttribute("src")).toContain(
      "https://cal.com/yasminblasi/intro",
    );
  });
});

function setNativeValue(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value",
  )?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}
