# NoticeLens AI - Supabase Setup Guide

This guide explains how to configure a new Supabase project for NoticeLens AI.

## 1. Prerequisites

- A Supabase account
- A new Supabase project
- Node.js and npm
- A Google Gemini API key
- A local copy of the NoticeLens AI repository

## 2. Create a Supabase Project

1. Visit https://supabase.com/dashboard.
2. Create a new project.
3. Enter a project name and a secure database password.
4. Select an appropriate deployment region.
5. Complete the project initialization.

Keep the database password and private credentials secure.

## 3. Configure the Database

Open the SQL Editor in your Supabase dashboard.

Execute the following files in order.

| Order | SQL File | Purpose |
| --- | --- | --- |
| 01 | [Database Schema](../supabase/01-create-notices-table.sql) | Creates the notices table, constraints, indexes and timestamp trigger |
| 02 | [Database Policies](../supabase/02-database-policies.sql) | Configures ownership-based Row Level Security |
| 03 | [Storage Setup](../supabase/03-storage-setup.sql) | Defines the private notice image bucket |
| 04 | [Storage Policies](../supabase/04-storage-policies.sql) | Restricts access to user-owned images |

These scripts are intended for a new Supabase project.
Do not rerun them against an existing production database without reviewing the current configuration.

## 4. Database Schema

The application uses the public.notices table.

| Column | Data Type | Required |
| --- | --- | --- |
| id | UUID | Yes |
| user_id | UUID | Yes |
| title | TEXT | Yes |
| description | TEXT | No |
| category | TEXT | Yes |
| event_date | DATE | No |
| event_time | TIME | No |
| deadline | DATE | No |
| venue | TEXT | No |
| image_path | TEXT | No |
| created_at | TIMESTAMPTZ | Yes |
| updated_at | TIMESTAMPTZ | Yes |

### Supported Notice Categories

- Assignment
- Examination
- Workshop
- Event
- Academic
- Announcement
- Other

### Database Features

- UUID-based primary keys
- Foreign key relationship with authenticated users
- Cascade deletion of notice records
- Category validation
- User-specific database indexes
- Automatic updated_at timestamps
- Row Level Security

## 5. Row Level Security

The notices table is protected using ownership-based policies.

| Operation | Permission |
| --- | --- |
| SELECT | Read own notices |
| INSERT | Create own notices |
| UPDATE | Modify own notices |
| DELETE | Delete own notices |

Policies compare the authenticated user ID with the user_id column.

The UPDATE policy checks both existing and updated row ownership.

## 6. Configure Private Storage

Create a storage bucket through the Supabase Storage dashboard using the following configuration, or use the supplied storage setup SQL file.

| Setting | Value |
| --- | --- |
| Bucket name | notice-images |
| Public access | Disabled |
| Maximum file size | 3 MiB |
| Allowed MIME types | image/jpeg, image/png, image/webp |

Use only one bucket creation method.

The application enforces a maximum image size of 3,000,000 bytes.

### Storage Object Structure

Images are organized using the following path structure:

    notice-images/
        user-id/
            unique-image-id.png

The file extension depends on the uploaded image format.

Storage policies restrict access to the authenticated user's folder.

Private images are displayed through temporary signed URLs.

## 7. Configure Authentication

Enable email and password authentication in Supabase.

Navigate to Authentication > URL Configuration.

For local development, configure:

Site URL:

    http://localhost:3000

Redirect URLs:

    http://localhost:3000/protected
    http://localhost:3000/auth/update-password

For production, configure the deployed application's URL as the Site URL and add the corresponding production redirect URLs.

Example:

    https://your-project.vercel.app/protected
    https://your-project.vercel.app/auth/update-password

Review email confirmation and password recovery settings before deployment.

## 8. Configure Environment Variables

Create a .env.local file using the repository's .env.example as a reference.

Required variables:

- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
- GEMINI_API_KEY
- GEMINI_MODEL

Use the Supabase project URL and publishable key from your project configuration.

Keep the Gemini API key server-side.

Use a Gemini model available to your API account that supports image input and structured output.

Never commit .env.local or private API credentials to GitHub.

## 9. Run the Application

Install dependencies:

    npm ci

Start the development server:

    npm run dev

Open:

    http://localhost:3000

## 10. Verify the Configuration

- Create a new user account.
- Complete email confirmation if enabled.
- Log in successfully.
- Upload a supported notice image.
- Extract information using Gemini AI.
- Review and save the extracted notice.
- Verify the notice appears in My Notices.
- Check the academic calendar.
- Edit and delete a test notice.
- Test access restrictions using a second account.
- Test password recovery.

## 11. Security Considerations

- Keep storage private.
- Keep Row Level Security enabled.
- Never expose secret API keys in frontend code.
- Use authenticated storage access.
- Verify AI-generated information before saving.
- Treat signed URLs as temporary access credentials.
- Review and remove abandoned uploads when necessary.

Deleting a notice record or user account does not automatically guarantee deletion of every associated storage object.

## 12. Troubleshooting

### Authentication errors

Verify the Supabase URL, publishable key and authentication redirect configuration.

### Missing database table

Confirm the database schema script was executed successfully.

### Permission denied

Review the authenticated user's session and ownership policies.

### Image upload failure

Verify the bucket name, storage policies, MIME type and file size.

### AI extraction failure

Verify the Gemini API key, model availability and API quota.

### Paused Supabase project

Check the Supabase dashboard and resume the project if necessary.

## 13. References

- Supabase documentation: https://supabase.com/docs
- Supabase Auth: https://supabase.com/docs/guides/auth
- Supabase Database: https://supabase.com/docs/guides/database
- Supabase Storage: https://supabase.com/docs/guides/storage
- Gemini API: https://ai.google.dev/gemini-api/docs
- Next.js: https://nextjs.org/docs

## 14. Setup Validation Status

The setup scripts are reconstructed from the application's database design and inspected production configuration.

A complete installation against a fresh Supabase project and comprehensive cross-account security testing are recommended before relying on this setup in another production environment.

---

NoticeLens AI - From Notice to Knowledge.
