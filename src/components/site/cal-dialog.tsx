"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { Dialog as DialogPrimitive } from "radix-ui";
import { ArrowUpRightIcon, XIcon } from "lucide-react";
import { DEFAULTS } from "@/lib/jobs/types";
import { withBasePath } from "@/lib/base-path";
import { PhoneDirectLineIllustration } from "@/components/illustrations/system/phone-direct-line";

export type BookingModalOptions = {
  note?: string;
  calLink?: string;
  title?: string;
  subtitle?: string;
};

type BookingModalContextValue = {
  open: (
    trigger?: HTMLElement | null,
    noteOrOptions?: string | BookingModalOptions,
  ) => void;
  close: () => void;
  isOpen: boolean;
};

const BookingModalContext = createContext<BookingModalContextValue | null>(
  null,
);

export function useBookingModal() {
  const ctx = useContext(BookingModalContext);
  if (!ctx) {
    throw new Error("useBookingModal must be used within CalDialogProvider");
  }
  return ctx;
}

declare global {
  interface Window {
    BookingModal?: {
      open: (
        trigger?: HTMLElement | null,
        noteOrOptions?: string | BookingModalOptions,
      ) => void;
      close: () => void;
      isOpen: boolean;
    };
  }
}

const CAL_BRAND = "7A1E4A";
const LOAD_TIMEOUT_MS = 12_000;
const DEFAULT_BOOKING_TITLE = "Book time with Yasmin";
const DEFAULT_BOOKING_SUBTITLE = "Hiring, speaking, or a workshop.";

/** Allow only HTTPS cal.com URLs; fall back to Yasmin's default link. */
export function safeCalLink(calLink?: string): string {
  const trimmed = calLink?.trim();
  if (!trimmed) return DEFAULTS.calLink;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (
      parsed.protocol === "https:" &&
      (host === "cal.com" || host.endsWith(".cal.com"))
    ) {
      return parsed.toString();
    }
  } catch {
    // Invalid URL falls back below.
  }
  return DEFAULTS.calLink;
}

/** `note` is already filled in when the visitor reaches the booking form. */
function calEmbedSrc(calLink: string, note?: string) {
  const url = new URL(safeCalLink(calLink));
  url.searchParams.set("embed", "true");
  url.searchParams.set("theme", "light");
  url.searchParams.set("brandColor", CAL_BRAND);
  if (note) url.searchParams.set("notes", note);
  return url.toString();
}

type LoadStatus = "loading" | "ready" | "error";

export function CalDialog({
  open,
  onOpenChange,
  status,
  onFrameLoad,
  vtName,
  note,
  calLink,
  title,
  subtitle,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  status: LoadStatus;
  onFrameLoad: () => void;
  vtName?: string | null;
  note?: string;
  calLink?: string;
  title?: string;
  subtitle?: string;
}) {
  const resolvedCalLink = safeCalLink(calLink);
  const resolvedTitle = title?.trim() || DEFAULT_BOOKING_TITLE;
  const resolvedSubtitle = subtitle?.trim() || DEFAULT_BOOKING_SUBTITLE;
  const embedSrc = calEmbedSrc(resolvedCalLink, note);
  const whatsAppUrl = `https://wa.me/${DEFAULTS.whatsApp}?text=${encodeURIComponent("Hi Yasmin! I found you through your website.")}`;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[70] bg-black/55 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Content
          id="booking-modal"
          aria-describedby="booking-modal-description"
          className="fixed inset-0 z-[70] flex h-dvh max-h-dvh w-full flex-col overflow-hidden bg-background pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] outline-none data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-auto sm:max-h-[min(92dvh,840px)] sm:w-[min(calc(100%-2rem),44rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:card-surface sm:pt-0 sm:pb-0 sm:data-open:zoom-in-95 sm:data-closed:zoom-out-95"
          style={
            vtName
              ? ({
                  viewTransitionName: vtName,
                } as React.CSSProperties)
              : undefined
          }
        >
          <div className="flex h-16 shrink-0 items-center gap-3 border-b border-primary/10 pr-[max(0.5rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))]">
            <img
              src={withBasePath("/assets/yasmin/avatar.webp")}
              alt=""
              width={40}
              height={40}
              loading="lazy"
              decoding="async"
              className="size-10 rounded-full object-cover"
            />
            <div className="min-w-0 flex-1">
              <DialogPrimitive.Title
                id="booking-modal-title"
                className="font-accent text-base sm:text-lg leading-tight text-primary"
              >
                {resolvedTitle}
              </DialogPrimitive.Title>
              <p className="text-xs text-muted">
                {resolvedSubtitle}
              </p>
            </div>
            <DialogPrimitive.Close asChild>
              <button
                id="booking-close-btn"
                type="button"
                className="inline-flex size-11 touch-manipulation items-center justify-center rounded-full text-text-main select-none transition-transform duration-150 active:scale-95 active:bg-primary/10"
                aria-label="Close booking"
              >
                <XIcon className="size-5" />
              </button>
            </DialogPrimitive.Close>
          </div>
          <DialogPrimitive.Description
            id="booking-modal-description"
            className="sr-only"
          >
            Choose a time to talk with Yasmin about hiring, speaking, or a workshop.
          </DialogPrimitive.Description>
          <div className="relative min-h-0 flex-1">
            {status === "error" ? (
              <div
                id="booking-error"
                className="flex flex-col items-center justify-center px-6 py-12 text-center"
              >
                <div className="mb-3">
                  <PhoneDirectLineIllustration width={140} height={120} />
                </div>
                <p className="font-accent text-xl text-text-main">
                  Calendar unavailable
                </p>
                <p className="mt-2 max-w-xs text-sm text-muted">
                  The scheduling page didn&apos;t load. Try Cal.com, WhatsApp,
                  or email instead.
                </p>
                <div className="mt-6 flex w-full max-w-sm flex-col gap-3">
                  <a
                    href={resolvedCalLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 touch-manipulation items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground select-none transition-transform duration-150 active:scale-95 active:bg-primary-dark"
                  >
                    Book on Cal.com
                    <ArrowUpRightIcon className="size-4" />
                  </a>
                  <a
                    href={whatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 touch-manipulation items-center justify-center rounded-full border border-primary/20 px-6 text-sm font-semibold text-primary select-none transition-transform duration-150 active:scale-95 active:bg-primary/10"
                  >
                    Chat on WhatsApp
                  </a>
                  <a
                    href={`mailto:${DEFAULTS.email}`}
                    className="inline-flex min-h-11 touch-manipulation items-center justify-center rounded-full border border-primary/20 px-6 text-sm font-semibold text-primary select-none transition-transform duration-150 active:scale-95 active:bg-primary/10"
                  >
                    Email Yasmin
                  </a>
                </div>
              </div>
            ) : (
              <>
                {status === "loading" ? (
                  <div
                    id="booking-loading"
                    className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background"
                  >
                    <div
                      className="size-10 rounded-full border-2 border-primary/20 border-t-primary motion-safe:animate-spin"
                      style={{ animationDuration: "0.65s" }}
                      aria-hidden="true"
                    />
                    <p className="mt-4 text-sm text-muted">
                      Loading calendar...
                    </p>
                  </div>
                ) : null}
                <iframe
                  id="booking-cal-container"
                  title="Book a call with Yasmin on Cal.com"
                  src={embedSrc}
                  onLoad={onFrameLoad}
                  className="h-[calc(100dvh-4rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] w-full border-0 sm:h-[min(620px,calc(92dvh-4rem))]"
                />
              </>
            )}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function focusBookingReturn(trigger: HTMLElement | null) {
  if (trigger && document.contains(trigger)) {
    trigger.focus();
    return;
  }
  const fallback =
    document.querySelector<HTMLElement>(
      'button[aria-controls="mobile-nav"]',
    ) ??
    document.getElementById("nav-book-a-call-desktop") ??
    document.getElementById("footer-book-a-call");
  fallback?.focus();
}

export function CalDialogProvider({ children }: { children: ReactNode }) {
  const [hasOpened, setHasOpened] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const triggerRef = useRef<HTMLElement | null>(null);
  const loadedRef = useRef(false);
  const [vtName, setVtName] = useState<string | null>(null);
  const [note, setNote] = useState<string>();
  const [modalOptions, setModalOptions] = useState<
    Pick<BookingModalOptions, "calLink" | "title" | "subtitle">
  >({});

  const restoreFocus = useCallback(() => {
    focusBookingReturn(triggerRef.current);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    setVtName(null);
    queueMicrotask(restoreFocus);
  }, [restoreFocus]);

  const open = useCallback(
    (
      trigger?: HTMLElement | null,
      noteOrOptions?: string | BookingModalOptions,
    ) => {
      if (typeof noteOrOptions === "string") {
        setNote(noteOrOptions);
        setModalOptions({});
      } else if (noteOrOptions) {
        setNote(noteOrOptions.note);
        setModalOptions({
          calLink: noteOrOptions.calLink,
          title: noteOrOptions.title,
          subtitle: noteOrOptions.subtitle,
        });
      } else {
        setNote(undefined);
        setModalOptions({});
      }
      triggerRef.current =
      trigger ??
      (document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null);
    loadedRef.current = false;
    setStatus("loading");
    const reduce =
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
    const supportsVT = typeof document.startViewTransition === "function";
    const button = triggerRef.current;
    if (!supportsVT || reduce || !button) {
      setHasOpened(true);
      setIsOpen(true);
      return;
    }
    // The button turns into the window. Only one element may carry the name at
    // a time, so the button hands it over, and nobody keeps it afterwards.
    button.style.viewTransitionName = "booking-cta";
    const transition = document.startViewTransition(() => {
      button.style.viewTransitionName = "";
      // The window has to be on the page before the browser looks for it.
      flushSync(() => {
        setHasOpened(true);
        setVtName("booking-cta");
        setIsOpen(true);
      });
    });
    // A browser may skip the animation, in a hidden tab for example. The window opens anyway.
    transition.ready.catch(() => {});
    transition.finished.catch(() => {}).then(() => setVtName(null));
  }, []);

  useEffect(() => {
    window.BookingModal = { open, close, isOpen };
  }, [open, close, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      if (!loadedRef.current) setStatus("error");
    }, LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  const onOpenChange = useCallback(
    (next: boolean) => {
      if (!next) close();
    },
    [close],
  );

  const onFrameLoad = useCallback(() => {
    loadedRef.current = true;
    setStatus("ready");
  }, []);

  const value = useMemo(
    () => ({ open, close, isOpen }),
    [open, close, isOpen],
  );

  return (
    <BookingModalContext.Provider value={value}>
      {children}
      {hasOpened ? (
        <CalDialog
          open={isOpen}
          onOpenChange={onOpenChange}
          status={status}
          onFrameLoad={onFrameLoad}
          vtName={vtName}
          note={note}
          calLink={modalOptions.calLink}
          title={modalOptions.title}
          subtitle={modalOptions.subtitle}
        />
      ) : null}
    </BookingModalContext.Provider>
  );
}

export const BookingModalProvider = CalDialogProvider;
