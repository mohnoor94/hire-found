import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import type { User } from "firebase/auth";
import { ENCOURAGEMENT_NOTES } from "@/lib/yasmin/greeting";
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

  it("switches encouragement moods cleanly without emojis or em dashes", async () => {
    vi.useFakeTimers();
    await act(async () => {
      root.render(<YasminOracleNote />);
    });

    const moodGroup = container.querySelector('[aria-label="Encouragement mood"]');
    expect(moodGroup).toBeTruthy();

    const yourGiftBtn = Array.from(moodGroup!.querySelectorAll("button")).find(
      (btn) => btn.textContent === "Your gift",
    )!;
    const breathBtn = Array.from(moodGroup!.querySelectorAll("button")).find(
      (btn) => btn.textContent === "Take a breath",
    )!;

    await act(async () => {
      yourGiftBtn.click();
    });
    await act(async () => {
      vi.advanceTimersByTime(200);
    });

    expect(yourGiftBtn.getAttribute("aria-pressed")).toBe("true");
    const giftQuote = container.querySelector("blockquote")?.textContent || "";
    expect(ENCOURAGEMENT_NOTES["your-gift"]).toContain(giftQuote);
    expect(giftQuote).not.toContain("—");
    expect(giftQuote).not.toMatch(EMOJI_PATTERN);

    await act(async () => {
      breathBtn.click();
    });
    await act(async () => {
      vi.advanceTimersByTime(200);
    });

    expect(breathBtn.getAttribute("aria-pressed")).toBe("true");
    const breathQuote = container.querySelector("blockquote")?.textContent || "";
    expect(ENCOURAGEMENT_NOTES["take-a-breath"]).toContain(breathQuote);
    expect(breathQuote).not.toContain("—");
    expect(breathQuote).not.toMatch(EMOJI_PATTERN);
    vi.useRealTimers();
  });
});
