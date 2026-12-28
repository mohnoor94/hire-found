"use client";

import { useState } from "react";
import { resolveApplyChannels, truncateText } from "@/lib/jobs/display";
import { formatCategoryLabel, formatEmploymentType } from "@/lib/yasmin/labels";
import { Seats } from "@/components/site/seats";
import { ChairEmblem } from "./dashboard-job-card";
import {
  ArrowUpRight,
  Calendar,
  Check,
  FileText,
  Mail,
  MessageCircle,
} from "lucide-react";

export type SeatPreviewData = {
  title: string;
  titleAr: string;
  category: string;
  location: string;
  employmentType: string;
  companyName: string;
  salary: string;
  shortDescription: string;
  fullDescription: string;
  fullDescriptionAr: string;
  allowWhatsApp: boolean;
  allowEmail: boolean;
  allowBooking: boolean;
  bookingLink: string;
  tallyFormId: string;
  isActive: boolean;
};

type PosterTone = "featured" | "blush" | "apricot";
type PreviewTab = "poster" | "room";

function stripHtmlText(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export function SeatLivePreview({
  data,
  onJumpToField,
}: {
  data: SeatPreviewData;
  onJumpToField: (field: string) => void;
}) {
  const [tab, setTab] = useState<PreviewTab>("poster");
  const [tone, setTone] = useState<PosterTone>("featured");

  const title = data.title.trim() || "Untitled role";
  const categoryLabel = data.category.trim()
    ? formatCategoryLabel(data.category.trim())
    : "Category";
  const typeLabel = data.employmentType
    ? formatEmploymentType(data.employmentType)
    : "";
  const locationLabel = data.location.trim() || "Location";
  const summary = data.shortDescription.trim();
  const hasArabic = Boolean(
    data.titleAr.trim() || stripHtmlText(data.fullDescriptionAr),
  );
  const hasFullEnglish = Boolean(stripHtmlText(data.fullDescription));
  const channels = resolveApplyChannels({
    tallyFormId: data.tallyFormId,
    allowWhatsApp: data.allowWhatsApp,
    allowEmail: data.allowEmail,
    allowBooking: data.allowBooking,
    bookingLink: data.bookingLink,
  });
  const anyDoorEnabled =
    data.allowWhatsApp ||
    data.allowEmail ||
    data.allowBooking ||
    Boolean(data.tallyFormId.trim());

  const primaryDoor: "tally" | "booking" | "whatsapp" | "email" =
    channels.hasTally
      ? "tally"
      : channels.hasBooking
        ? "booking"
        : channels.hasWhatsApp
          ? "whatsapp"
          : "email";

  const activeDoorSummary = [
    channels.hasTally ? "Tally" : null,
    channels.hasBooking ? "Intro call" : null,
    channels.hasWhatsApp ? "WhatsApp" : null,
    channels.hasEmail ? "Email" : null,
  ]
    .filter(Boolean)
    .join(" + ");

  const nudges: Array<{ field: string; label: string }> = [
    ...(!data.title.trim() ? [{ field: "title", label: "Add a title" }] : []),
    ...(!data.category.trim() ? [{ field: "category", label: "Pick a category" }] : []),
    ...(!data.location.trim() ? [{ field: "location", label: "Choose a city" }] : []),
    ...(!data.employmentType.trim()
      ? [{ field: "employmentType", label: "Pick employment type" }]
      : []),
    ...(!anyDoorEnabled
      ? [{ field: "allowWhatsApp", label: "Open at least one door" }]
      : []),
  ];

  const primaryFacts = [locationLabel, typeLabel].filter(Boolean);

  const beatOneTitle = channels.hasBooking
    ? "Book a quick intro or write in"
    : !channels.hasWhatsApp && channels.hasEmail && !channels.hasTally
      ? "Send your CV by email"
      : "Send your note or CV";

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#ead8e0] bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-[#3d0a26]">
              Live preview
            </p>
            <p className="text-xs text-[#6d4359]">
              Updates as you type
            </p>
          </div>

          <div
            className="inline-flex rounded-full bg-[#f6dbe4] p-0.5"
            role="group"
            aria-label="Preview view"
          >
            <button
              type="button"
              aria-pressed={tab === "poster"}
              onClick={() => setTab("poster")}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                tab === "poster"
                  ? "bg-[#3d0a26] text-[#dcf25a]"
                  : "text-[#3d0a26] hover:bg-white/60"
              }`}
            >
              Board Poster
            </button>
            <button
              type="button"
              aria-pressed={tab === "room"}
              onClick={() => setTab("room")}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                tab === "room"
                  ? "bg-[#3d0a26] text-[#dcf25a]"
                  : "text-[#3d0a26] hover:bg-white/60"
              }`}
            >
              Interview Room
            </button>
          </div>
        </div>

        <div className="ys-preview-canvas">
          {tab === "poster" ? (
            <div className="space-y-3">
              <div className="ys-preview-poster" data-tone={tone}>
                <div className="flex items-start justify-between gap-2">
                  <div className="ys-preview-poster-kicker">
                    {tone === "featured" ? (
                      <span className="ys-preview-poster-badge">
                        Featured seat
                      </span>
                    ) : null}
                    <span>{categoryLabel}</span>
                    {hasArabic ? (
                      <span dir="ltr" className="ys-preview-poster-lang">
                        <span>EN</span>
                        {" / "}
                        <span lang="ar">العربية</span>
                      </span>
                    ) : null}
                    {data.allowBooking ? (
                      <span className="ys-preview-poster-lang">Intro call</span>
                    ) : null}
                  </div>
                  <ChairEmblem size={24} className="ys-preview-poster-chair" />
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-[1.45rem] leading-[1.06] font-semibold tracking-[-0.035em]">
                    {title}
                  </h3>
                  {data.titleAr.trim() ? (
                    <p
                      className="text-sm font-medium opacity-85"
                      dir="rtl"
                      lang="ar"
                    >
                      {data.titleAr.trim()}
                    </p>
                  ) : null}
                  {summary ? (
                    <p className="text-[0.85rem] leading-snug opacity-85">
                      {truncateText(summary, 130)}
                    </p>
                  ) : (
                    <p className="text-[0.82rem] opacity-65">
                      Add a short description to give candidates the hook.
                    </p>
                  )}
                </div>

                {tone === "featured" ? (
                  <div className="mx-auto w-36" aria-hidden="true">
                    <Seats scene="recruitment" className="w-full" />
                  </div>
                ) : null}

                <div className="flex items-end justify-between gap-3 border-t border-current/15 pt-3">
                  <div className="min-w-0 space-y-0.5 text-xs">
                    <p className="font-semibold">{primaryFacts.join(", ")}</p>
                    {data.salary.trim() ? (
                      <p className="font-semibold">{data.salary.trim()}</p>
                    ) : null}
                    {data.companyName.trim() ? (
                      <p className="truncate opacity-75">
                        {data.companyName.trim()}
                      </p>
                    ) : null}
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold">
                    <span>Sit in this seat</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-medium text-[#6d4359]">
                  Poster tone
                </span>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { key: "featured", label: "Lead plum", swatch: "#3d0a26" },
                      { key: "blush", label: "Blush", swatch: "#f6dbe4" },
                      { key: "apricot", label: "Apricot", swatch: "#ffb48a" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      aria-label={`Preview ${opt.label} poster`}
                      aria-pressed={tone === opt.key}
                      onClick={() => setTone(opt.key)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${
                        tone === opt.key
                          ? "border-[#3d0a26] bg-[#f6dbe4] text-[#3d0a26]"
                          : "border-[#ead8e0] bg-white text-[#6d4359] hover:border-[#3d0a26]"
                      }`}
                    >
                      <span
                        className="size-2.5 rounded-full border border-black/15"
                        style={{ backgroundColor: opt.swatch }}
                        aria-hidden="true"
                      />
                      <span>{opt.label.split(" ")[0]}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="ys-preview-room">
              <div className="space-y-3.5 p-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-[#4d1031] px-2.5 py-0.5 font-semibold text-[#fffafb]">
                    {categoryLabel}
                  </span>
                  <span className="text-[#f6dbe4]">
                    {locationLabel}
                    {typeLabel ? `, ${typeLabel}` : ""}
                  </span>
                </div>

                <div>
                  <h3 className="text-[1.45rem] leading-[1.06] font-semibold tracking-[-0.035em] text-[#fffafb]">
                    {title}
                  </h3>
                  {data.titleAr.trim() ? (
                    <p
                      className="mt-1 text-sm text-[#f6dbe4]"
                      dir="rtl"
                      lang="ar"
                    >
                      {data.titleAr.trim()}
                    </p>
                  ) : null}
                  {summary ? (
                    <p className="mt-2 text-xs leading-relaxed text-[#f6dbe4]">
                      {truncateText(summary, 140)}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {primaryDoor === "tally" ? (
                    <span className="ys-preview-cta" data-primary="true">
                      <FileText className="size-3.5" aria-hidden="true" />
                      Take this seat
                    </span>
                  ) : null}
                  {channels.hasBooking ? (
                    <span
                      className="ys-preview-cta"
                      data-primary={primaryDoor === "booking" ? "true" : "false"}
                    >
                      <Calendar className="size-3.5" aria-hidden="true" />
                      Book an intro call
                    </span>
                  ) : null}
                  {channels.hasWhatsApp && !channels.hasTally ? (
                    <span
                      className="ys-preview-cta"
                      data-primary={primaryDoor === "whatsapp" ? "true" : "false"}
                    >
                      <MessageCircle className="size-3.5" aria-hidden="true" />
                      {primaryDoor === "whatsapp" ? "Apply on WhatsApp" : "WhatsApp"}
                    </span>
                  ) : null}
                  {channels.hasEmail && !channels.hasTally ? (
                    <span
                      className="ys-preview-cta"
                      data-primary={primaryDoor === "email" ? "true" : "false"}
                    >
                      <Mail className="size-3.5" aria-hidden="true" />
                      {primaryDoor === "email" ? "Apply by email" : "Email"}
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="border-t border-[#ead8e0] bg-[#fffafb] px-4 py-3 text-[#3d0a26]">
                <p className="text-xs font-semibold text-[#8c2458]">
                  What happens when you sit down
                </p>
                <p className="mt-0.5 text-xs font-medium">{beatOneTitle}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-[#ead8e0] bg-white p-4">
        {nudges.length === 0 ? (
          <div className="flex items-start gap-2.5">
            <Check
              className="mt-0.5 size-4 shrink-0 text-[#3d0a26]"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#3d0a26]">
                Ready for the room
              </p>
              <p className="mt-0.5 text-xs text-[#6d4359]">
                Open doors: {activeDoorSummary}
                {hasFullEnglish || stripHtmlText(data.fullDescriptionAr)
                  ? ", story written"
                  : ""}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-[#3d0a26]">
              A few quick touches left
            </p>
            <div className="flex flex-wrap gap-1.5">
              {nudges.map((item) => (
                <button
                  key={item.field}
                  type="button"
                  onClick={() => onJumpToField(item.field)}
                  className="rounded-full bg-[#f6dbe4] px-3 py-1 text-xs font-semibold text-[#3d0a26] transition-colors hover:bg-[#3d0a26] hover:text-[#dcf25a]"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
