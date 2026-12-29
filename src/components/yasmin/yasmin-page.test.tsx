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

const { sampleJobs, mockFetchAll, mockCreateJob } = vi.hoisted(() => {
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
  };
});

vi.mock("@/lib/jobs/admin", () => ({
  fetchAllJobs: () => mockFetchAll(),
  createJob: mockCreateJob,
  updateJob: vi.fn(async () => undefined),
  deleteJob: vi.fn(async () => undefined),
  toggleJobActive: vi.fn(async () => undefined),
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

  it("loads dashboard jobs and keepsake note without the removed Arabic greeting or daily checklist", async () => {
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
    expect(container.querySelector('[data-testid="yasmin-oracle-note"]')).toBeTruthy();
    expect(container.textContent).not.toContain("Your day, gently");
    expect(container.textContent).not.toContain("يعطيكِ العافية يا ياسمين");
    expect(container.querySelector('[aria-label="Quick Actions"]')).toBeTruthy();
    expect(container.textContent).toContain("Sign Out");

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

  it("shows an inline expiring-soon nudge in the seats flow and opens edit", async () => {
    const expiringJob: Job = {
      ...sampleJobs[0]!,
      id: "exp-1",
      title: "Brand Director",
      expiresAt: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
    };
    mockFetchAll.mockResolvedValueOnce([expiringJob, sampleJobs[1]!]);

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

    const desk = container.querySelector('[aria-label="Your seats desk"]')!;
    expect(desk.textContent).toContain("Brand Director closes soon.");

    const openRoleBtn = Array.from(desk.querySelectorAll("button")).find(
      (btn) => btn.textContent?.trim() === "Open role",
    ) as HTMLButtonElement | undefined;
    expect(openRoleBtn).toBeTruthy();

    await act(async () => {
      openRoleBtn?.click();
    });

    expect(container.textContent).toContain("Edit seat");
    expect(
      (container.querySelector("#field-title") as HTMLInputElement).value,
    ).toBe("Brand Director");
  });

  it("opens create editor from Put out a new chair", async () => {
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

    const newJobBtn = container.querySelector(
      '[aria-label="Create new job post"]',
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

    expect(container.textContent).toContain("1 seat open on /jobs");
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
