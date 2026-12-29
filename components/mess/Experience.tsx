"use client";

// The front door. The visitor lands in the middle of their own mess, taps the
// line that sounds like them, answers one or two quick questions, and gets the
// problem named plus one move they can make this week. Then: a call (or a
// text) in three fields. Anyone whose mess isn't on a note can say it in
// their own words instead.
//
// The same stage has a second door (/first) for someone who's good at
// something and isn't paid for it yet: their own notes, a first move from the
// board, and a text when the do-it-yourself plan opens instead of a call.
//
// Everything they read and tap is ordinary DOM. The 3D paper storm behind it
// (./field) is loaded on its own and is decoration: without WebGL, or with
// reduced motion on, the flow works exactly the same.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PART_NAME, findPiece, piecesOf, planFor } from "@/lib/board";
import type { Caller, KitOffer } from "@/lib/settings";
import { SITE, findFirstNote, findNote, getMove, type Note, type Trade } from "@/lib/site";
import { boardTicks, currentTag, engaged, rememberTag, track, type DoorKey } from "@/lib/track";
import type { FieldApi, FieldMode } from "./field";

type Step = "pile" | "ask" | "trade" | "move" | "call" | "sent";
type FirstNote = (typeof SITE.first.notes)[number];
type Want = "kit" | "talk";

const NO_CALLER: Caller = { name: "", photoUrl: "", phone: "", bookingUrl: "" };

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

export function Experience({
  nav,
  start = "pile",
  door = "main",
  caller = NO_CALLER,
  offer,
  initialNote = "",
  tag = "",
}: {
  nav?: React.ReactNode;
  start?: "pile" | "call" | "kit"; // "kit": straight to the plan (its price, or the "text me when it opens" form)
  door?: "main" | "first";
  caller?: Caller; // who reaches out: set in Mission Control
  offer?: KitOffer; // the plan on your own: open with a price, or not yet
  initialNote?: string; // a link like /?note=a1 opens with that note already picked
  tag?: string; // the ?from= tag on the link, kept with the request
}) {
  const starter = door === "first";
  const doorKey: DoorKey = start === "kit" ? "kit" : starter ? "first" : "main";
  const linked = start === "pile" ? (starter ? null : (findNote(initialNote) ?? null)) : null;
  const linkedFirst = start === "pile" && starter ? (findFirstNote(initialNote) ?? null) : null;
  const entry: Step = start !== "pile" ? "call" : linkedFirst ? "trade" : linked ? (linked.answer ? "trade" : "ask") : "pile";
  const [step, setStep] = useState<Step>(entry);
  const [note, setNote] = useState<Note | null>(linked);
  const [first, setFirst] = useState<FirstNote | null>(linkedFirst);
  // the form asks for a call, or (kit) takes a number for the day the plan opens
  const [kit, setKit] = useState(start === "kit");
  const [want, setWant] = useState<Want>("kit");
  // the four-piece check: what they say is already true
  const [have, setHave] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [answer, setAnswer] = useState(linked?.answer ?? "");
  const [trade, setTrade] = useState<Trade | null>(null);
  const [prefer, setPrefer] = useState<"call" | "text">("text");
  const [time, setTime] = useState("");
  const [firstName, setFirstName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const padRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const fieldRef = useRef<FieldApi | null>(null);
  const stepRef = useRef<Step>(entry);
  const moved = useRef(false);
  const tel = caller.phone.replace(/[^\d+]/g, "");
  const buying = kit && !!offer?.open; // the plan is for sale: a price and a button, not a form

  const problem = note ? SITE.problems[note.problem] : null;
  const firstPiece = first && first.piece !== "check" ? findPiece(first.piece) : undefined;
  const move = starter
    ? first && trade
      ? (firstPiece?.move(trade) ?? SITE.first.checkMove)
      : null
    : note && answer && trade
      ? getMove(note, answer, trade)
      : null;
  // a note that already says its answer skips the question
  const path: Step[] = starter || note?.answer ? ["trade", "move"] : ["ask", "trade", "move"];
  // what comes after a starter's first move: the next three pieces, in order
  const after =
    starter && first && trade
      ? planFor(
          { door: "starting", trade: trade.key, loud: "what", loudest: "WORK", have: [...(firstPiece ? [firstPiece.key] : []), ...(first.piece === "list" ? ["yes"] : [])] },
          3,
        )
      : [];
  const part = note?.problem ?? null;
  const partPieces = part ? piecesOf(part) : [];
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

  // Which link brought them in, and that they landed at all.
  useEffect(() => {
    rememberTag(tag);
    track("land", doorKey);
    if (linked || linkedFirst) {
      track("tap", doorKey);
      engaged();
    }
    // once, on arrival
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Each step: move the scene, and move focus to the new heading.
  useEffect(() => {
    if (step === "move") track("move", doorKey);
    else if (step === "call") track("form", doorKey);
    else if (step === "sent") track("sent", doorKey);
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
  }, [step, measurePad, doorKey]);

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
    track("tap", doorKey);
    engaged();
    setNote(n);
    setAnswer(n.answer ?? "");
    go(n.answer ? "trade" : "ask");
  }

  function pickFirst(n: FirstNote, el: Element) {
    burstAt(el);
    track("tap", doorKey);
    engaged();
    setFirst(n);
    go("trade");
  }

  function reset() {
    setNote(null);
    setFirst(null);
    setAnswer("");
    setTrade(null);
    setHave([]);
    setChecked(false);
    setKit(start === "kit");
    go("pile");
  }

  function back() {
    if (step === "ask") reset();
    else if (step === "trade" && (starter || note?.answer)) reset();
    else if (step === "trade") go("ask");
    else if (step === "move") go("trade");
    else if (step === "call") go(move ? "move" : "pile");
  }

  function toForm(asKit: boolean) {
    setKit(asKit);
    engaged();
    go("call");
  }

  function toggleHave(key: string) {
    setChecked(true);
    setHave((cur) => (cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]));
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
    // anything they ticked on the board further down the page comes along
    const board = checked ? null : boardTicks();
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          prefer: kit ? "text" : prefer,
          time: kit ? "" : time,
          note: note?.id ?? "",
          answer,
          trade: trade?.key ?? board?.trade ?? "",
          said: String(fd.get("said") ?? ""),
          source: start === "kit" ? "kit" : starter ? "first" : start === "call" ? "start" : "home",
          door,
          first: first?.id ?? "",
          have: checked ? have : (board?.have ?? undefined),
          want: kit ? want : "",
          tag: currentTag(),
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
      <p className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.22em] opacity-70">
        {starter ? SITE.first.eyebrow : SITE.move.eyebrow}
      </p>
      <p className="mt-2 font-display text-[clamp(1.6rem,6.4vw,2.3rem)] font-extrabold leading-[1.05] tracking-tight">
        {move.title}
      </p>
      <p className="mt-3 text-[1.02rem] leading-relaxed">{move.body}</p>
    </div>
  );

  const h2 = "font-display font-extrabold tracking-tight text-ink outline-none";

  return (
    <section
      id="top"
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
              <p className="font-display text-xl font-bold text-ink/85 sm:text-2xl">{starter ? SITE.first.lead : SITE.hero.lead}</p>
              <h1
                ref={headRef}
                tabIndex={-1}
                className={`${h2} mt-1 text-[clamp(2.6rem,11vw,5.6rem)] leading-[0.95]`}
              >
                {(starter ? SITE.first : SITE.hero).question.before}
                <span className="mess-word">
                  {(starter ? SITE.first : SITE.hero).question.mark}
                  <Scribble />
                </span>
                {(starter ? SITE.first : SITE.hero).question.after}
              </h1>
              <p className="mt-4 flex items-center gap-2 text-base font-semibold text-ink/85 sm:mt-5 sm:text-lg">
                <span className="animate-nudge text-accent" aria-hidden>
                  ↓
                </span>
                {starter ? SITE.first.hint : SITE.hero.hint}
              </p>
              </div>
              <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4">
                {starter
                  ? SITE.first.notes.map((n, i) => (
                      <li key={n.id} className={i === SITE.first.notes.length - 1 && SITE.first.notes.length % 2 ? "col-span-2 sm:col-span-1" : undefined}>
                        <button
                          type="button"
                          className="scrap"
                          style={{ "--r": `${TILT[i % TILT.length]}deg`, "--i": i, "--d": DEPTH[i % DEPTH.length] } as React.CSSProperties}
                          onClick={(e) => pickFirst(n, e.currentTarget)}
                        >
                          {n.text}
                        </button>
                      </li>
                    ))
                  : SITE.notes.map((n, i) => (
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
                {/* the last scrap is blank: their mess, in their own words */}
                <li className="col-span-2 sm:col-span-3">
                  <button type="button" className="scrap-ghost" onClick={() => toForm(starter)}>
                    <span className="text-ink/70">{SITE.hero.skip}</span>
                    <span className="font-bold text-ink">
                      {SITE.hero.skipCta} <span aria-hidden>→</span>
                    </span>
                  </button>
                </li>
              </ul>
              <div className="mess-shade mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-ink/20 pt-4">
                <p className="text-[0.95rem] leading-snug text-ink/80">{starter ? SITE.first.what : SITE.hero.what}</p>
                <a
                  href="#how"
                  className="whitespace-nowrap text-[0.95rem] font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 transition hover:text-accent"
                >
                  {SITE.hero.more} <span aria-hidden>↓</span>
                </a>
              </div>
              {/* the other door, kept quiet: each page is for one kind of reader */}
              {(starter || SITE.first.open) && (
              <p className="mess-shade mt-3 text-[0.95rem] text-ink/75">
                {starter ? SITE.first.home.text : SITE.hero.first.text}{" "}
                <Link
                  href={starter ? "/" : "/first"}
                  className="whitespace-nowrap font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 transition hover:text-accent"
                >
                  {starter ? SITE.first.home.cta : SITE.hero.first.cta} <span aria-hidden>→</span>
                </Link>
              </p>
              )}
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

          {step === "move" && move && starter && first && (
            <div key="move" className="mess-panel">
              {topBar}
              <h2 ref={headRef} tabIndex={-1} className={`${h2} text-[clamp(1.9rem,7.6vw,3rem)] leading-[1.02]`}>
                {SITE.first.verdict[first.piece].before}
                <span className="mess-word">
                  {SITE.first.verdict[first.piece].mark}
                  <Scribble />
                </span>
                {SITE.first.verdict[first.piece].after}
              </h2>
              <p className="mb-7 mt-3 max-w-md text-[1.05rem] leading-snug text-ink/80">{first.line}</p>
              {moveCard}
              {firstPiece?.first && <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/75">{firstPiece.first}</p>}
              {after.length > 0 && (
                <div className="mt-8 max-w-md">
                  <p className="eyebrow">{SITE.first.plan}</p>
                  <ol className="mt-3 space-y-2">
                    {after.map((w) => (
                      <li key={w.piece.key} className="flex gap-3 text-[1rem] leading-snug text-ink/85">
                        <span className="font-display font-extrabold text-accent">{w.week + 1}</span>
                        <span>
                          <span className="font-semibold text-ink">{w.piece.name}.</span> {w.piece.done}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              <p className="mt-8 max-w-md text-[1.02rem] leading-snug text-ink">{SITE.first.next}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
                {offer?.open ? (
                  <>
                    <Link href="/kit" className="btn btn-primary btn-big">
                      {SITE.first.ctaOpen} <span aria-hidden>→</span>
                    </Link>
                    <p className="text-sm font-medium text-ink/75">{SITE.first.ctaOpenNote(offer.price)}</p>
                  </>
                ) : (
                  <>
                    <button type="button" className="btn btn-primary btn-big" onClick={() => toForm(true)}>
                      {SITE.first.cta} <span aria-hidden>→</span>
                    </button>
                    <p className="text-sm font-medium text-ink/75">{SITE.first.ctaNote}</p>
                  </>
                )}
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
                <button type="button" className="btn btn-primary btn-big" onClick={() => toForm(false)}>
                  {SITE.move.cta} <span aria-hidden>→</span>
                </button>
                <p className="text-sm font-medium text-ink/75">{SITE.move.ctaNote}</p>
              </div>

              {/* the gap, for the part they tapped: a list they tick, never a score */}
              {part && (
                <div className="mt-9 border-t border-ink/15 pt-6">
                  <p className="font-display text-[1.35rem] font-bold leading-tight text-ink">{SITE.check.title(PART_NAME[part].toLowerCase())}</p>
                  <p className="mt-1 text-sm font-medium text-ink/75">{SITE.check.hint}</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {partPieces.map((p) => (
                      <button key={p.key} type="button" className="pick" aria-pressed={have.includes(p.key)} onClick={() => toggleHave(p.key)}>
                        {p.have}
                      </button>
                    ))}
                  </div>
                  {checked && (
                    <p className="mt-4 text-[1rem] leading-snug text-ink" aria-live="polite">
                      {have.length === partPieces.length ? (
                        SITE.check.all
                      ) : (
                        <>
                          <span className="font-bold">{SITE.check.some(have.length)}</span> Not yet:{" "}
                          {partPieces
                            .filter((p) => !have.includes(p.key))
                            .map((p) => p.name)
                            .join(" · ")}
                          . <span className="text-ink/75">{SITE.check.plan}</span>
                        </>
                      )}
                    </p>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={reset}
                className="mt-6 text-sm font-semibold text-sub underline decoration-line decoration-2 underline-offset-4 transition hover:text-ink"
              >
                {SITE.move.again}
              </button>
            </div>
          )}

          {step === "call" && buying && offer && (
            <div key="buy" className="mess-panel">
              {start === "pile" && topBar}
              <h2 ref={headRef} tabIndex={-1} className={`${h2} text-[clamp(2.2rem,9vw,4rem)] leading-[0.98]`}>
                {SITE.kit.title}
              </h2>
              <p className="mt-3 max-w-xl text-lg text-ink/80">{SITE.kit.open.sub}</p>
              <a href={offer.payUrl} className="btn btn-primary btn-big mt-7 w-full justify-center sm:w-auto" onClick={() => track("sent", doorKey)}>
                {SITE.kit.open.buy(offer.price)} <span aria-hidden>→</span>
              </a>
              <p className="mt-3 text-[0.98rem] font-medium text-ink/85">{SITE.kit.open.once}</p>
              {offer.refundDays > 0 && <p className="mt-1 text-[0.98rem] text-ink/80">{SITE.kit.open.refund(offer.refundDays)}</p>}
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink/70">{SITE.kit.open.after}</p>
              <p className="mt-6 text-[0.95rem] text-ink/75">
                {SITE.kit.open.talk}{" "}
                <Link href="/start" className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 transition hover:text-accent">
                  {SITE.kit.open.talkCta} <span aria-hidden>→</span>
                </Link>
              </p>
            </div>
          )}

          {step === "call" && !buying && (
            <form key="call" className="mess-panel" onSubmit={submit} noValidate>
              {start === "pile" && topBar}
              <h2 ref={headRef} tabIndex={-1} className={`${h2} text-[clamp(2.2rem,9vw,4rem)] leading-[0.98]`}>
                {kit ? SITE.kit.title : SITE.call.title}
              </h2>
              <p className="mt-3 text-lg text-ink/80">{kit ? SITE.kit.sub : SITE.call.sub}</p>

              {caller.name && (
                <div className="mt-5 flex items-center gap-3">
                  {caller.photoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={caller.photoUrl} alt="" width={52} height={52} className="h-[3.25rem] w-[3.25rem] rounded-full border-2 border-ink/30 object-cover" />
                  )}
                  <p className="text-[0.98rem] font-semibold leading-snug text-ink">{SITE.call.whoNamed(caller.name)}</p>
                </div>
              )}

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

              {!note && !first && (
                <label className="mt-3 block">
                  <span className="mb-1.5 block text-sm font-semibold text-ink/85">
                    {SITE.call.said} <span className="font-normal text-ink/60">{SITE.call.saidHint}</span>
                  </span>
                  <input name="said" maxLength={200} autoComplete="off" className="input !py-3 !text-base" />
                </label>
              )}

              {kit ? (
                <div className="mt-4 grid grid-cols-2 gap-2.5" role="group" aria-label={SITE.kit.title}>
                  {(["kit", "talk"] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      className="opt !min-h-[3.1rem] justify-center !px-3 !text-[0.95rem]"
                      aria-pressed={want === k}
                      onClick={() => setWant(k)}
                    >
                      {SITE.kit.want[k]}
                    </button>
                  ))}
                </div>
              ) : (
              <>
              <div className="mt-4 grid grid-cols-2 gap-2.5" role="group" aria-label={SITE.call.title}>
                {(["text", "call"] as const).map((k) => (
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
              </>
              )}

              {/* bots fill every field; people never see this one */}
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

              {error && (
                <p role="alert" className="mt-4 rounded-xl border border-err/40 bg-err/10 px-4 py-3 text-sm font-medium text-err">
                  {error}
                </p>
              )}

              <button type="submit" disabled={busy} className="btn btn-primary btn-big mt-6 w-full justify-center disabled:opacity-60 sm:w-auto">
                {busy ? SITE.call.sending : kit ? SITE.kit.submit : SITE.call.submit} {!busy && <span aria-hidden>→</span>}
              </button>
              <p className="mt-3 text-sm text-ink/75">{kit ? SITE.kit.fine : `${caller.name ? "" : `${SITE.call.who} `}${SITE.call.fine}`}</p>
              <p className="mt-1 text-xs leading-relaxed text-ink/60">
                {SITE.call.consent}{" "}
                <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">
                  {SITE.call.privacy}
                </Link>
              </p>
              {caller.phone && (
                <p className="mt-3 text-sm text-sub">
                  {SITE.call.direct}{" "}
                  <a href={`sms:${tel}`} className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4">
                    Text
                  </a>{" "}
                  or{" "}
                  <a href={`tel:${tel}`} className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4">
                    call {caller.phone}
                  </a>
                </p>
              )}

              {!kit && (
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
              )}
            </form>
          )}

          {step === "sent" && (
            <div key="sent" className="mess-panel">
              <h2 ref={headRef} tabIndex={-1} className={`${h2} text-[clamp(2.6rem,11vw,5rem)] leading-[0.95]`}>
                {SITE.sent.title(firstName)}
              </h2>
              <p className="mt-4 text-xl text-ink/85">{kit ? (want === "talk" ? SITE.kit.sentTalk : SITE.kit.sent) : SITE.sent.line(prefer)}</p>
              {caller.bookingUrl && !kit && (
                <a href={caller.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-big mt-6">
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
