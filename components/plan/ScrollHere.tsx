"use client";

// A step in the plan often swaps what's on screen for something taller or
// shorter (the start card for week one, the last question for the pick list).
// This marks the top of the new thing and brings it into view when the reader
// has been left looking past it. On a fresh page load it does nothing.

import { useEffect, useRef } from "react";

export function ScrollHere({ when }: { when?: string | number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top >= 60) return;
    el.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [when]);
  return <span ref={ref} aria-hidden className="block scroll-mt-24" />;
}
