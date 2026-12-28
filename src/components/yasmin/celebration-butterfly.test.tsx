import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { CelebrationButterfly } from "./celebration-butterfly";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

describe("CelebrationButterfly", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.clearAllMocks();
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

  it("renders nothing when show is false", async () => {
    await act(async () => {
      root.render(<CelebrationButterfly show={false} />);
    });
    expect(container.innerHTML).toBe("");
  });

  it("renders brand-palette chairs and sparks when show is true", async () => {
    await act(async () => {
      root.render(<CelebrationButterfly show={true} />);
    });
    const rootEl = container.querySelector(".celebration-butterflies-root");
    expect(rootEl).toBeTruthy();
    expect(container.querySelectorAll("svg").length).toBeGreaterThan(0);
    expect(container.innerHTML).toContain("#dcf25a");
    expect(container.innerHTML).not.toContain("#C4B5FD");
    expect(container.innerHTML).not.toContain("linearGradient");
  });

  it("fires onComplete after timer expires", async () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();

    await act(async () => {
      root.render(<CelebrationButterfly show={true} onComplete={onComplete} />);
    });

    expect(onComplete).not.toHaveBeenCalled();

    await act(async () => {
      vi.advanceTimersByTime(2300);
    });

    expect(onComplete).toHaveBeenCalled();
    vi.useRealTimers();
  });
});
