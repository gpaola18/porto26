---
description: Switch on the contact form, one step at a time, and test it for real.
---

Walk the person through `docs/contact-form.md`. They are not an engineer: one step at a time, wait for them to finish each. **Never ask them to paste a token, key or secret into the chat.** They type each into Vercel's own settings page.

1. Explain in two sentences what the form does (messages arrive as GitHub issues in their repository, GitHub emails them).
2. Check that the repository is on GitHub and the project is on Vercel (if not, offer `/go-live` first).
3. Guide them through creating the fine-grained GitHub token (one repository, Issues read and write, an expiry), then the Turnstile widget (domains: their domain, the `.vercel.app` address, localhost), then adding the three variables in Vercel for Production and Preview, then a redeploy. Open the pages for them where you can.
4. Test locally first (`npm run dev`, send a message, confirm the terminal logs it). Then on the live site: they send a real message; confirm the issue appears and ask whether the email arrived. If not, use the troubleshooting in the doc (watching the repository, notification settings).
5. Offer the optional rate limit (Upstash from the Marketplace).
6. Remind them the token expires, and when.
