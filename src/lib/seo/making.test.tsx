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
import {
  homeJsonLd,
  LLMS_FULL_URL,
  LLMS_URL,
  MAKING_URL,
  makingBreadcrumbJsonLd,
  makingJsonLd,
  NOOR,
} from "@/lib/seo/structured-data";

const read = (file: string) => fs.readFileSync(path.resolve(__dirname, "../../../public", file), "utf8");
const exists = (url: string) =>
  fs.existsSync(path.resolve(__dirname, "../../../public", url.replace("https://hirefound.com/", "")));
const imageUrl = (image: string | { url: string }) => (typeof image === "string" ? image : image.url);
const node = (type: string) =>
  homeJsonLd["@graph"].find((item) => item["@type"] === type) as unknown as Record<string, unknown>;

describe("who the site says made it", () => {
  it("credits Noor with the identity bynoor.io uses", () => {
    expect(makingJsonLd.author).toMatchObject({ "@id": "https://bynoor.io/#person", name: NOOR.name });
    expect(node("WebSite").creator).toMatchObject({ "@id": "https://bynoor.io/#person" });
    expect(node("WebSite").isRelatedTo).toMatchObject({ "@id": "https://bynoor.io/#website", url: NOOR.url });
    expect(String(metadata.title)).toContain("Mohammad Noor Abu Khlaif");
  });

  it("emits a full connected knowledge graph for homepage and making-of story", () => {
    const types = homeJsonLd["@graph"].map((item) => item["@type"]);
    for (const required of [
      "Person",
      "Organization",
      "ProfessionalService",
      "WebSite",
      "ProfilePage",
      "ItemList",
      "FAQPage",
      "BreadcrumbList",
    ]) {
      expect(types, required).toContain(required);
    }

    const significantLinks = node("ProfilePage").significantLink as string[];
    expect(significantLinks).toContain(NOOR.url);
    expect(significantLinks).toContain(MAKING_URL);

    expect(makingJsonLd.mentions.some((m) => m["@id"] === "https://bynoor.io/#website")).toBe(true);
    expect(makingJsonLd.mentions.some((m) => m["@id"] === "https://areej.io/noise-to-signal#article")).toBe(true);
    expect(makingBreadcrumbJsonLd["@type"]).toBe("BreadcrumbList");
    expect(makingBreadcrumbJsonLd.itemListElement.map((item) => item.item)).toEqual([
      "https://hirefound.com/",
      MAKING_URL,
    ]);
  });

  it("ties the story to the site, and the site back to it", () => {
    const webSite = node("WebSite") as Record<string, { "@id": string }>;
    const org = node("Organization") as Record<string, { "@id": string }>;
    const person = node("Person") as Record<string, string>;
    expect(webSite.subjectOf["@id"]).toBe(makingJsonLd["@id"]);
    expect(makingJsonLd.isPartOf["@id"]).toBe(webSite["@id"]);
    expect(makingJsonLd.mentions[0]["@id"]).toBe(person["@id"]);
    expect(org.founder["@id"]).toBe(person["@id"]);
  });

  it("uses one address everywhere and connects llms.txt and llms-full.txt", () => {
    expect(metadata.alternates?.canonical).toBe(MAKING_URL);
    expect(metadata.openGraph?.url).toBe(MAKING_URL);
    expect(sitemap().map((page) => page.url)).toEqual(["https://hirefound.com/", MAKING_URL]);

    const llms = read("llms.txt");
    const llmsFull = read("llms-full.txt");
    expect(llms).toContain(MAKING_URL);
    expect(llms).toContain(LLMS_FULL_URL);
    expect(llmsFull).toContain(LLMS_URL);
    for (const content of [llms, llmsFull]) {
      expect(content).toContain(NOOR.url);
      expect(content).toContain(NOOR.llmsTxt);
      expect(content).toContain(NOOR.llmsFullTxt);
      expect(content).not.toContain("moh.noor94");
      expect(content).not.toContain("/jobs/");
      expect(content).not.toContain("/yasmin/");
    }
  });

  it("explicitly welcomes AI crawlers in robots.txt and keeps hidden routes private", () => {
    const robots = read("robots.txt");
    for (const bot of [
      "GPTBot",
      "OAI-SearchBot",
      "ChatGPT-User",
      "Google-Extended",
      "ClaudeBot",
      "Claude-SearchBot",
      "PerplexityBot",
      "Perplexity-User",
      "Applebot-Extended",
      "DuckAssistBot",
      "MistralAI-User",
    ]) {
      expect(robots, bot).toContain(`User-agent: ${bot}`);
    }
    expect(robots).toContain("Sitemap: https://hirefound.com/sitemap.xml");
    expect(robots).not.toContain("/jobs/");
    expect(robots).not.toContain("/yasmin/");
  });

  it("ships a valid web manifest with existing icon", () => {
    const manifest = JSON.parse(read("site.webmanifest")) as {
      name: string;
      icons: Array<{ src: string }>;
    };
    expect(manifest.name).toContain("HireFound");
    expect(manifest.icons.length).toBeGreaterThan(0);
    for (const icon of manifest.icons) {
      expect(exists(`https://hirefound.com${icon.src}`), icon.src).toBe(true);
    }
  });

  it("lists open roles in the sitemap only while they are public", () => {
    flags.OPEN_ROLES_ENABLED = true;
    expect(sitemap().map((page) => page.url)).toContain("https://hirefound.com/jobs/");
    flags.OPEN_ROLES_ENABLED = false;
  });

  it("points only at pictures that exist", () => {
    const personImage = imageUrl(node("Person").image as string | { url: string });
    const orgImage = imageUrl(node("Organization").image as string | { url: string });
    const orgLogo = imageUrl(node("Organization").logo as string | { url: string });
    const serviceImage = imageUrl(node("ProfessionalService").image as string | { url: string });
    const pageImage = imageUrl(node("ProfilePage").primaryImageOfPage as string | { url: string });
    const sitemapImages = sitemap().flatMap((entry) => entry.images ?? []);
    const allImages = [
      ...makingJsonLd.image,
      personImage,
      orgImage,
      orgLogo,
      serviceImage,
      pageImage,
      ...sitemapImages,
    ];
    for (const url of allImages) expect(exists(url), url).toBe(true);
  });

  it("uses ISO 8601 datetimes with timezone for ProfilePage and Article structured data", () => {
    const isoWithTz = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$/;
    const profilePage = node("ProfilePage");
    expect(String(profilePage.dateCreated)).toMatch(isoWithTz);
    expect(String(profilePage.dateModified)).toMatch(isoWithTz);
    expect(makingJsonLd.datePublished).toMatch(isoWithTz);
    expect(makingJsonLd.dateModified).toMatch(isoWithTz);
  });

  it("has no em dashes", () => {
    for (const text of [
      JSON.stringify([homeJsonLd, makingJsonLd, makingBreadcrumbJsonLd, metadata]),
      read("llms.txt"),
      read("llms-full.txt"),
      read("robots.txt"),
      read("site.webmanifest"),
    ]) {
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
    for (const href of [NOOR.url, NOOR.speaking, NOOR.linkedIn, "https://areej.io/noise-to-signal"]) {
      expect(container.querySelector(`.making-maker a[href="${href}"]`), href).not.toBeNull();
    }
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.textContent).not.toContain("—");
  });
});
