import Link from "next/link";

import {
  ArrowLeft,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import {
  ImageUpload,
} from "@/components/notices/image-upload";

export default function UploadPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">

      {/* Page Header */}
      <div>

        <Link
          href="/protected"
          className="mb-5 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <h1 className="text-3xl font-bold tracking-tight">
          Upload Notice
        </h1>

        <p className="mt-2 text-muted-foreground">
          Upload a university notice and let AI extract
          the important information for you.
        </p>

      </div>

      {/* Upload and Extraction Section */}
      <section className="space-y-5 rounded-2xl border border-border bg-card p-6">

        <div>
          <p className="text-sm font-medium text-blue-400">
            Steps 1 & 2 of 3
          </p>

          <h2 className="mt-2 text-xl font-semibold">
            Upload and Extract Notice
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Select a notice image, upload it securely and
            extract its information using AI.
          </p>
        </div>

        <ImageUpload />

      </section>

      {/* Information Cards */}
      <div className="grid gap-4 sm:grid-cols-2">

        <div className="rounded-xl border border-border bg-card p-5">

          <div className="mb-3 inline-flex rounded-lg bg-primary/10 p-3">
            <ShieldCheck className="h-6 w-6 text-blue-400" />
          </div>

          <h3 className="font-semibold">
            Private Storage
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Your notice images are stored in your private
            storage folder and protected by access policies.
          </p>

        </div>

        <div className="rounded-xl border border-border bg-card p-5">

          <div className="mb-3 inline-flex rounded-lg bg-primary/10 p-3">
            <Sparkles className="h-6 w-6 text-blue-400" />
          </div>

          <h3 className="font-semibold">
            AI-Powered Extraction
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Your notice image is sent to Gemini AI to extract
            titles, descriptions, categories, dates, deadlines
            and venues. Upload only non-confidential notices.
          </p>

        </div>

      </div>

    </div>
  );
}