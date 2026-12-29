"use client";

// "Talk to a person now." A small pill that only exists while the owner has
// instant calls switched on. Tap it, leave a name and a number, and it rings:
// the owner is alerted and calls back from their own phone. While it rings
// there's one question to answer; if nobody picks up in time, that answer is
// the message, and the asker chooses a text back or a better time.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { currentTag, isEngaged, track } from "@/lib/track";

type Status = "RINGING" | "JOINED" | "TALKED" | "MISSED" | "LEFT";
type Call = { id: string; key: string; status: Status; seen: boolean; left: number; reason: "busy" | "closed" | null; video: string; booking: string; follow: string | null };
type View = "form" | "live" | "done";

const KEY = "ml:call";
const T = SITE.talk;

function stored(): Call | null {
  try {
    const c = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Call | null;
    return c?.id && c?.key ? c : null;
  } catch {
    return null;
  }
}

export function TalkNow({
  mode = "site",
  eager = false,
  door = "main",
  knownName = "",
  knownPhone = "",
}: {
  mode?: "site" | "portal";
  eager?: boolean; // show without waiting for the visitor to do something on the page
  door?: "main" | "first" | "kit";
  knownName?: string; // portal: the client's own name and number, already on file
  knownPhone?: string;
}) {
  const [ready, setReady] = useState(false); // someone is taking calls right now
  const [host, setHost] = useState("");
  const [openPanel, setOpenPanel] = useState(false);
  const [view, setView] = useState<View>("form");
  const [call, setCall] = useState<Call | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [answer, setAnswer] = useState("");
  const [saved, setSaved] = useState(false);
  const [doneLine, setDoneLine] = useState("");
  const [askWhen, setAskWhen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const portal = mode === "portal";

  // Is anyone there? Asked once the visitor has done something real on the page.
  const check = useCallback(async () => {
    try {
      const res = await fetch("/api/call", { cache: "no-store" });
      const j = await res.json();
      setHost(typeof j.name === "string" ? j.name : "");
      setReady(!!j.open);
    } catch {}
  }, []);

  useEffect(() => {
    // a call already under way in this tab survives a page change
    const restore = setTimeout(() => {
      const c = stored();
      if (!c) return;
      setCall(c);
      setView("live");
      setReady(true);
    }, 0);
    const first = setTimeout(() => {
      if (eager || portal || isEngaged()) void check();
    }, 0);
    const onEngaged = () => void check();
    window.addEventListener("ml:engaged", onEngaged);
    return () => {
      clearTimeout(restore);
      clearTimeout(first);
      window.removeEventListener("ml:engaged", onEngaged);
    };
  }, [check, eager, portal]);

  // Follow the call while it's live.
  const live = call && (call.status === "RINGING" || call.status === "JOINED");
  useEffect(() => {
    if (!call || !live) return;
    const tick = async () => {
      try {
        const res = await fetch(`/api/call/${call.id}`, { headers: { "x-call-key": call.key }, cache: "no-store" });
        if (res.status === 404) return setCall(null);
        const j = await res.json();
        setCall((c) => (c ? { ...c, status: j.status, seen: j.seen, left: j.left, follow: j.follow } : c));
      } catch {}
    };
    const id = setInterval(tick, 2000);
    return () => clearInterval(id);
  }, [call?.id, call?.key, live]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    try {
      if (call) sessionStorage.setItem(KEY, JSON.stringify(call));
      else sessionStorage.removeItem(KEY);
    } catch {}
  }, [call]);

  useEffect(() => {
    if (!openPanel) return;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenPanel(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openPanel]);

  async function start(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fd = new FormData(e.currentTarget);
    const name = knownName || String(fd.get("name") ?? "").trim();
    const phone = String(fd.get("phone") ?? "").trim();
    if (!name) return setError(T.errors.name);
    if (phone.replace(/\D/g, "").length < 7) return setError(T.errors.phone);
    setBusy(true);
    setError("");
    try {
      let trade = "";
      try {
        trade = sessionStorage.getItem("ml:trade") ?? "";
      } catch {}
      const res = await fetch("/api/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, door, trade, tag: currentTag(), website: String(fd.get("website") ?? "") }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.id) throw new Error(j.error ?? T.errors.failed);
      if (!portal) track("call", door);
      setHost(typeof j.name === "string" ? j.name : host);
      setCall({ id: j.id, key: j.key, status: j.status, seen: false, left: j.left, reason: j.reason ?? null, video: j.video ?? "", booking: j.booking ?? "", follow: null });
      setAnswer("");
      setView("live");
    } catch (err) {
      setError(err instanceof Error ? err.message : T.errors.failed);
    } finally {
      setBusy(false);
    }
  }

  async function patch(body: Record<string, unknown>) {
    if (!call) return;
    try {
      const res = await fetch(`/api/call/${call.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-call-key": call.key },
        body: JSON.stringify(body),
      });
      const j = await res.json();
      if (res.ok) setCall((c) => (c ? { ...c, status: j.status, follow: j.follow } : c));
    } catch {}
  }

  // the answer saves itself a moment after they stop typing
  function onAnswer(v: string) {
    setAnswer(v);
    setSaved(false);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      await patch({ answer: v });
      setSaved(true);
    }, 700);
  }

  async function follow(kind: "TEXT" | "TIME" | "NONE", when?: string) {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    await patch({ answer, follow: kind, when });
    setDoneLine(kind === "TEXT" ? T.done.text(host) : kind === "TIME" ? T.done.time(when ?? "") : T.done.none);
    setView("done");
  }

  function close() {
    setOpenPanel(false);
    if (view === "done" || call?.status === "TALKED") {
      setCall(null);
      setView("form");
      setAskWhen(false);
    }
  }

  if (!ready && !call) return null;

  const status = call?.status;
  const question = portal ? T.questionClient : T.question;
  const answerBox = (label: string) => (
    <label className="mt-4 block">
      <span className="block text-[0.98rem] font-semibold leading-snug text-ink">{label}</span>
      <textarea
        className="input mt-2 !text-base"
        rows={3}
        maxLength={500}
        value={answer}
        onChange={(e) => onAnswer(e.target.value)}
        placeholder={T.questionHint}
      />
      <span className="mt-1 block h-4 text-xs text-ok" aria-live="polite">
        {saved && answer ? `✓ ${T.saved}` : ""}
      </span>
    </label>
  );
  const followUp = (
    <div className="mt-4">
      {!askWhen ? (
        <div className="grid gap-2">
          <button type="button" className="btn btn-primary justify-center" onClick={() => follow("TEXT")}>
            {T.follow.text}
          </button>
          <button type="button" className="btn btn-ghost justify-center" onClick={() => setAskWhen(true)}>
            {T.follow.time}
          </button>
          {call?.booking && (
            <a href={call.booking} target="_blank" rel="noopener noreferrer" className="btn btn-ghost justify-center" onClick={() => void patch({ answer, follow: "TIME" })}>
              {T.follow.book} <span aria-hidden>↗</span>
            </a>
          )}
          <button type="button" className="mt-1 text-sm font-semibold text-sub underline decoration-line decoration-2 underline-offset-4 hover:text-ink" onClick={() => follow("NONE")}>
            {T.follow.none}
          </button>
        </div>
      ) : (
        <div>
          <p className="text-sm font-semibold text-ink">{T.whenAsk}</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(["morning", "afternoon", "evening"] as const).map((w) => (
              <button key={w} type="button" className="btn btn-ghost justify-center !px-2" onClick={() => follow("TIME", w)}>
                {T.when[w]}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {!openPanel && (
        <button type="button" className="talk-pill" onClick={() => setOpenPanel(true)} aria-haspopup="dialog">
          <span className="talk-dot" aria-hidden />
          {live ? (status === "JOINED" ? T.joined.title(host) : T.ringing(host)) : portal ? T.portal.pill : T.pill(host)}
        </button>
      )}

      {openPanel && (
        <div ref={panel} tabIndex={-1} role="dialog" aria-label={portal ? T.portal.pill : T.pill(host)} className="talk-panel">
          <div className="flex items-start justify-between gap-3">
            <p className="flex items-center gap-2 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-accent">
              <span className="talk-dot" aria-hidden /> {T.live}
            </p>
            <button type="button" onClick={close} className="-mr-1 -mt-1 rounded-lg px-2 py-1 text-sm font-semibold text-sub hover:bg-card2 hover:text-ink">
              {T.close} <span aria-hidden>×</span>
            </button>
          </div>

          {/* 1. name and number */}
          {view === "form" && (
            <form onSubmit={start} noValidate>
              <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight text-ink">{portal ? T.portal.title : T.title(host)}</h2>
              <p className="mt-1.5 text-[0.98rem] leading-snug text-sub">{T.sub}</p>
              <div className="mt-4 grid gap-3">
                {!knownName && (
                  <label className="block">
                    <span className="mb-1 block text-sm font-semibold text-ink">{T.name}</span>
                    <input name="name" maxLength={60} autoComplete="given-name" className="input !text-base" />
                  </label>
                )}
                <label className="block">
                  <span className="mb-1 block text-sm font-semibold text-ink">{T.phone}</span>
                  <input name="phone" type="tel" inputMode="tel" maxLength={30} autoComplete="tel" defaultValue={knownPhone} className="input !text-base" />
                </label>
              </div>
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
              {error && (
                <p role="alert" className="mt-3 text-sm font-medium text-err">
                  {error}
                </p>
              )}
              <button className="btn btn-primary btn-big mt-4 w-full justify-center" disabled={busy}>
                {busy ? T.going : T.go} {!busy && <span aria-hidden>→</span>}
              </button>
              <p className="mt-2 text-xs leading-relaxed text-faint">
                {T.fine}{" "}
                <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">
                  {SITE.call.privacy}
                </Link>
              </p>
            </form>
          )}

          {/* 2. ringing: one question while they wait */}
          {view === "live" && status === "RINGING" && call && (
            <div>
              <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight text-ink" aria-live="polite">
                {call.seen ? T.seen(host) : T.ringing(host)}
              </h2>
              <div className="talk-ring mt-3" aria-hidden>
                <span style={{ animationDuration: `${Math.max(call.left, 1)}s` }} key={call.id} />
              </div>
              {answerBox(question)}
              <button type="button" className="mt-1 text-sm font-semibold text-sub underline decoration-line decoration-2 underline-offset-4 hover:text-ink" onClick={() => patch({ answer, hang: true })}>
                {T.hang}
              </button>
            </div>
          )}

          {/* 3. picked up */}
          {view === "live" && status === "JOINED" && call && (
            <div aria-live="polite">
              <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight text-ink">{T.joined.title(host)}</h2>
              <p className="mt-1.5 text-[1.02rem] leading-snug text-sub">{T.joined.line}</p>
              {call.video && (
                <a href={call.video} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-4 w-full justify-center">
                  {T.joined.video} <span aria-hidden>↗</span>
                </a>
              )}
              <details className="mt-5 border-t border-line pt-3">
                <summary className="cursor-pointer text-sm font-semibold text-sub hover:text-ink">{T.joined.missed}</summary>
                {followUp}
              </details>
            </div>
          )}

          {/* 4. nobody got there, or the line was busy or off: leave the message, pick how to hear back */}
          {view === "live" && (status === "MISSED" || status === "LEFT") && call && (
            <div aria-live="polite">
              <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight text-ink">
                {status === "LEFT" ? T.left.title : call.reason === "busy" ? T.busy.title : call.reason === "closed" ? T.closed.title : T.missed.title}
              </h2>
              <p className="mt-1.5 text-[1.02rem] leading-snug text-sub">{status === "LEFT" ? T.left.line : T.missed.line(host)}</p>
              {answerBox(T.message)}
              {followUp}
            </div>
          )}

          {view === "live" && status === "TALKED" && (
            <p className="mt-3 font-display text-2xl font-extrabold leading-tight text-ink" aria-live="polite">
              {T.done.talked}
            </p>
          )}

          {view === "done" && (
            <p className="mt-3 font-display text-xl font-bold leading-snug text-ink" role="status">
              {doneLine}
            </p>
          )}
        </div>
      )}
    </>
  );
}
