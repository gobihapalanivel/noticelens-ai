"use client";

import { useEffect, useRef, useState } from "react";

import {
  CloudUpload,
  FolderOpen,
  FileImage,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { validateImage } from "@/lib/validations/image";

import {
  type NoticeData,
} from "@/lib/validations/notice";

import {
  uploadNoticeImage,
  deleteNoticeImage,
} from "@/lib/supabase/storage";

import { extractNotice } from "@/lib/api/notices";
import { NoticeForm } from "@/components/notices/notice-form";
import { createNotice } from "@/lib/supabase/notices";

export function ImageUpload() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const operationLock = useRef(false);

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [previewUrl, setPreviewUrl] =
    useState<string | null>(null);

  const [uploadedPath, setUploadedPath] =
    useState<string | null>(null);

  const [error, setError] =
    useState<string | null>(null);

  const [isDragging, setIsDragging] =
    useState(false);

  const [isUploading, setIsUploading] =
    useState(false);

  const [isDeleting, setIsDeleting] =
    useState(false);

  const [isExtracting, setIsExtracting] =
    useState(false);

  const [extractedNotice, setExtractedNotice] =
    useState<NoticeData | null>(null);

  const [extractionTime, setExtractionTime] =
    useState<number | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);
  const [saveAttempted, setSaveAttempted] = useState(false);

  const isBusy =
    isUploading || isDeleting || isExtracting || isSaving || !!savedNoticeId;
  const imageLocked = isBusy || saveAttempted;

  // Clean up preview URLs
  useEffect(() => {
    if (!previewUrl) return;

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Select or replace an image
  async function handleSelectFile(file: File) {
    if (operationLock.current || imageLocked) return;

    const validationError = validateImage(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    operationLock.current = true;
    setError(null);

    try {
      if (uploadedPath) {
        setIsDeleting(true);

        await deleteNoticeImage(uploadedPath);

        setUploadedPath(null);
      }

      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));

      // Reset previous AI results
      setExtractedNotice(null);
      setExtractionTime(null);

    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to replace image."
      );
    } finally {
      setIsDeleting(false);
      operationLock.current = false;
    }
  }

  // Open file picker
  function handleChooseImage() {
    if (operationLock.current || imageLocked) return;

    fileInputRef.current?.click();
  }

  // Handle selected file
  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (file) {
      void handleSelectFile(file);
    }

    event.target.value = "";
  }

  // Drag over
  function handleDragOver(
    event: React.DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();

    if (operationLock.current || imageLocked) return;

    setIsDragging(true);
  }

  // Drag leave
  function handleDragLeave(
    event: React.DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();

    if (
      event.relatedTarget instanceof Node &&
      event.currentTarget.contains(event.relatedTarget)
    ) {
      return;
    }

    setIsDragging(false);
  }

  // Drop image
  function handleDrop(
    event: React.DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();
    setIsDragging(false);

    if (operationLock.current || imageLocked) return;

    if (event.dataTransfer.files.length > 1) {
      setError("Please select only one image at a time.");
      return;
    }

    const file = event.dataTransfer.files?.[0];

    if (file) {
      void handleSelectFile(file);
    }
  }

  // Remove selected image and temporary cloud file
  async function handleRemoveImage() {
    if (operationLock.current || imageLocked) return;

    operationLock.current = true;
    setError(null);

    try {
      if (uploadedPath) {
        setIsDeleting(true);

        await deleteNoticeImage(uploadedPath);
      }

      setSelectedFile(null);
      setPreviewUrl(null);
      setUploadedPath(null);
      setExtractedNotice(null);
      setExtractionTime(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to remove image."
      );
    } finally {
      setIsDeleting(false);
      operationLock.current = false;
    }
  }

  // Upload image
  async function handleUpload() {
    if (
      !selectedFile ||
      uploadedPath ||
      operationLock.current
    ) {
      return;
    }

    operationLock.current = true;
    setIsUploading(true);
    setError(null);

    try {
      const path = await uploadNoticeImage(selectedFile);

      setUploadedPath(path);

    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to upload image."
      );
    } finally {
      setIsUploading(false);
      operationLock.current = false;
    }
  }

  // Extract notice information using AI
  async function handleExtractNotice() {
    if (
      !uploadedPath ||
      operationLock.current ||
      extractedNotice
    ) {
      return;
    }

    operationLock.current = true;

    setIsExtracting(true);
    setError(null);
    setExtractionTime(null);

    const startTime = performance.now();

    try {
      const result = await extractNotice(uploadedPath);

      setExtractedNotice(result);

      setExtractionTime(
        (performance.now() - startTime) / 1000
      );

    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to extract notice information."
      );
    } finally {
      setIsExtracting(false);
      operationLock.current = false;
    }
  }

  // Save only the values reviewed and submitted by the student.
  async function handleSaveNotice(data: NoticeData): Promise<void> {
    if (!uploadedPath || !extractedNotice || operationLock.current || savedNoticeId) {
      throw new Error("This notice cannot be saved right now.");
    }

    operationLock.current = true;
    setSaveAttempted(true);
    setIsSaving(true);
    setError(null);

    try {
      const saved = await createNotice({ ...data, image_path: uploadedPath });
      setSavedNoticeId(saved.id);
    } finally {
      setIsSaving(false);
      operationLock.current = false;
    }
  }

  // Start a new draft without deleting the saved notice image.
  function handleStartNewNotice() {
    if (!savedNoticeId || operationLock.current) return;
    setSelectedFile(null);
    setPreviewUrl(null);
    setUploadedPath(null);
    setExtractedNotice(null);
    setExtractionTime(null);
    setSavedNoticeId(null);
    setSaveAttempted(false);
    setError(null);
    setIsDragging(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="space-y-4">

      {/* Upload Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
          isDragging
            ? "border-primary bg-primary/10"
            : "border-primary/50"
        )}
      >

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          disabled={imageLocked}
          className="hidden"
        />

        {!selectedFile ? (

          <>
            <div className="mb-6 rounded-2xl bg-primary/10 p-5 text-blue-400">
              <CloudUpload size={40} />
            </div>

            <h3 className="text-xl font-semibold">
              {isDragging
                ? "Drop your image here"
                : "Drag & drop your image here"}
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              or browse files from your computer
            </p>

            <Button
              type="button"
              className="mt-6"
              onClick={handleChooseImage}
              disabled={imageLocked}
            >
              <FolderOpen className="mr-2 h-4 w-4" />
              Choose Image
            </Button>

            <p className="mt-6 text-xs text-muted-foreground">
              JPG, PNG, WebP · Maximum 3 MB
            </p>
          </>

        ) : (

          <div className="w-full space-y-6">

            <h3 className="text-lg font-semibold">
              Image Preview
            </h3>

            {/* Image Preview */}
            {previewUrl && (
              <div className="overflow-hidden rounded-xl border border-border bg-background p-4">

                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Selected notice preview"
                  className="mx-auto max-h-[400px] w-full rounded-lg object-contain"
                  onError={() => {
                    if (operationLock.current) return;

                    setError(
                      "Unable to read this image. Please remove or replace it."
                    );
                  }}
                />

              </div>
            )}

            {/* File Information */}
            <div className="flex items-center gap-3 rounded-lg border border-border bg-background p-4 text-left">

              <FileImage className="h-8 w-8 shrink-0 text-blue-400" />

              <div className="min-w-0 flex-1">

                <p className="truncate text-sm font-medium">
                  {selectedFile.name}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {(selectedFile.size / 1024).toFixed(2)} KB
                </p>

              </div>
            </div>

            {/* Image Actions */}
            <div className="flex flex-wrap justify-center gap-3">

              <Button
                type="button"
                onClick={handleChooseImage}
                disabled={imageLocked}
              >
                <FolderOpen className="mr-2 h-4 w-4" />
                Change Image
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={handleRemoveImage}
                disabled={imageLocked}
                className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Removing...
                  </>
                ) : (
                  <>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Remove Image
                  </>
                )}
              </Button>

            </div>

            {/* Upload Button */}
            <Button
              type="button"
              size="lg"
              className="w-full"
              onClick={handleUpload}
              disabled={isBusy || !!uploadedPath}
            >

              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Uploading image...
                </>
              ) : uploadedPath ? (
                <>
                  <CheckCircle2 className="mr-2 h-5 w-5" />
                  Uploaded Successfully
                </>
              ) : (
                <>
                  <CloudUpload className="mr-2 h-5 w-5" />
                  Upload to Storage
                </>
              )}

            </Button>

          </div>

        )}

      </div>

      {/* Upload Success */}
      {uploadedPath && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-green-400"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />

          <div>
            <p className="text-sm font-semibold">
              Image uploaded successfully
            </p>

            <p className="mt-1 text-sm">
              Your image is now stored in private cloud storage.
            </p>
          </div>
        </div>
      )}

      {/* AI Extraction Button */}
      <Button
        type="button"
        size="lg"
        className="w-full"
        onClick={handleExtractNotice}
        disabled={
          !uploadedPath ||
          isBusy ||
          !!extractedNotice
        }
      >

        {isExtracting ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Analyzing Notice...
          </>
        ) : extractedNotice ? (
          <>
            <CheckCircle2 className="mr-2 h-5 w-5" />
            Extraction Completed
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-5 w-5" />
            Extract Information with AI
          </>
        )}

      </Button>

      {/* AI Loading State */}
      {isExtracting && (
        <div
          role="status"
          className="rounded-xl border border-primary/30 bg-primary/5 p-8 text-center"
        >
          <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-blue-400" />

          <h3 className="text-lg font-semibold">
            Analyzing your notice
          </h3>

          <p className="mt-2 text-sm text-muted-foreground">
            Gemini AI is extracting important information
            from your image.
          </p>

          <p className="mt-2 text-xs text-muted-foreground">
            Please keep this page open.
          </p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

          <div>
            <p className="text-sm font-semibold">
              Something went wrong
            </p>

            <p className="mt-1 text-sm">
              {error}
            </p>
          </div>
        </div>
      )}

      {/* AI Extraction Results */}
      {extractedNotice && (
        <div className="space-y-5 rounded-xl border border-border bg-card p-6">

          <div className="flex items-start gap-3">

            <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-green-400" />

            <div>

              <h3 className="text-lg font-semibold">
                AI Extraction Successful
              </h3>

              <p className="mt-1 text-sm text-muted-foreground">
                Review the extracted information carefully.
              </p>

              {extractionTime !== null && (
                <p className="mt-2 text-xs text-blue-400">
                  Completed in {extractionTime.toFixed(2)} seconds
                </p>
              )}

            </div>

          </div>

          <div className="space-y-4 border-t border-border pt-5">

            <div>
              <p className="text-xs text-muted-foreground">
                Title
              </p>
              <p className="mt-1 font-semibold">
                {extractedNotice.title}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">
                Description
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm">
                {extractedNotice.description || "Not specified"}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">
                Category
              </p>

              <span className="mt-2 inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-blue-400">
                {extractedNotice.category}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              {[
                {
                  label: "Event Date",
                  value: extractedNotice.event_date,
                },
                {
                  label: "Event Time",
                  value: extractedNotice.event_time,
                },
                {
                  label: "Deadline",
                  value: extractedNotice.deadline,
                },
                {
                  label: "Venue",
                  value: extractedNotice.venue,
                },
              ].map((field) => (
                <div
                  key={field.label}
                  className="rounded-lg border border-border bg-background p-3"
                >
                  <p className="text-xs text-muted-foreground">
                    {field.label}
                  </p>

                  <p className="mt-2 text-sm">
                    {field.value || "Not specified"}
                  </p>
                </div>
              ))}

            </div>

          </div>

          {/* Human Verification Warning */}
          <div className="flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">

            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />

            <p className="text-xs leading-relaxed text-amber-400">
              AI-generated information may contain errors.
              Verify all extracted details before saving the
              notice.
            </p>

          </div>

        </div>
      )}

      {saveAttempted && !savedNoticeId && !isSaving && (
        <p className="rounded-lg border border-amber-500/20 p-3 text-sm text-amber-400">
          If saving failed, check the notices table in Supabase before retrying.
          Image removal is locked to protect any record that may already have been saved.
        </p>
      )}

      {/* Editable Notice Verification Form */}
      {extractedNotice && (
        <NoticeForm
          key={uploadedPath}
          initialData={extractedNotice}
          disabled={isBusy}
          onVerify={handleSaveNotice}
        />
      )}

      {savedNoticeId && (
        <Button type="button" onClick={handleStartNewNotice} className="w-full">
          Upload Another Notice
        </Button>
      )}

    </div>
  );
}
