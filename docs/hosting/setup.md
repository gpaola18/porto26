# Build it, back it up, and serve it, all for free

The recipe: an AI tool writes the code, GitHub keeps every version safe, and Vercel puts it on the internet under your own domain. There is no server to maintain and nothing to pay for. The AI tool and GitHub aren't strictly required, but they make everything easier. If you use an AI tool, it can handle GitHub and the deploys for you.

## The setup

**Build.** Talk to Claude Code in plain language, the way you'd brief a person: "make the headline bigger," "add a case study from this folder," "swap this color." When it looks right, ask it to commit and deploy.

**Save.** Every change is saved as a snapshot in GitHub. That is unlimited undo for the whole site and a free backup that doesn't live on one laptop. Break something? Roll back to yesterday's version in a click.

**Ship.** Vercel watches your GitHub repository and publishes automatically. Push a change and the live site updates within seconds. Point your own domain at it and you're done. You also get real analytics with no extra install and no cookie banner.

## What it costs

| | |
|---|---|
| Claude Code, to build and edit the site | Your existing plan |
| GitHub: storage and version history | Free |
| Vercel: hosting | Free |
| Your domain name | About $12 a year. The only real cost |

It comes off professional: Vercel lets you attach a custom domain for free with none of its branding. No "Powered by," no badge in the footer.

## Ready to try it

The walkthrough has the actual steps, including what to ask Claude at each one: [walkthrough.md](walkthrough.md). Or just run `/go-live` in Claude Code and it will take you through it.

## Common questions

**When would I actually have to pay?** Vercel's free Hobby plan is for personal, non-commercial sites, which covers a portfolio. It is the same infrastructure companies run production sites on. You'd outgrow it if the site starts making you money directly (Vercel asks commercial projects to move to a paid plan), or if traffic gets big enough to pass the usage limits, which is a good problem to have.

**How long can I count on this being free?** Vercel and GitHub can change their pricing whenever they like. Nothing here locks you in: the site is a normal Next.js project in a normal Git repository, so you could move it to another host that runs Next.js (Netlify, Cloudflare, your own server) in an afternoon.

**Can I use GitHub Pages instead?** Not for this starter as it comes. The contact form needs a server route, and GitHub Pages only serves static files. A static export without the contact form is possible, but Vercel is simpler and is what these docs assume.

**What if I drop or change my AI tool later?** Go for it. It only ever writes normal code files into GitHub. Any developer, or any other AI tool, can pick up where you left off.

**Do I need to know how to code?** No. Someone comfortable following a short guide has to wire the pieces together once, and Claude can do most of that with you.
