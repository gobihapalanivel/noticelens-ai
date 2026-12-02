"use client";

import { useRef, useState } from "react";

import {
  AlertCircle,
  CheckCircle2,
  FilePenLine,
  RotateCcw,
  Loader2,
  Save,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  noticeSchema,
  NOTICE_CATEGORIES,
  type NoticeData,
} from "@/lib/validations/notice";

type NoticeFormProps = {
  initialData: NoticeData;
  disabled?: boolean;
  onVerify?: (data: NoticeData) => void | Promise<void>;
};

export function NoticeForm({
  initialData,
  disabled = false,
  onVerify,
}: NoticeFormProps) {
  const submitLock = useRef(false);

  const [formData, setFormData] =
    useState<NoticeData>({ ...initialData });

  const [confirmed, setConfirmed] = useState(false);
  const [verified, setVerified] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const isLocked = disabled || isSaving || verified;

  const fieldClassName =
    "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50";

  function updateField<K extends keyof NoticeData>(
    field: K,
    value: NoticeData[K]
  ) {
    if (submitLock.current || isLocked) return;

    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setConfirmed(false);
    setVerified(false);
    setError(null);
  }

  function handleReset() {
    if (submitLock.current || isLocked) return;

    setFormData({ ...initialData });
    setConfirmed(false);
    setVerified(false);
    setError(null);
  }

  async function handleVerify(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitLock.current || isLocked) return;

    setError(null);

    if (!confirmed) {
      setError(
        "Please confirm that you have reviewed the notice."
      );
      return;
    }

    const normalizedData = {
      ...formData,
      description: formData.description?.trim() || null,
      venue: formData.venue?.trim() || null,
    };

    const result =
      noticeSchema.safeParse(normalizedData);

    if (!result.success) {
      setError(
        result.error.issues
          .map(
            (issue) =>
              `${issue.path.join(".")}: ${issue.message}`
          )
          .join("; ")
      );

      return;
    }

    submitLock.current = true;
    setIsSaving(true);

    try {
      await onVerify?.(result.data);

      setFormData(result.data);
      setVerified(true);

    } catch (error: unknown) {
      setVerified(false);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to save notice. Please try again."
      );
    } finally {
      submitLock.current = false;
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleVerify}
      className="space-y-6 rounded-xl border border-border bg-card p-6"
    >
      {/* Form Header */}
      <div className="flex items-start gap-3">

        <div className="rounded-lg bg-primary/10 p-3">
          <FilePenLine className="h-6 w-6 text-blue-400" />
        </div>

        <div>
          <p className="text-xs font-medium text-blue-400">
            Step 3 of 3
          </p>

          <h3 className="mt-1 text-xl font-semibold">
            Review & Verify Notice
          </h3>

          <p className="mt-1 text-sm text-muted-foreground">
            Review the AI-generated information and make
            any necessary corrections before saving.
          </p>
        </div>

      </div>

      <fieldset
        disabled={isLocked}
        className="space-y-5 border-t border-border pt-5"
      >

        {/* Notice Title */}
        <div className="space-y-2">

          <label
            htmlFor="notice-title"
            className="text-sm font-medium"
          >
            Notice Title *
          </label>

          <input
            id="notice-title"
            type="text"
            value={formData.title}
            onChange={(event) =>
              updateField("title", event.target.value)
            }
            maxLength={200}
            required
            placeholder="Enter notice title"
            className={fieldClassName}
          />

        </div>

        {/* Description */}
        <div className="space-y-2">

          <label
            htmlFor="notice-description"
            className="text-sm font-medium"
          >
            Description
          </label>

          <textarea
            id="notice-description"
            value={formData.description ?? ""}
            onChange={(event) =>
              updateField(
                "description",
                event.target.value || null
              )
            }
            rows={6}
            maxLength={3000}
            placeholder="Enter notice description"
            className={`${fieldClassName} resize-y`}
          />

          <p className="text-right text-xs text-muted-foreground">
            {formData.description?.length || 0}/3000
          </p>

        </div>

        {/* Category */}
        <div className="space-y-2">

          <label
            htmlFor="notice-category"
            className="text-sm font-medium"
          >
            Category *
          </label>

          <select
            id="notice-category"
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

          <div className="space-y-2">

            <label
              htmlFor="notice-event-date"
              className="text-sm font-medium"
            >
              Event Date
            </label>

            <input
              id="notice-event-date"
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

          <div className="space-y-2">

            <label
              htmlFor="notice-event-time"
              className="text-sm font-medium"
            >
              Event Time
            </label>

            <input
              id="notice-event-time"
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

          <div className="space-y-2">

            <label
              htmlFor="notice-deadline"
              className="text-sm font-medium"
            >
              Deadline
            </label>

            <input
              id="notice-deadline"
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

          <div className="space-y-2">

            <label
              htmlFor="notice-venue"
              className="text-sm font-medium"
            >
              Venue
            </label>

            <input
              id="notice-venue"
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

        {/* Verification Warning */}
        <div className="flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">

          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />

          <p className="text-xs leading-relaxed text-amber-400">
            AI-generated information may contain errors.
            Compare the extracted details with the original
            notice before saving.
          </p>

        </div>

        {/* Confirmation Checkbox */}
        <label className="flex cursor-pointer items-start gap-3">

          <input
            type="checkbox"
            checked={confirmed}
            onChange={(event) => {
              setConfirmed(event.target.checked);
              setError(null);
            }}
            className="mt-1 h-4 w-4 accent-blue-600"
          />

          <span className="text-sm leading-relaxed">
            I have reviewed and verified the extracted
            information.
          </span>

        </label>

        {/* Form Actions */}
        <div className="flex flex-wrap gap-3">

          <Button
            type="button"
            variant="outline"
            onClick={handleReset}
            disabled={isLocked}
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset to AI Results
          </Button>

          <Button
            type="submit"
            disabled={isLocked || !confirmed}
            className="flex-1"
          >
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving Notice...
              </>
            ) : verified ? (
              <>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                {onVerify
                  ? "Saved Successfully"
                  : "Verified Successfully"}
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                {onVerify
                  ? "Verify & Save Notice"
                  : "Verify Notice"}
              </>
            )}
          </Button>

        </div>

      </fieldset>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-400"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

          <p className="text-sm">
            {error}
          </p>
        </div>
      )}

      {/* Success Message */}
      {verified && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-green-400"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />

          <div>

            <p className="text-sm font-semibold">
              {onVerify
                ? "Notice saved successfully"
                : "Notice verified successfully"}
            </p>

            <p className="mt-1 text-xs">
              {onVerify
                ? "Your verified notice has been saved."
                : "Your information is ready for saving."}
            </p>

          </div>

        </div>
      )}

    </form>
  );
}