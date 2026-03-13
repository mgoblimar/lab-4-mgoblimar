# Email Verification Flow Implementation Guide

This document explains the implementation of the email verification system using **Nodemailer**, **Prisma**, and **Supabase/PostgreSQL**.

## 1. Database Schema
Added fields to the `User` model in `prisma/schema.prisma` to track verification state and tokens:
- `emailVerified`: Timestamp of when the user verified.
- `verificationToken`: Unique secure string sent to the user.
- `verificationTokenExpiry`: Timestamp ensuring the token is only valid for 24 hours.

## 2. Environment Variables
The following variables must be added to `.env`:
```env
# Email Configuration (SMTP)
EMAIL_SERVER_HOST=smtp.example.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=user@example.com
EMAIL_SERVER_PASSWORD=yourpassword
EMAIL_FROM=noreply@example.com

# NextAuth URL (for verification links)
NEXTAUTH_URL=http://localhost:3000
```

## 3. Email Utility (`lib/mail.ts`)
Uses `nodemailer` to create a transporter and send HTML emails. The verification link points to `/verify-email?token={TOKEN}`.

## 4. API Endpoints

### Send Verification (`/api/auth/verify-email/send`)
- **Method**: `POST`
- **Logic**: 
    - Authenticates the user session.
    - Generates a 32-byte hex token using `crypto`.
    - Saves the token and a 24h expiry to the user record.
    - Sends the email via `lib/mail.ts`.

### Confirm Verification (`/api/auth/verify-email/confirm`)
- **Method**: `POST`
- **Logic**:
    - Receives the token.
    - Finds a user with that token where `expiry > now`.
    - Updates `emailVerified` and clears the token fields.

## 5. Access Control

### NextAuth Integration (`lib/auth.ts`)
Updated the `jwt` and `session` callbacks to include the `emailVerified` field. This allows the application to check verification status client-side via `useSession()` and server-side via `middleware.ts`.

### Middleware Protection (`middleware.ts`)
Implemented a check in the NextAuth middleware:
- If a user attempts to access `/dashboard` or `/profile` and `token.emailVerified` is null, they are redirected to `/verify-pending`.

## 6. User Interface

### Verification Pending (`/verify-pending`)
A landing page for unverified users. It displays their email and provides a "Resend Verification Email" button.

### Verification Success/Error (`/verify-email`)
The target of the email link. It automatically calls the confirmation API on load and displays the result (Success/Expired/Error).

## 7. Future Replication Steps
1. Add fields to Prisma schema.
2. Setup SMTP environment variables.
3. Copy `lib/mail.ts`.
4. Copy the API routes in `app/api/auth/verify-email/`.
5. Update `lib/auth.ts` callbacks.
6. Setup `middleware.ts` redirects.
7. Add the UI pages.
