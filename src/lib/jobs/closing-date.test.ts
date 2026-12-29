import { describe, expect, it } from "vitest";
import { fromClosingDay, hasClosed, toClosingDay } from "./closing-date";

describe("closing date", () => {
  it("keeps the role open until the end of the chosen day", () => {
    const date = fromClosingDay("2027-01-17")!;
    expect(hasClosed(date, new Date(2027, 0, 17, 23, 0))).toBe(false);
    expect(hasClosed(date, new Date(2027, 0, 18, 0, 1))).toBe(true);
    expect(toClosingDay(date)).toBe("2027-01-17");
  });

  it("treats empty and impossible days as no date", () => {
    expect(fromClosingDay("")).toBeNull();
    expect(fromClosingDay("2027-02-31")).toBeNull();
    expect(toClosingDay(null)).toBe("");
    expect(hasClosed(null)).toBe(false);
  });
});
