import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";

const flags = vi.hoisted(() => ({ OPEN_ROLES_ENABLED: false }));
vi.mock("@/lib/flags", () => ({
  get OPEN_ROLES_ENABLED() {
    return flags.OPEN_ROLES_ENABLED;
  },
}));

import FindingTheSeatPage, { metadata } from "@/app/finding-the-seat/page";
import sitemap from "@/app/sitemap";
import { homeJsonLd, makingJsonLd, MAKING_URL, NOOR } from "@/lib/seo/structured-data";

const read = (file: string) => fs.readFileSync(path.resolve(__dirname, "../../../public", file), "utf8");
const exists = (url: string) =>
  fs.existsSync(path.resolve(__dirname, "../../../public", url.replace("https://hirefound.com/", "")));
const node = (type: string) =>
  homeJsonLd["@graph"].find((item) => item["@type"] === type) as unknown as Record<string, { "@id": string }>;

describe("who the site says made it", () => {
  it("credits Noor with the identity bynoor.io uses", () => {
    expect(makingJsonLd.author).toMatchObject({ "@id": "https://bynoor.io/#person", name: NOOR.name });
    expect(node("WebSite").creator).toMatchObject({ "@id": "https://bynoor.io/#person" });
    expect(String(metadata.title)).toContain("Mohammad Noor Abu Khlaif");
  });

  it("ties the story to the site, and the site back to it", () => {
    expect(node("WebSite").subjectOf["@id"]).toBe(makingJsonLd["@id"]);
    expect(makingJsonLd.isPartOf["@id"]).toBe(node("WebSite")["@id"]);
    expect(makingJsonLd.mentions[0]["@id"]).toBe(node("Person")["@id"]);
    expect(node("Organization").founder["@id"]).toBe(node("Person")["@id"]);
  });

  it("uses one address everywhere", () => {
    expect(metadata.alternates?.canonical).toBe(MAKING_URL);
    expect(metadata.openGraph?.url).toBe(MAKING_URL);
    expect(sitemap().map((page) => page.url)).toEqual(["https://hirefound.com/", MAKING_URL]);
    expect(read("llms.txt")).toContain(MAKING_URL);
    expect(read("robots.txt")).toContain("Sitemap: https://hirefound.com/sitemap.xml");
  });

  it("lists open roles in the sitemap only while they are public", () => {
    flags.OPEN_ROLES_ENABLED = true;
    expect(sitemap().map((page) => page.url)).toContain("https://hirefound.com/jobs/");
    flags.OPEN_ROLES_ENABLED = false;
  });

  it("points only at pictures that exist", () => {
    for (const url of [...makingJsonLd.image, String(node("Person").image)]) expect(exists(url), url).toBe(true);
  });

  it("has no em dashes", () => {
    for (const text of [JSON.stringify([homeJsonLd, makingJsonLd, metadata]), read("llms.txt")]) {
      expect(text).not.toContain("—");
    }
  });
});

describe("/finding-the-seat/", () => {
  let container: HTMLDivElement;
  let root: Root;
  beforeEach(async () => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    // Reduced motion: the lamp goes straight to the chair.
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    container = document.body.appendChild(document.createElement("div"));
    root = createRoot(container);
    await act(async () => root.render(<FindingTheSeatPage />));
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  const lit = () => container.querySelectorAll(".making-versions li[data-now]");
  const press = (key: string) =>
    container.querySelector("input")!.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));

  it("keeps every version in the page, with one lit", () => {
    expect(container.querySelectorAll(".making-versions li")).toHaveLength(6);
    expect(lit()).toHaveLength(1);
    expect(lit()[0].textContent).toContain("April 11, 2026");
  });

  it("moves the lamp from the keyboard and says which version is lit", () => {
    press("End");
    expect(lit()).toHaveLength(1);
    expect(lit()[0].textContent).toContain("Take a seat.");
    expect(container.querySelector("input")!.getAttribute("aria-valuetext")).toBe("3:51 pm, the same day");
    press("ArrowLeft");
    expect(lit()[0].textContent).toContain("December 27, 2026, 12:24 am");
  });

  it("shows Noor's chair as a picture until the 3D one is ready", () => {
    const chair = container.querySelector(".making-noon")!;
    expect(chair.hasAttribute("data-ready")).toBe(false);
    expect(chair.querySelector("img")!.alt).toContain("Arabic letter noon");
    expect(exists(`https://hirefound.com${chair.querySelector("img")!.getAttribute("src")}`)).toBe(true);
    expect(chair.querySelector("input")!.getAttribute("aria-label")).toBe("Turn the chair");
    expect(container.querySelector(".making-maker h2")!.textContent).toBe(`Made by ${NOOR.name}`);
  });

  it("links to Noor and back to the site, with one h1", () => {
    for (const href of [NOOR.url, NOOR.linkedIn, "https://areej.io/noise-to-signal"]) {
      expect(container.querySelector(`.making-maker a[href="${href}"]`), href).not.toBeNull();
    }
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.textContent).not.toContain("—");
  });
});
