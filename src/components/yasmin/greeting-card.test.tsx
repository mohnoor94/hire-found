import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import type { User } from "firebase/auth";
import { DAILY_AFFIRMATIONS } from "@/lib/yasmin/greeting";
import { GreetingCard } from "./greeting-card";
import { YasminOracleNote } from "./yasmin-oracle-note";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

const EMOJI_PATTERN = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

describe("GreetingCard & YasminOracleNote", () => {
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

  it("renders Yasmin greeting without Arabic text, emojis, or em dashes", async () => {
    const user = {
      uid: "u-yasmin",
      displayName: "Yasmin Blasi",
      email: "yasmin@hirefound.com",
      photoURL: null,
    };

    await act(async () => {
      root.render(<GreetingCard user={user as unknown as User} />);
    });

    expect(container.textContent).toContain("Yasmin");
    expect(container.querySelector('[lang="ar"]')).toBeNull();
    expect(container.textContent).not.toContain("يعطيكِ");
    expect(container.textContent).not.toMatch(EMOJI_PATTERN);
    expect(container.textContent).not.toContain("—");
    expect(container.textContent).not.toContain("&mdash;");
  });

  it("always greets Yasmin regardless of Google account metadata", async () => {
    const user = {
      uid: "u-someone-else",
      displayName: "Noor Test",
      email: "other@example.com",
      photoURL: "https://example.com/other.jpg",
    };

    await act(async () => {
      root.render(<GreetingCard user={user as unknown as User} />);
    });

    expect(container.textContent).toContain("Yasmin");
    expect(container.textContent).not.toContain("Noor");
  });

  it("renders custom initial affirmation cleanly without emojis", async () => {
    await act(async () => {
      root.render(
        <YasminOracleNote initialAffirmation="Two chairs and one honest talk." />,
      );
    });

    expect(container.textContent).toContain("Two chairs and one honest talk.");
    expect(container.textContent).toContain("A note to keep you going");
    expect(container.textContent).toContain("Next note");
    expect(container.textContent).not.toMatch(EMOJI_PATTERN);
    expect(container.textContent).not.toContain("—");
  });

  it("renders live active seat count and draft summary", async () => {
    const user = {
      uid: "u-yasmin",
      displayName: "Yasmin Blasi",
      email: "yasmin@hirefound.com",
      photoURL: null,
    };

    await act(async () => {
      root.render(
        <GreetingCard
          user={user as unknown as User}
          activeJobsCount={3}
          totalJobsCount={4}
        />,
      );
    });

    expect(container.textContent).toContain("3 seats open on /jobs");
    expect(container.textContent).toContain("1 waiting backstage");
    expect(container.textContent).not.toContain("—");
  });

  it("allows refreshing the craft note via the button in YasminOracleNote", async () => {
    vi.useFakeTimers();
    await act(async () => {
      root.render(
        <YasminOracleNote initialAffirmation="Initial note for Yasmin." />,
      );
    });

    const refreshBtn = container.querySelector(
      '[aria-label="Refresh daily spark"]',
    ) as HTMLButtonElement | null;
    expect(refreshBtn).toBeTruthy();

    await act(async () => {
      refreshBtn?.click();
    });

    await act(async () => {
      vi.advanceTimersByTime(200);
    });

    expect(container.textContent).toContain("Next note");
    expect(container.textContent).not.toContain("Initial note for Yasmin.");
    expect(container.textContent).not.toContain("—");
    expect(container.textContent).not.toMatch(EMOJI_PATTERN);
    vi.useRealTimers();
  });

  it("shows one note at a time from all affirmations with no category pills", async () => {
    vi.useFakeTimers();
    await act(async () => {
      root.render(<YasminOracleNote />);
    });

    expect(container.querySelector('[aria-label="Encouragement mood"]')).toBeNull();
    const firstQuote = container.querySelector("blockquote")?.textContent || "";
    expect(DAILY_AFFIRMATIONS).toContain(firstQuote);
    expect(firstQuote).not.toContain("—");
    expect(firstQuote).not.toMatch(EMOJI_PATTERN);

    const refreshBtn = container.querySelector(
      '[aria-label="Refresh daily spark"]',
    ) as HTMLButtonElement;
    await act(async () => {
      refreshBtn.click();
    });
    await act(async () => {
      vi.advanceTimersByTime(200);
    });

    const nextQuote = container.querySelector("blockquote")?.textContent || "";
    expect(DAILY_AFFIRMATIONS).toContain(nextQuote);
    expect(nextQuote).not.toBe(firstQuote);
    expect(nextQuote).not.toContain("—");
    expect(nextQuote).not.toMatch(EMOJI_PATTERN);
    vi.useRealTimers();
  });
});
