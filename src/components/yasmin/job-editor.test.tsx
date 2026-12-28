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
});

function setNativeValue(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value",
  )?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}
