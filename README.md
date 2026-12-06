# ROBUX LAB v11 — Creator Learning Hub

A mobile-friendly learning companion for Roblox Studio and Studio Mobi workflows. ROBUX LAB is independent and is not affiliated with Roblox Corporation.

## Files
- `index.html` — app shell and navigation.
- `style.css` — original app styling.
- `app.js` — lessons, free models, dictionaries, themes and saved lessons.
- `upgrade.css` — responsive styling for the v11 creator tools.
- `upgrade.js` — progress dashboard, quiz arena, daily challenges and Luau Code Lab.

## New in v11
- **Progress dashboard:** local XP, daily visit streak, quiz completion count, challenge history, badges and JSON export.
- **Quiz Arena:** eight interactive Luau/Roblox fundamentals questions with explanations and one-time XP rewards.
- **Daily Challenge:** five rotating build tasks with checkable progress and non-repeatable XP rewards. Challenge checkmarks are self-reported; the app does not inspect a Roblox project.
- **Luau Code Lab:** four copyable Roblox Luau examples with the exact suggested script location and setup notes.
- All progress is stored locally in the current browser/device. Clearing site data can reset it.

## Run locally
Keep the five website files in the same folder and open `index.html` in a modern browser. No build tools or server are required. For deployment, upload `index.html`, `style.css`, `app.js`, `upgrade.css`, and `upgrade.js` together.

## Compatibility and safety
Roblox Luau snippets are educational examples. Test them in a separate Roblox place before publishing. Keep trusted game logic and reward validation on the server; never trust client-submitted prices, balances, or reward amounts. Studio Mobi examples in the existing library are workflow guidance unless the app explicitly documents compatible scripting support.

## Privacy
The v11 progress dashboard stores progress in browser `localStorage` only. It does not send quiz answers or progress to a remote service.

## Security and privacy

- Read SECURITY.md for current controls and remaining dashboard checks.
- The privacy notice is published at privacy.html.
- For a fresh Supabase setup, run the base SQL files in their documented order, then run supabase-security-hardening.sql. This migration adds database-backed AI/contact rate limits and narrows client write permissions.
- The Supabase JavaScript client is pinned to version 2.120.0; Dependabot checks Android Gradle and GitHub Actions dependencies weekly.
