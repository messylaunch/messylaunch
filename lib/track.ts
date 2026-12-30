// Browser-side helpers for the public pages: which link someone came in on,
// and a count of the steps people reach. Counts only. Nothing here identifies
// anyone, and nothing is stored beyond the tab they have open.

export type Step = "land" | "tap" | "move" | "page" | "offer" | "board" | "form" | "sent" | "call" | "dig" | "plan";
export type DoorKey = "main" | "first" | "kit";

const store = () => {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
};

/** Keep the ?from= tag for the rest of the visit, so the form at /start still knows it. */
export function rememberTag(tag: string) {
  if (tag) store()?.setItem("ml:from", tag);
}

export function currentTag(): string {
  return store()?.getItem("ml:from") ?? "";
}

/** Count one step, once per visit. */
export function track(step: Step, door: DoorKey) {
  const s = store();
  const key = `ml:t:${door}:${step}`;
  if (s?.getItem(key)) return;
  s?.setItem(key, "1");
  try {
    void fetch("/api/track", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ step, door, tag: currentTag() }),
    }).catch(() => {});
  } catch {}
}

/** They've done something real on the page (picked a note, ticked a piece). */
export function engaged() {
  store()?.setItem("ml:engaged", "1");
  try {
    window.dispatchEvent(new Event("ml:engaged"));
  } catch {}
}

export function isEngaged(): boolean {
  return store()?.getItem("ml:engaged") === "1";
}

/** What they ticked on the walk-around board, if anything. */
export function boardTicks(): { have: string[]; trade: string } | null {
  try {
    const raw = store()?.getItem("ml:have");
    if (!raw) return null;
    const have = JSON.parse(raw);
    return Array.isArray(have) ? { have: have.filter((k) => typeof k === "string"), trade: store()?.getItem("ml:trade") ?? "" } : null;
  } catch {
    return null;
  }
}
