# LearnSphere Backend API Integration Guide

LearnSphere runs cleanly on built-in stateful mock APIs (`/api/mock/*`) during frontend demonstrations and transitions to your real backend without modifying UI components.

## 1. Switch Base URL

Create or update `.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=https://api.your-domain.com/v1
```

When `NEXT_PUBLIC_API_BASE_URL` is unset, `lib/api/config.ts` defaults to `/api/mock`.

## 2. Update Endpoint Paths (If Needed)

All endpoint paths live in one registry file: `lib/api/config.ts` (`API_ENDPOINTS`).

- **Auth**: `/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/session`, `/auth/logout`
- **Public Website**: `/website/home`, `/website/courses`, `/website/courses/:slug`, `/website/contact`
- **Student Portal**: `/student/dashboard`, `/student/courses`, `/student/courses/:slug`, `/student/enroll`, `/student/progress`, `/student/assessments`, `/student/assessments/submit`, `/student/assignments`, `/student/assignments/submit`, `/student/classes`, `/student/certificates`, `/student/notifications`, `/student/profile`, `/student/profile/password`
- **Instructor Portal**: `/instructor/overview`, `/instructor/classes`, `/instructor/assignments/grade`
- **Admin Portal**: `/admin/overview`, `/admin/users`, `/admin/courses`

## 3. Expected JSON Envelope

`lib/api/client.ts` expects responses in the shape:

```json
{
  "data": { ... },
  "mode": "production"
}
```

And error responses as:

```json
{
  "error": "Human-readable error message"
}
```
