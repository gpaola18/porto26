# The contact form, set up properly

**Recommended for almost everyone: use this as it comes.** GitHub issues are the simplest way to receive messages with no email service, no cost and no inbox setup, and for a portfolio that gets a handful of messages a year nothing else is better. Only consider another delivery method (see the end of this page) if you expect heavy volume or need messages in a shared team inbox.

Your contact page has a real form. A visitor writes a message, and it arrives as a **GitHub issue in your own site's repository**, assigned to you, so GitHub emails you every time. No email service to pay for, no inbox to configure, and nothing public: the repository can stay private.

Spam is handled in layers: an invisible check from Cloudflare (Turnstile), a hidden field only bots fill in, field validation, and an optional limit of 3 messages per visitor per hour.

**Until you finish the three required steps below, the live site shows a friendly "the contact form isn't switched on yet" note with your other links** instead of a form that fails. Locally it always works: submissions are printed in your terminal instead of sent.

Short on patience? Run `/contact-setup` in Claude Code and it walks you through all of this one step at a time. Never paste a token into a chat: you will type each one directly into Vercel's page.

## Step 1: A GitHub token

The token lets the site create issues in your repository, and nothing else.

1. GitHub → your profile picture → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. **Name:** `site contact form`. **Expiration:** pick one (a year is fine; put a reminder in your calendar).
3. **Repository access:** **Only select repositories**, then choose *this site's* repository.
4. **Permissions → Repository permissions:** set **Issues** to **Read and write**. Leave everything else as "No access".
5. **Generate token** and copy it. You won't see it again.

## Step 2: Turnstile keys (free)

1. Sign in at [dash.cloudflare.com](https://dash.cloudflare.com) (a free account is fine) → **Turnstile** → **Add widget**.
2. **Widget name:** your site. **Hostnames:** your domain (for example `yourname.com`), your `*.vercel.app` address, and `localhost`.
3. **Widget mode:** **Managed** (or Invisible). Create it.
4. Copy the **Site key** and the **Secret key**.

## Step 3: Add the values in Vercel

Vercel project → **Settings** → **Environment Variables**. Add each for **Production** and **Preview**:

| Name | Value |
|---|---|
| `GITHUB_CONTACT_TOKEN` | the token from step 1 |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | the site key from step 2 |
| `TURNSTILE_SECRET_KEY` | the secret key from step 2 |

Then **redeploy** (Deployments → the latest → Redeploy). Environment variables only apply to new deployments.

You do **not** need to set the repository owner or name: on Vercel they are filled in from the repository the project is connected to. To send issues somewhere else, or assign them to a different person, set `GITHUB_CONTACT_OWNER`, `GITHUB_CONTACT_REPO` and `GITHUB_CONTACT_ASSIGNEE`.

## Step 4: Test it for real

Open your live contact page, send yourself a message, and check that (1) the page says "Message sent," (2) a new issue titled `Contact: <name>` appears in your repository's Issues tab, and (3) GitHub emails you. If the email doesn't come, check GitHub → Settings → Notifications, and make sure you're **watching** the repository.

## Optional: rate limit

To cap each visitor at 3 messages an hour: Vercel project → **Storage** (or Marketplace) → add **Upstash for Redis** and connect it to the project. It adds the variables itself. Redeploy. If it is ever unavailable, the form keeps working without the limit.

## Locally

Copy `.env.example` to `.env.local` if you want to try real delivery on your machine. With nothing set, the form runs in dev mode and logs what it would have sent.

## Rotating or fixing the token

Tokens expire. When yours does, the form stops delivering (the page keeps showing the form, and visitors see "Couldn't deliver the message"). Make a new token (step 1), replace `GITHUB_CONTACT_TOKEN` in Vercel, and redeploy.

## Why GitHub issues, and what else you could do

GitHub issues will work for most people, so start here. For a handful of messages a year this is simpler and more deliverable than an email service: it can't land in spam, and every message is searchable. If volume ever grows, only the function `createInboxIssue()` in `lib/contact.ts` needs to change to deliver by email (for example through Resend); the form, validation and spam protection stay as they are. Ask Claude to do it.

## Privacy

Your personal email address and phone number never appear on the site. The contact page offers your other links instead, and the visitor's email goes only into the private issue.
