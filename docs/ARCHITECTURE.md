# MMS Studio — Architecture

## Design principles

- Keep the browser light; heavy image, speech and video work runs in hosted services or remote jobs.
- Treat social networks as independent providers behind adapters; never assume one provider supports every operation on every network.
- Separate MMS user login from social-account authorization.
- Keep credentials and tokens server-side only.
- Every workspace-owned record has a `workspace_id` and Row Level Security policy.
- Use a draft → review → approved → scheduled/publishing → published/failed lifecycle.
- Preserve source provenance, usage rights, version history and audit events.

## Initial stack

| Layer | Choice | Purpose |
|---|---|---|
| Web client | React + Vite + TypeScript | Responsive, low-overhead SPA |
| Identity | Supabase Auth | Email/password, email confirmation, reset, OAuth and optional MFA |
| Database | Supabase Postgres | Workspace records and content |
| Access control | Postgres Row Level Security | Enforce tenant and role boundaries at the database |
| File storage | Supabase Storage initially | Story assets and exports; keep buckets private by default |
| Server functions | Supabase Edge Functions | Provider calls, AI requests, webhooks, signing and privileged work |
| Social publishing | Upload-Post adapter first | Normalized publish/schedule/status API where plan and platform permit |
| Automation | Composio and app connectors | Optional workflow orchestration; credentials remain separately authorized |
| Source control/CI | GitHub | Version history, tests and builds |
| Creative integrations | Canva, HeyGen, Higgsfield and optional Hugging Face endpoints | Design, video/voice, AI media and model hosting |

Supabase is selected for the starter because it provides managed auth, Postgres RLS, storage and server-side functions. Review its current quotas, region availability and pricing before production; the code does not promise unlimited free hosting.

## Service boundaries

### 1. Browser
- Sign up/sign in, email verification, recovery and session renewal.
- Read/write only through authenticated APIs and RLS.
- Never receive provider secret keys or raw social refresh tokens.
- Show honest integration states: not configured, awaiting authorization, connected, reauthorization required, limited, or unavailable.

### 2. Identity and workspace
- One user may belong to multiple workspaces.
- Workspace roles: owner, admin, editor, analyst and viewer.
- A workspace owner controls invites, account connections, retention, exports and deletion.
- Sensitive actions require recent authentication and, where enabled, MFA.

### 3. Database
- Stories, sources, characters, series, production projects, assets, posts, post targets, analytics, comments, finance entries, integration metadata and audit events.
- RLS is the primary data boundary; frontend checks are not security controls.
- Store references to external account identities, granted scopes and expiry state. Do not put access tokens in tables readable by client roles.

### 4. Integration gateway
- Provider adapter contract: `connect`, `listAccounts`, `capabilities`, `publish`, `schedule`, `getStatus`, `listMedia`, `getAnalytics`, `listComments`, `replyToComment`, `disconnect`.
- Each adapter returns an explicit unsupported result when an endpoint or permission is unavailable.
- Normalize provider errors and persist a request ID, idempotency key, external ID and per-platform result.
- Verify webhook signatures, reject replayed events and record delivery attempts.

### 5. Creative/AI gateway
- Provider adapters for script generation, research assistance, translation, TTS, image/video generation, transcription and rendering.
- Log provider, model, prompt version, usage estimate and output reference.
- Do not silently invent folklore facts or citations. User-facing outputs distinguish sourced tradition, adaptation and original fiction.
- Allow provider selection and a manual/no-AI mode.

## Social publishing states

`draft → awaiting_review → approved → scheduled → publishing → published`

Failures go to `failed` with a retry classification. A retry must use the same idempotency key to prevent duplicate posts. Unsupported or unapproved publishing routes to `manual_action_required` with clear instructions.

## Data and media flow

1. User uploads an asset to a private storage bucket.
2. Backend validates type, size, checksum and ownership; records its provenance/licence.
3. A production job creates derivative media, captions, subtitles or thumbnails.
4. User previews platform-specific versions and approves exact targets.
5. Publishing adapter submits the request and stores provider IDs/status.
6. Webhooks or scheduled polling reconcile final delivery status.
7. Analytics sync stores raw snapshots and normalized metrics with source/time/definition.

## Operational safeguards

- Separate development, staging and production projects.
- Use database migrations and a reviewed deployment process.
- Enforce quotas, request size limits, rate limits, timeouts and retries with backoff.
- Redact secrets and personal information from logs.
- Back up Postgres and allow workspace export/deletion.
- Add automated tests for RLS, workspace isolation, auth recovery and provider error handling.
- Provide a feature flag per integration and capability; never show an unapproved API as ready.
