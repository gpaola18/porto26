# Go live with your site, in an hour or so

This walks through the setup from [setup.md](setup.md) step by step. You create two free accounts yourself, then hand the rest to Claude Code (or run `/go-live`, which follows this page with you).

## What you need first

Two accounts, both free, both about a minute. This is the one part nobody can do for you: an AI tool can't accept a Terms of Service on your behalf.

- **GitHub.** Where your code lives and gets its version history. Sign up with an email or your Google account.
- **Vercel.** What puts your site on the internet. Sign in with "Continue with GitHub" instead of a new email and password. It links the two accounts in one step.
- **A domain (optional).** Bring one you own, or buy one from any registrar. It isn't needed to get started and is easy to add later.

## Point your AI tool at them

MCP (Model Context Protocol) lets Claude talk to GitHub and Vercel directly: creating repositories, pushing commits, triggering deploys, without you relaying every command.

Ask Claude something like:

> Connect yourself to my GitHub and Vercel accounts using MCP, so you can create repositories, push code, and deploy on my behalf.

Or in a terminal:

```bash
claude mcp add --transport http vercel https://mcp.vercel.com
claude mcp add --transport http github https://api.githubcopilot.com/mcp/
```

Either way opens a one-time sign-in in your browser. Approve it and you're connected.

If a connection won't authorize, you haven't lost anything. Claude already knows how to drive the `gh` and `vercel` command-line tools directly. Make sure it runs Vercel through `npx vercel` rather than a global install: a stale local copy can hold an expired login and fail with a confusing error instead of just signing in again.

> **DNS changes are the one thing to make by hand.** Everything above is safe to let Claude drive. Pointing a live domain somewhere new is the exception, since a mistake there can take a real site offline. Have Claude tell you exactly what to change, then make the change yourself.

## Get it online

From here it's the same three moves every time: your files go into a GitHub repository, that repository is connected to a Vercel project, and Vercel publishes it. After that, every change goes live the moment it's pushed.

If you started from the **Use this template** button, your repository already exists. Ask Claude:

> Connect this repository to a new Vercel project, deploy it, and give me the live URL when it's done.

Or by hand:

```bash
npx vercel link
npx vercel --prod
```

Vercel recognises a Next.js project and configures the build itself. You'll land on a free address ending in `.vercel.app`, live there as long as you like before you touch a domain.

Then, in the Vercel project's **Settings → Environment Variables**, add `NEXT_PUBLIC_SITE_URL` with your live address (it feeds share cards, the sitemap and the feeds). The contact form needs a few more: see [../contact-form.md](../contact-form.md).

## Add your own domain

The shape is the same everywhere even though every registrar's dashboard differs: add the domain in Vercel, Vercel tells you exactly one DNS record to add, and you add that record wherever you bought the domain. Then delete anything left over from where the domain used to point.

Ask Claude:

> I want to point my own domain at this Vercel project. Tell me exactly which DNS record to add, and check whether anything old needs to be removed first.

Or add it yourself:

```bash
npx vercel domains add yourdomain.com
npx vercel domains inspect yourdomain.com
```

Then update `NEXT_PUBLIC_SITE_URL` to the new address and redeploy.

## What trips people up

- **Old records block new ones.** Anything still pointed at a previous host has to be deleted before a new record can take over the same name.
- **Switch the record type before you paste.** In most DNS dashboards an "A" record field only accepts an IP address. If you're adding a CNAME, change the Type dropdown first.
- **The www redirect isn't a DNS setting.** Making `www.you.com` forward to `you.com` (or the reverse) is a setting on the domain inside Vercel, not a DNS record.
- **Keep new records "DNS only."** If your DNS host offers a proxy or CDN (Cloudflare's orange cloud), leave it off for records pointed at Vercel.
- **Use `npx vercel`, not a global install.** A global copy goes stale and its login can expire silently.
- **Secrets go in the dashboard, never in a chat.** If anything asks for an API key or password, type it into Vercel's or GitHub's own settings page. Don't paste it into a terminal command or hand it to an AI tool in conversation. Nothing here requires that.
