/**
 * Server-side helpers for the /contact form.
 *
 * Layered spam protection:
 *   1. Honeypot field + body validation (length, email regex)
 *   2. Cloudflare Turnstile token validation
 *   3. Optional per-IP rate limit via Upstash Redis (fails open if unset)
 *
 * Delivery: a new GitHub issue in the site's own (private) repo, created with
 * a fine-grained token and assigned to the repo owner, so GitHub emails a
 * notification on every submission. Only createInboxIssue() would change to
 * deliver some other way (see docs/contact-form.md).
 *
 * Nothing here has defaults that point at anyone: the repo owner and name come
 * from env, falling back to the values Vercel sets for the connected repo.
 */

import { Octokit } from "@octokit/rest";

// ---------- Setup status ----------

/** Which env vars are needed, and which are missing. */
export function contactStatus() {
  const missing: string[] = [];
  if (!process.env.GITHUB_CONTACT_TOKEN) missing.push("GITHUB_CONTACT_TOKEN");
  if (!process.env.TURNSTILE_SECRET_KEY) missing.push("TURNSTILE_SECRET_KEY");
  if (!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) missing.push("NEXT_PUBLIC_TURNSTILE_SITE_KEY");
  if (!githubTarget()) missing.push("GITHUB_CONTACT_OWNER and GITHUB_CONTACT_REPO");
  return {
    /** True when a production form can really deliver. */
    ready: missing.length === 0,
    missing,
  };
}

/** Where issues go: explicit env wins, then what Vercel knows about the repo. */
function githubTarget() {
  const owner = process.env.GITHUB_CONTACT_OWNER || process.env.VERCEL_GIT_REPO_OWNER;
  const repo = process.env.GITHUB_CONTACT_REPO || process.env.VERCEL_GIT_REPO_SLUG;
  if (!owner || !repo) return null;
  return { owner, repo, assignee: process.env.GITHUB_CONTACT_ASSIGNEE || owner };
}

// ---------- Turnstile ----------

interface TurnstileResponse {
  success: boolean;
  "error-codes"?: string[];
  hostname?: string;
}

export async function verifyTurnstile(
  token: string,
  remoteIp?: string
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    // In dev without Turnstile configured, treat as pass so the form is testable
    if (process.env.NODE_ENV !== "production") return true;
    return false;
  }

  const body = new URLSearchParams();
  body.append("secret", secret);
  body.append("response", token);
  if (remoteIp) body.append("remoteip", remoteIp);

  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      { method: "POST", body }
    );
    const json = (await res.json()) as TurnstileResponse;
    return json.success === true;
  } catch {
    return false;
  }
}

// ---------- Rate limit ----------

/**
 * Returns true if the request is allowed, false if rate-limited. Allows 3
 * submissions per IP per hour. Optional: with no Upstash Redis configured it
 * is skipped, and Turnstile plus the honeypot still apply. Create the store
 * from the Vercel Marketplace (Upstash for Redis); it sets these variables.
 */
export async function checkRateLimit(ip: string): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) return true;

  try {
    const [{ Ratelimit }, { Redis }] = await Promise.all([
      import("@upstash/ratelimit"),
      import("@upstash/redis"),
    ]);
    const limiter = new Ratelimit({
      redis: new Redis({ url, token }),
      limiter: Ratelimit.slidingWindow(3, "1 h"),
      prefix: "contact",
    });
    return (await limiter.limit(ip)).success;
  } catch (err) {
    console.warn("[contact] rate limit check failed", err);
    return true; // fail open
  }
}

// ---------- GitHub issue ----------

export interface ContactSubmission {
  name: string;
  email: string;
  message: string;
  ip?: string;
  userAgent?: string;
}

export async function createInboxIssue(
  s: ContactSubmission
): Promise<{ ok: true; issueNumber: number } | { ok: false; error: string }> {
  const token = process.env.GITHUB_CONTACT_TOKEN;
  const target = githubTarget();

  if (!token || !target) {
    if (process.env.NODE_ENV !== "production") {
      // Dev mode: pretend it worked, log the submission
      console.log("[contact dev] would create issue:", s);
      return { ok: true, issueNumber: 0 };
    }
    return { ok: false, error: "Contact form is not set up" };
  }
  const { owner, repo, assignee } = target;

  const octokit = new Octokit({ auth: token });

  const body = [
    `**From:** ${s.name} <${s.email}>`,
    "",
    "---",
    "",
    s.message,
    "",
    "---",
    "",
    `_Submitted: ${new Date().toISOString()}_`,
    s.ip ? `_IP: ${s.ip}_` : "",
    s.userAgent ? `_UA: ${s.userAgent}_` : "",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const res = await octokit.issues.create({
      owner,
      repo,
      title: `Contact: ${s.name}`,
      body,
      assignees: [assignee],
    });
    return { ok: true, issueNumber: res.data.number };
  } catch (err) {
    console.error("[contact] GitHub issue create failed", err);
    return { ok: false, error: "Could not deliver the message" };
  }
}

// ---------- Field validation ----------

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateSubmission(
  data: Partial<ContactSubmission> & { honeypot?: string }
): { ok: true; data: ContactSubmission } | { ok: false; error: string } {
  if (data.honeypot && data.honeypot.length > 0) {
    return { ok: false, error: "Spam detected" };
  }
  const name = (data.name ?? "").trim();
  const email = (data.email ?? "").trim();
  const message = (data.message ?? "").trim();

  if (name.length < 2 || name.length > 120) {
    return { ok: false, error: "Please enter your name." };
  }
  if (!EMAIL_REGEX.test(email)) {
    return { ok: false, error: "That doesn't look like a valid email." };
  }
  if (message.length < 20 || message.length > 1000) {
    return {
      ok: false,
      error: "Message should be between 20 and 1000 characters.",
    };
  }

  return {
    ok: true,
    data: { name, email, message },
  };
}
