"use client";

import type { FormEvent } from "react";
import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { Job } from "@/lib/jobs/types";
import {
  CATEGORIES,
  DEFAULTS,
  EMPLOYMENT_TYPES,
  LOCATIONS,
} from "@/lib/jobs/types";
import { fromClosingDay, toClosingDay } from "@/lib/jobs/closing-date";
import { randomSlugSuffix, slugFromTitle } from "@/lib/jobs/slug";
import { validateForm, type JobFormData } from "@/lib/jobs/validation";
import { formatCategoryLabel, formatOptionLabel } from "@/lib/yasmin/labels";
import {
  normalizeEditorHtml,
  prepareIncomingHtml,
} from "@/lib/yasmin/editor-html";
import { withBasePath } from "@/lib/base-path";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { RichTextEditor } from "./rich-text-editor";
import { SeatLivePreview } from "./seat-live-preview";
import {
  ChipField,
  describedBy,
  EditorField,
  EditorSelect,
  EditorTextArea,
  EditorTextInput,
  editorPrimaryButton,
  editorQuietButton,
  LockedContactField,
} from "./editor-fields";
import { ArrowLeft, ExternalLink, Eye } from "lucide-react";

export type JobEditorHandle = {
  requestLeave: (action?: () => void) => void;
};

type JobEditorProps = {
  ref?: React.Ref<JobEditorHandle>;
  job?: Job | null;
  initialDraft?: Partial<Job> | null;
  saving: boolean;
  onSave: (data: JobFormData, jobId: string | null) => void | Promise<void>;
  onCancel: () => void;
};

type FormState = {
  title: string;
  titleAr: string;
  slug: string;
  category: string;
  location: string;
  employmentType: string;
  companyName: string;
  salary: string;
  /** Year-month-day, or empty to keep the role open. */
  closingDay: string;
  shortDescription: string;
  fullDescription: string;
  fullDescriptionAr: string;
  contactWhatsApp: string;
  contactEmail: string;
  tallyFormId: string;
  allowWhatsApp: boolean;
  allowEmail: boolean;
  allowBooking: boolean;
  bookingLink: string;
  isActive: boolean;
};

type DescTab = "en" | "ar" | "both";

const QUICK_CATEGORIES = [
  "hospitality",
  "fnb",
  "tech",
  "marketing",
  "design",
  "aviation",
] as const;

const QUICK_LOCATIONS = [
  "Amman, Jordan",
  "Dubai, UAE",
  "Riyadh, Saudi Arabia",
  "Doha, Qatar",
  "Remote",
] as const;

const EMPTY: FormState = {
  title: "",
  titleAr: "",
  slug: "",
  category: "",
  location: "",
  employmentType: "",
  companyName: "",
  salary: "",
  closingDay: "",
  shortDescription: "",
  fullDescription: "",
  fullDescriptionAr: "",
  contactWhatsApp: DEFAULTS.whatsApp,
  contactEmail: DEFAULTS.email,
  tallyFormId: "",
  allowWhatsApp: true,
  allowEmail: true,
  allowBooking: false,
  bookingLink: DEFAULTS.calLink,
  isActive: true,
};

const FIELD_ORDER = [
  "title",
  "titleAr",
  "category",
  "location",
  "employmentType",
  "companyName",
  "salary",
  "closingDay",
  "slug",
  "shortDescription",
  "contactWhatsApp",
  "contactEmail",
  "bookingLink",
] as const;

function jobToForm(job?: Partial<Job> | null): FormState {
  if (!job) return { ...EMPTY };
  return {
    title: job.title || "",
    titleAr: job.titleAr || "",
    slug: job.slug || "",
    category: job.category || "",
    location: job.location || "",
    employmentType: String(job.employmentType || ""),
    companyName: job.companyName || "",
    salary: job.salary || "",
    closingDay: toClosingDay(job.expiresAt),
    shortDescription: job.shortDescription || "",
    fullDescription: job.fullDescription || "",
    fullDescriptionAr: job.fullDescriptionAr || "",
    contactWhatsApp: job.contactWhatsApp || DEFAULTS.whatsApp,
    contactEmail: job.contactEmail || DEFAULTS.email,
    tallyFormId: job.tallyFormId || "",
    allowWhatsApp: job.allowWhatsApp !== false,
    allowEmail: job.allowEmail !== false,
    allowBooking: job.allowBooking === true,
    bookingLink: job.bookingLink || DEFAULTS.calLink,
    isActive: job.isActive !== false,
  };
}

function contactPayload(
  form: FormState,
  whatsAppCustom: boolean,
  emailCustom: boolean,
  bookingCustom: boolean,
): FormState {
  return {
    ...form,
    contactWhatsApp: whatsAppCustom ? form.contactWhatsApp : DEFAULTS.whatsApp,
    contactEmail: emailCustom ? form.contactEmail : DEFAULTS.email,
    bookingLink: form.allowBooking
      ? bookingCustom
        ? form.bookingLink
        : DEFAULTS.calLink
      : "",
  };
}

function sameHtml(a: string, b: string) {
  return (
    normalizeEditorHtml(prepareIncomingHtml(a)) ===
    normalizeEditorHtml(prepareIncomingHtml(b))
  );
}

function sameListing(a: FormState, b: FormState) {
  return (Object.keys(a) as (keyof FormState)[]).every((key) => {
    if (key === "fullDescription" || key === "fullDescriptionAr") {
      return sameHtml(a[key], b[key]);
    }
    return a[key] === b[key];
  });
}

function hasRichContent(html: string): boolean {
  return Boolean(html.replace(/<[^>]+>/g, " ").trim());
}

export function JobEditor({
  ref,
  job,
  initialDraft,
  saving,
  onSave,
  onCancel,
}: JobEditorProps) {
  const isEdit = Boolean(job?.id);
  const seed = isEdit ? job : initialDraft;
  const [form, setForm] = useState<FormState>(() => jobToForm(seed));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [descTab, setDescTab] = useState<DescTab>("en");
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [slugOpen, setSlugOpen] = useState(false);
  const [slugManual, setSlugManual] = useState(() =>
    Boolean(isEdit ? job?.slug : initialDraft?.slug),
  );
  const [slugSuffix, setSlugSuffix] = useState(() => randomSlugSuffix());
  const [whatsAppCustom, setWhatsAppCustom] = useState(() =>
    Boolean(seed?.contactWhatsApp && seed.contactWhatsApp !== DEFAULTS.whatsApp),
  );
  const [emailCustom, setEmailCustom] = useState(() =>
    Boolean(seed?.contactEmail && seed.contactEmail !== DEFAULTS.email),
  );
  const [bookingCustom, setBookingCustom] = useState(() =>
    Boolean(seed?.bookingLink && seed.bookingLink !== DEFAULTS.calLink),
  );
  const [discardOpen, setDiscardOpen] = useState(false);
  const [baseline] = useState(() =>
    contactPayload(
      jobToForm(seed),
      Boolean(seed?.contactWhatsApp && seed.contactWhatsApp !== DEFAULTS.whatsApp),
      Boolean(seed?.contactEmail && seed.contactEmail !== DEFAULTS.email),
      Boolean(seed?.bookingLink && seed.bookingLink !== DEFAULTS.calLink),
    ),
  );
  const pendingLeave = useRef<(() => void) | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const titleArRef = useRef<HTMLInputElement>(null);
  const slugRef = useRef<HTMLInputElement>(null);
  const categoryRef = useRef<HTMLInputElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);
  const employmentRef = useRef<HTMLSelectElement>(null);
  const companyRef = useRef<HTMLInputElement>(null);
  const salaryRef = useRef<HTMLInputElement>(null);
  const shortRef = useRef<HTMLTextAreaElement>(null);
  const whatsAppRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const bookingRef = useRef<HTMLInputElement>(null);

  const dirty = !sameListing(
    contactPayload(form, whatsAppCustom, emailCustom, bookingCustom),
    baseline,
  );

  const requestLeave = useCallback(
    (action?: () => void) => {
      if (saving) return;
      const next = action ?? onCancel;
      if (!dirty) {
        next();
        return;
      }
      pendingLeave.current = next;
      setDiscardOpen(true);
    },
    [dirty, onCancel, saving],
  );

  useImperativeHandle(ref, () => ({ requestLeave }), [requestLeave]);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!dirty) return;
    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "title" && !slugManual) {
        next.slug = slugFromTitle(String(value), slugSuffix);
      }
      return next;
    });
    setErrors((prev) => {
      if (!prev[key] && !prev.applyChannels) return prev;
      const copy = { ...prev };
      delete copy[key];
      if (
        key === "allowWhatsApp" ||
        key === "allowEmail" ||
        key === "allowBooking" ||
        key === "tallyFormId"
      ) {
        delete copy.applyChannels;
      }
      return copy;
    });
  }

  function applyPreset(preset: "standard" | "email" | "exec") {
    const nextChannels =
      preset === "email"
        ? { allowWhatsApp: false, allowEmail: true, allowBooking: false }
        : preset === "exec"
          ? { allowWhatsApp: false, allowEmail: true, allowBooking: true }
          : { allowWhatsApp: true, allowEmail: true, allowBooking: false };
    setForm((prev) => ({ ...prev, ...nextChannels }));
    setErrors((prev) => {
      if (!prev.applyChannels && !prev.bookingLink) return prev;
      const copy = { ...prev };
      delete copy.applyChannels;
      if (!nextChannels.allowBooking) delete copy.bookingLink;
      return copy;
    });
  }

  function focusField(name: string) {
    const node =
      name === "title"
        ? titleRef.current
        : name === "titleAr"
          ? titleArRef.current
          : name === "slug"
            ? slugRef.current
            : name === "category"
              ? categoryRef.current
              : name === "location"
                ? locationRef.current
                : name === "employmentType"
                  ? employmentRef.current
                  : name === "companyName"
                    ? companyRef.current
                    : name === "salary"
                      ? salaryRef.current
                      : name === "shortDescription"
                        ? shortRef.current
                        : name === "contactWhatsApp"
                          ? whatsAppRef.current
                          : name === "contactEmail"
                            ? emailRef.current
                            : name === "bookingLink"
                              ? bookingRef.current
                              : document.getElementById(`field-${name}`);
    if (!node) return;
    node.focus();
    if (typeof node.scrollIntoView === "function") {
      node.scrollIntoView({ block: "center", inline: "nearest" });
    }
  }

  function submitWithStatus(overrideIsActive?: boolean) {
    const baseData = contactPayload(
      form,
      whatsAppCustom,
      emailCustom,
      bookingCustom,
    );
    const data: FormState =
      typeof overrideIsActive === "boolean"
        ? { ...baseData, isActive: overrideIsActive }
        : baseData;
    const { closingDay, ...fields } = data;
    const result = validateForm(fields);
    const dateChanged = closingDay !== baseline.closingDay;
    if (dateChanged && closingDay && closingDay < toClosingDay(new Date())) {
      result.valid = false;
      result.errors.closingDay = "Pick today or a later day, or clear it.";
    }
    if (!result.valid) {
      setErrors(result.errors);
      if (result.errors.slug) setSlugOpen(true);
      const first =
        FIELD_ORDER.find((key) => result.errors[key]) ??
        Object.keys(result.errors)[0];
      if (first) focusField(first);
      return;
    }
    void onSave(
      dateChanged || !isEdit
        ? { ...fields, expiresAt: fromClosingDay(closingDay) }
        : fields,
      job?.id ?? null,
    );
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    submitWithStatus(isEdit ? undefined : true);
  }

  function dismissDiscard() {
    pendingLeave.current = null;
    setDiscardOpen(false);
  }

  function confirmDiscard() {
    const action = pendingLeave.current ?? onCancel;
    pendingLeave.current = null;
    setDiscardOpen(false);
    action();
  }

  function blockEnterSubmit(event: React.KeyboardEvent<HTMLFormElement>) {
    if (event.key !== "Enter") return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (target instanceof HTMLTextAreaElement) return;
    if (target instanceof HTMLInputElement || target.closest(".tiptap-editor")) {
      event.preventDefault();
    }
  }

  const errorCount = Object.keys(errors).length;
  const titleId = "field-title";
  const titleArId = "field-titleAr";
  const slugId = "field-slug";
  const typeId = "field-employmentType";
  const companyId = "field-companyName";
  const salaryId = "field-salary";
  const closingId = "field-closingDay";
  const shortId = "field-shortDescription";
  const tallyId = "field-tallyFormId";

  const presetHint =
    !form.allowWhatsApp && form.allowEmail && form.allowBooking
      ? "Best for senior or confidential searches: candidates book a quick intro call or send their CV by email."
      : !form.allowWhatsApp && form.allowEmail && !form.allowBooking
        ? "Clean inbox mode: keeps WhatsApp quiet for high-volume roles."
        : form.allowWhatsApp && form.allowEmail && !form.allowBooking
          ? "Standard open seat: candidates can reach you directly on WhatsApp or email."
          : "Custom door mix active for this seat.";

  const hasEnglishBody = hasRichContent(form.fullDescription);
  const hasArabicBody = hasRichContent(form.fullDescriptionAr);
  const showSlugRow = slugOpen || Boolean(errors.slug);

  const presetActiveClass =
    "inline-flex min-h-10 touch-manipulation items-center justify-center rounded-full bg-[#3d0a26] px-4 text-xs font-semibold text-[#dcf25a] select-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3d0a26]";
  const presetIdleClass =
    "inline-flex min-h-10 touch-manipulation items-center justify-center rounded-full border border-[#cfb5c2] bg-white px-4 text-xs font-semibold text-[#3d0a26] select-none transition-colors hover:bg-[#f6dbe4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3d0a26]";

  return (
    <div className="min-w-0">
      <form
        id="job-editor-form"
        noValidate
        onSubmit={handleSubmit}
        onKeyDown={blockEnterSubmit}
      >
        {/* Flat plum workshop header */}
        <section className="ys-stage pt-[calc(5.25rem+env(safe-area-inset-top,0px))] pb-14 sm:pb-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <button
                  type="button"
                  onClick={() => requestLeave()}
                  disabled={saving}
                  className="mb-3 inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-[#f6dbe4] transition-colors hover:text-[#dcf25a] disabled:opacity-60"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  <span>Back to your seats</span>
                </button>
                <h1 className="text-3xl leading-[1.02] font-semibold tracking-[-0.04em] text-[#fffafb] sm:text-5xl">
                  {isEdit
                    ? "Edit seat"
                    : initialDraft
                      ? "Duplicate seat"
                      : "Put out a new chair"}
                </h1>
                <p className="mt-2 text-base text-[#f6dbe4]">
                  Write it like an invitation, not a job description.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobilePreviewOpen(true)}
                  className="inline-flex min-h-10 touch-manipulation items-center gap-2 rounded-full border border-[#fffafb]/25 px-4 text-xs font-semibold text-[#fffafb] transition-colors hover:bg-[#4d1031] lg:hidden"
                >
                  <Eye className="size-4" aria-hidden="true" />
                  <span>Preview</span>
                </button>

                {isEdit && job?.slug ? (
                  <a
                    href={withBasePath(`/jobs/?id=${encodeURIComponent(job.slug)}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#dcf25a]/45 px-4 text-xs font-semibold text-[#dcf25a] transition-colors hover:bg-[#4d1031]"
                  >
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                    <span>Visit on /jobs</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : null}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {(
                [
                  { id: "basic-info", label: "The seat" },
                  { id: "description", label: "The story" },
                  { id: "contact", label: "Open doors" },
                ] as const
              ).map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    const el = document.querySelector(`[data-section="${sec.id}"]`);
                    if (el && typeof el.scrollIntoView === "function") {
                      el.scrollIntoView({ behavior: "smooth", block: "start" });
                    }
                  }}
                  className="inline-flex min-h-9 items-center rounded-full border border-[#fffafb]/20 bg-[#4d1031] px-4 text-xs font-semibold text-[#fffafb] transition-colors hover:border-[#dcf25a] hover:text-[#dcf25a]"
                >
                  {sec.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Curved warm paper split-screen workshop */}
        <section className="ys-sheet -mt-6 pt-8 pb-36 sm:pt-10">
          <div className="mx-auto w-full max-w-6xl min-w-0 px-4 sm:px-6">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.85fr)] lg:items-start">
              <div className="min-w-0 space-y-6">
                {/* Section 1: The seat */}
                <section
                  data-section="basic-info"
                  className="rounded-2xl border border-[#ead8e0] bg-white p-5 sm:p-6"
                >
                  <h2 className="text-xl font-semibold tracking-[-0.025em] text-[#3d0a26]">
                    The seat
                  </h2>
                  <p className="mt-1 text-sm text-[#6d4359]">
                    The basics someone spots first on the Seating Room board.
                  </p>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <EditorField
                      id={titleId}
                      label="Title"
                      required
                      error={errors.title}
                    >
                      <EditorTextInput
                        ref={titleRef}
                        id={titleId}
                        name="title"
                        value={form.title}
                        maxLength={120}
                        placeholder="e.g. Executive Chef"
                        invalid={Boolean(errors.title)}
                        aria-describedby={describedBy(titleId, {
                          error: Boolean(errors.title),
                        })}
                        onChange={(event) => setField("title", event.target.value)}
                      />
                    </EditorField>

                    <EditorField
                      id={titleArId}
                      label="Title (Arabic)"
                      error={errors.titleAr}
                    >
                      <EditorTextInput
                        ref={titleArRef}
                        id={titleArId}
                        name="titleAr"
                        dir="rtl"
                        lang="ar"
                        value={form.titleAr}
                        maxLength={120}
                        placeholder="العنوان بالعربية"
                        invalid={Boolean(errors.titleAr)}
                        aria-describedby={describedBy(titleArId, {
                          error: Boolean(errors.titleAr),
                        })}
                        onChange={(event) => setField("titleAr", event.target.value)}
                      />
                    </EditorField>

                    <div className="space-y-2 sm:col-span-2">
                      <ChipField
                        label="Category"
                        required
                        name="category"
                        value={form.category}
                        options={CATEGORIES}
                        error={errors.category}
                        placeholder="Type or pick a category"
                        formatLabel="category"
                        inputRef={categoryRef}
                        onChange={(value) => setField("category", value)}
                      />
                      <div className="flex flex-wrap gap-1.5" aria-label="Quick categories">
                        {QUICK_CATEGORIES.map((cat) => {
                          const active = form.category.trim().toLowerCase() === cat;
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setField("category", cat)}
                              className={`min-h-8 rounded-full px-3 text-xs font-semibold transition-colors ${
                                active
                                  ? "bg-[#3d0a26] text-[#dcf25a]"
                                  : "bg-[#f6dbe4] text-[#3d0a26] hover:bg-[#3d0a26] hover:text-[#fffafb]"
                              }`}
                            >
                              {formatCategoryLabel(cat)}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2 sm:col-span-2">
                      <ChipField
                        label="Location"
                        required
                        name="location"
                        value={form.location}
                        options={LOCATIONS}
                        error={errors.location}
                        placeholder="Type or pick a city"
                        helpText="Matching locations share one filter chair on /jobs."
                        inputRef={locationRef}
                        onChange={(value) => setField("location", value)}
                      />
                      <div className="flex flex-wrap gap-1.5" aria-label="Quick locations">
                        {QUICK_LOCATIONS.map((loc) => {
                          const active = form.location.trim() === loc;
                          return (
                            <button
                              key={loc}
                              type="button"
                              onClick={() => setField("location", loc)}
                              className={`min-h-8 rounded-full px-3 text-xs font-semibold transition-colors ${
                                active
                                  ? "bg-[#3d0a26] text-[#dcf25a]"
                                  : "bg-[#f6dbe4] text-[#3d0a26] hover:bg-[#3d0a26] hover:text-[#fffafb]"
                              }`}
                            >
                              {loc}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <EditorField
                      id={typeId}
                      label="Employment type"
                      required
                      error={errors.employmentType}
                    >
                      <EditorSelect
                        ref={employmentRef}
                        id={typeId}
                        name="employmentType"
                        value={form.employmentType}
                        invalid={Boolean(errors.employmentType)}
                        aria-describedby={describedBy(typeId, {
                          error: Boolean(errors.employmentType),
                        })}
                        onChange={(event) =>
                          setField("employmentType", event.target.value)
                        }
                      >
                        <option value="" disabled>
                          Select type
                        </option>
                        {EMPLOYMENT_TYPES.map((opt) => (
                          <option key={opt} value={opt}>
                            {formatOptionLabel(opt)}
                          </option>
                        ))}
                      </EditorSelect>
                    </EditorField>

                    <EditorField id={salaryId} label="Salary" error={errors.salary}>
                      <EditorTextInput
                        ref={salaryRef}
                        id={salaryId}
                        name="salary"
                        value={form.salary}
                        maxLength={100}
                        placeholder="e.g. JOD 1,800 - 2,400 / month"
                        invalid={Boolean(errors.salary)}
                        aria-describedby={describedBy(salaryId, {
                          error: Boolean(errors.salary),
                        })}
                        onChange={(event) => setField("salary", event.target.value)}
                      />
                    </EditorField>

                    <EditorField
                      id={companyId}
                      label="Company"
                      error={errors.companyName}
                      hint="Leave blank for confidential searches."
                      className="sm:col-span-2"
                    >
                      <EditorTextInput
                        ref={companyRef}
                        id={companyId}
                        name="companyName"
                        value={form.companyName}
                        maxLength={120}
                        placeholder="e.g. Boutique Hospitality Group"
                        invalid={Boolean(errors.companyName)}
                        aria-describedby={describedBy(companyId, {
                          hint: true,
                          error: Boolean(errors.companyName),
                        })}
                        onChange={(event) =>
                          setField("companyName", event.target.value)
                        }
                      />
                    </EditorField>

                    <EditorField
                      id={closingId}
                      label="Closing date"
                      error={errors.closingDay}
                      hint={
                        form.closingDay
                          ? "After this day it comes off your site by itself. We'll check with you the week before."
                          : "Leave it empty to keep the role open until you hide it."
                      }
                    >
                      <EditorTextInput
                        id={closingId}
                        name="closingDay"
                        type="date"
                        value={form.closingDay}
                        min={toClosingDay(new Date())}
                        invalid={Boolean(errors.closingDay)}
                        aria-describedby={describedBy(closingId, {
                          hint: true,
                          error: Boolean(errors.closingDay),
                        })}
                        onChange={(event) =>
                          setField("closingDay", event.target.value)
                        }
                      />
                    </EditorField>

                    <div className="sm:col-span-2">
                      <button
                        type="button"
                        aria-expanded={showSlugRow}
                        onClick={() => setSlugOpen((prev) => !prev)}
                        className="text-xs font-semibold text-[#8c2458] underline decoration-[#8c2458]/50 underline-offset-4 transition-opacity hover:opacity-80"
                      >
                        {showSlugRow
                          ? "Hide page link settings"
                          : `Customize page link${form.slug ? ` (/jobs/?id=${form.slug})` : ""}`}
                      </button>

                      {/* Kept mounted so validation focus on #field-slug always succeeds. */}
                      <div className={showSlugRow ? "mt-3" : "hidden"}>
                        <EditorField
                          id={slugId}
                          label="Permalink slug"
                          required
                          error={errors.slug}
                          hint={
                            form.slug
                              ? `Live path: /jobs/?id=${form.slug}`
                              : "Auto-generated from the title with a short unique id."
                          }
                        >
                          <div className="flex items-center gap-2">
                            <EditorTextInput
                              ref={slugRef}
                              id={slugId}
                              name="slug"
                              value={form.slug}
                              maxLength={80}
                              placeholder="auto-generated-from-title"
                              autoComplete="off"
                              spellCheck={false}
                              invalid={Boolean(errors.slug)}
                              aria-describedby={describedBy(slugId, {
                                hint: true,
                                error: Boolean(errors.slug),
                              })}
                              onChange={(event) => {
                                setSlugManual(true);
                                setField("slug", event.target.value);
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const nextSuffix = randomSlugSuffix();
                                setSlugSuffix(nextSuffix);
                                setSlugManual(false);
                                setForm((prev) => ({
                                  ...prev,
                                  slug: slugFromTitle(prev.title, nextSuffix),
                                }));
                                setErrors((prev) => {
                                  if (!prev.slug) return prev;
                                  const copy = { ...prev };
                                  delete copy.slug;
                                  return copy;
                                });
                              }}
                              className={`${editorQuietButton} shrink-0`}
                            >
                              Regenerate
                            </button>
                          </div>
                        </EditorField>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Section 2: The story */}
                <section
                  data-section="description"
                  className="min-w-0 rounded-2xl border border-[#ead8e0] bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <h2 className="text-xl font-semibold tracking-[-0.025em] text-[#3d0a26]">
                        The story
                      </h2>
                      <p className="mt-1 text-sm text-[#6d4359]">
                        A candid hook for the poster, and the full story for the Interview Room.
                      </p>
                    </div>

                    <div
                      className="inline-flex self-start rounded-full bg-[#f6dbe4] p-0.5"
                      role="group"
                      aria-label="Description editor language"
                    >
                      {(
                        [
                          { key: "en", label: "English", filled: hasEnglishBody },
                          { key: "ar", label: "العربية", filled: hasArabicBody },
                          {
                            key: "both",
                            label: "Both",
                            filled: hasEnglishBody && hasArabicBody,
                          },
                        ] as const
                      ).map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          aria-pressed={descTab === item.key}
                          onClick={() => setDescTab(item.key)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                            descTab === item.key
                              ? "bg-[#3d0a26] text-[#dcf25a]"
                              : "text-[#3d0a26] hover:bg-white/60"
                          }`}
                        >
                          <span
                            className={`size-1.5 rounded-full ${
                              item.filled
                                ? descTab === item.key
                                  ? "bg-[#dcf25a]"
                                  : "bg-[#8c2458]"
                                : "bg-current opacity-25"
                            }`}
                            aria-hidden="true"
                          />
                          <span lang={item.key === "ar" ? "ar" : undefined}>
                            {item.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 min-w-0 space-y-5">
                    <EditorField
                      id={shortId}
                      label="Short description"
                      error={errors.shortDescription}
                      hint={`${form.shortDescription.length} / 300`}
                    >
                      <EditorTextArea
                        ref={shortRef}
                        id={shortId}
                        name="shortDescription"
                        dir="auto"
                        value={form.shortDescription}
                        maxLength={300}
                        rows={3}
                        placeholder="One or two candid lines on what makes this seat exciting"
                        invalid={Boolean(errors.shortDescription)}
                        aria-describedby={describedBy(shortId, {
                          hint: true,
                          error: Boolean(errors.shortDescription),
                        })}
                        onChange={(event) =>
                          setField("shortDescription", event.target.value)
                        }
                      />
                    </EditorField>

                    {/* Both Tiptap editors remain mounted so state never resets when toggling tabs. */}
                    <div className={descTab === "ar" ? "hidden" : "min-w-0"}>
                      <EditorField
                        id="field-fullDescription"
                        label="Full description"
                        className="min-w-0"
                      >
                        <RichTextEditor
                          id="field-fullDescription"
                          aria-labelledby="field-fullDescription-label"
                          aria-label="Full description"
                          value={form.fullDescription}
                          onChange={(html) => setField("fullDescription", html)}
                          placeholder="Responsibilities, requirements, and who should sit in this seat"
                        />
                      </EditorField>
                    </div>

                    <div className={descTab === "en" ? "hidden" : "min-w-0"}>
                      <EditorField
                        id="field-fullDescriptionAr"
                        label="Full description (Arabic)"
                        className="min-w-0"
                      >
                        <RichTextEditor
                          id="field-fullDescriptionAr"
                          aria-labelledby="field-fullDescriptionAr-label"
                          aria-label="Full description (Arabic)"
                          value={form.fullDescriptionAr}
                          onChange={(html) => setField("fullDescriptionAr", html)}
                          placeholder="الوصف الكامل بالعربية..."
                          dir="rtl"
                        />
                      </EditorField>
                    </div>
                  </div>
                </section>

                {/* Section 3: Open doors */}
                <section
                  data-section="contact"
                  className="rounded-2xl border border-[#ead8e0] bg-white p-5 sm:p-6"
                >
                  <h2 className="text-xl font-semibold tracking-[-0.025em] text-[#3d0a26]">
                    Open doors
                  </h2>
                  <p className="mt-1 text-sm text-[#6d4359]">
                    Choose which doors feel right for this role. Defaults to WhatsApp and email.
                  </p>

                  <div
                    className="mt-4 flex flex-wrap gap-2"
                    role="group"
                    aria-label="Quick apply presets"
                  >
                    <button
                      type="button"
                      onClick={() => applyPreset("standard")}
                      className={
                        form.allowWhatsApp && form.allowEmail && !form.allowBooking
                          ? presetActiveClass
                          : presetIdleClass
                      }
                    >
                      WhatsApp + Email
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset("email")}
                      className={
                        !form.allowWhatsApp && form.allowEmail && !form.allowBooking
                          ? presetActiveClass
                          : presetIdleClass
                      }
                    >
                      Email only
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset("exec")}
                      className={
                        !form.allowWhatsApp && form.allowEmail && form.allowBooking
                          ? presetActiveClass
                          : presetIdleClass
                      }
                    >
                      Exec call + Email
                    </button>
                  </div>
                  <p className="mt-2.5 text-xs text-[#6d4359]">{presetHint}</p>

                  {errors.applyChannels ? (
                    <p
                      id="field-applyChannels-error"
                      role="alert"
                      className="mt-4 text-sm font-medium text-[#b4233c]"
                    >
                      {errors.applyChannels}
                    </p>
                  ) : null}

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#ead8e0] bg-[#fffafb] p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <label
                            htmlFor="field-allowWhatsApp"
                            className="text-sm font-semibold text-[#3d0a26]"
                          >
                            WhatsApp
                          </label>
                          <p className="text-xs text-[#6d4359]">
                            Turn off for high-volume roles.
                          </p>
                        </div>
                        <Switch
                          id="field-allowWhatsApp"
                          checked={form.allowWhatsApp}
                          onCheckedChange={(checked) =>
                            setField("allowWhatsApp", Boolean(checked))
                          }
                        />
                      </div>
                      {form.allowWhatsApp ? (
                        <div className="mt-4">
                          <LockedContactField
                            label="WhatsApp number"
                            name="contactWhatsApp"
                            value={form.contactWhatsApp}
                            custom={whatsAppCustom}
                            error={errors.contactWhatsApp}
                            placeholder="e.g. 971501234567"
                            helpText="Digits only, 7-15."
                            inputMode="numeric"
                            maxLength={15}
                            inputRef={whatsAppRef}
                            onToggleCustom={() => {
                              if (whatsAppCustom) {
                                setWhatsAppCustom(false);
                                setField("contactWhatsApp", DEFAULTS.whatsApp);
                              } else {
                                setWhatsAppCustom(true);
                                setField("contactWhatsApp", "");
                              }
                            }}
                            onChange={(value) => setField("contactWhatsApp", value)}
                          />
                        </div>
                      ) : (
                        <p className="mt-3 text-xs text-[#6d4359]">
                          Hidden on this listing.
                        </p>
                      )}
                    </div>

                    <div className="rounded-xl border border-[#ead8e0] bg-[#fffafb] p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <label
                            htmlFor="field-allowEmail"
                            className="text-sm font-semibold text-[#3d0a26]"
                          >
                            Email
                          </label>
                          <p className="text-xs text-[#6d4359]">
                            Clean inbox option for CVs and notes.
                          </p>
                        </div>
                        <Switch
                          id="field-allowEmail"
                          checked={form.allowEmail}
                          onCheckedChange={(checked) =>
                            setField("allowEmail", Boolean(checked))
                          }
                        />
                      </div>
                      {form.allowEmail ? (
                        <div className="mt-4">
                          <LockedContactField
                            label="Email address"
                            name="contactEmail"
                            type="email"
                            value={form.contactEmail}
                            custom={emailCustom}
                            error={errors.contactEmail}
                            placeholder="e.g. hr@company.com"
                            inputRef={emailRef}
                            onToggleCustom={() => {
                              if (emailCustom) {
                                setEmailCustom(false);
                                setField("contactEmail", DEFAULTS.email);
                              } else {
                                setEmailCustom(true);
                                setField("contactEmail", "");
                              }
                            }}
                            onChange={(value) => setField("contactEmail", value)}
                          />
                        </div>
                      ) : (
                        <p className="mt-3 text-xs text-[#6d4359]">
                          Hidden on this listing.
                        </p>
                      )}
                    </div>

                    <div className="rounded-xl border border-[#ead8e0] bg-[#fffafb] p-4 sm:col-span-2">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <label
                            htmlFor="field-allowBooking"
                            className="text-sm font-semibold text-[#3d0a26]"
                          >
                            Book an intro call (Cal.com)
                          </label>
                          <p className="text-xs text-[#6d4359]">
                            Best for senior or confidential roles. Keep off for high-volume openings to protect your calendar.
                          </p>
                        </div>
                        <Switch
                          id="field-allowBooking"
                          checked={form.allowBooking}
                          onCheckedChange={(checked) =>
                            setField("allowBooking", Boolean(checked))
                          }
                        />
                      </div>
                      {form.allowBooking ? (
                        <div className="mt-4">
                          <LockedContactField
                            label="Cal.com link"
                            name="bookingLink"
                            type="url"
                            value={form.bookingLink}
                            custom={bookingCustom}
                            error={errors.bookingLink}
                            placeholder="e.g. https://cal.com/yasminblasi/intro"
                            helpText="Optional separate Cal.com link for this role."
                            maxLength={300}
                            inputRef={bookingRef}
                            onToggleCustom={() => {
                              if (bookingCustom) {
                                setBookingCustom(false);
                                setField("bookingLink", DEFAULTS.calLink);
                              } else {
                                setBookingCustom(true);
                                setField("bookingLink", "");
                              }
                            }}
                            onChange={(value) => setField("bookingLink", value)}
                          />
                        </div>
                      ) : (
                        <p className="mt-3 text-xs text-[#6d4359]">
                          Off by default. Candidates will not see a call booking button.
                        </p>
                      )}
                    </div>

                    <EditorField
                      id={tallyId}
                      label="Tally form ID"
                      className="sm:col-span-2"
                      hint={
                        form.tallyFormId ? (
                          <a
                            href={`https://tally.so/forms/${encodeURIComponent(form.tallyFormId)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#8c2458] underline-offset-4 hover:underline"
                          >
                            Open form
                            <span className="sr-only"> (opens in a new tab)</span>
                          </a>
                        ) : (
                          <>
                            Optional. When set, this form is the primary apply path.{" "}
                            <a
                              href="https://tally.so/forms/create"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-[#8c2458] underline-offset-4 hover:underline"
                            >
                              Create a form
                              <span className="sr-only"> (opens in a new tab)</span>
                            </a>
                          </>
                        )
                      }
                    >
                      <EditorTextInput
                        id={tallyId}
                        name="tallyFormId"
                        value={form.tallyFormId}
                        placeholder="e.g. wMqROP"
                        autoComplete="off"
                        spellCheck={false}
                        aria-describedby={describedBy(tallyId, { hint: true })}
                        onChange={(event) => setField("tallyFormId", event.target.value)}
                      />
                    </EditorField>

                    {isEdit ? (
                      <div className="rounded-xl border border-[#ead8e0] bg-[#f7eef2] p-4 sm:col-span-2">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <label
                              htmlFor="field-isActive"
                              className="text-sm font-semibold text-[#3d0a26]"
                            >
                              Seat visibility
                            </label>
                            <p className="text-xs text-[#6d4359]">
                              {form.isActive
                                ? "Live on /jobs for candidates right now."
                                : "Saved quietly backstage. Hidden from /jobs."}
                            </p>
                          </div>
                          <Switch
                            id="field-isActive"
                            checked={form.isActive}
                            onCheckedChange={(checked) =>
                              setField("isActive", Boolean(checked))
                            }
                          />
                        </div>
                      </div>
                    ) : null}
                  </div>
                </section>
              </div>

              <aside
                aria-label="Live candidate preview"
                className="hidden lg:sticky lg:top-22 lg:block"
              >
                <SeatLivePreview data={form} onJumpToField={focusField} />
              </aside>
            </div>
          </div>
        </section>

        {/* Solid opaque sticky action bar */}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#ead8e0] bg-[#fffafb] pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-end sm:px-6">
            {errorCount > 0 ? (
              <p
                id="editor-form-error"
                role="alert"
                className="text-sm font-medium text-[#b4233c] sm:me-auto"
              >
                Check the highlighted fields before publishing.
              </p>
            ) : dirty ? (
              <p className="text-xs font-medium text-[#6d4359] sm:me-auto">
                Unsaved changes
              </p>
            ) : null}

            <div className="flex flex-wrap gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => requestLeave()}
                disabled={saving}
                className={`${editorQuietButton} flex-1 sm:flex-none`}
              >
                Cancel
              </button>

              {!isEdit ? (
                <button
                  type="button"
                  id="editor-draft-btn"
                  disabled={saving}
                  onClick={() => submitWithStatus(false)}
                  className={`${editorQuietButton} flex-1 sm:flex-none`}
                >
                  Save as draft
                </button>
              ) : null}

              <button
                type="submit"
                id="editor-save-btn"
                disabled={saving}
                aria-describedby={errorCount > 0 ? "editor-form-error" : undefined}
                className={`${editorPrimaryButton} flex-1 sm:flex-none`}
              >
                {saving
                  ? isEdit
                    ? "Saving..."
                    : "Publishing..."
                  : isEdit
                    ? "Save changes"
                    : "Publish seat"}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Mobile Preview Dialog */}
      <Dialog open={mobilePreviewOpen} onOpenChange={setMobilePreviewOpen}>
        <DialogContent className="hf-admin max-h-[88dvh] overflow-y-auto rounded-2xl border border-[#ead8e0] bg-[#fffafb] p-5 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold tracking-[-0.025em] text-[#3d0a26]">
              Candidate preview
            </DialogTitle>
            <DialogDescription className="text-xs text-[#6d4359]">
              How this seat looks on the public /jobs board.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2">
            <SeatLivePreview
              data={form}
              onJumpToField={(field) => {
                setMobilePreviewOpen(false);
                window.setTimeout(() => focusField(field), 150);
              }}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Discard Changes Dialog */}
      <Dialog
        open={discardOpen}
        onOpenChange={(open) => {
          if (!open) dismissDiscard();
        }}
      >
        <DialogContent
          className="hf-admin rounded-2xl border border-[#ead8e0] bg-[#fffafb] p-6 sm:max-w-md"
          showCloseButton={false}
        >
          <DialogHeader>
            <DialogTitle className="text-xl leading-snug font-semibold tracking-[-0.025em] text-[#3d0a26]">
              {isEdit ? "Leave without saving?" : "Discard this draft?"}
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-[#6d4359]">
              {isEdit
                ? "Changes to this listing will be lost."
                : "Nothing is published until you save."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="-mx-6 -mb-6 border-t border-[#ead8e0] bg-[#fffafb] p-6 sm:justify-stretch">
            <button
              type="button"
              onClick={dismissDiscard}
              className={`${editorQuietButton} flex-1`}
            >
              Keep editing
            </button>
            <button
              type="button"
              onClick={confirmDiscard}
              className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center rounded-full bg-[#b4233c] px-4 text-sm font-semibold text-white select-none transition-colors hover:bg-[#961c32] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b4233c]"
            >
              Discard
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
