"use client";

// A step in the plan often swaps what's on screen for something taller or
// shorter (the start card for week one, the last question for the pick list).
// This marks the top of the new thing and brings it into view when the reader
// has been left looking past it.
//
// It only ever acts on a swap within the page they're already on. Arriving on
// the page (a link, a redirect) is left to the browser: the first marker to
// mount on a new address just remembers the address.

import { useEffect, useRef } from "react";

let seen = "";

export function ScrollHere({ when }: { when?: string | number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const here = window.location.pathname;
    if (seen !== here) {
      seen = here;
      return;
    }
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top >= 60) return;
    el.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [when]);
  return <span ref={ref} aria-hidden className="block scroll-mt-24" />;
}
