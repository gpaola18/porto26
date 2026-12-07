---
description: Put the site online on Vercel, add a domain, set the production address.
---

Follow `docs/hosting/walkthrough.md` with the person, step by step. They are not an engineer. Never ask for passwords, tokens or keys in the chat.

1. Confirm they have a GitHub account and the repository exists (they used "Use this template"). Confirm they have a Vercel account (sign in with GitHub). They create accounts themselves.
2. Offer to connect Claude to GitHub and Vercel (the MCP commands in the walkthrough), or use `gh` and `npx vercel` directly (never a global install).
3. Connect the repository to a Vercel project and deploy. Give them the live `.vercel.app` URL, and open it with them.
4. Set `NEXT_PUBLIC_SITE_URL` in Vercel to the live address, redeploy, and update `url` fallbacks if needed.
5. If they have a domain: add it in Vercel, tell them exactly which DNS record to add and what old records to remove. **They make DNS changes themselves.** Then update `NEXT_PUBLIC_SITE_URL`.
6. Offer `/contact-setup`. Finish by running the `/check` flow against the live site (`npm run audit:type -- --base https://their-site`).
