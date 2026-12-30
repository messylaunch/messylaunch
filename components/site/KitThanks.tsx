"use client";

// After paying for the plan: where do we send the login? This goes to the
// same place every other form does (/api/leads), marked as "says they paid",
// so the owner can match it to the payment and send a login link.

import { useEffect, useState } from "react";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { currentTag, track } from "@/lib/track";

// The page they started on the site (level one), if this browser still has it
// and it was written for the same kind of work. The server reads it the same
// careful way it reads everything else.
function keptPage(trade: string): { page?: unknown; door?: string } {
  try {
    const j = JSON.parse(window.localStorage.getItem("ml:page") ?? "null") as Record<string, unknown> | null;
    if (!j || j.trade !== trade) return {};
    return { page: { drive: j.drive, profile: j.profile }, door: j.door === "first" ? "first" : "main" };
  } catch {
    return {};
  }
}

// What this browser kept from the site, whatever the kind of work.
function keptAny(): { trade?: string; page?: unknown; door?: string } {
  try {
    const j = JSON.parse(window.localStorage.getItem("ml:page") ?? "null") as Record<string, unknown> | null;
    if (!j || typeof j.trade !== "string") return {};
    return { trade: j.trade, page: { drive: j.drive, profile: j.profile }, door: j.door === "first" ? "first" : "main" };
  } catch {
    return {};
  }
}

// `session` is the checkout id the payment link hands back. When there is one
// (and the owner's payment key is set), the payment is checked on the spot and
// they go straight to their plan. Anything unsure falls back to the form.
export function KitThanks({ replyName, session = "" }: { replyName: string; session?: string }) {
  const t = SITE.kit.thanks;
  const [door, setDoor] = useState<"checking" | "opening" | "have" | "form">(session ? "checking" : "form");
  const [unsure, setUnsure] = useState(false);
  useEffect(() => {
    if (!session) return;
    let gone = false;
    (async () => {
      try {
        const res = await fetch("/api/kit/claim", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session, ...keptAny(), tag: currentTag() }),
        });
        const json = (await res.json().catch(() => ({}))) as { ok?: boolean; href?: string; reason?: string };
        if (gone) return;
        if (json.ok && json.href) {
          track("sent", "kit");
          setDoor("opening");
          window.location.assign(json.href);
        } else if (json.reason === "have") {
          setDoor("have");
        } else {
          setUnsure(true);
          setDoor("form");
        }
      } catch {
        if (gone) return;
        setUnsure(true);
        setDoor("form");
      }
    })();
    return () => {
      gone = true;
    };
  }, [session]);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") ?? "").trim();
    const phone = String(fd.get("phone") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();
    const trade = String(fd.get("trade") ?? "");
    if (!name) return setError(SITE.call.errors.name);
    if (phone.replace(/\D/g, "").length < 7) return setError(SITE.call.errors.phone);
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError(t.errors.email);
    if (!trade) return setError(t.errors.trade);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, trade, paid: true, source: "kit-thanks", ...keptPage(trade), tag: currentTag(), website: String(fd.get("website") ?? "") }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? SITE.call.errors.failed);
      track("sent", "kit");
      setSent(name.split(/\s+/)[0]);
    } catch (err) {
      setError(err instanceof Error ? err.message : SITE.call.errors.failed);
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div role="status">
        <h1 className="font-display text-[clamp(2.4rem,9vw,4rem)] font-extrabold leading-[0.98] tracking-tight text-ink">{t.sent(sent)}</h1>
        <p className="mt-4 text-xl text-sub">{t.sentLine}</p>
        {replyName && <p className="mt-2 text-[1.02rem] text-sub">{SITE.call.whoNamed(replyName)}</p>}
      </div>
    );
  }

  if (door === "checking" || door === "opening") {
    return (
      <div role="status" aria-live="polite">
        <h1 className="font-display text-[clamp(2.4rem,9vw,4rem)] font-extrabold leading-[0.98] tracking-tight text-ink">{door === "opening" ? t.opening : t.checking}</h1>
      </div>
    );
  }
  if (door === "have") {
    return (
      <div role="status">
        <h1 className="font-display text-[clamp(2.4rem,9vw,4rem)] font-extrabold leading-[0.98] tracking-tight text-ink">{t.have}</h1>
        <p className="mt-4 max-w-xl text-xl text-sub">{t.haveLine}</p>
        <Link href="/login" className="btn btn-primary btn-big mt-6 justify-center">
          {t.haveCta} <span aria-hidden>→</span>
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <h1 className="font-display text-[clamp(2.4rem,9vw,4rem)] font-extrabold leading-[0.98] tracking-tight text-ink">{t.title}</h1>
      <p className="mt-4 max-w-xl text-xl text-sub">{unsure ? t.unsure : t.sub}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">{SITE.call.name}</span>
          <input name="name" required maxLength={80} autoComplete="given-name" className="input" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">{SITE.call.phone}</span>
          <input name="phone" type="tel" required maxLength={30} autoComplete="tel" inputMode="tel" className="input" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">{t.email}</span>
          <input name="email" type="email" required maxLength={160} autoComplete="email" className="input" />
          <span className="mt-1.5 block text-xs text-faint">{t.emailHint}</span>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">{t.trade}</span>
          <select name="trade" required defaultValue="" className="input">
            <option value="" disabled>
              {t.tradeNone}
            </option>
            {SITE.trades.map((x) => (
              <option key={x.key} value={x.key}>
                {x.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {/* honeypot: hidden from people, irresistible to bots */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-err/40 bg-err/10 px-4 py-3 text-sm font-medium text-err">
          {error}
        </p>
      )}

      <button className="btn btn-primary btn-big mt-6 w-full justify-center sm:w-auto" disabled={busy}>
        {busy ? SITE.call.sending : t.submit} {!busy && <span aria-hidden>→</span>}
      </button>
      <p className="mt-3 text-sm text-sub">{t.fine}</p>
      <p className="mt-1 text-xs text-faint">
        {SITE.call.consent}{" "}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">
          {SITE.call.privacy}
        </Link>
      </p>
      <p className="mt-8 border-t border-line pt-5 text-sm text-sub">
        {t.notPaid}{" "}
        <Link href="/kit" className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
          {t.notPaidCta} <span aria-hidden>→</span>
        </Link>
      </p>
    </form>
  );
}
