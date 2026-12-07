import { NextRequest, NextResponse } from "next/server";
import {
  verifyTurnstile,
  checkRateLimit,
  createInboxIssue,
  validateSubmission,
} from "@/lib/contact";

export const runtime = "nodejs";

interface ContactPayload {
  name?: string;
  email?: string;
  message?: string;
  honeypot?: string;
  turnstileToken?: string;
}

export async function POST(req: NextRequest) {
  // Get caller IP — Vercel sets x-forwarded-for; fall back gracefully
  const fwd = req.headers.get("x-forwarded-for") ?? "";
  const ip = fwd.split(",")[0]?.trim() || "unknown";
  const userAgent = req.headers.get("user-agent") ?? undefined;

  let payload: ContactPayload;
  try {
    payload = (await req.json()) as ContactPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request" },
      { status: 400 }
    );
  }

  // 1. Honeypot + field validation (fast fail before hitting Turnstile)
  const validated = validateSubmission({
    name: payload.name,
    email: payload.email,
    message: payload.message,
    honeypot: payload.honeypot,
  });
  if (!validated.ok) {
    return NextResponse.json(
      { ok: false, error: "That didn't go through. Try again in a minute." },
      { status: 400 }
    );
  }

  // 2. Rate limit
  if (!(await checkRateLimit(ip))) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many requests. Try again in an hour.",
      },
      { status: 429 }
    );
  }

  // 3. Turnstile — verifyTurnstile itself handles the no-secret dev bypass,
  // so an empty token must still be passed through rather than short-circuited.
  if (!(await verifyTurnstile(payload.turnstileToken ?? "", ip))) {
    return NextResponse.json(
      { ok: false, error: "That didn't go through. Try again in a minute." },
      { status: 400 }
    );
  }

  // 4. Persist as GitHub issue
  const created = await createInboxIssue({
    ...validated.data,
    ip,
    userAgent,
  });

  if (!created.ok) {
    return NextResponse.json(
      { ok: false, error: "Couldn't deliver the message. Please try again later." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
