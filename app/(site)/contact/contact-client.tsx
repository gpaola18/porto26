"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Script from "next/script";

interface ContactClientProps {
  turnstileSiteKey: string;
}

type SubmitState = "idle" | "submitting" | "success" | "error";

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement | string,
        opts: {
          sitekey: string;
          callback?: (token: string) => void;
          "error-callback"?: () => void;
          "expired-callback"?: () => void;
          appearance?: "always" | "execute" | "interaction-only";
          theme?: "light" | "dark" | "auto";
          size?: "normal" | "compact" | "flexible";
        }
      ) => string;
      reset: (id?: string) => void;
    };
  }
}

export function ContactClient({ turnstileSiteKey }: ContactClientProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState(""); // hidden, bots fill it
  const [turnstileToken, setTurnstileToken] = useState("");
  const [state, setState] = useState<SubmitState>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const turnstileWidgetIdRef = useRef<string | null>(null);

  // Render Turnstile when script loads + key is set
  useEffect(() => {
    if (!turnstileSiteKey || !turnstileRef.current) return;

    const tryRender = () => {
      if (window.turnstile && turnstileRef.current && !turnstileWidgetIdRef.current) {
        turnstileWidgetIdRef.current = window.turnstile.render(
          turnstileRef.current,
          {
            sitekey: turnstileSiteKey,
            theme: "auto",
            appearance: "interaction-only",
            // Cloudflare's default "normal" size is a fixed 300x65px iframe,
            // wider than the available column on most phones (contact-plate's
            // own padding alone leaves ~270px) — it overflowed the card and
            // shifted the whole page horizontally. "flexible" fills the
            // container instead of forcing a fixed width.
            size: "flexible",
            callback: (token) => setTurnstileToken(token),
            "error-callback": () => setTurnstileToken(""),
            "expired-callback": () => setTurnstileToken(""),
          }
        );
      }
    };

    if (window.turnstile) {
      tryRender();
    } else {
      const interval = setInterval(() => {
        if (window.turnstile) {
          clearInterval(interval);
          tryRender();
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, [turnstileSiteKey]);

  const charCount = message.length;
  const charLimit = 1000;
  const tooShort = charCount > 0 && charCount < 20;
  const tooLong = charCount > charLimit;

  // Validation runs on submit, not on every keystroke — the submit button
  // stays enabled so it's always clear *what* needs fixing rather than the
  // action silently going dead. `touched` gates whether errors render, so
  // the form doesn't scold you before you've tried anything.
  const [touched, setTouched] = useState(false);

  const errors = {
    name: !name.trim() ? "Enter your name." : "",
    email: !email.trim()
      ? "Enter your email address."
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ? "Enter an email address in the format name@example.com."
        : "",
    message: !message.trim()
      ? "Write a message."
      : message.trim().length < 20
        ? "Write at least 20 characters."
        : charCount > charLimit
          ? `Shorten your message to ${charLimit} characters or fewer.`
          : "",
  };
  const firstInvalid = (["name", "email", "message"] as const).find(
    (k) => errors[k]
  );

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (state === "submitting") return;

    setTouched(true);
    if (firstInvalid) {
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      return;
    }

    setState("submitting");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          message,
          honeypot,
          turnstileToken,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };

      if (json.ok) {
        setState("success");
      } else {
        setState("error");
        setErrorMsg(
          json.error ||
            "Unable to send your message. Try again in a bit."
        );
        // reset Turnstile so a new token can be generated
        if (window.turnstile && turnstileWidgetIdRef.current) {
          window.turnstile.reset(turnstileWidgetIdRef.current);
        }
        setTurnstileToken("");
      }
    } catch {
      setState("error");
      setErrorMsg("Unable to reach the server. Check your connection and try again.");
    }
  }

  if (state === "success") {
    return (
      <div
        className="contact-plate contact-success"
        role="status"
        aria-live="polite"
      >
        <p style={{ color: "var(--accent-text)", fontSize: "var(--text-small)", fontWeight: 600, marginBottom: "12px" }}>
          ✓ Message sent
        </p>
        <p
          style={{
            fontFamily: "var(--font-heading)",
            fontSize: "var(--text-subhead)",
            fontWeight: 500,
            color: "var(--text-primary)",
            margin: "0 0 8px",
          }}
        >
          Got it, thanks for reaching out.
        </p>
        <p
          style={{
            fontSize: "var(--text-small)",
            color: "var(--text-secondary)",
            margin: 0,
          }}
        >
          I&rsquo;ll get back to you as soon as I can.
        </p>
      </div>
    );
  }

  return (
    <>
      {turnstileSiteKey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
        />
      )}

      <form onSubmit={onSubmit} className="contact-plate" noValidate>
        {/* Name + email — side by side where the viewport allows */}
        <div className="field-row">
          <div className="field">
            <label className="field-label" htmlFor="contact-name">
              Name
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
              className="field-input"
              aria-invalid={touched && !!errors.name}
              aria-describedby={
                touched && errors.name ? "contact-name-error" : undefined
              }
            />
            {touched && errors.name && (
              <p className="field-error" id="contact-name-error">
                {errors.name}
              </p>
            )}
          </div>

          <div className="field">
            <label className="field-label" htmlFor="contact-email">
              Email
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="field-input"
              aria-invalid={touched && !!errors.email}
              aria-describedby={
                touched && errors.email ? "contact-email-error" : undefined
              }
            />
            {touched && errors.email && (
              <p className="field-error" id="contact-email-error">
                {errors.email}
              </p>
            )}
          </div>
        </div>

        {/* Message */}
        <div className="field">
          {/* The counter sits beside the label, not inside it, so the field's
              accessible name is "Message" and not "Message 0 / 1000". */}
          <div className="field-label">
            <label htmlFor="contact-message">Message</label>
            <span className="field-counter" aria-hidden="true">
              {charCount} / {charLimit}
            </span>
          </div>
          <textarea
            id="contact-message"
            name="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={6}
            required
            className="field-input field-textarea"
            aria-invalid={touched && !!errors.message}
            aria-describedby={
              [
                touched && errors.message ? "contact-message-error" : "",
                tooShort || tooLong ? "contact-message-hint" : "",
              ]
                .filter(Boolean)
                .join(" ") || undefined
            }
          />
          {touched && errors.message && (
            <p className="field-error" id="contact-message-error">
              {errors.message}
            </p>
          )}
          {/* Live length hint while typing — distinct from the submit-time
              error above, and tied to the textarea via aria-describedby so
              it's read in context rather than announced out of nowhere. */}
          {(tooShort || tooLong) && (
            <p className="field-help" id="contact-message-hint">
              {tooShort && "At least 20 characters."}
              {tooLong && `Max ${charLimit} characters.`}
            </p>
          )}
        </div>

        {/* Honeypot — hidden from users, attractive to bots */}
        <div className="honeypot" aria-hidden="true" inert>
          <label htmlFor="contact-company">Company</label>
          <input
            id="contact-company"
            type="text"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        {/* Turnstile widget mount */}
        {turnstileSiteKey && (
          <div className="field">
            <div ref={turnstileRef} className="turnstile-mount" />
          </div>
        )}

        {/* Submit + error */}
        <div className="form-footer">
          {/* Only disabled while the request is in flight. Disabling it until
              every field validates hid *what* needed fixing — validation now
              runs on submit and focuses the first invalid field instead. */}
          <button
            type="submit"
            disabled={state === "submitting"}
            className="submit-button"
          >
            {state === "submitting" ? "Sending…" : "Send"}
          </button>
          {state === "error" && (
            <p className="form-error" role="alert">{errorMsg}</p>
          )}
        </div>
      </form>
    </>
  );
}
