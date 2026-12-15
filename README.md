# Al Rehman Education Academy admissions website

Existing Express, Mongoose, and plain HTML/CSS/JS project with MongoDB Atlas storage.

## Local setup

1. Install Node.js, then run `npm install` in this folder.
2. Copy `.env.example` to `.env.local`.
3. In `.env.local`, set the MongoDB Atlas connection string, your private `ADMIN_USER` and `ADMIN_PASS`, and a random `SESSION_SECRET` with at least 32 characters. Keep `.env.local` private; it is ignored by Git.
4. Run `npm start` and open `http://localhost:3000`.

The admission form and status page can be opened without an admin session. The `/admin` route serves only the login page until a valid admin session exists. After login it serves the dashboard. The login uses an HttpOnly, Secure, SameSite=Strict cookie that expires after eight hours.

## Vercel deployment

1. Push this existing project to Git and import it into Vercel.
2. In Vercel Project Settings → Environment Variables, set `MONGODB_URI`, `ADMIN_USER`, `ADMIN_PASS`, and `SESSION_SECRET` for the environments you deploy. Make `SESSION_SECRET` a long, random value of at least 32 characters. Do not put real credentials in `.env.example` or frontend files.
3. Redeploy after saving environment variables.
4. Visit `/` for admissions, `/status` to check an application, and `/admin` to sign in.

MongoDB Atlas must allow network access from the deployed Vercel function. Courses are seeded automatically on first database connection if the courses collection is empty.

## Security checks

- A request without a valid session to `/api/admin` or any protected admin API endpoint receives HTTP 401.
- Admin login is `POST /api/admin/login`; successful login sets the signed session cookie. Logout is `POST /api/admin/logout`.
- Login attempts are limited to five failures per IP during each 15-minute window.
- Public pages contain no admin navigation or admin API calls. The admin dashboard HTML is served only after the server verifies the session.
