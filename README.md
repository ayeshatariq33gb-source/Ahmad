# Al Rehman Education Academy admissions form

This is a static HTML/CSS frontend with Vercel serverless API routes and MongoDB Atlas storage.

## Deploy to Vercel

1. Create a MongoDB Atlas cluster and a database user. In Atlas Network Access, allow connections from Vercel (for a simple setup, `0.0.0.0/0` permits Vercel's changing server IPs; use a database user with a strong password).
2. Push this project to a Git repository and import it into Vercel. The project root is this folder; no build command or output directory is needed.
3. In Vercel **Project → Settings → Environment Variables**, add `MONGODB_URI`, `ADMIN_USER`, and `ADMIN_PASS`. Use the connection string from Atlas, with the database user's password URL-encoded if it contains special characters. Choose unique admin credentials; do not use the example values.
4. Apply the variables to the environments you will use, save, and redeploy. The form is at `/`; the admin page is at `/admin`.
5. Open the site and submit a test admission, then log in at `/admin` and check that the record appears. Delete the test record afterward.

The API is `/api/submit` (POST JSON) and `/api/admin` (GET/DELETE with Basic authentication). Admission records are stored in the `alrehman.admissions` MongoDB collection. Uploaded photos are resized in the browser and stored as small data URLs with the record.

## Run locally

Install the Vercel CLI, copy `.env.example` to `.env.local`, replace all three example values, then run `vercel dev`. Never commit `.env.local` or real credentials. `.env.example` is a template only.

## Notes

- Keep `MONGODB_URI`, `ADMIN_USER`, and `ADMIN_PASS` only in Vercel environment variables (or local `.env.local`), never in frontend files.
- MongoDB Atlas must permit network connections from the deployed function. A missing or invalid URI will make form submissions/admin requests fail with a server error.
