"use server";

// Mission Control → Settings. Admin only; the guard is inside every action.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "./auth";
import { httpsUrl, setSettings } from "./settings";

const text = (formData: FormData, name: string, max: number) => String(formData.get(name) ?? "").trim().slice(0, max);

function refresh() {
  // the public pages read these on every request; the admin pages are cached per render
  revalidatePath("/", "layout");
}

export async function saveCaller(formData: FormData) {
  await requireAdmin();
  const photo = String(formData.get("photo") ?? "");
  await setSettings({
    callerName: text(formData, "callerName", 40),
    publicPhone: text(formData, "publicPhone", 30),
    // the browser shrinks the picture before it gets here; anything else is ignored
    ...(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo) && photo.length < 200_000 ? { callerPhoto: photo } : {}),
    ...(formData.get("removePhoto") === "1" ? { callerPhoto: "" } : {}),
  });
  refresh();
  redirect("/admin/settings?saved=caller");
}

export async function saveLinks(formData: FormData) {
  await requireAdmin();
  const booking = text(formData, "bookingUrl", 300);
  const video = text(formData, "videoUrl", 300);
  if ((booking && !httpsUrl(booking)) || (video && !httpsUrl(video))) redirect("/admin/settings?error=link#links");
  await setSettings({ bookingUrl: httpsUrl(booking), videoUrl: httpsUrl(video) });
  refresh();
  redirect("/admin/settings?saved=links");
}

// "100" or "1,200" typed on its own means dollars; anything else is kept as typed.
function money(v: string): string {
  return /^\d[\d,]*(\.\d{1,2})?$/.test(v) ? `$${v}` : v;
}

export async function saveOffer(formData: FormData) {
  await requireAdmin();
  const price = money(text(formData, "kitPrice", 20));
  const pay = text(formData, "kitPayUrl", 300);
  const open = formData.get("kitOpen") === "1";
  const days = Math.round(Number(text(formData, "kitRefundDays", 4)));
  if (pay && !httpsUrl(pay)) redirect("/admin/settings?error=link#offer");
  // it can't be open without a price to show and somewhere to pay
  if (open && (!price || !httpsUrl(pay))) redirect("/admin/settings?error=open#offer");
  await setSettings({
    kitPrice: price,
    kitPayUrl: httpsUrl(pay),
    kitRefundDays: days > 0 && days <= 365 ? String(days) : "",
    kitPeriod: formData.get("kitPeriod") === "year" ? "year" : "",
    kitNote: text(formData, "kitNote", 120),
    kickoff: text(formData, "kickoff", 80),
    kitOpen: open ? "1" : "",
    coachPrice: money(text(formData, "coachPrice", 40)),
  });
  refresh();
  redirect("/admin/settings?saved=offer");
}

/** Instant calls on for N minutes, or off (0). */
export async function setCallsOpen(formData: FormData) {
  await requireAdmin();
  const minutes = Math.round(Number(formData.get("minutes")));
  const ok = [0, 30, 60, 120, 240].includes(minutes) ? minutes : 0;
  await setSettings({ callsOpenUntil: ok ? new Date(Date.now() + ok * 60_000).toISOString() : "" });
  revalidatePath("/admin", "layout");
}

// Whether members see "Use it inside Claude" on their plan.
export async function saveConnector(formData: FormData) {
  await requireAdmin();
  await setSettings({ connectorOpen: formData.get("connectorOpen") === "1" ? "1" : "" });
  refresh();
  redirect("/admin/settings?saved=connector#connector");
}
