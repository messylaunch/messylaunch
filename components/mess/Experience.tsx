"use client";

// The front door. The visitor lands in the middle of their own mess, taps the
// line that sounds like them, answers one or two quick questions, and gets the
// problem named plus one move they can make this week. Then: a call (or a
// text) in three fields. Anyone whose mess isn't on a note can say it in
// their own words instead.
//
// Everything they read and tap is ordinary DOM. The 3D paper storm behind it
// (./field) is loaded on its own and is decoration: without WebGL, or with
// reduced motion on, the flow works exactly the same.

import { useCallback, useEffect, useRef, useState } from "react";
import { CALL, SITE, getMove, type Note, type Trade } from "@/lib/site";
import type { FieldApi, FieldMode } from "./field";

type Step = "pile" | "ask" | "trade" | "move" | "call" | "sent";

const TEL = CALL.phone.replace(/[^\d+]/g, "");

const MODE: Record<Step, FieldMode> = {
  pile: "storm",
  ask: "flow",
  trade: "flow",
  move: "rocket",
  call: "rocket",
  sent: "launch",
};

// how far each note sits off straight, so the pile looks like a pile
const TILT = [-2.6, 1.8, 2.4, -1.4, -2, 1.2, 2.8, -1.6, 1.4];
// …and how far each one slides when the cursor moves (px at the stage edge)
const DEPTH = [-9, 6, 13, 10, -5, -12, 7, 14, -8];

// the flat scraps behind everything: [left %, top %, width px, rotation, colour, opacity]
const FLAT: [number, number, number, number, string, number][] = [
  [6, 12, 34, -18, "", 0.5],
  [22, 78, 22, 32, "var(--accent)", 0.7],
  [38, 22, 16, 60, "", 0.35],
  [52, 64, 44, -8, "", 0.3],
  [61, 12, 20, 24, "var(--blue)", 0.7],
  [72, 40, 58, 14, "", 0.45],
  [80, 80, 26, -36, "", 0.5],
  [88, 18, 30, 48, "var(--accent)", 0.6],
  [93, 58, 18, -22, "", 0.4],
  [14, 46, 14, 75, "var(--blue)", 0.6],
  [46, 90, 30, 10, "", 0.35],
  [67, 92, 16, -50, "", 0.5],
];

function Scribble() {
  return (
    <svg viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden>
      <path pathLength={1} d="M2 7 C 14 1, 22 11, 34 6 S 54 2, 64 7 S 86 10, 98 4" />
    </svg>
  );
}

export function Experience({ nav, start = "pile" }: { nav?: React.ReactNode; start?: "pile" | "call" }) {
  const [step, setStep] = useState<Step>(start);
  const [note, setNote] = useState<Note | null>(null);
  const [answer, setAnswer] = useState("");
  const [trade, setTrade] = useState<Trade | null>(null);
  const [prefer, setPrefer] = useState<"call" | "text">("call");
  const [time, setTime] = useState("");
  const [firstName, setFirstName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const padRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const fieldRef = useRef<FieldApi | null>(null);
  const stepRef = useRef<Step>(start);
  const moved = useRef(false);

  const problem = note ? SITE.problems[note.problem] : null;
  const move = note && answer && trade ? getMove(note, answer, trade) : null;
  // a note that already says its answer skips the question
  const path: Step[] = note?.answer ? ["trade", "move"] : ["ask", "trade", "move"];
  const rocketStep = step === "move" || step === "call" || step === "sent";

  // Tell the 3D scene where on the page the rocket should come together.
  const measurePad = useCallback(() => {
    const stage = stageRef.current;
    const pad = padRef.current;
    const api = fieldRef.current;
    if (!stage || !pad || !api) return;
    const s = stage.getBoundingClientRect();
    const p = pad.getBoundingClientRect();
    if (p.width < 40 || p.height < 40 || !s.width || !s.height) return;
    const half = Math.min(p.height, p.width * 1.5) / 2;
    api.setPad(
      ((p.left + p.width / 2 - s.left) / s.width) * 2 - 1,
      -(((p.top + p.height / 2 - s.top) / s.height) * 2 - 1),
      half / (s.height / 2),
    );
  }, []);

  // Load and start the 3D scene once, after the page is already usable.
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    let dead = false;
    let api: FieldApi | null = null;
    let io: IntersectionObserver | null = null;
    let ro: ResizeObserver | null = null;
    let onScreen = true;

    const settle = (gl: boolean) => {
      if (dead) return;
      stage.dataset.gl = gl ? "on" : "off";
      (window as unknown as { __ready?: boolean }).__ready = true;
    };
    const sync = () => api?.setRunning(onScreen && !document.hidden);

    import("./field")
      .then(({ createField }) => {
        if (dead) return;
        const css = getComputedStyle(stage);
        const v = (name: string) => css.getPropertyValue(name).trim();
        api = createField(canvas, {
          colors: {
            stage: v("--paper"),
            paper: v("--scrap"),
            accent: v("--accent"),
            accent2: v("--accent2"),
            blue: v("--blue"),
          },
          count: window.innerWidth < 720 ? 640 : 1100,
          reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onReady: () => settle(true),
        });
        if (!api) return settle(false);
        fieldRef.current = api;
        measurePad();
        api.setMode(MODE[stepRef.current]);
        io = new IntersectionObserver(
          ([entry]) => {
            onScreen = entry.isIntersecting;
            sync();
          },
          { threshold: 0.02 },
        );
        io.observe(stage);
        ro = new ResizeObserver(measurePad);
        ro.observe(stage);
        document.addEventListener("visibilitychange", sync);
        sync();
      })
      .catch(() => settle(false));

    return () => {
      dead = true;
      io?.disconnect();
      ro?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      api?.dispose();
      fieldRef.current = null;
    };
  }, [measurePad]);

  // Each step: move the scene, and move focus to the new heading.
  useEffect(() => {
    stepRef.current = step;
    measurePad();
    fieldRef.current?.setMode(MODE[step]);
    if (!moved.current) return; // leave focus alone on first load
    headRef.current?.focus({ preventScroll: true });
    const stage = stageRef.current;
    if (stage && stage.getBoundingClientRect().top < -8) {
      stage.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    }
  }, [step, measurePad]);

  function go(next: Step) {
    moved.current = true;
    setError("");
    setStep(next);
  }

  function burstAt(el: Element) {
    const stage = stageRef.current;
    if (!stage) return;
    const s = stage.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    fieldRef.current?.burst(
      ((b.left + b.width / 2 - s.left) / s.width) * 2 - 1,
      -(((b.top + b.height / 2 - s.top) / s.height) * 2 - 1),
    );
  }

  function pick(n: Note, el: Element) {
    burstAt(el);
    setNote(n);
    setAnswer(n.answer ?? "");
    go(n.answer ? "trade" : "ask");
  }

  function reset() {
    setNote(null);
    setAnswer("");
    setTrade(null);
    go("pile");
  }

  function back() {
    if (step === "ask") reset();
    else if (step === "trade" && note?.answer) reset();
    else if (step === "trade") go("ask");
    else if (step === "move") go("trade");
    else if (step === "call") go(move ? "move" : "pile");
  }

  function onPointer(e: React.PointerEvent<HTMLElement>) {
    const api = fieldRef.current;
    if (!api) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1;
    const y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    api.pointer(x, y, true);
    if (e.pointerType === "mouse") {
      // the pile leans away from the cursor, each note by its own amount
      e.currentTarget.style.setProperty("--mx", x.toFixed(3));
      e.currentTarget.style.setProperty("--my", y.toFixed(3));
    }
  }
  function pointerOff() {
    fieldRef.current?.pointer(0, 0, false);
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") ?? "").trim();
    const phone = String(fd.get("phone") ?? "").trim();
    if (!name) return setError(SITE.call.errors.name);
    if (phone.replace(/\D/g, "").length < 7) return setError(SITE.call.errors.phone);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          prefer,
          time,
          note: note?.id ?? "",
          answer,
          trade: trade?.key ?? "",
          said: String(fd.get("said") ?? ""),
          source: start === "call" ? "start" : "home",
          website: String(fd.get("website") ?? ""),
        }),
      });
      if (!res.ok) {
        const json = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(json?.error || SITE.call.errors.failed);
      }
      setFirstName(name);
      go("sent");
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : SITE.call.errors.failed);
    } finally {
      setBusy(false);
    }
  }

  const dots = path.indexOf(step) + 1;
  const topBar = (
    <div className="mb-5 flex items-center gap-4">
      <button
        type="button"
        onClick={back}
        className="-ml-2 rounded-lg px-2 py-1.5 text-sm font-semibold text-sub transition hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
      >
        ← {SITE.move.back}
      </button>
      {dots > 0 && (
        <div className="flex gap-1.5" aria-hidden>
          {path.map((_, i) => i + 1).map((d) => (
            <span key={d} className={`h-1.5 rounded-full transition-all ${d <= dots ? "w-7 bg-accent" : "w-3 bg-ink/25"}`} />
          ))}
        </div>
      )}
    </div>
  );

  const moveCard = move && (
    <div className="move-card">
      <p className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.22em] opacity-70">{SITE.move.eyebrow}</p>
      <p className="mt-2 font-display text-[clamp(1.6rem,6.4vw,2.3rem)] font-extrabold leading-[1.05] tracking-tight">
        {move.title}
      </p>
      <p className="mt-3 text-[1.02rem] leading-relaxed">{move.body}</p>
    </div>
  );

  const h2 = "font-display font-extrabold tracking-tight text-ink outline-none";

  return (
    <section
      ref={stageRef}
      className="mess-stage"
      data-theme="dark"
      data-step={step}
      onPointerMove={onPointer}
      onPointerLeave={pointerOff}
      onPointerUp={(e) => e.pointerType !== "mouse" && pointerOff()}
      onPointerCancel={pointerOff}
    >
      <div className="mess-flat" aria-hidden>
        {FLAT.map(([x, y, w, r, c, o], i) => (
          <span
            key={i}
            style={
              {
                "--x": `${x}%`,
                "--y": `${y}%`,
                "--w": `${w}px`,
                "--r": `${r}deg`,
                "--o": o,
                "--t": `${7 + (i % 5)}s`,
                "--dx": `${i % 2 ? 22 : -18}px`,
                ...(c ? { "--c": c } : {}),
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <canvas ref={canvasRef} className="mess-canvas" aria-hidden />
      <div className="mess-veil" aria-hidden />

      {nav}

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 pb-10 pt-3 sm:px-8 lg:justify-center lg:pb-16 lg:pt-6">
        <div className="mess-read w-full max-w-[40rem]">
          {step === "pile" && (
            <div key="pile" className="mess-panel">
              <div className="mess-shade">
              <p className="font-display text-xl font-bold text-ink/85 sm:text-2xl">{SITE.hero.lead}</p>
              <h1
                ref={headRef}
                tabIndex={-1}
                className={`${h2} mt-1 text-[clamp(2.6rem,11vw,5.6rem)] leading-[0.95]`}
              >
                {SITE.hero.question.before}
                <span className="mess-word">
                  {SITE.hero.question.mark}
                  <Scribble />
                </span>
                {SITE.hero.question.after}
              </h1>
              <p className="mt-4 flex items-center gap-2 text-base font-semibold text-ink/85 sm:mt-5 sm:text-lg">
                <span className="animate-nudge text-accent" aria-hidden>
                  ↓
                </span>
                {SITE.hero.hint}
              </p>
              </div>
              <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4">
                {SITE.notes.map((n, i) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      className="scrap"
                      style={{ "--r": `${TILT[i % TILT.length]}deg`, "--i": i, "--d": DEPTH[i % DEPTH.length] } as React.CSSProperties}
                      onClick={(e) => pick(n, e.currentTarget)}
                    >
                      {n.text}
                    </button>
                  </li>
                ))}
                {/* the tenth scrap is blank: their mess, in their own words */}
                <li className="sm:col-span-3">
                  <button type="button" className="scrap-ghost" onClick={() => go("call")}>
                    <span className="text-ink/70">{SITE.hero.skip}</span>
                    <span className="font-bold text-ink">
                      {SITE.hero.skipCta} <span aria-hidden>→</span>
                    </span>
                  </button>
                </li>
              </ul>
              <div className="mess-shade mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-ink/20 pt-4">
                <p className="text-[0.95rem] leading-snug text-ink/80">{SITE.hero.what}</p>
                <a
                  href="#how"
                  className="whitespace-nowrap text-[0.95rem] font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 transition hover:text-accent"
                >
                  {SITE.hero.more} <span aria-hidden>↓</span>
                </a>
              </div>
            </div>
          )}

          {step === "ask" && note && problem && (
            <div key="ask" className="mess-panel">
              {topBar}
              <p className="scrap scrap-pin">{note.text}</p>
              <h2 ref={headRef} tabIndex={-1} className={`${h2} mt-5 text-[clamp(2.1rem,8.6vw,3.8rem)] leading-[1]`}>
                {problem.question}
              </h2>
              {"options" in problem ? (
                <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  {problem.options.map((o) => (
                    <button
                      key={o.key}
                      type="button"
                      className="opt"
                      onClick={() => {
                        setAnswer(o.key);
                        go("trade");
                      }}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="mt-6">
                  <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                      <button
                        key={n}
                        type="button"
                        className="heat"
                        style={{ "--heat": (n - 1) / 9 } as React.CSSProperties}
                        aria-label={`${n} out of 10`}
                        onClick={() => {
                          setAnswer(String(n));
                          go("trade");
                        }}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 flex justify-between text-sm font-medium text-ink/80">
                    <span>1 · {problem.scale.low}</span>
                    <span>{problem.scale.high} · 10</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === "trade" && (
            <div key="trade" className="mess-panel">
              {topBar}
              <h2 ref={headRef} tabIndex={-1} className={`${h2} text-[clamp(2.3rem,9.5vw,4.4rem)] leading-[0.98]`}>
                {SITE.tradeQuestion}
              </h2>
              <div className="mt-6 grid grid-cols-2 gap-2.5">
                {SITE.trades.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    className="opt"
                    onClick={() => {
                      setTrade(t);
                      go("move");
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === "move" && move && note && problem && (
            <div key="move" className="mess-panel">
              {topBar}
              <h2 ref={headRef} tabIndex={-1} className={`${h2} text-[clamp(1.9rem,7.6vw,3rem)] leading-[1.02]`}>
                {problem.verdict.before}
                <span className="mess-word">
                  {problem.verdict.mark}
                  <Scribble />
                </span>
                {problem.verdict.after}
              </h2>
              <p className="mb-7 mt-3 max-w-md text-[1.05rem] leading-snug text-ink/80">{note.line}</p>
              {moveCard}
              <p className="mt-8 max-w-md text-[1.02rem] leading-snug text-ink">{SITE.move.next}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
                <button type="button" className="btn btn-primary btn-big" onClick={() => go("call")}>
                  {SITE.move.cta} <span aria-hidden>→</span>
                </button>
                <p className="text-sm font-medium text-ink/75">{SITE.move.ctaNote}</p>
              </div>
              <button
                type="button"
                onClick={reset}
                className="mt-6 text-sm font-semibold text-sub underline decoration-line decoration-2 underline-offset-4 transition hover:text-ink"
              >
                {SITE.move.again}
              </button>
            </div>
          )}

          {step === "call" && (
            <form key="call" className="mess-panel" onSubmit={submit} noValidate>
              {start === "pile" && topBar}
              <h2 ref={headRef} tabIndex={-1} className={`${h2} text-[clamp(2.2rem,9vw,4rem)] leading-[0.98]`}>
                {SITE.call.title}
              </h2>
              <p className="mt-3 text-lg text-ink/80">{SITE.call.sub}</p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-ink/85">{SITE.call.name}</span>
                  <input name="name" autoComplete="given-name" maxLength={80} required className="input !py-3 !text-base" />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-ink/85">{SITE.call.phone}</span>
                  <input
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={30}
                    required
                    className="input !py-3 !text-base"
                  />
                </label>
              </div>

              {!note && (
                <label className="mt-3 block">
                  <span className="mb-1.5 block text-sm font-semibold text-ink/85">
                    {SITE.call.said} <span className="font-normal text-ink/60">{SITE.call.saidHint}</span>
                  </span>
                  <input name="said" maxLength={200} autoComplete="off" className="input !py-3 !text-base" />
                </label>
              )}

              <div className="mt-4 grid grid-cols-2 gap-2.5" role="group" aria-label={SITE.call.title}>
                {(["call", "text"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    className="opt !min-h-[3.1rem] justify-center"
                    aria-pressed={prefer === k}
                    onClick={() => setPrefer(k)}
                  >
                    {SITE.call.prefer[k]}
                  </button>
                ))}
              </div>

              <div className="mt-4" role="group" aria-labelledby="best-time">
                <p id="best-time" className="mb-1.5 text-sm font-semibold text-ink/85">
                  {SITE.call.timeLabel}
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {SITE.call.times.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      className="opt !min-h-[3.1rem] justify-center !px-2 !text-[0.95rem]"
                      aria-pressed={time === t.key}
                      onClick={() => setTime(time === t.key ? "" : t.key)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* bots fill every field; people never see this one */}
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

              {error && (
                <p role="alert" className="mt-4 rounded-xl border border-err/40 bg-err/10 px-4 py-3 text-sm font-medium text-err">
                  {error}
                </p>
              )}

              <button type="submit" disabled={busy} className="btn btn-primary btn-big mt-6 w-full justify-center disabled:opacity-60 sm:w-auto">
                {busy ? SITE.call.sending : SITE.call.submit} {!busy && <span aria-hidden>→</span>}
              </button>
              <p className="mt-3 text-sm text-ink/75">
                {SITE.call.who} {SITE.call.fine}
              </p>
              {CALL.priceLine && <p className="mt-1 text-sm text-sub">{CALL.priceLine}</p>}
              {CALL.phone && (
                <p className="mt-3 text-sm text-sub">
                  {SITE.call.direct}{" "}
                  <a href={`sms:${TEL}`} className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4">
                    Text
                  </a>{" "}
                  or{" "}
                  <a href={`tel:${TEL}`} className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4">
                    call {CALL.phone}
                  </a>
                </p>
              )}

              {CALL.caller.name && (
                <div className="mt-6 flex items-center gap-3">
                  {CALL.caller.photoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={CALL.caller.photoUrl} alt="" width={48} height={48} className="h-12 w-12 rounded-full object-cover" />
                  )}
                  <p className="text-sm font-semibold text-ink">{CALL.caller.name}</p>
                </div>
              )}

              <div className="mt-7 border-t border-ink/15 pt-5">
                <p className="eyebrow">{SITE.call.stepsTitle}</p>
                <ol className="mt-3 space-y-2">
                  {SITE.call.steps.map((s, i) => (
                    <li key={s} className="flex gap-3 text-[0.98rem] text-ink/80">
                      <span className="font-display font-extrabold text-accent">{i + 1}</span>
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
            </form>
          )}

          {step === "sent" && (
            <div key="sent" className="mess-panel">
              <h2 ref={headRef} tabIndex={-1} className={`${h2} text-[clamp(2.6rem,11vw,5rem)] leading-[0.95]`}>
                {SITE.sent.title(firstName)}
              </h2>
              <p className="mt-4 text-xl text-ink/85">{SITE.sent.line(prefer)}</p>
              {CALL.bookingUrl && (
                <a href={CALL.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-big mt-6">
                  {SITE.sent.book} <span aria-hidden>→</span>
                </a>
              )}
              {moveCard ? (
                <>
                  <p className="mb-5 mt-9 font-medium text-ink/80">{SITE.sent.keep}</p>
                  {moveCard}
                </>
              ) : (
                <button
                  type="button"
                  onClick={reset}
                  className="mt-8 block font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 transition hover:text-accent"
                >
                  {SITE.sent.noMove}
                </button>
              )}
              {start === "pile" && (
                <a
                  href="#how"
                  className="mt-8 inline-block font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 transition hover:text-accent"
                >
                  {SITE.sent.more} <span aria-hidden>↓</span>
                </a>
              )}
            </div>
          )}
        </div>

        {/* where the rocket assembles: beside the panel on wide screens, under it on phones */}
        <div
          ref={padRef}
          aria-hidden
          className={`pointer-events-none w-full shrink-0 ${
            rocketStep ? "mt-4 h-64" : "h-0"
          } lg:absolute lg:inset-y-[7%] lg:right-6 lg:mt-0 lg:h-auto lg:w-[34%]`}
        />
      </div>
    </section>
  );
}
