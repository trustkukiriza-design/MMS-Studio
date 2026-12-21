# Supabase setup for MMS Studio

The web app uses Supabase Auth and Postgres. During the initial inspection, the connected Supabase account had one older project marked **INACTIVE**. It has not been restored or modified; do not assume it is the MMS backend.

## Safe setup

1. In Supabase, create a dedicated MMS Studio project or explicitly decide to restore and reuse the inactive project after checking that it contains no unrelated production data.
2. Use a region appropriate for expected users and your data-residency needs. Check current availability and pricing before provisioning.
3. Apply `supabase/migrations/0001_initial_schema.sql` in the SQL Editor.
4. Add the policy in `supabase/migrations/0002_legal_acceptance_insert.sql` if using the incremental migration flow; it is also included at the end of the current baseline migration in the latest commit.
5. Copy the project URL and anon/publishable key to `web/.env.local`. Never use the service-role key in a browser variable.
6. Set the Auth Site URL to your web origin and add exact local/production redirect URLs. Keep the redirect allow-list narrow.
7. Enable email/password, email confirmation, secure password recovery and a minimum password length of 12 characters.
8. Enable Google OAuth only after configuring the OAuth client ID/secret and callback URL in both Google Cloud and Supabase.
9. Enable TOTP MFA enrollment and verification. Require MFA for workspace owners and admins before inviting teams or connecting channels.
10. Configure SMTP for reliable verification and recovery mail before public testing.
11. Test registration, email verification, Google OAuth, password recovery, sign-out, workspace creation, role policies and legal acknowledgement in a non-production project.

## Current implementation

- Email/password sign-up and sign-in.
- Email verification (controlled by Supabase settings).
- Password reset email and password update screen.
- Google OAuth button (requires provider credentials and legal acknowledgement gate).
- Signup stores the accepted Terms and Privacy version in user metadata; a database trigger records it.
- Existing/Google-authenticated users who lack the latest legal record see the policy gate before the workspace opens.
- Every new user gets an owner workspace through the SQL trigger.
- Database membership and roles use Row Level Security.

## Not yet active

The following must be configured or implemented before launch: Supabase project URL/key, SMTP sender, Google OAuth credentials, TOTP enrollment UI, social provider credentials/approvals, storage buckets and storage policies, Edge Functions, monitoring, backup retention, legal review and deployment domain.

Never paste database passwords, service-role keys, social tokens or OAuth client secrets into GitHub files or chat.
