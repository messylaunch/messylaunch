"use client";

import { useActionState, useState } from "react";
import { createLoginLink, type LoginLinkState } from "@/lib/actions";

// Mission Control: make a one-time login link for a client and hand it over
// yourself (copy it, text it, or email it). The link is only ever shown here.
export function LoginLink({
  userId,
  firstName,
  phone,
  days,
}: {
  userId: string;
  firstName: string;
  phone?: string | null;
  days: number;
}) {
  const [state, action, pending] = useActionState<LoginLinkState, FormData>(createLoginLink, {});
  const [copied, setCopied] = useState(false);

  const text = state.link
    ? `Hi ${firstName}, here's your Messy Launch login. Tap it and you're in (it works once, for the next ${days} days): ${state.link}`
    : "";
  const tel = (phone ?? "").replace(/[^\d+]/g, "");

  async function copy() {
    if (!state.link) return;
    try {
      await navigator.clipboard.writeText(state.link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked: the field is selectable, so they can still copy by hand
    }
  }

  return (
    <div>
      <form action={action} className="flex flex-wrap gap-2">
        <input type="hidden" name="userId" value={userId} />
        <button className="btn btn-primary" disabled={pending}>
          {pending ? "Making it…" : state.link ? "Make a fresh link" : "Make a login link"}
        </button>
        <button name="send" value="email" className="btn btn-ghost" disabled={pending}>
          Email it to {firstName}
        </button>
      </form>

      {state.error && <p className="mt-3 text-sm text-err">{state.error}</p>}

      {state.link && (
        <div className="mt-4 rounded-xl border border-line bg-card2/60 p-4">
          {state.emailed && <p className="mb-3 text-sm font-semibold text-ok">Emailed to {firstName}. Here it is too, in case you want to text it.</p>}
          {state.emailError && (
            <p className="mb-3 text-sm text-warn">
              The email didn&apos;t go out (login emails can only reach your own address until your sending domain is
              verified). Copy or text the link instead.
            </p>
          )}
          <label className="block font-mono text-[0.6rem] uppercase tracking-[0.2em] text-faint" htmlFor={`link-${userId}`}>
            {firstName}&apos;s login link
          </label>
          <input
            id={`link-${userId}`}
            readOnly
            value={state.link}
            onFocus={(e) => e.currentTarget.select()}
            className="input mt-1.5 font-mono !text-xs"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={copy} className="btn btn-ghost !px-3 !py-1.5 text-xs">
              {copied ? "Copied ✓" : "Copy link"}
            </button>
            {tel && (
              <a href={`sms:${tel}?&body=${encodeURIComponent(text)}`} className="btn btn-ghost !px-3 !py-1.5 text-xs">
                Text it to {firstName}
              </a>
            )}
          </div>
          <p className="mt-3 text-xs text-faint">
            Works once, for {days} days. Whoever opens it is logged in as {firstName}, so send it only to them. It
            won&apos;t be shown again: make a fresh one any time.
          </p>
        </div>
      )}
    </div>
  );
}
