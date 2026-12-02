"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import {
  ArrowLeft,
  CalendarDays,
  CalendarClock,
  Clock3,
  MapPin,
  FileText,
  ImageOff,
  ExternalLink,
  Loader2,
  AlertCircle,
  RefreshCw,
  ShieldCheck,
  Pencil,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { DeleteNoticeButton } from "@/components/notices/delete-notice-button";

import {
  getNoticeById,
} from "@/lib/supabase/notices";

import {
  getNoticeImageUrl,
} from "@/lib/supabase/signed-url";

import type { Notice } from "@/lib/types/notice";

function formatDate(value: string | null) {
  if (!value) return "Not specified";

  return new Date(
    `${value}T00:00:00Z`
  ).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatTime(value: string | null) {
  if (!value) return "Not specified";

  return value.slice(0, 5);
}

function formatTimestamp(value: string) {
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Colombo",
  });
}

function LoadingState() {
  return (
    <div
      role="status"
      className="rounded-xl border border-border bg-card p-12 text-center"
    >
      <Loader2 className="mx-auto h-10 w-10 animate-spin text-blue-400" />

      <h2 className="mt-4 font-semibold">
        Loading notice details
      </h2>

      <p className="mt-2 text-sm text-muted-foreground">
        Retrieving your saved notice.
      </p>
    </div>
  );
}

function NoticeDetailsContent({
  noticeId,
}: {
  noticeId: string;
}) {
  const [notice, setNotice] =
    useState<Notice | null>(null);

  const [imageUrl, setImageUrl] =
    useState<string | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [isImageLoading, setIsImageLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [imageError, setImageError] =
    useState<string | null>(null);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [imageRefreshKey, setImageRefreshKey] =
    useState(0);

  // Retrieve saved notice information
  useEffect(() => {
    let active = true;

    async function loadNotice() {
      try {
        const data = await getNoticeById(noticeId);

        if (!active) return;

        setNotice(data);
        setError(null);

      } catch (error: unknown) {
        if (!active) return;

        setNotice(null);

        setError(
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

  const imagePath = notice?.image_path;

  // Retrieve private notice image
  useEffect(() => {
    if (!imagePath) return;

    let active = true;

    async function loadImage(path: string) {
      try {
        const url = await getNoticeImageUrl(path);

        if (!active) return;

        setImageUrl(url);
        setImageError(null);

      } catch (error: unknown) {
        if (!active) return;

        setImageUrl(null);

        setImageError(
          error instanceof Error
            ? error.message
            : "Unable to load original image."
        );

      } finally {
        if (active) {
          setIsImageLoading(false);
        }
      }
    }

    void loadImage(imagePath);

    return () => {
      active = false;
    };

  }, [imagePath, imageRefreshKey]);

  // Retry notice retrieval
  function handleRefresh() {
    setIsLoading(true);
    setError(null);
    setNotice(null);
    setImageUrl(null);
    setImageError(null);

    setRefreshKey(
      (previous) => previous + 1
    );
  }

  // Generate a fresh signed image URL
  function handleRefreshImage() {
    setIsImageLoading(true);
    setImageUrl(null);
    setImageError(null);

    setImageRefreshKey(
      (previous) => previous + 1
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">

      {/* Back Navigation */}
      <div>
        <Link
          href="/protected/notices"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Notices
        </Link>
      </div>

      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Notice Details
        </h1>

        <p className="mt-2 text-muted-foreground">
          View your original notice and its verified
          information.
        </p>
      </div>

      {/* Loading State */}
      {isLoading && <LoadingState />}

      {/* Error State */}
      {!isLoading && error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/5 p-10 text-center"
        >
          <AlertCircle className="mx-auto h-10 w-10 text-red-400" />

          <h2 className="mt-4 text-lg font-semibold">
            Unable to load notice
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            {error}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">

            <Button
              type="button"
              onClick={handleRefresh}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>

            <Button asChild variant="outline">
              <Link href="/protected/notices">
                Back to My Notices
              </Link>
            </Button>

          </div>
        </div>
      )}

      {/* Notice Details */}
      {!isLoading && !error && notice && (
        <>

          {/* Notice Title */}
          <section className="rounded-2xl border border-border bg-card p-6">

            <div className="mb-5 flex flex-wrap justify-end gap-3">

              <Button asChild>
                <Link href={`/protected/notices/${notice.id}/edit`}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit Notice
                </Link>
              </Button>

              <DeleteNoticeButton
                noticeId={notice.id}
                noticeTitle={notice.title}
              />

            </div>

            <div className="flex items-start gap-4">

              <div className="shrink-0 rounded-xl bg-primary/10 p-4">
                <FileText className="h-7 w-7 text-blue-400" />
              </div>

              <div className="min-w-0">

                <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-blue-400">
                  {notice.category}
                </span>

                <h2 className="mt-3 break-words text-2xl font-bold leading-snug">
                  {notice.title}
                </h2>

                <p className="mt-3 text-xs text-muted-foreground">
                  Saved on{" "}
                  {formatTimestamp(notice.created_at)}
                </p>

              </div>

            </div>

          </section>

          {/* Image and Notice Information */}
          <div className="grid items-start gap-6 lg:grid-cols-2">

            {/* Original Notice Image */}
            <section className="space-y-5 rounded-2xl border border-border bg-card p-6">

              <div>
                <h2 className="text-xl font-semibold">
                  Original Notice
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  The original image uploaded by you.
                </p>
              </div>

              {/* Image Loading */}
              {imagePath &&
                !imageUrl &&
                !imageError && (

                  <div
                    role="status"
                    className="rounded-lg border border-border bg-background p-12 text-center"
                  >
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-400" />

                    <p className="mt-3 text-sm text-muted-foreground">
                      Loading original image...
                    </p>
                  </div>

                )}

              {/* Image Display */}
              {imageUrl && !imageError && (

                <div className="overflow-hidden rounded-xl border border-border bg-background p-3">

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl}
                    alt={`Original notice: ${notice.title}`}
                    className="mx-auto max-h-[650px] w-full rounded-lg object-contain"
                    referrerPolicy="no-referrer"
                    onError={() => {
                      setImageUrl(null);

                      setImageError(
                        "Image unavailable or access link expired."
                      );
                    }}
                  />

                </div>

              )}

              {/* No Image */}
              {!imagePath && (
                <div className="rounded-lg border border-dashed border-border p-10 text-center">

                  <ImageOff className="mx-auto h-10 w-10 text-muted-foreground" />

                  <p className="mt-3 text-sm text-muted-foreground">
                    No original image is associated
                    with this notice.
                  </p>

                </div>
              )}

              {/* Image Error */}
              {imageError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/30 bg-red-500/5 p-5 text-center"
                >
                  <ImageOff className="mx-auto h-8 w-8 text-red-400" />

                  <p className="mt-3 text-sm text-red-400">
                    {imageError}
                  </p>

                </div>
              )}

              {/* Image Actions */}
              {imagePath && (
                <div className="flex flex-wrap gap-3">

                  {imageUrl && (
                    <Button
                      asChild
                      variant="outline"
                      className="flex-1"
                    >
                      <a
                        href={imageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        View Full Image
                      </a>
                    </Button>
                  )}

                  <Button
                    type="button"
                    variant="outline"
                    disabled={
                      isImageLoading ||
                      (!imageUrl && !imageError)
                    }
                    onClick={handleRefreshImage}
                  >
                    <RefreshCw
                      className={`mr-2 h-4 w-4 ${
                        isImageLoading
                          ? "animate-spin"
                          : ""
                      }`}
                    />

                    Refresh Image
                  </Button>

                </div>
              )}

              <div className="flex items-start gap-2 text-xs text-muted-foreground">

                <ShieldCheck className="h-4 w-4 shrink-0 text-blue-400" />

                <p>
                  Private storage with temporary image
                  access. Refresh the image if the link
                  expires.
                </p>

              </div>

            </section>

            {/* Verified Information */}
            <section className="space-y-6 rounded-2xl border border-border bg-card p-6">

              <div>

                <h2 className="text-xl font-semibold">
                  Notice Information
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  Your saved and reviewed information.
                </p>

              </div>

              {/* Description */}
              <div className="space-y-2">

                <h3 className="text-sm font-medium">
                  Description
                </h3>

                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">
                  {notice.description ||
                    "No description available."}
                </p>

              </div>

              {/* Important Details */}
              <div className="grid gap-3 border-t border-border pt-5 sm:grid-cols-2">

                {[
                  {
                    label: "Event Date",
                    value: formatDate(notice.event_date),
                    icon: CalendarDays,
                  },
                  {
                    label: "Event Time",
                    value: formatTime(notice.event_time),
                    icon: Clock3,
                  },
                  {
                    label: "Deadline",
                    value: formatDate(notice.deadline),
                    icon: CalendarClock,
                  },
                  {
                    label: "Venue",
                    value: notice.venue || "Not specified",
                    icon: MapPin,
                  },
                ].map((field) => {

                  const FieldIcon = field.icon;

                  return (
                    <div
                      key={field.label}
                      className="flex items-start gap-3 rounded-lg border border-border bg-background p-4"
                    >

                      <FieldIcon className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" />

                      <div className="min-w-0">

                        <p className="text-xs text-muted-foreground">
                          {field.label}
                        </p>

                        <p className="mt-2 break-words text-sm font-medium">
                          {field.value}
                        </p>

                      </div>

                    </div>
                  );
                })}

              </div>

              {/* Record Metadata */}
              <div className="space-y-3 border-t border-border pt-5">

                <div>
                  <p className="text-xs text-muted-foreground">
                    Created At
                  </p>

                  <p className="mt-1 text-sm">
                    {formatTimestamp(notice.created_at)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Last Updated
                  </p>

                  <p className="mt-1 text-sm">
                    {formatTimestamp(notice.updated_at)}
                  </p>
                </div>

              </div>

            </section>

          </div>

        </>
      )}

    </div>
  );
}

function NoticeDetailsRoute() {
  const { id } = useParams<{ id: string }>();

  return (
    <NoticeDetailsContent
      key={id}
      noticeId={id}
    />
  );
}

export default function NoticeDetailsPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <NoticeDetailsRoute />
    </Suspense>
  );
}

