"use client";

// The front door. The visitor lands in the middle of their own mess, taps the
// line that sounds like them, answers one or two quick questions, and gets the
// problem named plus one move they can make this week. Then: a call (or a
// text) in three fields. Anyone whose mess isn't on a note can say it in
// their own words instead.
//
// One door, two kinds of reader. A switch on the pile ("I have customers" /
// "Not paid for it yet") swaps the notes; /first is the same page with the
// switch already on the second one.
//
// After the move comes level one, the part they can play before paying
// anything: why they're doing it, then four quick questions that write the
// first quarter of their business onto one page (lib/course.ts). Then the two
// roads (where it goes if nothing changes, where one move a week leads) and
// the ways to keep going. Their page is kept in this browser, and goes along
// with whatever they send.
//
// Everything they read and tap is ordinary DOM. The 3D paper storm behind it
// (./field) is loaded on its own and is decoration: without WebGL, or with
// reduced motion on, the flow works exactly the same.

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { BusinessPage } from "@/components/page/BusinessPage";
import { findPiece, type Door, type Part } from "@/lib/board";
import { DEMO, DEMO_PART, DRIVES, DRIVE_ASK, LINE_MAX, ROAD, STAKES, cleanLine, draftLine, findDrive, readSaved, type Answer, type Profile } from "@/lib/course";
import { Building, DigTicket, Door as DoorArt, PlanPeek } from "./DigArt";
import { DIG_ASK, DIG_COPY, SOURCES, STALLS, TRIED, buildActionPlan, readDig } from "@/lib/action-plan";
import type { Caller, KitOffer } from "@/lib/settings";
import { SITE, findFirstNote, findNote, findTrade, getMove, type Note, type Trade } from "@/lib/site";
import { boardTicks, currentTag, engaged, rememberTag, track, type DoorKey } from "@/lib/track";
import type { FieldApi, FieldMode } from "./field";

type Step = "pile" | "ask" | "trade" | "move" | "dig" | "ready" | "page" | "offer" | "call" | "sent";
type FirstNote = (typeof SITE.first.notes)[number];
// what the form is for: a call · a text when the plan opens · keeping their page
type Ask = "call" | "kit" | "save";
type Want = "kit" | "talk";

// Their page, kept in this browser so a visit can be picked up later.
const PAGE_KEY = "ml:page";
const noStore = () => () => {};
const readStore = () => {
  try {
    return window.localStorage.getItem(PAGE_KEY) ?? "";
  } catch {
    return "";
  }
};

const NO_CALLER: Caller = { name: "", photoUrl: "", phone: "", bookingUrl: "" };

const DIG_KEYS = ["source", "stall", "tried"] as const;
const DOOR_KEYS = ["know", "person", "online"] as const;
const DOOR_SHORT: Record<string, string> = { know: "People who know me", person: "In person", online: "Online", unsure: "Not sure yet" };
const DIG_TILT = [-1.6, 1.2, 0.8, -1.1, 1.7, -0.7];

const MODE: Record<Step, FieldMode> = {
  pile: "storm",
  ask: "flow",
  trade: "flow",
  move: "rocket",
  dig: "flow",
  ready: "rocket",
  page: "rocket",
  offer: "rocket",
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
  const linked = start === "pile" ? (findNote(initialNote) ?? null) : null;
  const linkedFirst = start === "pile" && !linked ? (findFirstNote(initialNote) ?? null) : null;
  // which reader this is: the switch on the pile, or the note a link opened on
  const [starter, setStarter] = useState(linkedFirst ? true : linked ? false : door === "first");
  const doorKey: DoorKey = start === "kit" ? "kit" : starter ? "first" : "main";
  const doorName: Door = starter ? "starting" : "running";
  const entry: Step = start !== "pile" ? "call" : linkedFirst ? "trade" : linked ? (linked.answer ? "trade" : "ask") : "pile";
  const [step, setStep] = useState<Step>(entry);
  const [note, setNote] = useState<Note | null>(linked);
  const [first, setFirst] = useState<FirstNote | null>(linkedFirst);
  // the form asks for a call, or (kit) takes a number for the day the plan opens
  const [ask, setAsk] = useState<Ask>(start === "kit" ? "kit" : "call");
  const kit = ask !== "call";
  const [want, setWant] = useState<Want>("kit");
  const [answer, setAnswer] = useState(linked?.answer ?? "");
  const [trade, setTrade] = useState<Trade | null>(null);
  // level one: why they're doing it, then the first four lines of their page
  const [drive, setDrive] = useState("");
  const [profile, setProfile] = useState<Profile>({});
  const [q, setQ] = useState(0); // 0 asks why; 1 to 4 are the lessons of the first part
  const [typed, setTyped] = useState("");
  // the dig: where customers come from, where it stalls, what they tried
  const [dig, setDig] = useState<{ source?: string; stall?: string; tried?: string }>({});
  const [digQ, setDigQ] = useState(0);
  const [peek, setPeek] = useState<string | null>(null); // the note being pointed at, written onto the first screen's sheet
  const [building, setBuilding] = useState(false); // the plan being written, just before it shows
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
  const buying = ask === "kit" && !!offer?.open; // the plan is for sale: a price and a button, not a form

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
  // the part of the business their note is about
  const part: Part | null = note?.problem ?? firstPiece?.part ?? (first ? "WORK" : null);
  // the dig, for this door and problem
  const digPart: Part | null = starter ? (first ? "WORK" : null) : (note?.problem ?? null);
  const digAsk = DIG_ASK[starter ? "starting" : "running"];
  const digOptions =
    DIG_KEYS[digQ] === "source"
      ? (Object.keys(SOURCES) as (keyof typeof SOURCES)[]).map((k) => ({ key: k as string, label: SOURCES[k].label, sub: SOURCES[k].sub as string | undefined }))
      : DIG_KEYS[digQ] === "stall"
        ? (digPart ? STALLS[digPart] : [])
        : TRIED.map((t) => ({ key: t.key, label: t.label, sub: undefined as string | undefined }));
  const digKeys = { door: starter ? "starting" : "running", note: (starter ? first?.id : note?.id) ?? "", answer, trade: trade?.key ?? "", ...dig };
  const actionPlan = useMemo(() => {
    const d = readDig(digKeys);
    return d ? buildActionPlan(d) : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [starter, first?.id, note?.id, answer, trade?.key, dig.source, dig.stall, dig.tried]);
  // what's written on the ticket so far
  const ticket = [
    { label: "Your door", value: dig.source ? DOOR_SHORT[dig.source] ?? "" : "" },
    { label: "Stuck at", value: (digPart && STALLS[digPart].find((o) => o.key === dig.stall)?.label) || "" },
    { label: "Tried", value: TRIED.find((t) => t.key === dig.tried)?.label ?? "" },
  ];
  const lesson = q > 0 ? DEMO[q - 1] : null;
  const choices = lesson && trade ? (lesson.choices?.(doorName, trade) ?? []) : [];
  const why = findDrive(drive);
  const pageDone = !!drive && DEMO.every((l) => profile[l.key]);

  // The scene for a step. On a phone the page and the offer are the picture, so the rocket steps aside.
  const modeFor = useCallback(
    (s: Step): FieldMode => ((s === "page" || s === "offer") && !window.matchMedia("(min-width: 1024px)").matches ? "flow" : MODE[s]),
    [],
  );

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
        api.setMode(modeFor(stepRef.current));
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
  }, [measurePad, modeFor]);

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
    else if (step === "dig") track("dig", doorKey);
    else if (step === "ready") track("plan", doorKey);
    else if (step === "page") track("page", doorKey);
    else if (step === "offer") track("offer", doorKey);
    else if (step === "call") track("form", doorKey);
    else if (step === "sent") track("sent", doorKey);
    stepRef.current = step;
    measurePad();
    fieldRef.current?.setMode(modeFor(step));
    if (!moved.current) return; // leave focus alone on first load
    headRef.current?.focus({ preventScroll: true });
    const stage = stageRef.current;
    if (stage && stage.getBoundingClientRect().top < -8) {
      stage.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    }
  }, [step, q, measurePad, modeFor, doorKey]);

  // Keep their page in this browser, so another visit can pick it up.
  useEffect(() => {
    if (!trade || (!drive && Object.keys(profile).length === 0)) return;
    try {
      window.localStorage.setItem(
        PAGE_KEY,
        JSON.stringify({ door: starter ? "first" : "main", note: note?.id ?? "", first: first?.id ?? "", answer, trade: trade.key, drive, profile }),
      );
    } catch {}
  }, [starter, note, first, answer, trade, drive, profile]);

  // …and what an earlier visit left here, read the same careful way the server reads it.
  const stored = useSyncExternalStore(noStore, readStore, () => "");
  const kept = useMemo(() => {
    try {
      const j = JSON.parse(stored || "null") as Record<string, unknown> | null;
      const t = j ? findTrade(String(j.trade ?? "")) : undefined;
      if (!j || !t) return null;
      const wasStarter = j.door === "first";
      const saved = readSaved(j, wasStarter ? "starting" : "running", t, DEMO);
      if (!saved.drive && Object.keys(saved.profile).length === 0) return null;
      return {
        starter: wasStarter,
        trade: t,
        note: findNote(String(j.note ?? "")) ?? null,
        first: findFirstNote(String(j.first ?? "")) ?? null,
        answer: String(j.answer ?? ""),
        drive: saved.drive ?? "",
        profile: saved.profile,
      };
    } catch {
      return null;
    }
  }, [stored]);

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
    setDig({});
    burstAt(el);
    track("tap", doorKey);
    engaged();
    setNote(n);
    setFirst(null);
    setAnswer(n.answer ?? "");
    go(n.answer ? "trade" : "ask");
  }

  function pickFirst(n: FirstNote, el: Element) {
    setDig({});
    burstAt(el);
    track("tap", doorKey);
    engaged();
    setFirst(n);
    setNote(null);
    setAnswer("");
    go("trade");
  }

  // The other reader: nothing picked for the first one carries over.
  function chooseDoor(first: boolean) {
    setDig({});
    if (first === starter) return;
    setStarter(first);
    setNote(null);
    setFirst(null);
    setAnswer("");
  }

  // A different kind of work: the lines written for the last one don't fit it.
  function chooseTrade(t: Trade) {
    setDig({});
    if (trade && trade.key !== t.key) {
      setProfile({});
      setQ(0);
      setTyped("");
    }
    setTrade(t);
    go("move");
  }

  function reset() {
    setNote(null);
    setFirst(null);
    setAnswer("");
    setTrade(null);
    setDrive("");
    setProfile({});
    setQ(0);
    setTyped("");
    setAsk(start === "kit" ? "kit" : "call");
    go("pile");
  }

  // Open one question of level one. The last one starts from a line drafted
  // out of the first three answers.
  function openQ(n: number, p: Profile = profile, t: Trade | null = trade, d: Door = doorName) {
    const l = n > 0 ? DEMO[n - 1] : null;
    setTyped(l?.kind === "line" && t ? (p[l.key]?.t ?? draftLine(p, d, t)) : "");
    setQ(n);
    moved.current = true;
  }

  function startDig() {
    setDigQ(0);
    setError("");
    go("dig");
  }

  // One dig answer. After the third, the plan is ready.
  function pickDig(key: string, el: Element) {
    burstAt(el);
    engaged();
    setDig((d) => ({ ...d, [DIG_KEYS[digQ]]: key }));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const at = digQ;
    // let the door swing or the stamp land before the next one arrives
    window.setTimeout(
      () => {
        if (at < 2) {
          setDigQ(at + 1);
          moved.current = true;
        } else {
          setBuilding(!still);
          go("ready");
          if (!still) window.setTimeout(() => setBuilding(false), 2100);
        }
      },
      still ? 0 : 520,
    );
  }

  function pickDrive(key: string, el: Element) {
    burstAt(el);
    engaged();
    setDrive(key);
    openQ(1);
  }

  // One answer, written onto the page. Then the next question.
  function write(key: string, a: Answer, el?: Element) {
    if (el) burstAt(el);
    const next = { ...profile, [key]: a };
    setProfile(next);
    if (q < DEMO.length) openQ(q + 1, next);
    else go("offer");
  }

  // Pick up the page an earlier visit left in this browser.
  function resume() {
    if (!kept) return;
    engaged();
    setStarter(kept.starter);
    setNote(kept.note);
    setFirst(kept.first);
    setAnswer(kept.answer);
    setTrade(kept.trade);
    setDrive(kept.drive);
    setProfile(kept.profile);
    const at = DEMO.findIndex((l) => !kept.profile[l.key]);
    if (kept.drive && at === -1) return go("offer");
    openQ(kept.drive ? at + 1 : 0, kept.profile, kept.trade, kept.starter ? "starting" : "running");
    go("page");
  }

  function back() {
    if (step === "ask") reset();
    else if (step === "trade" && (starter || note?.answer)) reset();
    else if (step === "trade") go("ask");
    else if (step === "move") go("trade");
    else if (step === "dig") {
      if (digQ > 0) setDigQ(digQ - 1);
      else go("move");
    } else if (step === "ready") {
      setError("");
      go("dig");
    }
    else if (step === "page") {
      if (q > 0) openQ(q - 1);
      else go(actionPlan ? "ready" : "move");
    } else if (step === "offer") go("page");
    else if (step === "call") go(pageDone ? "offer" : move ? "move" : "pile");
  }

  function toForm(kind: Ask) {
    setAsk(kind);
    engaged();
    go("call");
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

  // "Send me my plan": the answers go up as keys, the plan comes back as a private link.
  async function sendPlan(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();
    if (!name) return setError(DIG_COPY.errors.name);
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError(DIG_COPY.errors.email);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          want: "plan",
          name,
          email,
          phone: String(fd.get("phone") ?? ""),
          note: note?.id ?? "",
          first: first?.id ?? "",
          answer,
          trade: trade?.key ?? "",
          door: starter ? "first" : "main",
          source: starter ? "first" : "home",
          dig: digKeys,
          tag: currentTag(),
          website: String(fd.get("website") ?? ""),
        }),
      });
      const json = (await res.json().catch(() => null)) as { error?: string; plan?: string } | null;
      if (!res.ok || !json?.plan) throw new Error(json?.error || DIG_COPY.errors.down);
      track("sent", doorKey);
      window.location.assign(json.plan);
    } catch (err) {
      setError(err instanceof Error ? err.message : DIG_COPY.errors.down);
      setBusy(false);
    }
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
    // anything they ticked on the walk-around board comes along
    const board = boardTicks();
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
          door: starter ? "first" : "main",
          first: first?.id ?? "",
          have: board?.have ?? undefined,
          want: ask === "save" ? "save" : kit ? want : "",
          // level one: why, and the lines of their page so far
          page: drive || Object.keys(profile).length > 0 ? { drive, profile } : undefined,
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
  const quiet = "font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 transition hover:text-accent";
  const verdict = starter ? (first ? SITE.first.verdict[first.piece] : null) : (problem?.verdict ?? null);

  function startPage() {
    engaged();
    const at = DEMO.findIndex((l) => !profile[l.key]);
    openQ(!drive ? 0 : at === -1 ? DEMO.length : at + 1);
    go("page");
  }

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
        {step === "pile" && <PlanPeek said={peek} copy={SITE.hero.peek} className="peek-float hidden xl:block" />}
        <div className={`mess-read w-full max-w-[40rem] ${step === "page" ? "xl:max-w-[51rem]" : ""}`}>
          {step === "pile" && (
            <div key="pile" className="mess-panel">
              <div className="mess-shade">
                <p className="font-display text-xl font-bold text-ink/85 sm:text-2xl">{starter ? SITE.first.lead : SITE.hero.lead}</p>
                <h1 ref={headRef} tabIndex={-1} className={`${h2} mt-1 text-[clamp(2.6rem,11vw,5.6rem)] leading-[0.95]`}>
                  {(starter ? SITE.first : SITE.hero).question.before}
                  <span className="mess-word">
                    {(starter ? SITE.first : SITE.hero).question.mark}
                    <Scribble />
                  </span>
                  {(starter ? SITE.first : SITE.hero).question.after}
                </h1>
                {/* one door, two kinds of reader */}
                {SITE.first.open && (
                  <div className="who mt-4" role="group" aria-label={SITE.who.label}>
                    <button type="button" aria-pressed={!starter} onClick={() => chooseDoor(false)}>
                      {SITE.who.running}
                    </button>
                    <button type="button" aria-pressed={starter} onClick={() => chooseDoor(true)}>
                      {SITE.who.starting}
                    </button>
                  </div>
                )}
                <p className="mt-3 flex items-center gap-2 text-base font-semibold text-ink/85 sm:mt-4 sm:text-lg">
                  <span className="animate-nudge text-accent" aria-hidden>
                    ↓
                  </span>
                  {SITE.hero.promise}
                </p>
              </div>
              {/* a page they started on an earlier visit */}
              {kept && (
                <p className="mess-shade mt-3 text-[0.98rem] text-ink/85">
                  {SITE.page.kept(kept.trade.label)}{" "}
                  <button type="button" onClick={resume} className={quiet}>
                    {SITE.page.keptCta} <span aria-hidden>→</span>
                  </button>
                </p>
              )}
              <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4">
                {starter
                  ? SITE.first.notes.map((n, i) => (
                      <li key={n.id} className={i === SITE.first.notes.length - 1 && SITE.first.notes.length % 2 ? "col-span-2 sm:col-span-1" : undefined}>
                        <button
                          type="button"
                          className="scrap"
                          style={{ "--r": `${DIG_TILT[i % DIG_TILT.length]}deg`, "--i": i, "--d": DEPTH[i % DEPTH.length] } as React.CSSProperties}
                          onClick={(e) => pickFirst(n, e.currentTarget)}
                          onPointerEnter={() => setPeek(n.text)}
                          onPointerLeave={() => setPeek(null)}
                          onFocus={() => setPeek(n.text)}
                          onBlur={() => setPeek(null)}
                        >
                          {n.text}
                        </button>
                      </li>
                    ))
                  : SITE.notes.map((n, i) => (
                      <li key={n.id} className={i === SITE.notes.length - 1 && SITE.notes.length % 2 ? "col-span-2 sm:col-span-1" : undefined}>
                        <button
                          type="button"
                          className="scrap"
                          style={{ "--r": `${TILT[i % TILT.length]}deg`, "--i": i, "--d": DEPTH[i % DEPTH.length] } as React.CSSProperties}
                          onClick={(e) => pick(n, e.currentTarget)}
                          onPointerEnter={() => setPeek(n.text)}
                          onPointerLeave={() => setPeek(null)}
                          onFocus={() => setPeek(n.text)}
                          onBlur={() => setPeek(null)}
                        >
                          {n.text}
                        </button>
                      </li>
                    ))}
                {/* the last scrap is blank: their mess, in their own words */}
                <li className="col-span-2 sm:col-span-3">
                  <button type="button" className="scrap-ghost" onClick={() => toForm(starter ? "kit" : "call")}>
                    <span className="text-ink/70">{SITE.hero.skip}</span>
                    <span className="font-bold text-ink">
                      {SITE.hero.skipCta} <span aria-hidden>→</span>
                    </span>
                  </button>
                </li>
              </ul>
              {/* what they leave with (beside the pile on a wide screen: see below) */}
              <PlanPeek said={peek} copy={SITE.hero.peek} className="mt-7 xl:hidden" />
              <div className="mess-shade mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-ink/20 pt-4">
                <p className="text-[0.95rem] leading-snug text-ink/80">{starter ? SITE.first.what : SITE.hero.what}</p>
                <a href="#how" className={`whitespace-nowrap text-[0.95rem] ${quiet}`}>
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
                    onClick={() => chooseTrade(t)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === "move" && move && verdict && (
            <div key="move" className="mess-panel">
              {topBar}
              <p className="mb-2 text-[0.98rem] font-semibold text-ink/75">
                {SITE.frame.said}: <span className="text-ink">{starter ? first?.text : note?.text}</span> · {trade?.label}
              </p>
              <h2 ref={headRef} tabIndex={-1} className={`${h2} text-[clamp(1.9rem,7.6vw,3rem)] leading-[1.02]`}>
                {verdict.before}
                <span className="mess-word">
                  {verdict.mark}
                  <Scribble />
                </span>
                {verdict.after}
              </h2>
              <p className="mt-3 max-w-md text-[1.05rem] leading-snug text-ink/80">{part && trade ? SITE.frame.pain[part](trade) : starter ? first?.line : note?.line}</p>

              {/* what Messy Launch is, in one look: four things, and which one is theirs */}
              {part && (
                <div className="frame mb-7 mt-6">
                  <p className="eyebrow">{SITE.frame.title}</p>
                  <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {SITE.frame.parts.map((p, i) => {
                      const gap = p.key === part;
                      const have = !gap && p.key === "WORK" && !starter;
                      return (
                        <li key={p.key} data-gap={gap || undefined} data-have={have || undefined}>
                          <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.2em] opacity-70">{i + 1}</span>
                          <span className="block font-display text-lg font-extrabold leading-tight">{p.name}</span>
                          <span className="mt-0.5 block text-[0.8rem] leading-snug opacity-80">{gap ? SITE.frame.gap : have ? SITE.frame.have : p.line}</span>
                        </li>
                      );
                    })}
                  </ol>
                  <p className="mt-3 max-w-xl text-[0.95rem] leading-snug text-ink/80">{SITE.frame.line}</p>
                </div>
              )}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <button type="button" className="btn btn-primary btn-big" onClick={startDig}>
                  {DIG_COPY.cta} <span aria-hidden>→</span>
                </button>
                <p className="text-sm font-medium text-ink/75">{DIG_COPY.ctaNote}</p>
              </div>
              {!starter && (
                <p className="mt-4 text-[0.98rem] text-ink/80">
                  {SITE.page.or}{" "}
                  <button type="button" onClick={() => toForm("call")} className={quiet}>
                    {SITE.move.cta} <span aria-hidden>→</span>
                  </button>
                </p>
              )}
              <button
                type="button"
                onClick={reset}
                className="mt-6 block text-sm font-semibold text-sub underline decoration-line decoration-2 underline-offset-4 transition hover:text-ink"
              >
                {SITE.move.again}
              </button>
            </div>
          )}

          {/* the dig: three questions that find where it's really stuck */}
          {step === "dig" && trade && digPart && (
            <div key={`dig-${digQ}`} className="mess-panel">
              {topBar}
              <p className="eyebrow">
                {DIG_COPY.eyebrow} · {DIG_COPY.count(digQ + 1)}
              </p>
              <h2 ref={headRef} tabIndex={-1} className={`${h2} mt-2 text-[clamp(1.8rem,7.2vw,2.8rem)] leading-[1.03]`}>
                {digAsk[DIG_KEYS[digQ]].ask}
              </h2>
              <p className="mt-2 max-w-xl text-[0.98rem] leading-snug text-ink/75">{digAsk[DIG_KEYS[digQ]].why}</p>
              {/* the plan, being written as they answer */}
              <DigTicket lines={ticket} at={digQ} />

              {DIG_KEYS[digQ] === "source" ? (
                <>
                  <div className="doors mt-6">
                    {DOOR_KEYS.map((k, i) => (
                      <button key={k} type="button" className="door" style={{ ["--i" as string]: i }} data-on={dig.source === k || undefined} onClick={(e) => pickDig(k, e.currentTarget)}>
                        <DoorArt kind={k} />
                        <span className="door-name">{SOURCES[k].label}</span>
                        <span className="door-sub">{SOURCES[k].sub}</span>
                      </button>
                    ))}
                  </div>
                  <button type="button" className="scrap-ghost mt-3 !min-h-0 !py-3" data-on={dig.source === "unsure" || undefined} onClick={(e) => pickDig("unsure", e.currentTarget)}>
                    <span className="font-semibold text-ink">{SOURCES.unsure.label}</span>
                    <span className="text-sm text-ink/70">{SOURCES.unsure.sub}</span>
                  </button>
                </>
              ) : (
                <div className="dig-scraps mt-6" data-picked={dig[DIG_KEYS[digQ]] ? "" : undefined}>
                  {digOptions.map((o, i) => (
                    <button
                      key={o.key}
                      type="button"
                      className="dig-scrap"
                      style={{ ["--i" as string]: i, ["--r" as string]: `${TILT[i % TILT.length]}deg` }}
                      data-on={dig[DIG_KEYS[digQ]] === o.key || undefined}
                      data-cross={DIG_KEYS[digQ] === "tried" && o.key !== "none" ? "" : undefined}
                      data-stamp={DIG_KEYS[digQ] === "tried" ? (o.key === "none" ? "ok" : "tried it") : "that's it"}
                      onClick={(e) => pickDig(o.key, e.currentTarget)}
                    >
                      <span className="dig-scrap-title">{o.label}</span>
                      {o.sub && <span className="dig-scrap-sub">{o.sub}</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* a breath between the last answer and the plan: their answers written onto the sheet */}
          {step === "ready" && trade && actionPlan && building && (
            <div key="building" className="mess-panel">
              <Building title={DIG_COPY.building} first={`${trade.label} · ${actionPlan.partName}`} lines={ticket.map((t) => t.value).filter(Boolean)} />
            </div>
          )}

          {/* the plan is ready: what we heard, where it's stuck, what's inside. Then: where should we send it? */}
          {step === "ready" && trade && actionPlan && !building && (
            <div key="ready" className="mess-panel">
              {topBar}
              <p className="eyebrow">{DIG_COPY.eyebrow}</p>
              <h2 ref={headRef} tabIndex={-1} className={`${h2} mt-2 text-[clamp(2rem,8vw,3.1rem)] leading-[1.02]`}>
                {DIG_COPY.readyTitle}
              </h2>
              <p className="mt-2 max-w-xl text-[1.02rem] leading-snug text-ink/80">{DIG_COPY.readyLead}</p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-line bg-card/70 p-4">
                  <p className="eyebrow">{DIG_COPY.heard}</p>
                  <ul className="mt-2 space-y-1">
                    {actionPlan.heard.map((h) => (
                      <li key={h} className="flex gap-2 text-[0.95rem] leading-snug text-ink/85">
                        <span className="text-accent" aria-hidden>
                          ✓
                        </span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-accent/50 bg-accent/10 p-4">
                  <p className="eyebrow">{DIG_COPY.stuck}</p>
                  <p className="mt-2 font-display text-[1.35rem] font-extrabold leading-[1.1] text-ink">{actionPlan.stuck.title}</p>
                  <p className="mt-2 text-[0.95rem] leading-snug text-ink/80">{actionPlan.stuck.line}</p>
                </div>
              </div>

              <p className="eyebrow mt-6">{DIG_COPY.inside}</p>
              <ol className="mt-2 space-y-2">
                {actionPlan.steps.map((st, i) => (
                  <li key={st.title} className="flex items-start gap-3 rounded-xl border border-line bg-card/70 p-3">
                    <span className="font-display text-2xl font-extrabold leading-none text-accent">{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[1.08rem] font-bold leading-snug text-ink">{st.title}</span>
                      <span className="mt-1 block text-xs text-ink/65">
                        🔒 {DIG_COPY.locked} · about {st.mins} min
                      </span>
                    </span>
                  </li>
                ))}
              </ol>

              <form onSubmit={sendPlan} className="mt-6 max-w-xl" noValidate>
                <p className="font-display text-2xl font-extrabold text-ink">{DIG_COPY.where}</p>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  <input name="name" autoComplete="given-name" required maxLength={80} className="input" placeholder={DIG_COPY.name} aria-label={DIG_COPY.name} />
                  <input name="email" type="email" inputMode="email" autoComplete="email" required maxLength={160} className="input" placeholder={DIG_COPY.email} aria-label={DIG_COPY.email} />
                </div>
                <input name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={30} className="input mt-2.5" placeholder={DIG_COPY.phone} aria-label={DIG_COPY.phone} />
                <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                {error && (
                  <p role="alert" className="mt-3 text-sm font-semibold text-err">
                    {error}
                  </p>
                )}
                <button className="btn btn-primary btn-big mt-4 w-full justify-center sm:w-auto" disabled={busy}>
                  {busy ? DIG_COPY.sending : DIG_COPY.send} <span aria-hidden>→</span>
                </button>
                <p className="mt-3 text-sm leading-snug text-ink/70">
                  {DIG_COPY.fine}{" "}
                  <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">
                    {SITE.call.privacy}
                  </Link>
                </p>
              </form>
              <button type="button" onClick={startPage} className="mt-5 block text-sm font-semibold text-sub underline decoration-line decoration-2 underline-offset-4 transition hover:text-ink">
                {DIG_COPY.skip} →
              </button>
            </div>
          )}

          {/* level one: why, then four questions that write the first quarter of their page */}
          {step === "page" && trade && (
            <div key="page" className="mess-panel" data-in="dive">
              <div className="mb-5 flex items-center gap-4">
                <button
                  type="button"
                  onClick={back}
                  className="-ml-2 rounded-lg px-2 py-1.5 text-sm font-semibold text-sub transition hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                >
                  ← {SITE.move.back}
                </button>
                <div className="flex gap-1.5" aria-hidden>
                  {Array.from({ length: DEMO.length + 1 }, (_, n) => (
                    <span key={n} className={`h-1.5 rounded-full transition-all ${n <= q ? "w-7 bg-accent" : "w-3 bg-ink/25"}`} />
                  ))}
                </div>
              </div>
              <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,23rem)] xl:items-start">
                <div>
                  <p className="eyebrow">{SITE.page.level}</p>
                  <h2 ref={headRef} tabIndex={-1} className={`${h2} mt-2 text-[clamp(1.75rem,7vw,2.6rem)] leading-[1.04]`}>
                    {lesson ? lesson.ask(doorName, trade) : DRIVE_ASK}
                  </h2>
                  {lesson && <p className="mt-2 max-w-md text-[0.98rem] leading-snug text-ink/75">{lesson.says}</p>}

                  {!lesson && (
                    <div className="mt-5 grid gap-2.5">
                      {DRIVES.map((d) => (
                        <button key={d.key} type="button" className="opt" aria-pressed={drive === d.key} onClick={(e) => pickDrive(d.key, e.currentTarget)}>
                          {d.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {lesson?.kind === "choice" && (
                    <>
                      <div className="mt-5 grid gap-2.5">
                        {choices.map((c) => (
                          <button
                            key={c.key}
                            type="button"
                            className="opt"
                            aria-pressed={profile[lesson.key]?.c === c.key}
                            onClick={(e) => write(lesson.key, { c: c.key, t: c.label }, e.currentTarget)}
                          >
                            {c.label}
                          </button>
                        ))}
                      </div>
                      {lesson.own && (
                        <form
                          className="mt-3 flex gap-2"
                          onSubmit={(e) => {
                            e.preventDefault();
                            const t = cleanLine(typed);
                            if (t) write(lesson.key, { t });
                          }}
                        >
                          <input
                            value={typed}
                            onChange={(e) => setTyped(e.target.value)}
                            maxLength={LINE_MAX}
                            placeholder={lesson.own}
                            aria-label={lesson.own}
                            autoComplete="off"
                            className="input !py-3 !text-base"
                          />
                          <button type="submit" disabled={!typed.trim()} className="btn btn-ghost shrink-0 disabled:opacity-50">
                            {SITE.page.own}
                          </button>
                        </form>
                      )}
                    </>
                  )}

                  {lesson?.kind === "line" && (
                    <form
                      className="mt-5"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const t = cleanLine(typed);
                        if (t) write(lesson.key, { t });
                      }}
                    >
                      <textarea
                        value={typed}
                        onChange={(e) => setTyped(e.target.value)}
                        rows={4}
                        maxLength={LINE_MAX}
                        aria-label={lesson.label}
                        className="sheet-input sheet-hand"
                      />
                      <button type="submit" disabled={!typed.trim()} className="btn btn-primary btn-big mt-4 disabled:opacity-60">
                        {SITE.page.lineDone} <span aria-hidden>→</span>
                      </button>
                    </form>
                  )}
                </div>
                <BusinessPage work={trade.label} profile={profile} drive={drive} active={lesson?.key ?? null} open={[DEMO_PART]} only={DEMO_PART} />
              </div>
            </div>
          )}

          {/* level one done: the two roads, and the ways to keep going */}
          {step === "offer" && trade && (
            <div key="offer" className="mess-panel">
              {topBar}
              <h2 ref={headRef} tabIndex={-1} className={`${h2} text-[clamp(2.2rem,9vw,3.8rem)] leading-[0.98]`}>
                {SITE.offer.title.before}
                <span className="mess-word">
                  {SITE.offer.title.mark}
                  <Scribble />
                </span>
                {SITE.offer.title.after}
              </h2>
              {profile.line && <p className="sheet sheet-hand mt-7 max-w-xl !px-4 !py-3 text-[1.75rem]">{profile.line.t}</p>}
              <p className="mt-6 max-w-xl text-[1.05rem] leading-snug text-ink/85">{SITE.offer.sub}</p>

              <h3 className="mt-7 font-display text-[1.3rem] font-bold leading-tight text-ink">{ROAD.title}</h3>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                <div className="road" data-road="same">
                  <p className="eyebrow">{ROAD.same}</p>
                  <p className="mt-1.5 text-[0.98rem] leading-snug">{why?.same ?? STAKES[DEMO_PART].same}</p>
                </div>
                <div className="road" data-road="ahead">
                  <p className="eyebrow">{ROAD.ahead}</p>
                  <p className="mt-1.5 text-[0.98rem] font-semibold leading-snug text-ink">{why?.ahead ?? STAKES[DEMO_PART].ahead}</p>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <button type="button" className="btn btn-primary btn-big justify-center" onClick={() => toForm("kit")}>
                  {offer?.open ? SITE.offer.solo(offer.price) : offer?.kickoff ? SITE.offer.early : SITE.offer.closed} <span aria-hidden>→</span>
                </button>
                {!starter && (
                  <button type="button" className="btn btn-ghost btn-big justify-center" onClick={() => toForm("call")}>
                    {SITE.offer.coach}
                  </button>
                )}
              </div>
              {offer?.open ? (
                <button type="button" onClick={() => toForm("save")} className={`mt-4 text-[0.98rem] ${quiet}`}>
                  {SITE.offer.save}
                </button>
              ) : (
                <p className="mt-3 max-w-xl text-sm text-ink/75">{offer?.kickoff ? SITE.offer.kickoff(offer.kickoff) : SITE.offer.closedNote}</p>
              )}
              <p className="mt-6 max-w-xl text-sm leading-relaxed text-ink/65">{ROAD.fine}</p>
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
              <p className="mt-3 text-[0.98rem] font-medium text-ink/85">{offer.yearly ? SITE.kit.open.yearly : SITE.kit.open.once}</p>
              {offer.note && <p className="mt-1 text-[0.98rem] text-ink/80">{offer.note}</p>}
              {offer.refundDays > 0 && <p className="mt-1 text-[0.98rem] text-ink/80">{SITE.kit.open.refund(offer.refundDays)}</p>}
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink/70">{offer.auto ? SITE.kit.open.afterAuto : SITE.kit.open.after}</p>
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
                {ask === "save" ? SITE.offer.saveTitle : kit ? SITE.kit.title : SITE.call.title}
              </h2>
              <p className="mt-3 text-lg text-ink/80">{ask === "save" ? SITE.offer.saveSub : kit ? (offer?.kickoff && !offer.open ? SITE.offer.kickoff(offer.kickoff) : SITE.kit.sub) : SITE.call.sub}</p>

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

              {ask === "save" ? null : kit ? (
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
                {busy ? SITE.call.sending : ask === "save" ? SITE.offer.saveSubmit : kit ? SITE.kit.submit : SITE.call.submit} {!busy && <span aria-hidden>→</span>}
              </button>
              <p className="mt-3 text-sm text-ink/75">{ask === "save" ? SITE.offer.saveFine : kit ? SITE.kit.fine : `${caller.name ? "" : `${SITE.call.who} `}${SITE.call.fine}`}</p>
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
              <p className="mt-4 text-xl text-ink/85">{ask === "save" ? SITE.offer.saveSent : kit ? (want === "talk" ? SITE.kit.sentTalk : SITE.kit.sent) : SITE.sent.line(prefer)}</p>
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

        {/* where the rocket assembles: beside the panel on wide screens; on a phone, above it, where it can be seen */}
        <div
          ref={padRef}
          aria-hidden
          className={`pointer-events-none order-first w-full shrink-0 ${
            step === "move" || step === "sent" ? "h-40" : step === "call" ? "h-24" : "h-0"
          } lg:absolute lg:inset-y-[7%] lg:right-6 lg:order-none lg:h-auto lg:w-[34%] ${step === "page" ? "xl:w-[20%]" : ""}`}
        />
      </div>
    </section>
  );
}
