"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Job } from "@/lib/jobs/types";
import type { JobFormData } from "@/lib/jobs/validation";
import {
  createJob,
  deleteJob,
  fetchAllJobs,
  toggleJobActive,
  updateJob,
} from "@/lib/jobs/admin";
import {
  shouldSuppressShortcut,
  type ShortcutViewState,
} from "@/lib/jobs/shortcuts";
import { randomSlugSuffix, slugFromTitle } from "@/lib/jobs/slug";
import { getCelebrationToast } from "@/lib/yasmin/greeting";
import { withBasePath } from "@/lib/base-path";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { AuthViews } from "./auth-views";
import { YasminDashboard } from "./dashboard";
import { ChairEmblem } from "./dashboard-job-card";
import { JobEditor, type JobEditorHandle } from "./job-editor";
import { DeleteJobDialog } from "./delete-job-dialog";
import { CelebrationButterfly } from "./celebration-butterfly";
import { ExternalLink } from "lucide-react";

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
  const [celebrateNonce, setCelebrateNonce] = useState(0);
  const loadedRef = useRef(false);
  const editorRef = useRef<JobEditorHandle>(null);
  const prevAuthStatus = useRef(auth.status);
  const refreshInFlight = useRef(false);

  const isEditorOpen = view !== "dashboard";
  const isModalOpen = Boolean(deleteTarget);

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
            setCelebrateNonce((n) => n + 1);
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
        setCelebrateNonce((n) => n + 1);
        toast.success(getCelebrationToast("activate"));
      } else {
        toast.info("Tucked backstage for whenever you need it.");
      }
    } catch (err) {
      console.error("Failed to toggle job active status:", err);
      toast.error("Failed to update job status. Please try again.");
    } finally {
      setTogglingId(null);
    }
  }, []);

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

  const openCount = jobs.filter((j) => j.isActive !== false).length;

  return (
    <>
      <CelebrationButterfly
        show={celebrating}
        onComplete={() => setCelebrating(false)}
      />

      <nav
        className="ys-nav fixed top-0 right-0 left-0 z-50 pt-[env(safe-area-inset-top)]"
        aria-label="Admin navigation"
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => {
              if (view === "dashboard") return;
              leaveEditor(handleCancelEditor);
            }}
            disabled={view !== "dashboard" && saving}
            className="inline-flex min-h-11 shrink-0 items-center gap-2.5 text-lg font-semibold tracking-[-0.03em] whitespace-nowrap text-[#3d0a26] touch-manipulation select-none transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3d0a26] disabled:opacity-60"
          >
            <ChairEmblem
              size={22}
              className="[--chair-back:#8c2458] [--chair-seat:#b8437e] [--chair-front:#3d0a26] [--chair-arm:#ffb48a]"
            />
            <span>Yasmin&apos;s Space</span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <a
              href={withBasePath("/jobs/")}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-10 items-center rounded-full px-3 text-sm font-medium text-[#583045] transition-colors hover:bg-[#fcece3] hover:text-[#3d0a26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3d0a26] sm:inline-flex"
            >
              {openCount > 0 ? `${openCount} open on /jobs` : "Room quiet"}
            </a>

            <a
              href={withBasePath("/")}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-[#583045] transition-colors hover:bg-[#fcece3] hover:text-[#3d0a26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3d0a26] md:inline-flex"
            >
              <span>Live site</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => leaveEditor(() => void auth.signOut())}
              disabled={view !== "dashboard" && saving}
              className="inline-flex min-h-10 touch-manipulation items-center rounded-full border border-[#cfb5c2] px-4 text-sm font-medium text-[#3d0a26] select-none transition-colors hover:border-[#3d0a26] hover:bg-[#fcece3] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3d0a26] disabled:opacity-60"
              aria-label="Sign out"
            >
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div>
        {view === "dashboard" ? (
          <YasminDashboard
            user={auth.user}
            jobs={jobs}
            loading={loading}
            error={error}
            celebrateNonce={celebrateNonce}
            onRefresh={() => void refreshJobs()}
            onNewJob={handleNewJob}
            onEdit={handleEdit}
            onDuplicate={handleDuplicate}
            onDelete={setDeleteTarget}
            onToggleActive={(job) => void handleToggleActive(job)}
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
    </>
  );
}

export default YasminPageClient;
