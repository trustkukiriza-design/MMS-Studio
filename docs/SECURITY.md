# MMS Studio — Authentication, authorization and security

## Login and account lifecycle

The starter uses Supabase Auth. Configure the project before enabling sign-in.

- Email + password registration and sign-in.
- Email verification before access to protected workspace features.
- Password reset and secure recovery links.
- Google sign-in after OAuth client setup and callback allow-listing.
- Sign-out and session refresh.
- Optional TOTP multi-factor authentication; require it for workspace owners/admins before public production.
- Generic auth error messages and rate-limited password attempts.
- Reauthentication for sensitive actions such as changing email, deleting workspace, disconnecting accounts or changing security settings.
- Terms and Privacy Policy acceptance version recorded at signup; re-consent when material terms change.
- No public default admin account and no hard-coded password.

## Authorization

- Multi-tenant workspaces with owner, admin, editor, analyst and viewer roles.
- Postgres Row Level Security on every workspace-owned table.
- The client may never choose an arbitrary workspace and bypass RLS.
- The workspace owner grants roles; a member cannot promote themselves.
- Viewer is read-only; analyst may view reports but cannot publish or change finance records.
- Only authorized editors/admins can prepare content; publishing requires approval permissions and a human confirmation.
- Audit events record actor, action, target, timestamp and safe metadata. Never log access tokens or passwords.

## Secrets

Server-only secrets include Supabase service role key, social provider API keys, OAuth client secrets, refresh tokens, webhook secrets and AI provider keys. Put these in Supabase Edge Function secrets or a secret manager. Never use a `VITE_*` prefix for secrets. The browser's Supabase anon/publishable key is safe only because RLS is correctly configured.

## Social-account security

- Use official OAuth or documented provider authorization.
- Request the smallest scopes needed; explain permissions before consent.
- Store token material only in server-side secret storage or encrypted server-side token vault.
- Track token expiry and revoke/reauthorize state.
- Provide disconnect and delete-connection controls.
- Do not request a user's social password.
- Never bypass MFA, app review, rate limits, or visibility/consent settings.
- Check each platform's terms, data retention and account deletion requirements.

## Application controls

- HTTPS only in production.
- Strict Content Security Policy and secure headers.
- Validate all server request bodies and file types; impose upload size and duration limits.
- Malware scanning for uploaded files before processing.
- Private object storage and signed short-lived download links.
- Rate limiting, CSRF protections where cookie sessions are used, CORS allow-list, secure cookies and safe redirect allow-list.
- Webhook signature verification, replay protection and idempotency.
- Dependency scanning, secret scanning, code review, backup testing and RLS integration tests.
- Redact email addresses, user-generated content and tokens from logs.
- Incident response and a way to revoke sessions/tokens promptly.

## AI and content safety

- Show AI-generated or AI-assisted status where a platform requires disclosure.
- Human review for factual claims, cultural material, copyright and generated media.
- Keep citations and source records for folklore/history claims.
- Do not train models on private workspace assets unless the workspace has separately opted in under a clear policy.
- Do not publish, reply, message, delete or spend money without clear user approval.

## Before launch

Read `docs/LAUNCH_CHECKLIST.md`. A security review must cover RLS, auth flows, storage policies, provider callback URLs, webhooks, secret rotation, data export/deletion and multi-workspace isolation.
