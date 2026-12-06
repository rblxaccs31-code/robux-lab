# ROBUX LAB security notes

## Implemented controls

- Keep GROQ_API_KEY and any future provider secrets in Vercel Environment Variables as Sensitive values. Never put provider keys, Supabase service-role keys, database passwords, or GitHub tokens in browser code or Git commits.
- The Supabase sb_publishable key in browser code is a publishable client key, not a service-role secret. Database access is restricted with Row Level Security and least-privilege grants.
- Supabase Auth handles password hashing, credential verification, and session token management. ROBUX LAB never stores or hashes passwords itself. Client signup and password-reset forms require at least 12 characters; breached-password protection should remain enabled in Supabase Auth.
- The AI endpoint verifies the Supabase bearer session server-side, ignores client-supplied plan claims, validates origin, content type, body size, task, and input length, and uses the server-only GROQ_API_KEY.
- AI quotas are enforced in Postgres: Free 10/day, Pro 100/day, Ultra 500/day, plus five requests per user per minute using an atomic upsert. The API also has a best-effort per-instance IP throttle.
- The contact endpoint validates the official site origin, JSON body size, name/email/subject/message lengths, and email format. It uses a honeypot and a best-effort per-instance IP limit. A database trigger enforces a global limit of three messages per email in 15 minutes.
- Contact messages can be inserted only through the intended fields. Only the owner can read/delete messages; the owner can update only read_at.
- Subscription requests use database constraints for plan/amount consistency. Users can insert only request fields; only the owner can update status and reviewed_at. No browser-side action can grant a paid plan.
- Owner-only plan management and inbox access are enforced by database RLS and owner-checked SQL functions, not just hidden UI controls.
- User-provided message text is rendered with textContent; dynamic values in pricing and creator-tool templates are escaped before insertion. Never put untrusted user text into unsanitized innerHTML.
- Vercel sends HSTS, nosniff, frame-denial, referrer, permissions, and Content-Security-Policy headers. AI and contact APIs are same-origin only.
- Password reset and signup email links use the fixed production origin to reduce redirect poisoning. Supabase Auth redirect allowlists should contain only the official production URL and any explicitly trusted development URL.
- Supabase traffic uses HTTPS. Do not add homemade password encryption or client-side JWT signing.
- Supabase JS is pinned to an exact CDN version. Dependabot checks Android Gradle and GitHub Actions dependencies weekly.

## Reviewed attack classes

- No Next.js application or exposed .git deployment directory is present; this is a static Vercel site plus serverless API functions.
- No user file-upload feature or Supabase Storage bucket is used by the current site.
- No SMS login/verification provider is integrated, so SMS pumping is not an active feature.
- The AI API does not fetch user-supplied URLs, and the current site has no user-controlled filesystem path endpoint; SSRF and path traversal are not applicable to these routes.
- No polyfill.io dependency or checked-in source maps were found in the current tree.
- Clickjacking is blocked with both X-Frame-Options DENY and CSP frame-ancestors none.
- Password reset responses are generic; login and admin data access are handled by Supabase Auth and RLS.
- The Android wrapper restricts its WebView to the official HTTPS site, disables file/content access and mixed content, and enables Safe Browsing.

## Operational checks still required

- Keep Supabase email confirmation enabled and configure Supabase Auth rate limits/CAPTCHA appropriate to the audience. Those Auth dashboard settings cannot be verified from repository code.
- Keep the Supabase JWT signing secret managed by Supabase; do not expose or manually replace it without a planned key-rotation procedure.
- Check Vercel environment-variable names and deployment settings in the dashboard; never copy secret values into the repository.
- Review custom-domain DNS and remove stale records to prevent subdomain takeover. This cannot be verified from repository files.
- Review provider retention/processing terms for Groq, Supabase, Vercel, jsDelivr, and GitHub.
- GitHub secret scanning and push protection are enabled on this public repository; no secret-scanning alerts were returned in this audit. Dependabot security updates and vulnerability alerts are enabled; no open Dependabot alerts were returned. The 30-commit history diff scan found no known credential patterns.

The in-memory IP throttles are best-effort per serverless instance. The database-backed AI and contact limits provide cross-instance enforcement for authenticated AI users and contact-email addresses respectively.

- Supabase Auth email confirmation is required, unverified email sign-ins are disabled, the password minimum is 12 characters, password-reset OTP expiry is 30 minutes, refresh-token rotation is enabled, and verification attempts are limited to 10 per minute.
- The current static browser app uses Supabase's browser-managed session storage; it does not use HttpOnly cookies. Refresh-token rotation reduces replay risk, but moving to HttpOnly cookie sessions would require a server-side auth architecture.
- CAPTCHA is not enabled because no CAPTCHA site key/secret has been configured. Supabase breached-password checking is unavailable on the current project plan. Do not claim either control is active.
- The AI system prompt now includes a crisis-safe response for self-harm disclosures and refuses methods or encouragement.
- There are no customer testimonials or ratings presented as genuine on the current site; there is no free trial or automatic recurring billing. Cancellation of manually granted access can be requested through the contact form.

- Supabase Storage currently has zero buckets and zero stored objects; the site has no user file-upload feature.
- Vercel production environment variables GROQ_API_KEY and AI_GATEWAY_API_KEY are marked Sensitive and reported no security issues. Their values were not retrieved or printed during this audit.
- The production Vercel deployment was READY; the privacy and terms pages returned HTTP 200, the contact API rejected GET with HTTP 405 as expected, and no production runtime error logs were found in the last 15 minutes.
