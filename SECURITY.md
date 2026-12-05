# ROBUX LAB security notes

- Keep `GROQ_API_KEY` and `AI_GATEWAY_API_KEY` in Vercel Environment Variables as Sensitive/Secret values. Never put provider keys in browser JavaScript, HTML, screenshots, or Git commits.
- The Supabase `sb_publishable_...` key is designed for browser use. Database access must remain protected by Row Level Security policies and least-privilege grants.
- Supabase Auth handles password hashing, credential verification, and session token management. ROBUX LAB must never store or hash passwords itself.
- Passwords must be at least 12 characters; breached-password checks are enabled in Supabase Auth.
- The AI endpoint validates the origin, content type, body size, task name, input length, and request rate. Its in-memory throttle is per serverless instance, not a global distributed rate limiter.
- User-provided text is rendered with `textContent`; do not change this to unsanitized `innerHTML`.
- Supabase encrypts traffic in transit and database storage at rest. Do not add homemade encryption for authentication credentials.
- Review GitHub Dependabot alerts and secret-scanning alerts before each production release. If a real secret was ever committed, revoke/rotate it first; deleting it from the latest commit is not enough to invalidate the leaked credential.
