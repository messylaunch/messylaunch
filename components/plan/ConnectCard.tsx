"use client";

// "Use it inside Claude": a member with their own Claude account connects their
// plan to it. The key is shown once, right after it's made.

import { useActionState, useState } from "react";
import { dropConnectorKey, makeConnectorKey, type KeyState } from "@/lib/connector-actions";

function Copy({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-ghost shrink-0 !px-3 !py-1.5 text-xs"
      aria-label={`Copy ${label}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        } catch {
          /* no clipboard: the text is on screen to select */
        }
      }}
    >
      {done ? "Copied ✓" : "Copy"}
    </button>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-mono text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-faint">{label}</p>
      <div className="mt-1 flex items-center gap-2">
        <code className="min-w-0 flex-1 select-all break-all rounded-lg border border-line bg-card2 px-3 py-2 text-sm text-ink">{value}</code>
        <Copy text={value} label={label.toLowerCase()} />
      </div>
    </div>
  );
}

export function ConnectCard({ clientId, has, since, address }: { clientId: string; has: boolean; since: string | null; address: string }) {
  const [state, make, pending] = useActionState<KeyState, FormData>(makeConnectorKey, {});
  const fresh = state.key;

  return (
    <details className="card p-5 sm:p-6" open={!!fresh || undefined}>
      <summary className="cursor-pointer list-none">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-display text-xl font-extrabold tracking-tight text-ink">Use it inside Claude</span>
          <span className="chip">{has || fresh ? "Key made" : "Optional"}</span>
        </span>
        <span className="mt-1 block text-sub">
          Have your own Claude account? Connect your plan, then ask it &ldquo;what&apos;s my next step?&rdquo; or tell it what you did today.
        </span>
      </summary>

      <div className="mt-5 space-y-5">
        {fresh ? (
          <>
            <Row label="Address" value={address} />
            <Row label="Your key" value={fresh} />
            <p className="rounded-xl border border-warn/40 bg-warn/10 px-4 py-3 text-sm text-ink">
              <strong>Copy the key now.</strong>{" "}It&apos;s shown this once. Keep it to yourself: anyone holding it can read your plan.
            </p>
          </>
        ) : (
          <Row label="Address" value={address} />
        )}

        <ol className="list-decimal space-y-1.5 pl-5 text-[0.98rem] text-ink">
          <li>
            In Claude, open <strong>Customize</strong>, then <strong>Connectors</strong>, and choose <strong>Add custom connector</strong>.
          </li>
          <li>Paste the address.</li>
          <li>
            For sign-in, pick <strong>API key</strong> and paste your key. If it asks for a header instead, the name is <code>Authorization</code> and the value is{" "}
            <code>Bearer</code>, a space, then your key.
          </li>
          <li>Ask Claude: &ldquo;What&apos;s my next step on my plan?&rdquo;</li>
        </ol>
        <p className="text-sm text-sub">
          Claude can read your plan and your page, and save your &ldquo;done for today&rdquo; note. Nothing else. Its menus change now and then: if yours looks
          different, look for &ldquo;custom connector&rdquo;.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <form action={make}>
            <input type="hidden" name="clientId" value={clientId} />
            <button className="btn btn-primary" disabled={pending}>
              {pending ? "Making it…" : has || fresh ? "Make a new key" : "Make my key"}
            </button>
          </form>
          {(has || fresh) && (
            <form action={dropConnectorKey}>
              <input type="hidden" name="clientId" value={clientId} />
              <button className="btn btn-ghost">Turn it off</button>
            </form>
          )}
          {has && !fresh && since && <span className="text-sm text-sub">Key made {since}. A new key replaces it.</span>}
        </div>
        {state.error && (
          <p role="alert" className="text-sm font-semibold text-err">
            {state.error}
          </p>
        )}
      </div>
    </details>
  );
}
