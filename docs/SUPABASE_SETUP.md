# Supabase setup for MMS Studio

The web app uses Supabase Auth and Postgres. During the initial inspection, the connected Supabase account had one older project marked **INACTIVE**. It has not been restored or modified; do not assume it is the MMS backend.

## Safe setup

1. Create a dedicated MMS Studio Supabase project, or explicitly decide to restore/reuse the inactive project after confirming that it contains no unrelated data.
2. Check available regions, current pricing, quotas and data-residency requirements. Do not create a paid project without reviewing the cost.
3. Apply `supabase/migrations/0001_initial_schema.sql` in the SQL Editor.
4. Apply `supabase/migrations/0002_legal_acceptance_insert.sql` after the baseline schema.
5. Copy the project URL and anon/publishable key to `web/.env.local`. Never use the service-role key in a browser variable.
6. Set the Auth Site URL and add exact local/production redirect URLs. Keep the redirect allow-list narrow.
7. Enable email/password, email confirmation, secure password recovery and a minimum password length of 12 characters.
8. Enable Google OAuth only after configuring the OAuth client ID/secret and callback URL in both Google Cloud and Supabase.
9. Enable TOTP MFA enrollment and verification. Require MFA for workspace owners and admins before inviting teams or connecting channels.
10. Configure SMTP for reliable verification and recovery mail before public testing.
11. Test registration, email verification, Google OAuth, password recovery, sign-out, workspace creation, role policies and legal acknowledgement in a non-production project.

## Social account linking

The repository includes `supabase/functions/social-command/index.ts`. It creates a workspace-specific Upload-Post profile, generates a short-lived connection URL and checks provider-reported account status. The API key is read only by this server function; no social token or API key is returned to the browser. The function verifies the user's Supabase session, requires the workspace owner/admin role and checks acceptance of the approved policy versions.

Deploy the function only after legal documents have been finalized and the app has a verified HTTPS domain:

1. Store `UPLOAD_POST_API_KEY` as a Supabase Edge Function secret. Obtain the API key from the Upload-Post dashboard. **Never place it in GitHub or a `VITE_` variable.**
2. Set `MMS_ALLOWED_ORIGIN` to the exact web-app origin, e.g. `https://studio.example.org` (no trailing slash).
3. Set `MMS_PUBLIC_APP_URL` to that same HTTPS origin.
4. Set `MMS_SOCIAL_CONNECT_ENABLED=true` only when account linking is ready for a controlled test.
5. After qualified legal review, set `MMS_LEGAL_APPROVED=true` and `MMS_LEGAL_VERSION` to the exact policy version that new and existing users have accepted. Do not set this flag for draft policies.
6. Deploy `social-command` and configure its function secrets, then test status and account-link creation with a workspace owner/admin test user.

The connection function currently supports the platforms listed in its server allow-list. WhatsApp Business is messaging-only. Discord and Telegram depend on bot/channel permission. Twitch is not enabled for publication. Reddit is excluded because the current provider documents it as unavailable. Some integrations may need platform app review, business/creator accounts, permissions or additional provider plans.

## Current implementation

- Email/password sign-up and sign-in.
- Email verification (controlled by Supabase settings).
- Password reset email and password update screen.
- Google OAuth button (requires provider credentials and callback URLs).
- Signup records the accepted Terms and Privacy version in user metadata; a database trigger records it.
- Existing/Google-authenticated users without the current legal record see an acceptance gate before workspace access.
- Each new user receives an owner workspace through the SQL trigger.
- Database membership and roles use Row Level Security.
- Social connection UI and a server-side provider bridge are in the repo; **they are not live until Supabase is active, secrets are configured, and the legal gate is formally approved**.

## Not yet active

TOTP enrollment UI, storage buckets/policies, production email sender, Google OAuth credentials, direct social API adapters, publishing and scheduling, app reviews, analytics, comments, payment processing, monitoring and backup retention still require configuration or implementation. No paid billing feature is enabled.

Never paste database passwords, service-role keys, social tokens or OAuth client secrets into GitHub files or chat.
