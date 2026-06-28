# Frontend — Job Processing Dashboard

Next.js 16 App Router application with real-time job progress, auth flow, and drag-and-drop file upload.

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI components | HeroUI v3 |
| Styles | Tailwind CSS v4 (via `@heroui/styles`) |
| Real-time | Socket.IO client |
| HTTP client | Axios (via `useApi` hook) |
| State | Zustand (auth store) |
| Toasts | Sonner |

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### 3. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
app/
├── api/
│   ├── set-cookie/route.ts      # POST — set an httpOnly cookie
│   └── delete-cookie/route.ts   # POST — delete a named cookie
├── auth/
│   ├── layout.tsx               # Centered auth layout
│   ├── login/page.tsx           # Sign-in form
│   ├── signup/page.tsx          # Registration + password validation
│   ├── forgot-password/page.tsx # Request a reset OTP
│   └── verify-otp/
│       ├── page.tsx             # Server component (reads searchParams)
│       └── VerifyOtpClient.tsx  # Interactive 6-digit OTP input
├── dashboard/
│   └── page.tsx                 # Protected jobs dashboard
├── jobs/
│   └── [id]/page.tsx            # Job detail with Socket.IO live progress
├── components/
│   ├── Dashboard.tsx            # Polling job list + upload zone
│   ├── JobCard.tsx              # Card with ProgressBar + StatusChip
│   ├── JobDetailClient.tsx      # Socket.IO client, replay, failed items
│   ├── StatusChip.tsx           # HeroUI Chip with status colours
│   └── UploadZone.tsx           # Drag-and-drop / click-to-browse
├── lib/
│   ├── api.ts                   # URL builder for all API endpoints
│   ├── apiFunctions.ts          # useApi hook (dedup, cancel, interceptors)
│   ├── axiosInstance.ts         # Axios instance with auth interceptor
│   ├── handleError.ts           # Parses structured errors and toasts
│   ├── passwordValidator.ts     # Strength + rule-based password checker
│   ├── store.ts                 # Zustand auth store (user, token, cookies)
│   └── types.ts                 # Shared TypeScript interfaces
├── globals.css                  # @import "@heroui/styles" — includes Tailwind v4
├── layout.tsx                   # Root layout + Sonner <Toaster />
├── not-found.tsx                # Custom 404 page
└── page.tsx                     # Root page (unprotected, shows dashboard)
middleware.ts                    # Auth guards and OTP route protection
```

## Auth Flow

```
/auth/signup
  └─► POST v1/auth/signup
  └─► set otp-pending cookie
  └─► /auth/verify-otp?type=signup&email=...
        └─► POST v1/auth/verify-otp
        └─► setAuth (token + user)
        └─► /dashboard

/auth/login
  └─► POST v1/auth/login
  └─► setAuth (token + user)
  └─► /dashboard

/auth/forgot-password
  └─► POST v1/auth/forgot-password
  └─► set otp-pending cookie
  └─► /auth/verify-otp?type=reset&email=...
        └─► POST v1/auth/verify-otp  (returns resetToken)
        └─► show reset-password form
        └─► POST v1/auth/reset-password
        └─► setAuth
        └─► /dashboard
```

### Middleware route rules (`middleware.ts`)

| Path | No token | Has token |
|---|---|---|
| `/dashboard/*` | → `/auth/login?from=<path>` | allowed |
| `/auth/verify-otp` | → `/auth/login` if no `otp-pending` cookie | → `/dashboard` |
| `/auth/*` | allowed | → `/dashboard` |
| `/` | allowed | → `/dashboard` |

### Cookies (all httpOnly, set via `/api/set-cookie`)

| Cookie | Set when | Deleted when |
|---|---|---|
| `auth-token` | Login / signup / OTP verify success | Logout |
| `otp-pending` | After initiating signup or password reset | After OTP verified |

## API Hook Usage

```ts
const { get, post, put, patch, deleteData } = useApi();

// baseURL = NEXT_PUBLIC_API_URL + /api/
await post("v1/auth/login", { email, password });
await get("v1/jobs", { page: 1, limit: 20 });
```

Features:
- `Authorization: Bearer <token>` header injected automatically
- Request deduplication (same endpoint + payload → one in-flight Promise)
- Auto-logout + toast on session expiry (440 / 498 / 430 status codes)
- On 401 from a non-auth route → clear store + redirect to login

## Error Handling

`handleError(err)` parses the backend's structured error envelope:

```json
{ "success": false, "error": { "code": "NOT_FOUND", "message": "Job not found" } }
```

and shows a Sonner toast with the human-readable message. Field-level 422 errors
show the first failing field's message.
