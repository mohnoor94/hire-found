import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import type { Job } from "@/lib/jobs/types";
import { StudioRoom3D, type RoomFormation } from "./studio-room-3d";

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

const JOBS: Job[] = [
  {
    id: "j1",
    title: "Head of Hospitality",
    slug: "head-of-hospitality",
    category: "hospitality",
    location: "Amman, Jordan",
    employmentType: "full-time",
    isActive: true,
    createdAt: new Date("2026-10-01"),
    updatedAt: null,
    expiresAt: null,
  },
  {
    id: "j2",
    title: "Operations Manager",
    slug: "operations-manager",
    category: "fnb",
    location: "Dubai, UAE",
    employmentType: "full-time",
    isActive: true,
    createdAt: new Date("2026-10-02"),
    updatedAt: null,
    expiresAt: null,
  },
  {
    id: "j3",
    title: "Brand Director",
    slug: "brand-director",
    category: "marketing",
    location: "Riyadh, Saudi Arabia",
    employmentType: "contract",
    isActive: false,
    createdAt: new Date("2026-10-03"),
    updatedAt: null,
    expiresAt: null,
  },
];

describe("StudioRoom3D", () => {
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

  it("renders live and backstage seats and supports switching formations", async () => {
    const onSelectJob = vi.fn();
    let currentFormation: RoomFormation = "arc";
    const onFormationChange = vi.fn((next: RoomFormation) => {
      currentFormation = next;
    });

    await act(async () => {
      root.render(
        <StudioRoom3D
          jobs={JOBS}
          loading={false}
          formation={currentFormation}
          onFormationChange={onFormationChange}
          highlightedJobId={null}
          onHoverJob={vi.fn()}
          onSelectJob={onSelectJob}
        />,
      );
    });

    await act(async () => {
      await Promise.resolve();
    });

    const stage = container.querySelector('[aria-label="Interactive 3D seating room"]');
    expect(stage).toBeTruthy();
    expect(stage?.getAttribute("data-webgl-state")).toBe("fallback");

    // Formation switcher buttons
    const formationGroup = container.querySelector('[aria-label="Room arrangement"]');
    expect(formationGroup).toBeTruthy();
    const rowBtn = Array.from(formationGroup!.querySelectorAll("button")).find(
      (b) => b.textContent === "Row",
    )!;
    const ringBtn = Array.from(formationGroup!.querySelectorAll("button")).find(
      (b) => b.textContent === "Ring",
    )!;

    await act(async () => {
      rowBtn.click();
    });
    expect(onFormationChange).toHaveBeenCalledWith("row");

    await act(async () => {
      ringBtn.click();
    });
    expect(onFormationChange).toHaveBeenCalledWith("ring");

    // Clicking a seat in the non-WebGL fallback triggers onSelectJob
    const seatBtn = Array.from(container.querySelectorAll("button")).find(
      (b) => b.textContent === "Head of Hospitality",
    )!;
    expect(seatBtn).toBeTruthy();

    await act(async () => {
      seatBtn.click();
    });
    expect(onSelectJob).toHaveBeenCalledWith(JOBS[0]);
  });

  it("renders a quiet room state when zero roles exist", async () => {
    await act(async () => {
      root.render(
        <StudioRoom3D
          jobs={[]}
          loading={false}
          formation="arc"
          onFormationChange={vi.fn()}
          highlightedJobId={null}
          onHoverJob={vi.fn()}
          onSelectJob={vi.fn()}
        />,
      );
    });

    await act(async () => {
      await Promise.resolve();
    });

    expect(container.textContent).toContain("Every seat is taken. The room is quiet.");
    expect(container.textContent).toContain("Your chair faces the open floor");
  });
});
