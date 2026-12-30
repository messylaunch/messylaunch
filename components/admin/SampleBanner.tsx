"use client";

// Shown across the portal while the owner is looking at the sample client.
// It also starts them at the top: they arrive from a button that may sit far
// down Mission Control, and the sticky header keeps the browser from resetting
// the scroll by itself.

import Link from "next/link";
import { useEffect } from "react";

export function SampleBanner() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="border-b border-accent/40 bg-accent/10">
      <p className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1 px-5 py-2.5 text-sm text-ink sm:px-6">
        <span>
          <strong>Sample. Not a real client.</strong> This is exactly what a member sees. Tap through it: it only changes the sample.
        </span>
        <Link href="/admin" className="font-semibold underline decoration-accent decoration-2 underline-offset-4">
          Back to Mission Control
        </Link>
      </p>
    </div>
  );
}
