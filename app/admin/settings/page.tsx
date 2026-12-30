import Link from "next/link";
import { PhotoField } from "@/components/admin/PhotoField";
import { getSettings, getSettingRaw, callerOf } from "@/lib/settings";
import { saveCaller, saveConnector, saveLinks, saveOffer } from "@/lib/settings-actions";
import { CALL, OFFER } from "@/lib/site";
import { payConfigured } from "@/lib/pay";

export const dynamic = "force-dynamic";

const label = "mb-1.5 block text-sm font-semibold text-ink";
const hint = "mt-1.5 text-xs leading-relaxed text-faint";

const SAVED: Record<string, string> = {
  caller: "Saved. Your name and photo now show next to the call form.",
  links: "Saved.",
  offer: "Saved.",
};
const ERRORS: Record<string, string> = {
  link: "That link has to start with https://",
  open: "To open the plan it needs a price and a payment link.",
};

// The things only the owner can decide, in one place: who's calling, where
// people pay, what it costs. Nothing here needs a code change or a redeploy.
export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const q = await searchParams;
  const one = (k: string) => (typeof q[k] === "string" ? (q[k] as string) : "");
  const s = await getSettings();
  const caller = callerOf(s);
  const [rawPay, rawOpen, rawRefund, rawPrice, rawPeriod, rawNote, rawKickoff] = await Promise.all([
    getSettingRaw("kitPayUrl"),
    getSettingRaw("kitOpen"),
    getSettingRaw("kitRefundDays"),
    getSettingRaw("kitPrice"),
    getSettingRaw("kitPeriod"),
    getSettingRaw("kitNote"),
    getSettingRaw("kickoff"),
  ]);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl font-black text-ink">Settings ⚙️</h1>
      <p className="mt-1 text-sub">What the public site says about you and what it sells. Changes show up right away.</p>

      {SAVED[one("saved")] && (
        <p role="status" className="mt-5 rounded-xl border border-ok/40 bg-ok/10 px-4 py-3 text-sm font-medium text-ok">
          {SAVED[one("saved")]}
        </p>
      )}
      {ERRORS[one("error")] && (
        <p role="alert" className="mt-5 rounded-xl border border-err/40 bg-err/10 px-4 py-3 text-sm font-medium text-err">
          {ERRORS[one("error")]}
        </p>
      )}

      {/* who's calling */}
      <form action={saveCaller} className="card mt-6 space-y-5 p-6">
        <div>
          <h2 className="font-display text-xl font-bold text-ink">Who&apos;s calling</h2>
          <p className="mt-1 text-sm text-sub">
            People were asked for their phone number by a site with no name on it. A first name and a face next to the form is the
            single biggest thing that gets it filled in.
          </p>
        </div>
        <PhotoField current={caller.photoUrl} />
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className={label}>Your first name</span>
            <input name="callerName" maxLength={40} defaultValue={s.callerName} autoComplete="off" className="input" placeholder="As you'd say it on the phone" />
          </label>
          <label className="block">
            <span className={label}>
              A number people can text <span className="font-normal text-faint">optional</span>
            </span>
            <input name="publicPhone" type="tel" maxLength={30} defaultValue={s.publicPhone} autoComplete="off" className="input" placeholder="(555) 010-0100" />
            <p className={hint}>Shown under the form as “Rather reach out yourself?” Leave empty to hide it.</p>
          </label>
        </div>
        <button className="btn btn-primary">Save</button>
      </form>

      {/* links */}
      <form id="links" action={saveLinks} className="card mt-6 scroll-mt-6 space-y-5 p-6">
        <div>
          <h2 className="font-display text-xl font-bold text-ink">Your links</h2>
          <p className="mt-1 text-sm text-sub">Both optional. Each one switches something on.</p>
        </div>
        <label className="block">
          <span className={label}>Calendar link</span>
          <input name="bookingUrl" type="url" maxLength={300} defaultValue={s.bookingUrl} autoComplete="off" className="input" placeholder="https://…" />
          <p className={hint}>
            From Calendly, Cal.com or Google Calendar&apos;s booking page. Adds “Pick a time right now” after someone asks for a call, and when
            an instant call is missed.
          </p>
        </label>
        <label className="block">
          <span className={label}>Your video room</span>
          <input name="videoUrl" type="url" maxLength={300} defaultValue={s.videoUrl} autoComplete="off" className="input" placeholder="https://meet.google.com/…" />
          <p className={hint}>
            A room that is always yours (a Google Meet or Zoom personal link). On an instant call, once you pick up, the other person gets a
            “Join on video” button that opens it.
          </p>
        </label>
        <button className="btn btn-primary">Save</button>
      </form>

      {/* the offer */}
      <form id="offer" action={saveOffer} className="card mt-6 scroll-mt-6 space-y-5 p-6">
        <div>
          <h2 className="font-display text-xl font-bold text-ink">The plan, {OFFER.solo.name.toLowerCase()}</h2>
          <p className="mt-1 text-sm text-sub">
            The platform without the calls. While this is closed,{" "}
            <Link href="/kit" className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-2">
              the plan&apos;s page
            </Link>{" "}
            takes a phone number and says it isn&apos;t open yet. Open it and the same page shows the price and a Buy button.
          </p>
          <p className={`mt-3 rounded-xl border px-4 py-3 text-sm ${payConfigured() ? "border-ok/40 bg-ok/10 text-ink" : "border-line bg-card2 text-sub"}`}>
            {payConfigured() ? (
              <>
                <strong>Paying opens the door: on.</strong> Someone who pays through your link is checked on the spot and lands in their plan. Your payment
                link&apos;s after-payment page must be <code className="break-all">messylaunch.com/kit/thanks?session_id=&#123;CHECKOUT_SESSION_ID&#125;</code>.
              </>
            ) : (
              <>
                <strong>Paying opens the door: off.</strong> For now, people who pay leave their details and you let them in from Call requests. To make it
                automatic, a Stripe key has to be added to the site&apos;s hosting settings (ask for &ldquo;STRIPE_SECRET_KEY&rdquo;), and the payment link&apos;s
                after-payment page set to <code className="break-all">messylaunch.com/kit/thanks?session_id=&#123;CHECKOUT_SESSION_ID&#125;</code>.
              </>
            )}
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className={label}>Price</span>
            <input name="kitPrice" maxLength={20} defaultValue={rawPrice} autoComplete="off" className="input" placeholder="$100" />
            <p className={hint}>Just the amount, like $29.99.</p>
          </label>
          <label className="block">
            <span className={label}>How it&apos;s charged</span>
            <select name="kitPeriod" defaultValue={rawPeriod === "year" ? "year" : ""} className="input">
              <option value="">One payment</option>
              <option value="year">Once a year</option>
            </select>
            <p className={hint}>Once a year reads as &ldquo;$29.99 a year&rdquo; everywhere. Set your payment link up the same way.</p>
          </label>
          <label className="block sm:col-span-2">
            <span className={label}>A line under the price (optional)</span>
            <input name="kitNote" maxLength={120} defaultValue={rawNote} autoComplete="off" className="input" placeholder="This price holds through January." />
            <p className={hint}>Shown exactly as you type it. Only say what&apos;s true.</p>
          </label>
          <label className="block sm:col-span-2">
            <span className={label}>Free kickoff call: when (optional)</span>
            <input name="kickoff" maxLength={80} defaultValue={rawKickoff} autoComplete="off" className="input" placeholder="Thursday, January 21 at 7pm Central" />
            <p className={hint}>While this is filled in, the sign-up reads &ldquo;Get in early · save my seat&rdquo; and names this time. Empty it after the call.</p>
          </label>
          <label className="block">
            <span className={label}>Money back within (days)</span>
            <input name="kitRefundDays" inputMode="numeric" maxLength={3} defaultValue={rawRefund} autoComplete="off" className="input" placeholder="30" />
            <p className={hint}>Empty means the page makes no refund promise. Only fill it in if you&apos;ll honor it.</p>
          </label>
        </div>
        <label className="block">
          <span className={label}>Payment link</span>
          <input name="kitPayUrl" type="url" maxLength={300} defaultValue={rawPay} autoComplete="off" className="input" placeholder="https://buy.stripe.com/…" />
          <p className={hint}>
            Make a payment link in Stripe (or Square, or PayPal) for that price. In its settings, send people to{" "}
            <span className="font-mono text-sub">messylaunch.com/kit/thanks</span> after they pay. That page takes their name and number so you
            can set up their login.
          </p>
        </label>
        <label className="flex items-start gap-3 rounded-xl border border-line bg-card2/60 p-4">
          <input type="checkbox" name="kitOpen" value="1" defaultChecked={rawOpen === "1"} className="mt-1 h-4 w-4 accent-[var(--accent)]" />
          <span>
            <span className="block text-sm font-semibold text-ink">Open for sale</span>
            <span className="block text-xs leading-relaxed text-faint">
              {s.kit.open
                ? "It's open: the page shows the price and the Buy button."
                : "Closed right now. It needs a price and a payment link before it can open."}
            </span>
          </span>
        </label>
        <label className="block">
          <span className={label}>
            {OFFER.coach.name}: price line <span className="font-normal text-faint">optional</span>
          </span>
          <input name="coachPrice" maxLength={40} defaultValue={s.coachPrice} autoComplete="off" className="input" placeholder="$2,000 for 8 weeks" />
          <p className={hint}>Shown on the “with a coach” card. Empty keeps the price for the call.</p>
        </label>
        <button className="btn btn-primary">Save</button>
      </form>

      {/* the Claude connector */}
      <form id="connector" action={saveConnector} className="card mt-6 scroll-mt-6 space-y-4 p-6">
        <div>
          <h2 className="font-display text-xl font-bold text-ink">Their plan inside Claude</h2>
          <p className="mt-1 text-sm text-sub">
            A member with their own Claude account can connect their plan to it. Then they can ask Claude &ldquo;what&apos;s my next step?&rdquo; and tell it
            what they did today, and it lands in their plan. Claude can read their plan and write the daily note. Nothing else.
          </p>
        </div>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="connectorOpen" value="1" defaultChecked={s.connector} className="mt-1 h-5 w-5 accent-[var(--accent)]" />
          <span>
            <span className="font-semibold text-ink">Show &ldquo;Use it inside Claude&rdquo; to members</span>
            <span className={hint}>
              Try it yourself first: make a sample client on the dashboard, open its plan, and the card is at the bottom whether this is on or not.
            </span>
          </span>
        </label>
        <button className="btn btn-primary">Save</button>
      </form>

      <div className="card mt-6 p-6 text-sm leading-relaxed text-sub">
        <h2 className="font-display text-xl font-bold text-ink">What the site promises right now</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          <li>
            A {CALL.free ? "free " : ""}
            {CALL.minutes}-minute call, and a reply within {CALL.replyWithin}.
          </li>
          <li>A real person reads what gets turned in (for clients with a coach).</li>
          <li>No results, numbers or testimonials. Those go up when they&apos;re real.</li>
        </ul>
        <p className="mt-3 text-xs text-faint">These three are set in the site&apos;s copy. Ask for a change and it&apos;s one line.</p>
      </div>
    </div>
  );
}
