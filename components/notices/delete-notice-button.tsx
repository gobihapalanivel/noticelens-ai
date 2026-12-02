"use client";

import { useRef, useState } from "react";

import { useRouter } from "next/navigation";

import {
  Trash2,
  AlertTriangle,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { deleteNotice } from "@/lib/supabase/notices";


type DeleteNoticeButtonProps = {
  noticeId: string;
  noticeTitle: string;
};


export function DeleteNoticeButton({
  noticeId,
  noticeTitle,
}: DeleteNoticeButtonProps) {

  const router = useRouter();

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const deleteLock = useRef(false);

  const [isDeleting, setIsDeleting] =
    useState(false);

  const [isDeleted, setIsDeleted] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [warning, setWarning] =
    useState<string | null>(null);


  // Open confirmation dialog
  function handleOpen() {
    if (deleteLock.current || isDeleted) return;

    setError(null);
    setWarning(null);

    dialogRef.current?.showModal();
  }


  // Close confirmation dialog
  function handleClose() {
    if (deleteLock.current || isDeleted) return;

    dialogRef.current?.close();

    setError(null);
  }


  // Navigate back to My Notices
  function handleReturn() {
    dialogRef.current?.close();

    router.replace("/protected/notices");
  }


  // Delete selected notice
  async function handleDelete() {

    if (deleteLock.current || isDeleted) return;

    deleteLock.current = true;

    setIsDeleting(true);
    setError(null);
    setWarning(null);

    try {

      const result = await deleteNotice(noticeId);

      if (!result.deleted) {
        throw new Error(
          "Unable to confirm notice deletion."
        );
      }

      setIsDeleted(true);

      // Handle storage cleanup warning separately
      if (result.warning) {

        setWarning(result.warning);

        return;
      }

      // Complete success
      handleReturn();

    } catch (error: unknown) {

      setError(
        error instanceof Error
          ? error.message
          : "Unable to delete notice."
      );

    } finally {

      deleteLock.current = false;

      setIsDeleting(false);
    }
  }


  return (
    <>

      {/* Delete Notice Trigger */}
      <Button
        type="button"
        variant="destructive"
        onClick={handleOpen}
        disabled={isDeleting || isDeleted}
      >
        <Trash2 className="mr-2 h-4 w-4" />

        Delete Notice
      </Button>


      {/* Confirmation Dialog */}
      <dialog
        ref={dialogRef}
        aria-labelledby="delete-notice-title"
        aria-describedby="delete-notice-description"
        onCancel={(event) => {

          event.preventDefault();

          if (!isDeleting && !isDeleted) {
            handleClose();
          }

        }}
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-border bg-card p-0 text-foreground shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >

        <div className="space-y-6 p-6">


          {/* Dialog Icon */}
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-xl ${
              isDeleted
                ? "bg-green-500/10"
                : "bg-red-500/10"
            }`}
          >

            {isDeleted ? (

              <CheckCircle2 className="h-6 w-6 text-green-400" />

            ) : (

              <AlertTriangle className="h-6 w-6 text-red-400" />

            )}

          </div>


          {/* Dialog Heading */}
          <div>

            <h2
              id="delete-notice-title"
              className="text-xl font-semibold"
            >
              {isDeleted
                ? "Notice deleted"
                : "Delete this notice?"}
            </h2>

            <p
              id="delete-notice-description"
              className="mt-2 text-sm leading-relaxed text-muted-foreground"
            >
              {isDeleted
                ? "The selected notice has been removed from your saved notices."
                : "Are you sure you want to permanently delete this notice?"}
            </p>

          </div>


          {/* Selected Notice */}
          <div className="rounded-lg border border-border bg-background p-4">

            <p className="text-xs text-muted-foreground">
              Selected Notice
            </p>

            <p className="mt-2 break-words text-sm font-medium">
              {noticeTitle}
            </p>

          </div>


          {/* Permanent Deletion Warning */}
          {!isDeleted && (

            <div className="space-y-2">

              <p className="text-sm text-muted-foreground">
                The saved information will be permanently
                deleted. Its original image will also be
                removed if no other notice uses it.
              </p>

              <p className="text-sm font-medium text-red-400">
                This action cannot be undone.
              </p>

            </div>

          )}


          {/* Deletion Error */}
          {error && (

            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4"
            >

              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />

              <p className="text-sm text-red-400">
                {error}
              </p>

            </div>

          )}


          {/* Storage Cleanup Warning */}
          {warning && (

            <div
              role="status"
              className="flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4"
            >

              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />

              <p className="text-sm text-amber-400">
                {warning}
              </p>

            </div>

          )}


          {/* Dialog Actions */}
          <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-5">

            {isDeleted ? (

              <Button
                type="button"
                onClick={handleReturn}
              >
                Back to My Notices
              </Button>

            ) : (

              <>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  disabled={isDeleting}
                >
                  Cancel
                </Button>

                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={isDeleting}
                >

                  {isDeleting ? (

                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />

                      Deleting Notice...
                    </>

                  ) : (

                    <>
                      <Trash2 className="mr-2 h-4 w-4" />

                      Delete Notice
                    </>

                  )}

                </Button>

              </>

            )}

          </div>

        </div>

      </dialog>

    </>
  );
}