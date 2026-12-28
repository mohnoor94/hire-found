"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Job } from "@/lib/jobs/types";

type DeleteJobDialogProps = {
  job: Job | null;
  open: boolean;
  deleting: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export function DeleteJobDialog({
  job,
  open,
  deleting,
  onOpenChange,
  onConfirm,
}: DeleteJobDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="hf-admin rounded-2xl border border-[#ead8e0] bg-[#fffafb] p-6 sm:max-w-md"
        showCloseButton={false}
      >
        <DialogHeader>
          <DialogTitle className="text-xl leading-snug font-semibold tracking-[-0.025em] text-[#3d0a26]">
            Delete &quot;{job?.title || "Untitled"}&quot;?
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-[#6d4359]">
            This action is permanent and cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="-mx-6 -mb-6 border-t border-[#ead8e0] bg-[#fffafb] p-6 sm:justify-stretch">
          <button
            type="button"
            disabled={deleting}
            onClick={() => onOpenChange(false)}
            className="ys-btn-quiet flex-1"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={onConfirm}
            className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center rounded-full bg-[#b4233c] px-4 text-sm font-semibold text-white select-none transition-colors hover:bg-[#961c32] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b4233c] disabled:opacity-60"
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
