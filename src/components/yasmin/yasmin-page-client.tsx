"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Job } from "@/lib/jobs/types";
import type { JobFormData } from "@/lib/jobs/validation";
import {
  createJob,
  deleteJob,
  fetchAllJobs,
  setJobExpiry,
  toggleJobActive,
  updateJob,
} from "@/lib/jobs/admin";
import {
  shouldSuppressShortcut,
  type ShortcutViewState,
} from "@/lib/jobs/shortcuts";
import { randomSlugSuffix, slugFromTitle } from "@/lib/jobs/slug";
import { getCelebrationToast, getDaylight } from "@/lib/yasmin/greeting";
import {
  answer,
  hiddenKey,
  loadAnswers,
  saveAnswers,
} from "@/lib/yasmin/nudges";
import { withBasePath } from "@/lib/base-path";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { AuthViews } from "./auth-views";
import { YasminDashboard } from "./dashboard";
import { ChairEmblem } from "./dashboard-job-card";
import { JobEditor, type JobEditorHandle } from "./job-editor";
import { DeleteJobDialog } from "./delete-job-dialog";
import { CelebrationButterfly } from "./celebration-butterfly";
import { LogOut } from "lucide-react";

type ViewMode = "dashboard" | "create" | "edit";

export function YasminPageClient() {
  const auth = useAdminAuth();
  const [view, setView] = useState<ViewMode>("dashboard");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [duplicateSource, setDuplicateSource] = useState<Partial<Job> | null>(
    null,
  );
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Job | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const [answers, setAnswers] = useState(loadAnswers);
  const [now, setNow] = useState(() => new Date());
  const loadedRef = useRef(false);
  const editorRef = useRef<JobEditorHandle>(null);
  const prevAuthStatus = useRef(auth.status);
  const refreshInFlight = useRef(false);

  const isEditorOpen = view !== "dashboard";
  const isModalOpen = Boolean(deleteTarget);

  // Her room follows the hour, also when the page stays open all day.
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const refreshJobs = useCallback(async () => {
    if (refreshInFlight.current) return;
    refreshInFlight.current = true;
    setLoading(true);
    setError(false);
    try {
      const next = await fetchAllJobs();
      setJobs(next);
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
      setError(true);
    } finally {
      setLoading(false);
      refreshInFlight.current = false;
    }
  }, []);

  useEffect(() => {
    const prev = prevAuthStatus.current;
    prevAuthStatus.current = auth.status;

    if (prev === "authenticated" && auth.status !== "authenticated") {
      loadedRef.current = false;
      setJobs([]);
      setEditingJob(null);
      setDuplicateSource(null);
      setDeleteTarget(null);
      setView("dashboard");
      setError(false);
      setLoading(false);
      return;
    }

    if (auth.status !== "authenticated") {
      loadedRef.current = false;
      return;
    }
    if (loadedRef.current) return;
    loadedRef.current = true;
    void refreshJobs();
  }, [auth.status, refreshJobs]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "n" && event.key !== "N") return;
      const viewState: ShortcutViewState = { isEditorOpen, isModalOpen };
      if (shouldSuppressShortcut(event, viewState)) return;
      setEditingJob(null);
      setDuplicateSource(null);
      setView("create");
    }

    if (auth.status !== "authenticated") return;
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [auth.status, isEditorOpen, isModalOpen]);

  const handleNewJob = useCallback(() => {
    setEditingJob(null);
    setDuplicateSource(null);
    setView("create");
  }, []);

  const handleEdit = useCallback((job: Job) => {
    setDuplicateSource(null);
    setEditingJob(job);
    setView("edit");
  }, []);

  const handleDuplicate = useCallback((job: Job) => {
    const rest: Partial<Job> = { ...job };
    delete rest.id;
    delete rest.createdAt;
    delete rest.updatedAt;
    delete rest.expiresAt;
    setEditingJob(null);
    setDuplicateSource({
      ...rest,
      slug: slugFromTitle(job.title || "seat", randomSlugSuffix()),
      isActive: false,
    });
    setView("create");
  }, []);

  const handleCancelEditor = useCallback(() => {
    setView("dashboard");
    setEditingJob(null);
    setDuplicateSource(null);
  }, []);

  const leaveEditor = useCallback(
    (action: () => void) => {
      if (view !== "dashboard" && editorRef.current) {
        editorRef.current.requestLeave(action);
        return;
      }
      action();
    },
    [view],
  );

  const handleSave = useCallback(
    async (formData: JobFormData, jobId: string | null) => {
      setSaving(true);
      try {
        if (jobId) {
          await updateJob(jobId, formData);
          toast.success("Changes saved with care.");
          setJobs((prev) =>
            prev.map((j) =>
              j.id === jobId
                ? ({
                    ...j,
                    ...formData,
                    slug: String(formData.slug || j.slug),
                    isActive:
                      typeof formData.isActive === "boolean"
                        ? formData.isActive
                        : j.isActive,
                  } as Job)
                : j,
            ),
          );
          setView("dashboard");
          setEditingJob(null);
          setDuplicateSource(null);
        } else {
          await createJob(formData);
          if (formData.isActive === false) {
            toast.success("Tucked safely backstage as a draft.");
          } else {
            setCelebrating(true);
            toast.success(getCelebrationToast("create"));
          }
          setView("dashboard");
          setDuplicateSource(null);
          await refreshJobs();
        }
      } catch (err) {
        console.error("Failed to save job:", err);
        toast.error(
          jobId
            ? "Could not save this listing. Try again."
            : "Could not publish this listing. Try again.",
        );
      } finally {
        setSaving(false);
      }
    },
    [refreshJobs],
  );

  const handleAnswer = useCallback(
    (key: string) => setAnswers((prev) => answer(prev, key, new Date())),
    [],
  );

  useEffect(() => saveAnswers(answers), [answers]);

  const handleToggleActive = useCallback(async (job: Job) => {
    setTogglingId(job.id);
    const next = !job.isActive;
    try {
      await toggleJobActive(job.id, next);
      setJobs((prev) =>
        prev.map((j) => (j.id === job.id ? { ...j, isActive: next } : j)),
      );
      if (next) {
        setCelebrating(true);
        toast.success(getCelebrationToast("activate"));
      } else {
        handleAnswer(hiddenKey(job.id));
        toast.info("Tucked backstage for whenever you need it.");
      }
    } catch (err) {
      console.error("Failed to toggle job active status:", err);
      toast.error("Failed to update job status. Please try again.");
    } finally {
      setTogglingId(null);
    }
  }, [handleAnswer]);

  const handleExtend = useCallback(async (job: Job, expiresAt: Date) => {
    try {
      await setJobExpiry(job.id, expiresAt);
      setJobs((prev) =>
        prev.map((j) => (j.id === job.id ? { ...j, expiresAt } : j)),
      );
      return true;
    } catch (err) {
      console.error("Failed to move the closing date:", err);
      return false;
    }
  }, []);

  const handleShow = useCallback(
    async (job: Job, visible: boolean) => {
      try {
        await toggleJobActive(job.id, visible);
        setJobs((prev) =>
          prev.map((j) => (j.id === job.id ? { ...j, isActive: visible } : j)),
        );
        if (!visible) handleAnswer(hiddenKey(job.id));
        setCelebrating(true);
        return true;
      } catch (err) {
        console.error("Failed to change a role's visibility:", err);
        return false;
      }
    },
    [handleAnswer],
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteJob(deleteTarget.id);
      setJobs((prev) => prev.filter((j) => j.id !== deleteTarget.id));
      toast.success("Seat removed from your desk.");
      setDeleteTarget(null);
    } catch (err) {
      console.error("Failed to delete job:", err);
      toast.error("Failed to delete job post. Please try again.");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }, [deleteTarget]);

  if (auth.status !== "authenticated" || !auth.user) {
    return (
      <AuthViews
        status={auth.status === "authenticated" ? "loading" : auth.status}
        signInError={auth.signInError}
        signingIn={auth.signingIn}
        onSignIn={() => void auth.signInWithGoogle()}
        onRetry={auth.retry}
      />
    );
  }

  const onDashboard = view === "dashboard";

  return (
    <div
      className="ys-light"
      data-time={onDashboard ? getDaylight(now).time : undefined}
    >
      <CelebrationButterfly
        show={celebrating}
        onComplete={() => setCelebrating(false)}
      />

      <nav
        className="ys-nav fixed top-0 right-0 left-0 z-50 pt-[env(safe-area-inset-top)]"
        aria-label="Admin navigation"
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => {
              if (onDashboard) return;
              leaveEditor(handleCancelEditor);
            }}
            disabled={!onDashboard && saving}
            className="ys-nav-home inline-flex min-h-11 shrink-0 touch-manipulation items-center gap-2.5 text-lg font-semibold tracking-[-0.03em] whitespace-nowrap select-none transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current disabled:opacity-60"
          >
            <ChairEmblem size={24} />
            <span>Yasmin&apos;s Space</span>
          </button>

          <div className="flex items-center gap-1 sm:gap-6">
            <a
              href={withBasePath("/")}
              target="_blank"
              rel="noopener noreferrer"
              className="ys-room-link ys-nav-site"
            >
              See your site
              <span className="sr-only"> (opens in a new tab)</span>
            </a>

            <button
              type="button"
              onClick={() => leaveEditor(() => void auth.signOut())}
              disabled={!onDashboard && saving}
              className="ys-room-link min-w-11 justify-center"
              aria-label="Sign out"
            >
              <LogOut className="size-5 sm:hidden" aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
            </button>

            {onDashboard ? (
              <button
                type="button"
                onClick={handleNewJob}
                title="Press N to add a role"
                aria-keyshortcuts="N"
                className="ys-room-btn ys-room-btn-new"
              >
                New role
              </button>
            ) : null}
          </div>
        </div>
      </nav>

      <div>
        {view === "dashboard" ? (
          <YasminDashboard
            jobs={jobs}
            now={now}
            loading={loading}
            error={error}
            onRefresh={() => void refreshJobs()}
            onNewJob={handleNewJob}
            onEdit={handleEdit}
            onDuplicate={handleDuplicate}
            onDelete={setDeleteTarget}
            onToggleActive={(job) => void handleToggleActive(job)}
            onExtend={handleExtend}
            answers={answers}
            onAnswer={handleAnswer}
            onShow={handleShow}
            togglingId={togglingId}
          />
        ) : (
          <JobEditor
            ref={editorRef}
            key={
              view === "edit"
                ? (editingJob?.id ?? "edit")
                : duplicateSource?.slug
                  ? `dup-${duplicateSource.slug}`
                  : "create"
            }
            job={view === "edit" ? editingJob : null}
            initialDraft={view === "create" ? duplicateSource : null}
            saving={saving}
            onSave={handleSave}
            onCancel={handleCancelEditor}
          />
        )}
      </div>

      <DeleteJobDialog
        job={deleteTarget}
        open={Boolean(deleteTarget)}
        deleting={deleting}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}

export default YasminPageClient;
