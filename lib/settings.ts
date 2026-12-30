// What the owner sets from Mission Control (/admin/settings) instead of in
// code: who calls, the number people can text, the price of the plan and
// where to pay for it, and whether instant calls are on right now.
//
// Stored as plain rows in SiteSetting. Reads are cached per request and fall
// back to "nothing set" if the table isn't there yet, so a public page can
// never fail because of a setting.

import { payConfigured } from "./pay";
import { cache } from "react";
import { db } from "./db";
import { CALL, OFFER } from "./site";

export const SETTING_KEYS = [
  "callerName", // the first name shown next to the form and on the call screen
  "callerPhoto", // a small square photo, as a data: URL (served by /api/face)
  "publicPhone", // a number people can text or call themselves
  "bookingUrl", // a calendar link, for "pick a time"
  "videoUrl", // the owner's own video room, offered once they pick up
  "kitOpen", // "1" when the plan can be bought
  "kitPrice", // "$100"
  "kitPayUrl", // where the Buy button goes (a payment link)
  "kitRefundDays", // "30", or empty for no refund line
  "kitPeriod", // "year" when the price is charged once a year; empty for one payment
  "kitNote", // one optional line under the price, in the owner's words
  "kickoff", // when the free kickoff call is, in the owner's words ("Thursday, January 21 at 7pm Central"); empty hides it
  "coachPrice", // shown on the "with a coach" card; empty hides it
  "callsOpenUntil", // ISO time; instant calls are on until then
  "connectorOpen", // "1": members see "Use it inside Claude" on their plan
] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];

export type Settings = {
  callerName: string;
  hasPhoto: boolean;
  photoVersion: string; // changes when the photo does, so browsers refetch it
  publicPhone: string;
  bookingUrl: string;
  videoUrl: string;
  kit: KitOffer;
  coachPrice: string;
  callsOpenUntil: Date | null;
  connector: boolean; // members may connect their plan to Claude (lib/connector.ts)
};

const EMPTY: Settings = {
  callerName: CALL.caller.name,
  hasPhoto: false,
  photoVersion: "",
  publicPhone: CALL.phone,
  bookingUrl: CALL.bookingUrl,
  videoUrl: "",
  kit: { open: false, price: OFFER.solo.price, payUrl: "", refundDays: 0, yearly: false, note: "", auto: false, kickoff: "" },
  coachPrice: OFFER.coach.price,
  callsOpenUntil: null,
  connector: false,
};

export const httpsUrl = (v: string) => {
  try {
    const u = new URL(v.trim());
    return u.protocol === "https:" ? u.toString() : "";
  } catch {
    return "";
  }
};

// Every setting except the photo itself: that one is a picture, and only its
// "when did it change" is needed here (the picture is served by /api/face).
async function rows(): Promise<Map<string, { value: string; updatedAt: Date }>> {
  try {
    const [all, photo] = await Promise.all([
      db.siteSetting.findMany({ where: { key: { not: "callerPhoto" } } }),
      db.siteSetting.findUnique({ where: { key: "callerPhoto" }, select: { updatedAt: true } }),
    ]);
    const m = new Map(all.map((r) => [r.key, { value: r.value, updatedAt: r.updatedAt }]));
    if (photo) m.set("callerPhoto", { value: "data:image/", updatedAt: photo.updatedAt });
    return m;
  } catch {
    return new Map();
  }
}

export const getSettings = cache(async (): Promise<Settings> => {
  const m = await rows();
  const v = (k: SettingKey) => m.get(k)?.value ?? "";
  const yearly = v("kitPeriod") === "year";
  // the price as it reads on every page: "$29.99 a year" when it renews
  const price = (v("kitPrice") || EMPTY.kit.price) + (yearly && v("kitPrice") ? " a year" : "");
  const payUrl = httpsUrl(v("kitPayUrl"));
  const until = v("callsOpenUntil") ? new Date(v("callsOpenUntil")) : null;
  const refund = Math.round(Number(v("kitRefundDays")));
  return {
    callerName: v("callerName") || EMPTY.callerName,
    hasPhoto: v("callerPhoto").startsWith("data:image/"),
    photoVersion: m.get("callerPhoto")?.updatedAt.getTime().toString(36) ?? "",
    publicPhone: v("publicPhone") || EMPTY.publicPhone,
    bookingUrl: httpsUrl(v("bookingUrl")) || EMPTY.bookingUrl,
    videoUrl: httpsUrl(v("videoUrl")),
    // open only when there is a price to show AND somewhere to pay
    kit: { open: v("kitOpen") === "1" && !!price && !!payUrl, price, payUrl, refundDays: refund > 0 && refund <= 365 ? refund : 0, yearly, note: v("kitNote"), auto: payConfigured(), kickoff: v("kickoff") },
    coachPrice: v("coachPrice") || EMPTY.coachPrice,
    callsOpenUntil: until && !Number.isNaN(until.getTime()) ? until : null,
    connector: v("connectorOpen") === "1",
  };
});

/** One raw value (the photo is too big to carry around with the rest). */
export async function getSettingRaw(key: SettingKey): Promise<string> {
  try {
    return (await db.siteSetting.findUnique({ where: { key } }))?.value ?? "";
  } catch {
    return "";
  }
}

export async function setSettings(patch: Partial<Record<SettingKey, string>>) {
  for (const [key, value] of Object.entries(patch)) {
    if (!SETTING_KEYS.includes(key as SettingKey) || typeof value !== "string") continue;
    if (value === "") await db.siteSetting.deleteMany({ where: { key } });
    else await db.siteSetting.upsert({ where: { key }, create: { key, value }, update: { value } });
  }
}

// ---- what the public pages are allowed to know ----

export type Caller = { name: string; photoUrl: string; phone: string; bookingUrl: string };

export function callerOf(s: Settings): Caller {
  return {
    name: s.callerName,
    photoUrl: s.hasPhoto ? `/api/face?v=${s.photoVersion}` : CALL.caller.photoUrl,
    phone: s.publicPhone,
    bookingUrl: s.bookingUrl,
  };
}

// yearly: the price renews once a year. note: one line the owner typed, shown under the price as written.
// auto: a payment can be checked on the spot, so paying lets them straight in (lib/pay.ts).
export type KitOffer = { open: boolean; price: string; payUrl: string; refundDays: number; yearly: boolean; note: string; auto: boolean; kickoff: string };

export const callsOpen = (s: Settings, now = Date.now()) => !!s.callsOpenUntil && s.callsOpenUntil.getTime() > now;
