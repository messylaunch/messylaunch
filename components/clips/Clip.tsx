"use client";

// Plays a clip (lib/clips.ts): one drawing and one sentence at a time, with
// story-style bars across the top. It starts by itself when it scrolls into
// view, stops when it leaves, and can always be stepped by hand. With reduced
// motion on it never plays by itself: the drawings show finished and the
// visitor taps through.

import { useEffect, useRef, useState } from "react";
import { BEAT_MS, clipSeconds, type Clip as ClipData } from "@/lib/clips";
import { ClipArt } from "./art";

export function Clip({ clip, className = "" }: { clip: ClipData; className?: string }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [run, setRun] = useState(0); // restarts the current beat's bar and drawing
  const [ended, setEnded] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const touched = useRef(false); // once they've used the controls, stop deciding for them
  const last = clip.beats.length - 1;
  const beat = clip.beats[i];
  const ms = beat.ms ?? BEAT_MS;

  // play while it's on screen, unless they've taken over or asked for less motion
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (touched.current) return;
        setPlaying(entry.isIntersecting);
        if (entry.isIntersecting) setRun((r) => r + 1);
      },
      { threshold: 0.55 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // one beat, then the next
  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => {
      if (i < last) setI(i + 1);
      else {
        setPlaying(false);
        setEnded(true);
      }
    }, ms);
    return () => window.clearTimeout(t);
  }, [playing, i, last, ms, run]);

  function to(next: number) {
    touched.current = true;
    setEnded(false);
    setI(Math.max(0, Math.min(last, next)));
    setRun((r) => r + 1);
  }
  function toggle() {
    touched.current = true;
    if (ended) {
      setEnded(false);
      setI(0);
      setRun((r) => r + 1);
      setPlaying(true);
      return;
    }
    setRun((r) => r + 1);
    setPlaying((p) => !p);
  }

  const ctl =
    "grid h-11 w-11 place-items-center rounded-full border border-line bg-card2 text-lg font-bold text-ink transition hover:border-accent focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-35";

  return (
    <div ref={box} className={`clip ${className}`} data-paused={!playing} role="group" aria-label={`${clip.title}. About ${clipSeconds(clip)} seconds.`}>
      <div className="clip-bars" aria-hidden>
        {clip.beats.map((_, n) => (
          <span key={n === i ? `${n}-${run}` : n} data-s={n < i || (ended && n === i) ? "done" : n === i && playing ? "on" : "todo"} style={{ "--ms": `${ms}ms` } as React.CSSProperties}>
            <i />
          </span>
        ))}
      </div>

      <button type="button" onClick={toggle} className="block w-full px-3 pt-2" aria-label={playing ? "Pause" : ended ? "Play again" : "Play"}>
        <ClipArt key={`${i}-${run}`} art={beat.art} />
      </button>

      <div className="flex items-end gap-3 px-4 pb-4 pt-1 sm:px-5 sm:pb-5">
        <p key={i} className="clip-say min-h-[4.2rem] flex-1 font-display text-[1.2rem] font-bold leading-snug text-ink sm:min-h-[3.4rem] sm:text-[1.35rem]" aria-live="polite">
          {beat.say}
        </p>
        <div className="flex shrink-0 gap-1.5">
          <button type="button" className={ctl} onClick={() => to(i - 1)} disabled={i === 0} aria-label="Back">
            ‹
          </button>
          <button type="button" className={`${ctl} !border-accent !bg-accent !text-accent-ink`} onClick={toggle} aria-label={playing ? "Pause" : ended ? "Play again" : "Play"}>
            <span aria-hidden>{playing ? "❚❚" : ended ? "↺" : "▶"}</span>
          </button>
          <button type="button" className={ctl} onClick={() => to(i + 1)} disabled={i === last} aria-label="Next">
            ›
          </button>
        </div>
      </div>
    </div>
  );
}
