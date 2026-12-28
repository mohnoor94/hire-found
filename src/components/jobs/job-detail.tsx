"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Calendar, Mail, Share2 } from "lucide-react";
import {
  DEFAULTS,
  type Job,
  containsArabic,
  formatRichText,
  getRelativeTime,
  isRecentJob,
  resolveApplyChannels,
} from "@/lib/jobs";
import { withBasePath } from "@/lib/base-path";
import { formatCategoryLabel, formatEmploymentType } from "@/lib/yasmin/labels";
import { useBookingModal } from "@/components/site/cal-dialog";
import { Seats } from "@/components/site/seats";
import { MiniChair } from "@/components/jobs/job-card";

type JobDetailProps = {
  job: Job;
  otherJobs?: Job[];
  demoMode?: boolean;
};

type DescLang = "en" | "ar" | "both";

declare global {
  interface Window {
    Tally?: {
      loadEmbeds?: () => void;
    };
  }
}

export function JobDetail({
  job,
  otherJobs = [],
  demoMode = false,
}: JobDetailProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { open: openBooking } = useBookingModal();
  const [copied, setCopied] = useState(false);
  const [descLang, setDescLang] = useState<DescLang>("en");
  const backHref = demoMode ? "/jobs/?demo=1" : "/jobs/";
  const roleHref = (slug: string) =>
    demoMode
      ? `/jobs/?id=${encodeURIComponent(slug)}&demo=1`
      : `/jobs/?id=${encodeURIComponent(slug)}`;

  const [jobUrl, setJobUrl] = useState(
    withBasePath(`/jobs/?id=${job.slug || ""}`),
  );
  const label = formatCategoryLabel(job.category);
  const postedDate = getRelativeTime(job.createdAt);
  const isNew = isRecentJob(job.createdAt);
  const employmentType = formatEmploymentType(
    typeof job.employmentType === "string" ? job.employmentType : undefined,
  );

  const channels = resolveApplyChannels(job);
  const { hasTally, hasWhatsApp, hasEmail, hasBooking, bookingUrl } = channels;

  const whatsAppNumber = job.contactWhatsApp || DEFAULTS.whatsApp;
  const emailAddress = job.contactEmail || DEFAULTS.email;
  const jobTitle = job.title || "";
  const encodedMessage = encodeURIComponent(
    `Hi! I'm interested in the "${jobTitle}" position.\n\n${jobUrl}`,
  );
  const encodedSubject = encodeURIComponent(`Interest in: ${jobTitle}`);
  const whatsAppHref = `https://wa.me/${whatsAppNumber}?text=${encodedMessage}`;
  const emailHref = `mailto:${emailAddress}?subject=${encodedSubject}`;

  const descriptionHtml = job.fullDescription || "";
  const descriptionIsArabic = containsArabic(descriptionHtml);
  const hasArabicDescription = Boolean(job.fullDescriptionAr?.trim());
  const hasEnglishDescription = Boolean(descriptionHtml.trim());
  const isBilingualDescription = hasArabicDescription && hasEnglishDescription;
  const tallyPublicUrl = hasTally
    ? `https://tally.so/r/${job.tallyFormId}`
    : "";

  const factItems = [
    { label: "Location", value: job.location?.trim() || "" },
    { label: "Type", value: employmentType || "" },
    { label: "Company", value: job.companyName?.trim() || "" },
    { label: "Salary", value: job.salary?.trim() || "" },
    { label: "Category", value: label },
    { label: "Posted", value: postedDate },
  ].filter((item) => item.value.length > 0);

  useEffect(() => {
    const previous = document.title;
    document.title = `${job.title} | HireFound`;
    titleRef.current?.focus({ preventScroll: true });
    return () => {
      document.title = previous;
    };
  }, [job.slug, job.title]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const nextUrl = `${window.location.origin}${withBasePath(`/jobs/?id=${job.slug || ""}`)}`;
      await Promise.resolve();
      if (!cancelled) setJobUrl(nextUrl);
    })();
    return () => {
      cancelled = true;
    };
  }, [job.slug]);

  useEffect(() => {
    if (!hasTally) return;

    function loadEmbeds() {
      window.Tally?.loadEmbeds?.();
    }

    const existing = document.querySelector(
      'script[src*="tally.so/widgets/embed.js"]',
    );
    if (existing) {
      loadEmbeds();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://tally.so/widgets/embed.js";
    script.async = true;
    script.onload = loadEmbeds;
    document.body.appendChild(script);
  }, [hasTally, job.tallyFormId]);

  function handleBookCall(trigger: HTMLElement | null) {
    openBooking(trigger, {
      calLink: bookingUrl,
      title: "Book an intro call",
      subtitle: job.title,
      note: `Role inquiry: ${job.title}`,
    });
  }

  async function handleShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${job.title} | HireFound`,
          url: window.location.href,
        });
        return;
      } catch {
        // User cancelled or unsupported - fallback to clipboard copy
      }
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable - silent fail
    }
  }

  const tallyUrl = hasTally
    ? `https://tally.so/embed/${job.tallyFormId}?transparentBackground=1&dynamicHeight=1&hideTitle=1&alignLeft=1&jobTitle=${encodeURIComponent(job.title || "")}`
    : "";

  const showEnglish =
    hasEnglishDescription && (!isBilingualDescription || descLang !== "ar");
  const showArabic =
    hasArabicDescription && (!isBilingualDescription || descLang !== "en");

  // Determine highest-priority primary channel when Tally is not set
  const primaryChannel: "tally" | "booking" | "whatsapp" | "email" = hasTally
    ? "tally"
    : hasBooking
      ? "booking"
      : hasWhatsApp
        ? "whatsapp"
        : "email";

  const hasSecondaryQuestions = hasBooking || hasWhatsApp || hasEmail;

  const touchCopy = hasBooking
    ? hasWhatsApp && hasEmail
      ? "Book a quick intro call directly, or reach out via WhatsApp or email."
      : hasWhatsApp
        ? "Book a quick intro call directly, or reach out via WhatsApp."
        : hasEmail
          ? "Book a quick intro call directly, or send your CV and a short note by email."
          : "Pick a time on my calendar for a short, confidential intro about this role."
    : hasWhatsApp && hasEmail
      ? "Apply directly via WhatsApp or email, or reach out with any questions."
      : hasWhatsApp
        ? "Apply directly on WhatsApp, or send a quick message with any questions."
        : "Send your CV and a short note by email. I read every message myself.";

  const questionsCopy =
    hasWhatsApp && hasEmail
      ? "The form above is the direct way to apply. You can also reach out via WhatsApp or email with questions about this position."
      : hasWhatsApp
        ? "The form above is the direct way to apply. You can also reach out via WhatsApp with questions."
        : hasEmail
          ? "The form above is the direct way to apply. You can also send an email with any questions."
          : "The form above is the direct way to apply. You can also book a short intro call if you have questions.";

  const beatOneTitle = hasBooking
    ? "Book a quick intro or write in"
    : !hasWhatsApp && hasEmail && !hasTally
      ? "Send your CV by email"
      : "Send your note or CV";

  const beatOneBody = hasBooking
    ? "For senior seats, start with a short confidential conversation or drop your background over."
    : "No portals, no ten-page forms. Just tell me why this seat caught your eye.";

  return (
    <div className="job-detail">
      <section
        data-tone="dark"
        data-ground="plum"
        className="job-stage"
        aria-label="Job overview"
      >
        <div className="site-width">
          <div className="job-stage-top">
            <Link
              href={backHref}
              className="job-back"
              aria-label="Back to all job listings"
              data-back-link="true"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>All jobs</span>
            </Link>

            {demoMode ? (
              <div className="jobs-demo-pill" role="status">
                <span>Previewing sample seat</span>
                <Link href={`/jobs/?id=${encodeURIComponent(job.slug)}`}>
                  Exit preview
                </Link>
              </div>
            ) : null}
          </div>

          <div className="job-stage-grid">
            <div>
              <div className="role-kicker">
                <span className="role-category">{label}</span>
                {isNew ? <span className="role-new">New</span> : null}
                {postedDate ? (
                  <span className="role-posted">Posted {postedDate}</span>
                ) : null}
              </div>

              <h1 ref={titleRef} tabIndex={-1} className="job-detail-title">
                {job.title}
              </h1>

              {job.titleAr?.trim() ? (
                <p className="job-detail-title-ar" dir="rtl" lang="ar">
                  {job.titleAr}
                </p>
              ) : null}

              {job.shortDescription?.trim() ? (
                <p className="job-detail-lead">{job.shortDescription}</p>
              ) : null}

              <div className="job-stage-actions">
                {primaryChannel === "tally" ? (
                  <a href="#apply-section" className="btn">
                    Take this seat
                  </a>
                ) : null}

                {primaryChannel === "booking" ? (
                  <button
                    type="button"
                    className="btn gap-2"
                    aria-label="Book an intro call for this role"
                    onClick={(event) => handleBookCall(event.currentTarget)}
                  >
                    <Calendar className="size-5" aria-hidden="true" />
                    Book an intro call
                  </button>
                ) : null}

                {primaryChannel === "whatsapp" ? (
                  <a
                    href={whatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn gap-2"
                    aria-label="Contact via WhatsApp"
                  >
                    <WhatsAppIcon />
                    Apply on WhatsApp
                  </a>
                ) : null}

                {primaryChannel === "email" ? (
                  <a
                    href={emailHref}
                    className="btn gap-2"
                    aria-label="Send an email"
                  >
                    <Mail className="size-5" aria-hidden="true" />
                    Apply by email
                  </a>
                ) : null}

                {hasBooking && primaryChannel !== "booking" ? (
                  <button
                    type="button"
                    className="job-stage-email"
                    aria-label="Book an intro call for this role"
                    onClick={(event) => handleBookCall(event.currentTarget)}
                  >
                    <Calendar className="size-4" aria-hidden="true" />
                    <span>Book an intro call</span>
                  </button>
                ) : null}

                {hasWhatsApp && primaryChannel !== "whatsapp" && !hasTally ? (
                  <a
                    href={whatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="job-stage-email"
                    aria-label="Contact via WhatsApp"
                  >
                    <WhatsAppIcon />
                    <span>WhatsApp</span>
                  </a>
                ) : null}

                {hasEmail && primaryChannel !== "email" && !hasTally ? (
                  <a
                    href={emailHref}
                    className="job-stage-email"
                    aria-label="Send an email"
                  >
                    <Mail className="size-5" aria-hidden="true" />
                    <span>Email</span>
                  </a>
                ) : null}

                <button
                  type="button"
                  className="job-stage-share"
                  aria-label="Share this job - copy URL to clipboard"
                  onClick={handleShare}
                >
                  <Share2 className="size-4" aria-hidden="true" />
                  <span>Share role</span>
                </button>
                <span aria-live="polite" className="job-share-status">
                  {copied ? "Link copied" : ""}
                </span>
              </div>
            </div>

            <div className="job-stage-visual" aria-hidden="true">
              <Seats scene="assessment" className="job-stage-chairs" />
              <p className="job-stage-caption">Two chairs, one honest talk.</p>
            </div>
          </div>

          {factItems.length > 0 ? (
            <dl className="job-facts-strip">
              {factItems.map((item) => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </section>

      <section
        data-tone="light"
        className="solid sheet-top job-sheet"
        aria-label="Job details"
      >
        <div className="site-width">
          <div className="job-detail-grid">
            <div className="job-detail-main">
              {hasArabicDescription || hasEnglishDescription ? (
                <section className="job-section">
                  <div className="job-section-head">
                    <h2>About This Role</h2>
                    {isBilingualDescription ? (
                      <div
                        className="job-lang-toggle"
                        role="group"
                        aria-label="Description language"
                      >
                        <button
                          type="button"
                          aria-pressed={descLang === "en"}
                          onClick={() => setDescLang("en")}
                        >
                          English
                        </button>
                        <button
                          type="button"
                          aria-pressed={descLang === "ar"}
                          lang="ar"
                          onClick={() => setDescLang("ar")}
                        >
                          العربية
                        </button>
                        <button
                          type="button"
                          aria-pressed={descLang === "both"}
                          onClick={() => setDescLang("both")}
                        >
                          Both
                        </button>
                      </div>
                    ) : null}
                  </div>

                  {showArabic ? (
                    <div
                      className="job-description"
                      dir="rtl"
                      lang="ar"
                      data-desc-lang="ar"
                      dangerouslySetInnerHTML={{
                        __html: formatRichText(job.fullDescriptionAr),
                      }}
                    />
                  ) : null}

                  {showArabic && showEnglish ? (
                    <hr className="job-lang-divider" />
                  ) : null}

                  {showEnglish ? (
                    <div
                      className="job-description"
                      data-desc-lang="en"
                      {...(descriptionIsArabic
                        ? { dir: "rtl" as const, lang: "ar" }
                        : {})}
                      dangerouslySetInnerHTML={{
                        __html: formatRichText(descriptionHtml),
                      }}
                    />
                  ) : null}
                </section>
              ) : null}

              <section id="apply-section" className="job-section">
                {hasTally ? (
                  <>
                    <h2>Apply Now</h2>
                    <iframe
                      data-tally-src={tallyUrl}
                      src={tallyUrl}
                      title="Application Form"
                      className="job-tally-frame"
                    />
                    <p className="mt-3 text-sm text-muted">
                      <a
                        href={tallyPublicUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link job-inline-link"
                      >
                        Open application form in a new tab
                      </a>
                    </p>
                    {hasSecondaryQuestions ? (
                      <div className="job-questions">
                        <h3>Have Questions?</h3>
                        <p>{questionsCopy}</p>
                        <ContactActions
                          hasBooking={hasBooking}
                          hasWhatsApp={hasWhatsApp}
                          hasEmail={hasEmail}
                          primary="none"
                          whatsAppHref={whatsAppHref}
                          emailHref={emailHref}
                          onBookCall={handleBookCall}
                        />
                      </div>
                    ) : null}
                  </>
                ) : (
                  <>
                    <h2>Interested? Get in Touch</h2>
                    <p className="job-section-copy">{touchCopy}</p>
                    <ContactActions
                      hasBooking={hasBooking}
                      hasWhatsApp={hasWhatsApp}
                      hasEmail={hasEmail}
                      primary={primaryChannel}
                      whatsAppHref={whatsAppHref}
                      emailHref={emailHref}
                      onBookCall={handleBookCall}
                    />
                  </>
                )}
              </section>
            </div>

            <aside className="job-detail-rail" aria-label="What happens next">
              <div className="job-rail-card">
                <p className="job-rail-eyebrow">What happens when you sit down</p>
                <ol className="job-beats">
                  <li>
                    <span>01</span>
                    <div>
                      <strong>{beatOneTitle}</strong>
                      <p>{beatOneBody}</p>
                    </div>
                  </li>
                  <li>
                    <span>02</span>
                    <div>
                      <strong>I read it myself, no bots</strong>
                      <p>Every application lands with me directly. Fit and story always beat keywords.</p>
                    </div>
                  </li>
                  <li>
                    <span>03</span>
                    <div>
                      <strong>Two chairs, one honest talk</strong>
                      <p>If it feels like a match, we talk openly about the role, the team, and expectations.</p>
                    </div>
                  </li>
                </ol>

                <div className="job-rail-actions">
                  {hasTally ? (
                    <>
                      <a href="#apply-section" className="btn job-rail-btn">
                        Take this seat
                      </a>
                      <a
                        href={tallyPublicUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link job-rail-link"
                      >
                        Open form in new tab
                      </a>
                    </>
                  ) : null}

                  {hasBooking ? (
                    <button
                      type="button"
                      className={
                        primaryChannel === "booking"
                          ? "btn job-rail-btn gap-2"
                          : "btn btn-quiet job-rail-btn job-rail-btn-quiet gap-2"
                      }
                      onClick={(event) => handleBookCall(event.currentTarget)}
                    >
                      <Calendar className="size-5" aria-hidden="true" />
                      Book an intro call
                    </button>
                  ) : null}

                  {hasWhatsApp && !hasTally ? (
                    <a
                      href={whatsAppHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={
                        primaryChannel === "whatsapp"
                          ? "btn job-rail-btn gap-2"
                          : "btn btn-quiet job-rail-btn job-rail-btn-quiet gap-2"
                      }
                    >
                      <WhatsAppIcon />
                      {primaryChannel === "whatsapp"
                        ? "Apply on WhatsApp"
                        : "WhatsApp"}
                    </a>
                  ) : null}

                  {hasEmail && !hasTally ? (
                    <a
                      href={emailHref}
                      className={
                        primaryChannel === "email"
                          ? "btn job-rail-btn gap-2"
                          : "btn btn-quiet job-rail-btn job-rail-btn-quiet gap-2"
                      }
                    >
                      <Mail className="size-5" aria-hidden="true" />
                      {primaryChannel === "email"
                        ? "Apply by email"
                        : "Send an email"}
                    </a>
                  ) : null}
                </div>
              </div>
            </aside>
          </div>

          {otherJobs.length > 0 ? (
            <section className="job-other" aria-label="Other open seats">
              <div className="job-other-head">
                <h2>Other open seats</h2>
                <Link href={backHref} className="link job-inline-link">
                  See all roles
                </Link>
              </div>
              <div className="job-other-grid">
                {otherJobs.map((other, idx) => {
                  const tone = (["blush", "apricot", "paper"] as const)[idx % 3];
                  const otherMeta = [
                    other.location?.trim() || null,
                    formatEmploymentType(
                      typeof other.employmentType === "string"
                        ? other.employmentType
                        : undefined,
                    ) || null,
                  ].filter(Boolean);
                  return (
                    <Link
                      key={other.id}
                      href={roleHref(other.slug)}
                      className="job-other-card"
                      data-poster-tone={tone}
                    >
                      <div className="job-other-top">
                        <span className="role-category">
                          {formatCategoryLabel(other.category)}
                        </span>
                        <MiniChair />
                      </div>
                      <p className="job-other-title">{other.title}</p>
                      <div className="job-other-foot">
                        <div>
                          {otherMeta.length > 0 ? (
                            <p className="job-other-meta">{otherMeta.join(" · ")}</p>
                          ) : null}
                          {other.salary?.trim() ? (
                            <p className="job-other-salary">{other.salary.trim()}</p>
                          ) : null}
                        </div>
                        <ArrowUpRight
                          className="job-other-arrow size-5"
                          aria-hidden="true"
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function ContactActions({
  hasBooking,
  hasWhatsApp,
  hasEmail,
  primary,
  whatsAppHref,
  emailHref,
  onBookCall,
}: {
  hasBooking: boolean;
  hasWhatsApp: boolean;
  hasEmail: boolean;
  primary: "tally" | "booking" | "whatsapp" | "email" | "none";
  whatsAppHref: string;
  emailHref: string;
  onBookCall: (trigger: HTMLElement | null) => void;
}) {
  return (
    <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center">
      {hasBooking ? (
        <button
          type="button"
          className={primary === "booking" ? "btn gap-3" : "btn btn-quiet gap-3"}
          aria-label="Book an intro call for this role"
          onClick={(event) => onBookCall(event.currentTarget)}
        >
          <Calendar className="size-5" aria-hidden="true" />
          Book an intro call
        </button>
      ) : null}

      {hasWhatsApp ? (
        <a
          href={whatsAppHref}
          target="_blank"
          rel="noopener noreferrer"
          className={primary === "whatsapp" ? "btn gap-3" : "btn btn-quiet gap-3"}
          aria-label="Contact via WhatsApp"
        >
          <WhatsAppIcon />
          {primary === "whatsapp" ? "Apply on WhatsApp" : "WhatsApp"}
        </a>
      ) : null}

      {hasEmail ? (
        <a
          href={emailHref}
          className={primary === "email" ? "btn gap-3" : "btn btn-quiet gap-3"}
          aria-label="Send an email"
        >
          <Mail className="size-5" aria-hidden="true" />
          {primary === "email" ? "Apply by email" : "Email"}
        </a>
      ) : null}
    </div>
  );
}

function WhatsAppIcon() {
  return (
    <svg className="size-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}
