import { describe, it, expect, vi } from "vitest";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

vi.mock("next/font/google", () => ({
  Familjen_Grotesk: () => ({ variable: "--font-familjen" }),
  Rubik: () => ({ variable: "--font-rubik" }),
}));

import { metadata as layoutMetadata } from "@/app/layout";
import { metadata as homeMetadata } from "@/app/page";
import { metadata as makingMetadata } from "@/app/finding-the-seat/page";
import { metadata as jobsMetadata } from "@/app/jobs/page.roles";
import { LLMS_FULL_URL, LLMS_URL } from "@/lib/seo/structured-data";

const ROOT = path.resolve(__dirname, "../../..");

describe("SEO and Social Preview Cards", () => {
  it("has valid non-empty og-hirefound-yasmin-blasi.jpg for homepage", () => {
    const ogImagePath = path.join(ROOT, "public/assets/og-hirefound-yasmin-blasi.jpg");
    expect(fs.existsSync(ogImagePath)).toBe(true);
    const stats = fs.statSync(ogImagePath);
    expect(stats.size).toBeGreaterThan(50 * 1024);
    expect(stats.size).toBeLessThan(300 * 1024); // Chat apps skip heavy pictures
  });

  it("has valid non-empty og-roles.jpg for jobs board", () => {
    const ogJobsPath = path.join(ROOT, "public/assets/og-roles.jpg");
    expect(fs.existsSync(ogJobsPath)).toBe(true);
    const stats = fs.statSync(ogJobsPath);
    expect(stats.size).toBeGreaterThan(50 * 1024);
    expect(stats.size).toBeLessThan(300 * 1024); // Chat apps skip heavy pictures
  });

  it("keeps titles and descriptions short enough for search results", () => {
    for (const metadata of [layoutMetadata, jobsMetadata]) {
      expect(String(metadata.title).length).toBeLessThanOrEqual(60);
      expect(String(metadata.description).length).toBeLessThanOrEqual(155);
    }
  });

  it("layout metadata contains valid OpenGraph and Twitter configurations without em dashes", () => {
    expect(layoutMetadata.title).toBeDefined();
    expect(layoutMetadata.description).toBeDefined();

    const titleStr = String(layoutMetadata.title);
    const descStr = String(layoutMetadata.description);

    expect(titleStr).not.toContain("—");
    expect(descStr).not.toContain("—");

    const og = layoutMetadata.openGraph;
    expect(og).toBeDefined();
    expect(String(og?.title)).not.toContain("—");
    expect(String(og?.description)).not.toContain("—");
    expect(og?.url).toBe("https://hirefound.com/");

    const ogImages = og?.images;
    expect(Array.isArray(ogImages)).toBe(true);
    const firstImg = (ogImages as Array<{ url: string; width: number; height: number; alt?: string }>)[0];
    expect(firstImg.url).toBe("https://hirefound.com/assets/og-hirefound-yasmin-blasi.jpg");
    expect(firstImg.width).toBe(1200);
    expect(firstImg.height).toBe(630);
    expect(firstImg.alt).not.toContain("—");

    const tw = layoutMetadata.twitter as Record<string, unknown> | undefined;
    expect(tw).toBeDefined();
    expect(tw?.card).toBe("summary_large_image");
    expect(String(tw?.title)).not.toContain("—");
    expect(String(tw?.description)).not.toContain("—");
  });

  it("jobs page metadata contains valid OpenGraph and Twitter configurations without em dashes", () => {
    expect(jobsMetadata.title).toBeDefined();
    expect(jobsMetadata.description).toBeDefined();

    const titleStr = String(jobsMetadata.title);
    const descStr = String(jobsMetadata.description);

    expect(titleStr).not.toContain("—");
    expect(descStr).not.toContain("—");

    const og = jobsMetadata.openGraph;
    expect(og).toBeDefined();
    expect(String(og?.title)).not.toContain("—");
    expect(String(og?.description)).not.toContain("—");
    expect(og?.url).toBe("https://hirefound.com/jobs/");

    const ogImages = og?.images;
    expect(Array.isArray(ogImages)).toBe(true);
    const firstImg = (ogImages as Array<{ url: string; width: number; height: number; alt?: string }>)[0];
    expect(firstImg.url).toBe("https://hirefound.com/assets/og-roles.jpg");
    expect(firstImg.width).toBe(1200);
    expect(firstImg.height).toBe(630);
    expect(firstImg.alt).not.toContain("—");

    const tw = jobsMetadata.twitter as Record<string, unknown> | undefined;
    expect(tw).toBeDefined();
    expect(tw?.card).toBe("summary_large_image");
    expect(String(tw?.title)).not.toContain("—");
    expect(String(tw?.description)).not.toContain("—");
  });

  it("exposes llms.txt and llms-full.txt markdown alternates on every public page metadata", () => {
    for (const metadata of [layoutMetadata, homeMetadata, makingMetadata, jobsMetadata]) {
      const markdown = metadata.alternates?.types?.["text/markdown"] as
        | Array<{ url: string; title?: string }>
        | undefined;
      expect(Array.isArray(markdown)).toBe(true);
      const urls = (markdown ?? []).map((entry) => entry.url);
      expect(urls).toContain(LLMS_URL);
      expect(urls).toContain(LLMS_FULL_URL);
      expect(JSON.stringify(metadata)).not.toContain("—");
    }
  });
});

describe("Google Search Console verification", () => {
  const verificationFile = "public/google2477dce98172acca.html";
  const expectedContent =
    "google-site-verification: google2477dce98172acca.html";
  const expectedSha256 =
    "2510f1de4dee7957b917fae82126235b64802642b7172df8710332bde6a87434";

  it("keeps the verification file intact as a regular file with exact content and checksum", () => {
    const filePath = path.join(ROOT, verificationFile);
    expect(fs.existsSync(filePath)).toBe(true);
    expect(fs.lstatSync(filePath).isFile()).toBe(true);

    const rawBuffer = fs.readFileSync(filePath);
    expect(rawBuffer.byteLength).toBe(53);
    expect(rawBuffer.toString("utf8")).toBe(expectedContent);

    const sha256 = crypto.createHash("sha256").update(rawBuffer).digest("hex");
    expect(sha256).toBe(expectedSha256);
  });
});
