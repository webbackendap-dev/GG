"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id: string) => void;
      remove: (id: string) => void;
    };
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let loading: Promise<void> | undefined;
function loadTurnstile() {
  loading ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      loading = undefined; // allow a retry on the next mount
      s.remove();
      reject(new Error("Turnstile failed to load"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

/**
 * Cloudflare Turnstile widget plus a hidden honeypot field.
 * Turnstile adds a hidden `cf-turnstile-response` input to the parent form.
 * Tokens are single-use and expire, so the widget resets whenever `resetKey`
 * changes (pass the form state) and when a token expires.
 */
export function BotCheck({ resetKey, theme = "dark" }: { resetKey: unknown; theme?: "dark" | "light" }) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    if (!SITE_KEY) return;
    let cancelled = false;
    const reset = () => widget.current && window.turnstile?.reset(widget.current);
    loadTurnstile()
      .then(() => {
        if (cancelled || !box.current || !window.turnstile) return;
        widget.current = window.turnstile.render(box.current, {
          sitekey: SITE_KEY,
          theme,
          appearance: "interaction-only",
          "expired-callback": reset,
          "timeout-callback": reset,
          "error-callback": () => {
            setBroken(true);
            return true; // handled: don't let Turnstile throw
          },
          callback: () => setBroken(false),
        });
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) setBroken(true);
      });
    return () => {
      cancelled = true;
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, [theme]);

  useEffect(() => {
    if (widget.current && window.turnstile) window.turnstile.reset(widget.current);
  }, [resetKey]);

  return (
    <>
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden>
        <label>
          Company (leave empty)
          <input type="text" name="company" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      {SITE_KEY ? <div ref={box} className="empty:hidden" /> : null}
      {broken ? (
        <p role="alert" className={`text-sm ${theme === "light" ? "text-[#a23b12]" : "text-[#f0a37a]"}`}>
          The security check couldn&apos;t load (an ad blocker can cause this). Allow challenges.cloudflare.com, or
          email {site.email} or WhatsApp {site.phoneDisplay}.
        </p>
      ) : null}
    </>
  );
}
