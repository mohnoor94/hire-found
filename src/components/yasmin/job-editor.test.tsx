import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { JobEditor } from "./job-editor";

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
      onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) =>
        onChange(event.target.value),
    }),
  createYasminEditorExtensions: () => [],
}));

describe("JobEditor", () => {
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

  it("shows a title error and keeps the draft when required fields are empty", () => {
    const onSave = vi.fn();
    const onCancel = vi.fn();

    act(() => {
      root.render(
        <JobEditor job={null} saving={false} onSave={onSave} onCancel={onCancel} />,
      );
    });

    const save = container.querySelector("#editor-save-btn") as HTMLButtonElement;
    act(() => {
      save.click();
    });

    expect(onSave).not.toHaveBeenCalled();
    expect(container.textContent).toContain("Title is required");
    expect(container.textContent).toContain(
      "Check the highlighted fields before publishing.",
    );
    expect(document.activeElement).toBe(container.querySelector("#field-title"));
  });

  it("asks before discarding a typed draft", () => {
    const onCancel = vi.fn();

    act(() => {
      root.render(
        <JobEditor job={null} saving={false} onSave={vi.fn()} onCancel={onCancel} />,
      );
    });

    const title = container.querySelector("#field-title") as HTMLInputElement;
    act(() => {
      setNativeValue(title, "Front Desk Agent");
    });

    const cancel = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent?.trim() === "Cancel",
    );
    expect(cancel).toBeTruthy();

    act(() => {
      cancel!.click();
    });

    expect(onCancel).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain("Discard this draft?");

    const discard = Array.from(document.body.querySelectorAll("button")).find(
      (button) => button.textContent === "Discard",
    );
    expect(discard).toBeTruthy();

    act(() => {
      discard!.click();
    });

    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("leaves immediately when nothing has changed", () => {
    const onCancel = vi.fn();

    act(() => {
      root.render(
        <JobEditor job={null} saving={false} onSave={vi.fn()} onCancel={onCancel} />,
      );
    });

    const cancel = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent?.trim() === "Cancel",
    );

    act(() => {
      cancel!.click();
    });

    expect(onCancel).toHaveBeenCalledOnce();
    expect(document.body.textContent).not.toContain("Discard this draft?");
  });
  it("applies Email only and Exec call + Email presets and saves channel flags", () => {
    const onSave = vi.fn();

    act(() => {
      root.render(
        <JobEditor job={null} saving={false} onSave={onSave} onCancel={vi.fn()} />,
      );
    });

    const presets = container.querySelector(
      '[aria-label="Quick apply presets"]',
    )!;
    const emailOnly = Array.from(presets.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Email only",
    )!;
    const execCall = Array.from(presets.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Exec call + Email",
    )!;

    act(() => {
      emailOnly.click();
    });
    expect(container.textContent).toContain("Hidden on this listing.");
    expect(container.querySelector("#field-contactWhatsApp")).toBeNull();
    expect(container.querySelector("#field-contactEmail")).toBeTruthy();
    expect(container.querySelector("#field-bookingLink")).toBeNull();

    act(() => {
      execCall.click();
    });
    expect(container.querySelector("#field-bookingLink")).toBeTruthy();

    act(() => {
      setNativeValue(
        container.querySelector("#field-title") as HTMLInputElement,
        "VP Operations",
      );
      setNativeValue(
        container.querySelector("#field-category") as HTMLInputElement,
        "hospitality",
      );
      setNativeValue(
        container.querySelector("#field-location") as HTMLInputElement,
        "Amman, Jordan",
      );
      const select = container.querySelector(
        "#field-employmentType",
      ) as HTMLSelectElement;
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLSelectElement.prototype,
        "value",
      )?.set;
      setter?.call(select, "full-time");
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });

    act(() => {
      (container.querySelector("#editor-save-btn") as HTMLButtonElement).click();
    });

    expect(onSave).toHaveBeenCalledOnce();
    const saved = onSave.mock.calls[0]![0];
    expect(saved.allowWhatsApp).toBe(false);
    expect(saved.allowEmail).toBe(true);
    expect(saved.allowBooking).toBe(true);
  });

  it("blocks publishing when all apply channels are turned off", () => {
    const onSave = vi.fn();

    act(() => {
      root.render(
        <JobEditor job={null} saving={false} onSave={onSave} onCancel={vi.fn()} />,
      );
    });

    const whatsAppSwitch = container.querySelector(
      "#field-allowWhatsApp",
    ) as HTMLButtonElement;
    const emailSwitch = container.querySelector(
      "#field-allowEmail",
    ) as HTMLButtonElement;

    act(() => {
      whatsAppSwitch.click();
      emailSwitch.click();
    });

    act(() => {
      (container.querySelector("#editor-save-btn") as HTMLButtonElement).click();
    });

    expect(onSave).not.toHaveBeenCalled();
    expect(container.textContent).toContain(
      "Enable at least one way to apply",
    );
  });

  it("supports quick location chips, live preview tabs, bilingual editor mounting, and Save as draft", () => {
    const onSave = vi.fn();

    act(() => {
      root.render(
        <JobEditor job={null} saving={false} onSave={onSave} onCancel={vi.fn()} />,
      );
    });

    act(() => {
      setNativeValue(
        container.querySelector("#field-title") as HTMLInputElement,
        "Head of People",
      );
    });

    const catGroup = container.querySelector('[aria-label="Quick categories"]')!;
    const techChip = Array.from(catGroup.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Tech",
    )!;
    const locGroup = container.querySelector('[aria-label="Quick locations"]')!;
    const ammanChip = Array.from(locGroup.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Amman, Jordan",
    )!;

    act(() => {
      techChip.click();
      ammanChip.click();
    });

    expect((container.querySelector("#field-location") as HTMLInputElement).value).toBe(
      "Amman, Jordan",
    );
    expect(container.querySelector(".ys-preview-poster")?.textContent).toContain(
      "Head of People",
    );
    expect(container.querySelector(".ys-preview-poster")?.textContent).toContain(
      "Amman, Jordan",
    );

    const previewGroup = container.querySelector('[aria-label="Preview view"]')!;
    const roomBtn = Array.from(previewGroup.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Interview Room",
    )!;
    act(() => {
      roomBtn.click();
    });
    expect(container.querySelector(".ys-preview-room")?.textContent).toContain(
      "Apply on WhatsApp",
    );

    // Switch to Arabic description tab and confirm English textarea stays mounted
    const descLangGroup = container.querySelector(
      '[aria-label="Description editor language"]',
    )!;
    const arTab = Array.from(descLangGroup.querySelectorAll("button")).find(
      (b) => b.textContent?.includes("العربية"),
    )!;
    act(() => {
      arTab.click();
    });
    expect(
      container.querySelector('textarea[aria-label="Full description"]'),
    ).toBeTruthy();
    expect(
      container.querySelector('textarea[aria-label="Full description (Arabic)"]'),
    ).toBeTruthy();

    const select = container.querySelector(
      "#field-employmentType",
    ) as HTMLSelectElement;
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLSelectElement.prototype,
        "value",
      )?.set;
      setter?.call(select, "full-time");
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });

    act(() => {
      (container.querySelector("#editor-draft-btn") as HTMLButtonElement).click();
    });

    expect(onSave).toHaveBeenCalledOnce();
    expect(onSave.mock.calls[0]![0]).toMatchObject({
      title: "Head of People",
      category: "tech",
      location: "Amman, Jordan",
      isActive: false,
    });
  });

  it("saves a closing date as the end of that day, and only when it changes", () => {
    const onSave = vi.fn();
    const job = {
      id: "j1",
      title: "Chef",
      slug: "chef-1",
      category: "fnb",
      location: "Amman, Jordan",
      employmentType: "full-time",
      allowEmail: true,
      isActive: true,
      createdAt: null,
      updatedAt: null,
      expiresAt: new Date(2099, 0, 17, 9, 0),
    };
    act(() => {
      root.render(
        <JobEditor job={job} saving={false} onSave={onSave} onCancel={vi.fn()} />,
      );
    });
    const field = container.querySelector("#field-closingDay") as HTMLInputElement;
    const save = () =>
      act(() =>
        (container.querySelector("#editor-save-btn") as HTMLButtonElement).click(),
      );
    expect(field.value).toBe("2099-01-17");

    save();
    expect(onSave.mock.lastCall![0]).not.toHaveProperty("expiresAt");
    expect(onSave.mock.lastCall![0]).not.toHaveProperty("closingDay");

    act(() => setNativeValue(field, "2099-02-01"));
    save();
    expect(onSave.mock.lastCall![0].expiresAt).toEqual(
      new Date(2099, 1, 1, 23, 59, 59, 999),
    );

    act(() => setNativeValue(field, ""));
    save();
    expect(onSave.mock.lastCall![0].expiresAt).toBeNull();

    act(() => setNativeValue(field, "2020-01-01"));
    save();
    expect(onSave).toHaveBeenCalledTimes(3);
    expect(container.textContent).toContain("Pick today or a later day");
  });
});

function setNativeValue(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value",
  )?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}
