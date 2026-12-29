import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import type { Job } from "@/lib/jobs";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

const storage = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (key: string) => storage.get(key) ?? null,
  setItem: (key: string, value: string) => storage.set(key, value),
});

const authState = vi.hoisted(() => ({
  status: "signed-out" as
    | "loading"
    | "signed-out"
    | "denied"
    | "authenticated"
    | "unavailable",
  user: null as null | {
    uid: string;
    displayName: string;
    email: string;
    photoURL: string | null;
  },
  signInError: null as string | null,
  signingIn: false,
  signInWithGoogle: vi.fn(async () => undefined),
  signOut: vi.fn(async () => undefined),
  retry: vi.fn(),
}));

vi.mock("@/hooks/use-admin-auth", () => ({
  useAdminAuth: () => ({
    status: authState.status,
    user: authState.user,
    signInError: authState.signInError,
    signingIn: authState.signingIn,
    signInWithGoogle: authState.signInWithGoogle,
    signOut: authState.signOut,
    retry: authState.retry,
  }),
}));

const { sampleJobs, mockFetchAll, mockCreateJob, mockToggle, mockSetExpiry } = vi.hoisted(() => {
  const jobs: Job[] = [
    {
      id: "1",
      title: "Senior Barista",
      slug: "senior-barista",
      category: "fnb",
      location: "Jordan",
      employmentType: "full-time",
      companyName: "Cafe",
      salary: "JOD 900 / month",
      allowWhatsApp: false,
      allowEmail: true,
      allowBooking: true,
      isActive: true,
      createdAt: new Date("2026-01-01"),
      updatedAt: null,
      expiresAt: null,
    },
    {
      id: "2",
      title: "Inactive Role",
      slug: "inactive-role",
      category: "tech",
      location: "UAE",
      employmentType: "contract",
      allowWhatsApp: true,
      allowEmail: true,
      isActive: false,
      createdAt: new Date("2026-01-02"),
      updatedAt: null,
      expiresAt: null,
    },
  ];
  return {
    sampleJobs: jobs,
    mockFetchAll: vi.fn(async () => jobs),
    mockCreateJob: vi.fn<
      (formData: Record<string, unknown>) => Promise<{ id: string; slug: string }>
    >(async () => ({
      id: "3",
      slug: "new-job",
    })),
    mockToggle: vi.fn(async () => undefined),
    mockSetExpiry: vi.fn(async () => undefined),
  };
});

vi.mock("@/lib/jobs/admin", () => ({
  fetchAllJobs: () => mockFetchAll(),
  createJob: mockCreateJob,
  updateJob: vi.fn(async () => undefined),
  deleteJob: vi.fn(async () => undefined),
  toggleJobActive: mockToggle,
  setJobExpiry: mockSetExpiry,
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

vi.mock("@/components/yasmin/rich-text-editor", () => ({
  RichTextEditor: ({
    value,
    onChange,
    "aria-label": ariaLabel,
  }: {
    value: string;
    onChange: (v: string) => void;
    "aria-label"?: string;
  }) =>
    React.createElement("textarea", {
      "aria-label": ariaLabel,
      value,
      onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) =>
        onChange(e.target.value),
    }),
  createYasminEditorExtensions: () => [],
}));

import { NOTES } from "@/lib/yasmin/notes";
import { YasminPageClient } from "./yasmin-page-client";

describe("YasminPageClient", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.clearAllMocks();
    authState.status = "signed-out";
    authState.user = null;
    authState.signInError = null;
    authState.signingIn = false;
    mockFetchAll.mockResolvedValue(sampleJobs);
    storage.clear();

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

  it("shows sign-in when signed out", () => {
    act(() => {
      root.render(<YasminPageClient />);
    });
    expect(container.textContent).toContain("Yasmin's Space");
    expect(container.textContent).toContain("Sign in with Google");
  });

  it("shows access denied state", () => {
    authState.status = "denied";
    act(() => {
      root.render(<YasminPageClient />);
    });
    expect(container.textContent).toContain("Access Denied");
  });

  it("shows loading state", () => {
    authState.status = "loading";
    act(() => {
      root.render(<YasminPageClient />);
    });
    expect(container.textContent).toContain("Loading...");
  });

  it("greets Yasmin beside her photo and loads her roles", async () => {
    authState.status = "authenticated";
    authState.user = {
      uid: "u1",
      displayName: "Yasmin Blasi",
      email: "yasmin@hirefound.com",
      photoURL: null,
    };

    await act(async () => {
      root.render(<YasminPageClient />);
    });

    await act(async () => {
      await Promise.resolve();
    });

    expect(mockFetchAll).toHaveBeenCalled();
    expect(container.textContent).toContain("Senior Barista");
    expect(container.textContent).toContain("Inactive Role");
    const herRoom = container.querySelector('[aria-label="Yasmin\'s room"]')!;
    expect(herRoom.querySelector("h1")?.textContent).toMatch(
      /^Good (morning|afternoon|evening), Yasmin\.$/,
    );
    expect(herRoom.querySelector("img")?.getAttribute("src")).toContain(
      "armchair.webp",
    );
    expect(herRoom.textContent).not.toContain("—");
    expect(container.querySelector('[aria-label="Quick Actions"]')).toBeTruthy();
    expect(container.textContent).toContain("Sign out");

    // Clicking the Backstage summary button in RoomOverview filters the desk to Inactive Role
    const backstageBtn = container.querySelector(
      '[aria-label="Filter by backstage drafts"]',
    ) as HTMLButtonElement | null;
    expect(backstageBtn).toBeTruthy();

    await act(async () => {
      backstageBtn?.click();
    });

    const desk = container.querySelector('[aria-label="Your seats desk"]')!;
    const cards = Array.from(desk.querySelectorAll("[data-job-id]")).map((el) =>
      el.getAttribute("data-job-id"),
    );
    expect(cards).toEqual(["2"]);
    expect(desk.textContent).toContain("Inactive Role");
  });

  describe("nudges", () => {
    const days = (n: number) => new Date(Date.now() + n * 86_400_000);
    const nudge = () => container.querySelector(".ys-ask")!;

    async function openWith(jobs: Job[]) {
      mockFetchAll.mockResolvedValueOnce(jobs);
      authState.status = "authenticated";
      authState.user = {
        uid: "u1",
        displayName: "Yasmin Blasi",
        email: "yasmin@hirefound.com",
        photoURL: null,
      };
      await act(async () => {
        root.render(<YasminPageClient />);
      });
    }

    async function press(label: string) {
      const btn = Array.from(nudge().querySelectorAll("button")).find(
        (el) => el.textContent === label,
      );
      expect(btn, label).toBeTruthy();
      await act(async () => {
        btn!.click();
      });
    }

    const fresh: Job = { ...sampleJobs[0]!, createdAt: days(-1) };
    const closing: Job = {
      ...fresh,
      id: "exp-1",
      title: "Brand Director",
      expiresAt: days(1),
    };
    const openLong: Job = {
      ...fresh,
      id: "long-1",
      title: "Finance Manager",
      createdAt: days(-25),
    };

    it("keeps a closing role open two more weeks, then says that is all", async () => {
      await openWith([closing]);
      expect(nudge().textContent).toContain(
        "Brand Director closes tomorrow. Still looking?",
      );

      await press("Keep it open two more weeks");

      const [id, until] = mockSetExpiry.mock.calls[0] as unknown as [string, Date];
      expect(id).toBe("exp-1");
      const expected = new Date(closing.expiresAt!);
      expected.setDate(expected.getDate() + 14);
      expect(until).toEqual(expected);
      expect(nudge().textContent).toContain("Done. It's open until");
    });

    it("takes a filled role off the site", async () => {
      await openWith([openLong]);
      expect(nudge().textContent).toContain(
        "You posted Finance Manager 25 days ago. Did you find the right person?",
      );
      await press("Yes, I found them");
      expect(mockToggle).toHaveBeenCalledWith("long-1", false);
      expect(nudge().textContent).toContain("The role is off your site now.");
    });

    it("changes nothing on a no, and does not ask again after a reload", async () => {
      await openWith([openLong]);
      await press("Still looking");
      expect(mockToggle).not.toHaveBeenCalled();
      expect(nudge().textContent).toBe("Okay, we'll ask again in two weeks.");

      act(() => root.unmount());
      root = createRoot(container);
      await openWith([openLong]);
      expect(nudge()).toBeNull();
    });

    it("puts a saved role on the site, but never asks about one she just hid", async () => {
      await openWith([fresh, { ...sampleJobs[1]!, createdAt: days(-3) }]);
      expect(nudge().textContent).toContain(
        "Inactive Role is saved, but only you can see it.",
      );
      await press("Put it on my site");
      expect(mockToggle).toHaveBeenCalledWith("2", true);
      expect(nudge().textContent).toContain("It's on your site.");

      await act(async () => {
        (
          container.querySelector(
            '[aria-label="Toggle active status for Inactive Role"]',
          ) as HTMLButtonElement
        ).click();
      });
      expect(mockToggle).toHaveBeenLastCalledWith("2", false);
      expect(nudge().textContent).not.toContain("only you can see it");
    });

    it("asks who she is looking for when no role is open", async () => {
      await openWith([]);
      expect(nudge().textContent).toContain("Who are you looking for next?");
      await press("Add a role");
      expect(container.querySelector("#field-title")).toBeTruthy();
    });

    it("always has a kind word, and another one when she asks", async () => {
      await openWith([fresh]);
      const note = () => container.querySelector(".ys-kind p")!.textContent!;
      const first = note();
      expect(NOTES).toContain(first);
      await act(async () => {
        (container.querySelector(".ys-kind button") as HTMLButtonElement).click();
      });
      expect(NOTES).toContain(note());
      expect(note()).not.toBe(first);
    });

    it("keeps the question when saving fails", async () => {
      const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
      mockToggle.mockRejectedValueOnce(new Error("offline"));
      await openWith([openLong]);
      await press("Yes, I found them");
      expect(nudge().textContent).toContain("Did you find the right person?");
      expect(nudge().querySelector('[role="alert"]')?.textContent).toContain(
        "That didn't save.",
      );
      quiet.mockRestore();
    });

    it("asks nothing about roles when they could not load", async () => {
      const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
      mockFetchAll.mockReset();
      mockFetchAll.mockRejectedValueOnce(new Error("offline"));
      authState.status = "authenticated";
      authState.user = {
        uid: "u1",
        displayName: "Yasmin",
        email: "yasmin@hirefound.com",
        photoURL: null,
      };
      await act(async () => {
        root.render(<YasminPageClient />);
      });
      expect(nudge()).toBeNull();
      expect(container.textContent).toContain("Could not load your seats");
      quiet.mockRestore();
    });
  });

  it("opens the create editor from New role", async () => {
    authState.status = "authenticated";
    authState.user = {
      uid: "u1",
      displayName: "Yasmin",
      email: "yasmin@hirefound.com",
      photoURL: null,
    };

    await act(async () => {
      root.render(<YasminPageClient />);
    });
    await act(async () => {
      await Promise.resolve();
    });

    const newJobBtn = Array.from(container.querySelectorAll("nav button")).find(
      (btn) => btn.textContent === "New role",
    ) as HTMLButtonElement;
    expect(newJobBtn).toBeTruthy();

    await act(async () => {
      newJobBtn.click();
    });

    expect(container.querySelector('[data-section="basic-info"]')).toBeTruthy();
    expect(container.querySelector('[data-section="description"]')).toBeTruthy();
    expect(container.querySelector('[data-section="contact"]')).toBeTruthy();
    expect(container.textContent).toContain("Publish seat");
    expect(container.querySelector("#field-title")).toBeTruthy();
    expect(container.querySelector("#editor-save-btn")).toBeTruthy();
  });

  it("filters the desk to inactive listings", async () => {
    authState.status = "authenticated";
    authState.user = {
      uid: "u1",
      displayName: "Yasmin",
      email: "yasmin@hirefound.com",
      photoURL: null,
    };

    await act(async () => {
      root.render(<YasminPageClient />);
    });
    await act(async () => {
      await Promise.resolve();
    });

    const group = container.querySelector('[aria-label="Filter by status"]');
    expect(group).toBeTruthy();
    const inactiveBtn = group!.querySelector(
      '[data-status="inactive"]',
    ) as HTMLButtonElement | null;
    expect(inactiveBtn).toBeTruthy();

    await act(async () => {
      inactiveBtn!.click();
    });

    const cards = Array.from(container.querySelectorAll("[data-job-id]")).map(
      (el) => el.getAttribute("data-job-id"),
    );
    expect(cards).toEqual(["2"]);
    expect(container.textContent).toContain("Inactive Role");
  });

  it("shows room summary strip and quiet state when 0 roles are live", async () => {
    authState.status = "authenticated";
    authState.user = {
      uid: "u1",
      displayName: "Yasmin",
      email: "yasmin@hirefound.com",
      photoURL: null,
    };
    mockFetchAll.mockResolvedValueOnce([sampleJobs[1]!]);

    await act(async () => {
      root.render(<YasminPageClient />);
    });
    await act(async () => {
      await Promise.resolve();
    });

    expect(container.textContent).toContain("Every seat is taken.");
    expect(container.textContent).toContain("Live board is quiet");
    expect(container.textContent).toContain("Put out a new chair");
  });

  it("filters by apply channel, copies link, and duplicates into create editor", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    authState.status = "authenticated";
    authState.user = {
      uid: "u1",
      displayName: "Yasmin",
      email: "yasmin@hirefound.com",
      photoURL: null,
    };

    await act(async () => {
      root.render(<YasminPageClient />);
    });
    await act(async () => {
      await Promise.resolve();
    });

    expect(container.textContent).toContain("chair filters stay cleanly hidden");
    expect(container.textContent).toContain("JOD 900 / month");

    const refineBtn = Array.from(container.querySelectorAll("button")).find(
      (btn) => btn.textContent?.trim() === "Refine",
    )!;
    expect(refineBtn).toBeTruthy();
    await act(async () => {
      refineBtn.click();
    });

    const channelSelect = container.querySelector(
      "#listing-channel",
    ) as HTMLSelectElement;
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLSelectElement.prototype,
        "value",
      )?.set;
      setter?.call(channelSelect, "booking");
      channelSelect.dispatchEvent(new Event("change", { bubbles: true }));
    });

    const desk = container.querySelector('[aria-label="Your seats desk"]')!;
    const cards = Array.from(desk.querySelectorAll("[data-job-id]")).map(
      (el) => el.getAttribute("data-job-id"),
    );
    expect(cards).toEqual(["1"]);
    expect(desk.textContent).toContain("Senior Barista");
    expect(desk.textContent).not.toContain("Inactive Role");

    const copyBtn = container.querySelector(
      '[aria-label="Copy link for Senior Barista"]',
    ) as HTMLButtonElement;
    await act(async () => {
      copyBtn.click();
    });
    await act(async () => {
      await Promise.resolve();
    });
    expect(writeText).toHaveBeenCalled();

    const dupBtn = container.querySelector(
      '[aria-label="Duplicate Senior Barista"]',
    ) as HTMLButtonElement;
    await act(async () => {
      dupBtn.click();
    });

    expect(container.textContent).toContain("Duplicate seat");
    expect(
      (container.querySelector("#field-title") as HTMLInputElement).value,
    ).toBe("Senior Barista");

    const draftBtn = container.querySelector(
      "#editor-draft-btn",
    ) as HTMLButtonElement;
    expect(draftBtn).toBeTruthy();

    await act(async () => {
      draftBtn.click();
    });
    await act(async () => {
      await Promise.resolve();
    });

    expect(mockCreateJob).toHaveBeenCalled();
    expect(mockCreateJob.mock.calls[0]![0]).toMatchObject({
      title: "Senior Barista",
      isActive: false,
      allowBooking: true,
    });
  });
});
