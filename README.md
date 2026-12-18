This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Local patient sign-in

The patient sign-in flow is available only while running the development server. It uses a fixed local code (`123456`), sends no SMS, and does not verify a real person's identity. Do not enter real patient data or use this as production authentication.

Create a local signing secret in `.env.local`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Copy the generated value into `.env.local` as `AUTH_SECRET=<generated-value>`, then restart the development server. `.env.local` is ignored by Git; never commit or share the secret.

## Local patient profile storage

The profile form uses local MariaDB when available and falls back to plaintext JSON in `.data/` if the database cannot connect. The dashboard may also show preloaded example readings, medicines, reports, appointments, and provider listings; they are not real or verified. Do not enter real health information or rely on example records for care.

1. Start MariaDB and create or select the `medisaathi_dev` database.
2. In phpMyAdmin, select `medisaathi_dev`, open **Import**, and import [`database/schema.sql`](./database/schema.sql).
3. Add these settings to the existing `.env.local` file, keeping its `AUTH_SECRET` entry:

   ```dotenv
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=your-local-database-user
   DB_PASSWORD=your-local-database-password
   DB_NAME=medisaathi_dev
   ```

   Use the database username and password configured on your computer. An empty `DB_PASSWORD` is valid only if your MariaDB account has no password.
4. Restart `npm run dev` so Next.js loads the new environment settings.
5. Sign in with the local code `123456`, save a fake profile, and reopen the profile page to verify it was loaded from MariaDB.

Never commit `.env.local` or share its contents. The database connection and profile API are for local development only.

## Local doctor sign-in prototype

Doctor sign-in is available only in development and supports one approved local account. Add `LOCAL_DOCTOR_ID` and a private `LOCAL_DOCTOR_PASSWORD` of at least 16 characters to `.env.local` (see [`.env.example`](./.env.example)), then restart the dev server. Do not commit or share the password.

To grant access, sign in as the patient, open **My Profile → Doctor access**, generate the one-time 8-digit code, and share it directly with the doctor. The approved doctor signs in with the configured ID/password and enters that code. It expires in 5 minutes, works once, and grants a read-only doctor view for up to 30 minutes. The patient can revoke pending or active access from the profile. Patient APIs remain patient-only; the doctor view can read records and download owned reports only while consent is active.

This is a local prototype, not real identity verification or a production authentication/consent service. The development patient code is fixed, doctor credentials are local environment variables, and patient data is stored locally. Use fake records only.

## Local report uploads

The patient dashboard accepts PDF, JPG/JPEG, and PNG report scans up to 10 MB. A report title, type, lab or clinic name, and report date are required; the ordering doctor and notes are optional. Uploads are stored as plaintext files under `.data/uploads/`, with metadata in the local report store, and are served only through an authenticated route that checks the signed-in patient owns the report. New uploads are marked pending and are not independently verified. File type and required-field checks do not prove that a report is genuine. The local OTP is not production authentication, so use fake records only; do not upload real patient documents.

## Local AI Saathi setup

AI Saathi uses the Google Gemini API and is available only in local development. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/apikey) and add it to `.env.local` as `GEMINI_API_KEY=<your-key>`, then restart the development server. Never paste the key into chat, commit it, or expose it in a `NEXT_PUBLIC_` variable.

The assistant sends chat messages to Google Gemini. It sends profile and health records only when the user explicitly selects **Include my health records**. The assistant is informational only, can be wrong, and does not diagnose or prescribe. Use fake test records only; the local sign-in does not verify identity.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
