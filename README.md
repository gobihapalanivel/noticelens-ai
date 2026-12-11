# NoticeLens AI

### From Notice to Knowledge.

NoticeLens AI is an AI-powered university notice management system that extracts structured information from notice images and helps students organize academic events, announcements and deadlines.

**Live Demo:** https://noticelens-ai.vercel.app

## Problem Statement

University students receive notices through posters, screenshots and online announcements. Manually organizing this information can be time-consuming and may lead to missed academic deadlines.

## Solution

NoticeLens AI uses multimodal artificial intelligence to extract important information from notice images. Students can review, correct, save and organize extracted information through a personalized workspace.

## Key Features

- User authentication and password recovery
- AI-powered notice image extraction
- Human verification and correction
- Create, read, update and delete notices
- Search, category filters and sorting
- Notice pagination
- Academic calendar
- Personalized dashboard
- Private cloud image storage
- Row Level Security and user data isolation

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| UI | Tailwind CSS, shadcn/ui, Lucide React |
| Backend | Next.js Route Handlers |
| Database | PostgreSQL, Supabase |
| Authentication | Supabase Auth |
| Storage | Supabase Storage |
| AI | Google Gemini API |
| Validation | Zod |
| Testing | Node.js Test Runner, tsx |
| Version Control | Git, GitHub |
| Deployment | Vercel |

## System Architecture

```mermaid
flowchart TD
    A[Student] --> B[Next.js Application]
    B --> C[Supabase Authentication]
    B --> D[Supabase Private Storage]
    B --> E[Next.js API Route]
    E --> D
    E --> F[Google Gemini API]
    F --> E
    E --> G[Zod Validation]
    G --> H[Human Verification]
    H --> I[Supabase PostgreSQL]
    I --> J[Dashboard]
    I --> K[Notice Management]
    I --> L[Academic Calendar]
```

## Application Workflow

1. Register or log in.
2. Upload a university notice image.
3. Store the image in private cloud storage.
4. Extract information using Gemini AI.
5. Review and correct the extracted information.
6. Verify and save the notice.
7. Manage notices, events and deadlines.

## Extracted Information

| Field | Description |
|---|---|
| Title | Main notice heading |
| Description | Important notice information |
| Category | Notice classification |
| Event Date | Scheduled event date |
| Event Time | Scheduled event time |
| Deadline | Submission or registration deadline |
| Venue | Event or submission location |

Supported formats: JPG, PNG and WebP.

Maximum application upload size: 3 MB.

## Security

- Supabase authentication and session management
- Protected application routes
- Database Row Level Security
- User-specific storage folders
- Private image storage bucket
- Temporary signed image URLs
- Server-side Gemini API integration
- Environment variable protection
- Zod data validation

## Application Screenshots

### Desktop Experience

#### Landing Page

<p align="center">
  <img src="docs/screenshots/desktop/landing-page.png" alt="NoticeLens AI Landing Page" width="100%">
</p>

#### Authentication

<p align="center">
  <img src="docs/screenshots/desktop/login.png" alt="Login" width="45%">
  <img src="docs/screenshots/desktop/signup.png" alt="Sign Up" width="45%">
</p>

#### Student Dashboard

View saved notices, upcoming events, deadlines and recent academic activities through a personalized workspace.

<p align="center">
  <img src="docs/screenshots/desktop/dashboard.png" alt="Student Dashboard" width="100%">
</p>

#### AI-Powered Notice Extraction

Upload university notice images and extract structured academic information using Google Gemini AI.

<details>
<summary>View the complete AI extraction workflow</summary>

<br>

**Step 1 - Upload Notice**

<p align="center">
  <img src="docs/screenshots/desktop/upload-notice.png" alt="Upload Notice" width="100%">
</p>

**Step 2 - AI Information Extraction**

<p align="center">
  <img src="docs/screenshots/desktop/ai-extraction.png" alt="AI Extraction" width="100%">
</p>

**Step 3 - Human Review and Verification**

<p align="center">
  <img src="docs/screenshots/desktop/verify-notice.png" alt="Review and Verify Notice" width="100%">
</p>

</details>

#### Notice Management

Search, filter, sort and manage saved university notices.

<p align="center">
  <img src="docs/screenshots/desktop/my-notices.png" alt="My Notices" width="100%">
</p>

#### Academic Calendar

Visualize academic events and submission deadlines using an interactive calendar.

<p align="center">
  <img src="docs/screenshots/desktop/academic-calendar.png" alt="Academic Calendar" width="100%">
</p>

### Mobile Experience

NoticeLens AI provides a responsive workspace with collapsible navigation, adaptive content layouts and mobile-friendly forms.

<p align="center">
  <img src="docs/screenshots/mobile/landing-page.png" alt="Mobile Landing Page" width="30%">
  <img src="docs/screenshots/mobile/dashboard01.png" alt="Mobile Dashboard" width="30%">
  <img src="docs/screenshots/mobile/navigation.png" alt="Mobile Navigation" width="30%">
</p>

<p align="center">
  <img src="docs/screenshots/mobile/upload-notice.png" alt="Mobile Upload" width="30%">
  <img src="docs/screenshots/mobile/my-notices01.png" alt="Mobile Notices" width="30%">
  <img src="docs/screenshots/mobile/academic-calendar02.png" alt="Mobile Calendar" width="30%">
</p>

<details>
<summary>View additional mobile screenshots</summary>

<br>

#### Mobile Authentication

<p align="center">
  <img src="docs/screenshots/mobile/login.png" alt="Mobile Login" width="45%">
  <img src="docs/screenshots/mobile/signup.png" alt="Mobile Sign Up" width="45%">
</p>

#### Mobile Dashboard

<p align="center">
  <img src="docs/screenshots/mobile/dashboard02.png" alt="Mobile Dashboard Actions" width="30%">
  <img src="docs/screenshots/mobile/dashboard03.png" alt="Mobile Recent Notices" width="30%">
  <img src="docs/screenshots/mobile/dashboard04.png" alt="Mobile Upcoming Schedule" width="30%">
</p>

#### Mobile AI Extraction

<p align="center">
  <img src="docs/screenshots/mobile/ai-extraction01.png" alt="Mobile AI Extraction" width="45%">
  <img src="docs/screenshots/mobile/ai-extraction02.png" alt="Mobile Extracted Information" width="45%">
</p>

#### Mobile Notice Management

<p align="center">
  <img src="docs/screenshots/mobile/my-notices02.png" alt="Mobile Search and Filters" width="45%">
  <img src="docs/screenshots/mobile/my-notices03.png" alt="Mobile Notice Cards" width="45%">
</p>

#### Mobile Academic Calendar

<p align="center">
  <img src="docs/screenshots/mobile/academic-calendar01.png" alt="Mobile Calendar Overview" width="45%">
  <img src="docs/screenshots/mobile/academic-calendar03.png" alt="Mobile Calendar Details" width="45%">
</p>

</details>

## Database Setup

NoticeLens AI uses Supabase PostgreSQL, Authentication, Row Level Security and private Storage.

For complete database configuration, authentication settings, storage policies and environment variables, follow the setup guide:

**[Supabase Database Setup Guide](docs/database-setup.md)**

### SQL Setup Files

| File | Purpose |
| --- | --- |
| [01 - Database Schema](supabase/01-create-notices-table.sql) | Table, constraints, indexes and timestamp trigger |
| [02 - Database Policies](supabase/02-database-policies.sql) | Ownership-based Row Level Security |
| [03 - Storage Setup](supabase/03-storage-setup.sql) | Private image bucket configuration |
| [04 - Storage Policies](supabase/04-storage-policies.sql) | User-specific image access |

Use these scripts when configuring a new Supabase project.

Never commit real API credentials. Use `.env.example` as a template and keep actual credentials in `.env.local`.

## Local Installation

### Prerequisites

- Node.js and npm
- Git
- Configured Supabase project
- Google Gemini API key

### Clone the repository

```bash
git clone https://github.com/gobihapalanivel/noticelens-ai.git
cd noticelens-ai
```

### Install dependencies

```bash
npm ci
```

### Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Configure the notices table, private storage bucket, authentication settings and RLS policies in Supabase.

Never commit actual API credentials to GitHub.

### Run the application

```bash
npm run dev
```

Open http://localhost:3000.

## Testing

```bash
npx tsc --noEmit
npx eslint .
npx tsx --test tests/calendar.test.ts tests/notice-filters.test.ts
npm run build
```

### Recorded Results

| Test | Result |
|---|---|
| Calendar unit tests | 32 passed |
| Notice filtering unit tests | 41 passed |
| Total automated tests | 73 passed |
| Production deployment | Successful |
| Live image upload | Successful |
| Live AI extraction | Successful |
| Notice saving | Successful |
| Cross-account notice viewing | Blocked in browser test |
| Database RLS configuration | Verified |
| Private storage configuration | Verified |

A production extraction test processed a 293.76 KB notice image in 5.32 seconds.

This is an individual test result, not an average performance benchmark or overall accuracy measurement.

## Deployment

The application is deployed on Vercel with Supabase and Google Gemini integration.

**Live Application:** https://noticelens-ai.vercel.app

## Current Limitations

- AI-generated information may contain errors.
- Human verification is required before saving.
- Each notice supports one structured event date and deadline.
- Extraction performance depends on image quality and API availability.
- Comprehensive cross-account modification and storage access tests remain pending.

## Future Improvements

- Multiple deadlines per notice
- Automated deadline reminders
- PDF notice support
- Multilingual extraction evaluation
- Google Calendar integration
- Improved mobile responsiveness
- API rate limiting
- Automated cleanup of abandoned uploads

---

**NoticeLens AI**

Capture. Understand. Stay Updated.
