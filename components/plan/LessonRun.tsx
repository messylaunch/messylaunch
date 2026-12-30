"use client";

// One part's four questions, inside the plan. Same shape every week: a short
// clip and the two roads, then one question at a time, each answer written
// onto their page as they tap. Answers are saved one by one (saveAnswer), so
// leaving halfway loses nothing; when the last one lands, the server swaps
// this for "Here's what I heard" and the pick list.

import { useOptimistic, useState, useTransition } from "react";
import { Clip } from "@/components/clips/Clip";
import { BusinessPage } from "@/components/page/BusinessPage";
import { ScrollHere } from "./ScrollHere";
import { saveAnswer } from "@/lib/actions";
import { PARTS, tradeOrOther, type Door, type Part } from "@/lib/board";
import { CLIPS } from "@/lib/clips";
import { LINE_MAX, ROAD, STAKES, draftLine, lessonsOf, type Answer, type Lesson, type Profile } from "@/lib/course";
import { SITE } from "@/lib/site";

type Sent = { c?: string; t?: string };

export function LessonRun({
  projectId,
  part,
  door,
  tradeKey,
  profile,
  drive,
  when,
  coach,
  first,
}: {
  projectId: string;
  part: Part;
  door: Door;
  tradeKey: string;
  profile: Profile;
  drive: string | null;
  when: string; // "Week 2 of 6"
  coach: boolean;
  first: string;
}) {
  const trade = tradeOrOther(tradeKey);
  const lessons = lessonsOf(part);
  const meta = PARTS.find((p) => p.key === part)!;

  // what's on the page right now: what the server has, plus the tap in flight
  const [shown, put] = useOptimistic(profile, (cur: Profile, a: { key: string; answer: Answer }) => ({ ...cur, [a.key]: a.answer }));
  const [, start] = useTransition();
  const [intro, setIntro] = useState(() => lessons.every((l) => !profile[l.key]));
  const [back, setBack] = useState<number | null>(null); // a question they went back to

  const next = lessons.findIndex((l) => !shown[l.key]);
  const at = back ?? next;
  const lesson = at >= 0 ? lessons[at] : null;

  function write(l: Lesson, sent: Sent, words: string) {
    const fd = new FormData();
    fd.set("projectId", projectId);
    fd.set("key", l.key);
    if (sent.c) fd.set("c", sent.c);
    if (sent.t) fd.set("t", sent.t);
    setBack(null);
    start(async () => {
      put({ key: l.key, answer: { c: sent.c, t: words } });
      await saveAnswer(fd);
    });
  }

  if (intro) {
    return (
      <section className="card overflow-hidden !border-accent/50 p-5 sm:p-7">
        <ScrollHere when="intro" />
        <p className="eyebrow">
          {when} · {meta.name}
        </p>
        <h2 className="mt-2 font-display text-[clamp(1.8rem,6vw,2.6rem)] font-extrabold leading-[1.03] tracking-tight text-ink">{meta.line}</h2>
        <div className="mt-5 grid gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-start">
          <Clip clip={CLIPS[part]} />
          <div className="space-y-2">
            <div className="road" data-road="same">
              <p className="eyebrow">{SITE.page.stakes.same}</p>
              <p className="mt-1.5 text-[0.95rem] leading-snug">{STAKES[part].same}</p>
            </div>
            <div className="road" data-road="ahead">
              <p className="eyebrow">{SITE.page.stakes.ahead}</p>
              <p className="mt-1.5 text-[0.95rem] font-semibold leading-snug text-ink">{STAKES[part].ahead}</p>
            </div>
            <p className="pt-1 text-xs leading-relaxed text-faint">{ROAD.fine}</p>
          </div>
        </div>
        <button type="button" className="btn btn-primary btn-big mt-6" onClick={() => setIntro(false)}>
          Four quick questions <span aria-hidden>→</span>
        </button>
        {coach && <p className="mt-2 text-sm text-faint">You can answer these with {first} on a call. They see the same thing.</p>}
      </section>
    );
  }

  return (
    <section className="card overflow-hidden !border-accent/50 p-5 sm:p-7">
      <ScrollHere when={at} />
      <div className="flex flex-wrap items-center gap-3">
        <p className="eyebrow">
          {when} · {meta.name}
        </p>
        <div className="ml-auto flex gap-1.5" aria-label={`Question ${Math.max(at, 0) + 1} of ${lessons.length}`}>
          {lessons.map((l, i) => (
            <button
              key={l.key}
              type="button"
              onClick={() => shown[l.key] && setBack(i)}
              disabled={!shown[l.key]}
              aria-label={`${l.label}${shown[l.key] ? ": change" : ""}`}
              className={`h-2 rounded-full transition-all ${i === at ? "w-8 bg-accent" : shown[l.key] ? "w-4 bg-accent/60" : "w-4 bg-line"}`}
            />
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_21rem] lg:items-start">
        {lesson ? (
          <div key={lesson.key}>
            <h2 className="font-display text-[clamp(1.6rem,5.4vw,2.3rem)] font-extrabold leading-[1.05] tracking-tight text-ink">{lesson.ask(door, trade)}</h2>
            <p className="mt-2 text-sub">{lesson.says}</p>
            <Field lesson={lesson} door={door} tradeKey={tradeKey} current={shown[lesson.key]} draft={lesson.key === "line" ? draftLine(shown, door, trade) : ""} onWrite={write} />
          </div>
        ) : (
          <div role="status">
            <h2 className="font-display text-[clamp(1.6rem,5.4vw,2.3rem)] font-extrabold leading-[1.05] tracking-tight text-ink">That&apos;s the four.</h2>
            <p className="mt-2 text-sub">Putting it on your page…</p>
          </div>
        )}
        <BusinessPage work={trade.label} profile={shown} drive={drive} active={lesson?.key ?? null} only={part} />
      </div>
    </section>
  );
}

// One question's answer area. Keyed by lesson, so what's typed never leaks
// into the next question.
function Field({
  lesson,
  door,
  tradeKey,
  current,
  draft,
  onWrite,
}: {
  lesson: Lesson;
  door: Door;
  tradeKey: string;
  current?: Answer;
  draft: string;
  onWrite: (l: Lesson, sent: Sent, words: string) => void;
}) {
  const trade = tradeOrOther(tradeKey);
  const [typed, setTyped] = useState(lesson.kind === "line" ? (current?.t ?? draft) : "");
  const words = typed.replace(/\s+/g, " ").trim();

  if (lesson.kind === "scale") {
    return (
      <div className="mt-5">
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-10" role="group" aria-label={lesson.label}>
          {Array.from({ length: 10 }, (_, i) => String(i + 1)).map((n) => (
            <button key={n} type="button" className="opt !min-h-12 justify-center !px-0" aria-pressed={current?.c === n} onClick={() => onWrite(lesson, { c: n }, `${n} out of 10`)}>
              {n}
            </button>
          ))}
        </div>
        <p className="mt-2 flex justify-between text-sm text-faint">
          <span>1 · {lesson.scale?.low}</span>
          <span>{lesson.scale?.high} · 10</span>
        </p>
      </div>
    );
  }

  if (lesson.kind === "money") {
    const n = Math.round(Number(typed.replace(/[^\d.]/g, "")));
    const ok = Number.isFinite(n) && n > 0;
    return (
      <form
        className="mt-5 flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (ok) onWrite(lesson, { t: String(n) }, `$${n.toLocaleString("en-US")}`);
        }}
      >
        <label className="flex items-center gap-2 rounded-xl border border-line bg-card2 px-4 py-2 focus-within:border-accent">
          <span className="font-display text-2xl font-bold text-sub" aria-hidden>
            $
          </span>
          <input
            inputMode="numeric"
            autoComplete="off"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={current?.t.replace("$", "") ?? "0"}
            aria-label={lesson.label}
            className="w-32 bg-transparent font-display text-2xl font-bold text-ink outline-none placeholder:text-faint"
          />
        </label>
        <button className="btn btn-primary" disabled={!ok}>
          {SITE.page.own} <span aria-hidden>→</span>
        </button>
        <p className="w-full text-sm text-faint">A rough number is fine. You can change it later.</p>
      </form>
    );
  }

  if (lesson.kind === "line") {
    return (
      <form
        className="mt-5 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (words) onWrite(lesson, { t: words }, words);
        }}
      >
        <textarea
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          rows={3}
          maxLength={LINE_MAX}
          placeholder={lesson.own ?? "In your words"}
          aria-label={lesson.label}
          className="input !py-3 !text-base"
        />
        <button className="btn btn-primary" disabled={!words}>
          {lesson.key === "line" ? SITE.page.lineDone : SITE.page.own} <span aria-hidden>→</span>
        </button>
      </form>
    );
  }

  const choices = lesson.choices?.(door, trade) ?? [];
  return (
    <div className="mt-5 space-y-2">
      {choices.map((c) => (
        <button key={c.key} type="button" className="opt" aria-pressed={current?.c === c.key} onClick={() => onWrite(lesson, { c: c.key }, c.label)}>
          {c.label}
        </button>
      ))}
      {lesson.own && (
        <form
          className="flex gap-2 pt-1"
          onSubmit={(e) => {
            e.preventDefault();
            if (words) onWrite(lesson, { t: words }, words);
          }}
        >
          <input value={typed} onChange={(e) => setTyped(e.target.value)} maxLength={LINE_MAX} placeholder={lesson.own} aria-label={lesson.own} autoComplete="off" className="input" />
          <button className="btn btn-ghost shrink-0" disabled={!words}>
            {SITE.page.own}
          </button>
        </form>
      )}
    </div>
  );
}
