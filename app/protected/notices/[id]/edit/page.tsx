"use client";

import {
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  useParams,
  useRouter,
} from "next/navigation";

import Link from "next/link";

import {
  ArrowLeft,
  FilePenLine,
  Loader2,
  AlertCircle,
  Save,
  RotateCcw,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  getNoticeById,
  updateNotice,
} from "@/lib/supabase/notices";

import {
  noticeSchema,
  NOTICE_CATEGORIES,
  type NoticeData,
} from "@/lib/validations/notice";


// Loading component
function LoadingState() {
  return (
    <div
      role="status"
      className="rounded-xl border border-border bg-card p-12 text-center"
    >
      <Loader2 className="mx-auto h-10 w-10 animate-spin text-blue-400" />

      <h2 className="mt-4 font-semibold">
        Loading notice
      </h2>

      <p className="mt-2 text-sm text-muted-foreground">
        Retrieving your saved information.
      </p>
    </div>
  );
}


// Main edit component
function EditNoticeContent({
  noticeId,
}: {
  noticeId: string;
}) {
  const router = useRouter();

  const saveLock = useRef(false);

  const [formData, setFormData] =
    useState<NoticeData | null>(null);

  const [originalData, setOriginalData] =
    useState<NoticeData | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [isSaving, setIsSaving] =
    useState(false);

  const [loadError, setLoadError] =
    useState<string | null>(null);

  const [saveError, setSaveError] =
    useState<string | null>(null);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const fieldClassName =
    "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50";


  // Retrieve existing notice
  useEffect(() => {
    let active = true;

    async function loadNotice() {
      try {
        const notice = await getNoticeById(noticeId);

        if (!active) return;

        const data: NoticeData = {
          title: notice.title,

          description: notice.description,

          category: notice.category,

          event_date: notice.event_date,

          event_time:
            notice.event_time?.slice(0, 5) || null,

          deadline: notice.deadline,

          venue: notice.venue,
        };

        setFormData(data);

        setOriginalData({ ...data });

        setLoadError(null);

      } catch (error: unknown) {
        if (!active) return;

        setFormData(null);

        setLoadError(
          error instanceof Error
            ? error.message
            : "Unable to retrieve notice."
        );

      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadNotice();

    return () => {
      active = false;
    };

  }, [noticeId, refreshKey]);


  // Update individual form fields
  function updateField<K extends keyof NoticeData>(
    field: K,
    value: NoticeData[K]
  ) {
    if (saveLock.current) return;

    setFormData((previous) =>
      previous
        ? {
            ...previous,
            [field]: value,
          }
        : null
    );

    setSaveError(null);
  }


  // Detect changes
  const hasChanges =
    formData !== null &&
    originalData !== null &&
    JSON.stringify(formData) !==
      JSON.stringify(originalData);


  // Reset edited information
  function handleReset() {
    if (saveLock.current || !originalData) return;

    setFormData({ ...originalData });

    setSaveError(null);
  }


  // Retry loading the notice
  function handleRetry() {
    setIsLoading(true);

    setLoadError(null);

    setRefreshKey(
      (previous) => previous + 1
    );
  }


  // Cancel editing
  function handleCancel() {
    if (saveLock.current) return;

    if (
      hasChanges &&
      !window.confirm(
        "Discard your unsaved changes?"
      )
    ) {
      return;
    }

    router.push(
      `/protected/notices/${noticeId}`
    );
  }


  // Save changes to PostgreSQL
  async function handleSave(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (
      !formData ||
      !hasChanges ||
      saveLock.current
    ) {
      return;
    }

    setSaveError(null);

    const normalizedData = {
      ...formData,

      description:
        formData.description?.trim() || null,

      venue:
        formData.venue?.trim() || null,
    };

    const validation =
      noticeSchema.safeParse(normalizedData);

    if (!validation.success) {
      setSaveError(
        validation.error.issues
          .map(
            (issue) =>
              `${issue.path.join(".")}: ${issue.message}`
          )
          .join("; ")
      );

      return;
    }

    saveLock.current = true;
    setIsSaving(true);

    try {
      await updateNotice(
        noticeId,
        validation.data
      );

      setOriginalData(validation.data);

      setFormData(validation.data);

      router.replace(
        `/protected/notices/${noticeId}`
      );

    } catch (error: unknown) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "Unable to save changes."
      );

      saveLock.current = false;
      setIsSaving(false);
    }
  }


  return (
    <div className="mx-auto max-w-4xl space-y-8">

      {/* Back Navigation */}
      <button
        type="button"
        onClick={handleCancel}
        disabled={isSaving}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
      >
        <ArrowLeft className="h-4 w-4" />

        Back to Notice Details
      </button>


      {/* Page Header */}
      <div>

        <h1 className="text-3xl font-bold tracking-tight">
          Edit Notice
        </h1>

        <p className="mt-2 text-muted-foreground">
          Update your saved university notice information.
        </p>

      </div>


      {/* Loading State */}
      {isLoading && <LoadingState />}


      {/* Load Error */}
      {!isLoading && loadError && (

        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/5 p-10 text-center"
        >

          <AlertCircle className="mx-auto h-10 w-10 text-red-400" />

          <h2 className="mt-4 text-lg font-semibold">
            Unable to load notice
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            {loadError}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">

            <Button
              type="button"
              onClick={handleRetry}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>

            <Button asChild variant="outline">
              <Link href="/protected/notices">
                My Notices
              </Link>
            </Button>

          </div>

        </div>
      )}


      {/* Edit Form */}
      {!isLoading && !loadError && formData && (

        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-2xl border border-border bg-card p-6"
        >

          {/* Form Header */}
          <div className="flex items-start gap-3">

            <div className="rounded-lg bg-primary/10 p-3">
              <FilePenLine className="h-6 w-6 text-blue-400" />
            </div>

            <div>

              <h2 className="text-xl font-semibold">
                Notice Information
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Modify the information below and save
                your changes.
              </p>

            </div>

          </div>


          <fieldset
            disabled={isSaving}
            className="space-y-5 border-t border-border pt-5"
          >

            {/* Notice Title */}
            <div className="space-y-2">

              <label
                htmlFor="edit-title"
                className="text-sm font-medium"
              >
                Notice Title *
              </label>

              <input
                id="edit-title"
                type="text"
                value={formData.title}
                onChange={(event) =>
                  updateField(
                    "title",
                    event.target.value
                  )
                }
                maxLength={200}
                required
                className={fieldClassName}
              />

            </div>


            {/* Description */}
            <div className="space-y-2">

              <label
                htmlFor="edit-description"
                className="text-sm font-medium"
              >
                Description
              </label>

              <textarea
                id="edit-description"
                value={formData.description ?? ""}
                onChange={(event) =>
                  updateField(
                    "description",
                    event.target.value || null
                  )
                }
                rows={7}
                maxLength={3000}
                className={`${fieldClassName} resize-y`}
              />

              <p className="text-right text-xs text-muted-foreground">
                {formData.description?.length || 0}/3000
              </p>

            </div>


            {/* Category */}
            <div className="space-y-2">

              <label
                htmlFor="edit-category"
                className="text-sm font-medium"
              >
                Category *
              </label>

              <select
                id="edit-category"
                value={formData.category}
                onChange={(event) =>
                  updateField(
                    "category",
                    event.target.value as NoticeData["category"]
                  )
                }
                className={fieldClassName}
                required
              >

                {NOTICE_CATEGORIES.map((category) => (
                  <option
                    key={category}
                    value={category}
                  >
                    {category}
                  </option>
                ))}

              </select>

            </div>


            {/* Date, Time and Venue */}
            <div className="grid gap-5 sm:grid-cols-2">

              {/* Event Date */}
              <div className="space-y-2">

                <label
                  htmlFor="edit-event-date"
                  className="text-sm font-medium"
                >
                  Event Date
                </label>

                <input
                  id="edit-event-date"
                  type="date"
                  value={formData.event_date ?? ""}
                  onChange={(event) =>
                    updateField(
                      "event_date",
                      event.target.value || null
                    )
                  }
                  className={fieldClassName}
                />

              </div>


              {/* Event Time */}
              <div className="space-y-2">

                <label
                  htmlFor="edit-event-time"
                  className="text-sm font-medium"
                >
                  Event Time
                </label>

                <input
                  id="edit-event-time"
                  type="time"
                  step={60}
                  value={formData.event_time ?? ""}
                  onChange={(event) =>
                    updateField(
                      "event_time",
                      event.target.value || null
                    )
                  }
                  className={fieldClassName}
                />

              </div>


              {/* Deadline */}
              <div className="space-y-2">

                <label
                  htmlFor="edit-deadline"
                  className="text-sm font-medium"
                >
                  Deadline
                </label>

                <input
                  id="edit-deadline"
                  type="date"
                  value={formData.deadline ?? ""}
                  onChange={(event) =>
                    updateField(
                      "deadline",
                      event.target.value || null
                    )
                  }
                  className={fieldClassName}
                />

              </div>


              {/* Venue */}
              <div className="space-y-2">

                <label
                  htmlFor="edit-venue"
                  className="text-sm font-medium"
                >
                  Venue
                </label>

                <input
                  id="edit-venue"
                  type="text"
                  value={formData.venue ?? ""}
                  onChange={(event) =>
                    updateField(
                      "venue",
                      event.target.value || null
                    )
                  }
                  maxLength={300}
                  placeholder="Enter location"
                  className={fieldClassName}
                />

              </div>

            </div>

          </fieldset>


          {/* Image Protection Information */}
          <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4">

            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" />

            <p className="text-sm leading-relaxed text-muted-foreground">
              Only your notice information will be updated.
              Your original uploaded image will remain
              unchanged.
            </p>

          </div>


          {/* Save Error */}
          {saveError && (

            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-400"
            >

              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

              <p className="text-sm">
                {saveError}
              </p>

            </div>

          )}


          {/* Change Indicator */}
          {hasChanges && !isSaving && (

            <p
              role="status"
              className="text-sm text-amber-400"
            >
              You have unsaved changes.
            </p>

          )}


          {/* Form Actions */}
          <div className="flex flex-wrap gap-3 border-t border-border pt-5">

            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSaving}
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              disabled={isSaving || !hasChanges}
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset
            </Button>

            <Button
              type="submit"
              disabled={
                isSaving ||
                !hasChanges ||
                !formData.title.trim()
              }
              className="flex-1"
            >

              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </>
              )}

            </Button>

          </div>

        </form>

      )}

    </div>
  );
}


// Read dynamic notice ID
function EditNoticeRoute() {
  const { id } = useParams<{ id: string }>();

  return (
    <EditNoticeContent
      key={id}
      noticeId={id}
    />
  );
}


// Page with Suspense boundary
export default function EditNoticePage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <EditNoticeRoute />
    </Suspense>
  );
}