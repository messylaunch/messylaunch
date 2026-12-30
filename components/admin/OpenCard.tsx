import Link from "next/link";
import { aiConfigured } from "@/lib/ai";
import type { Settings } from "@/lib/settings";

type Item = { done: boolean; name: string; now: string; fix: string; href?: string; extra?: boolean };

// "Can someone buy today?" Every switch a customer runs into, whether it's on,
// and what they see while it's off. The first five are needed to sell at all;
// the rest make it better. It reads settings and which keys are set: never a
// value, never a price.
export function OpenCard({ settings }: { settings: Settings }) {
  const { kit } = settings;
  const email = !!process.env.RESEND_API_KEY && !!process.env.AUTH_EMAIL_FROM;
  const items: Item[] = [
    { done: !!settings.callerName, name: "Your name", now: "The site says “a real person reaches out”, with no name.", fix: "Type your first name", href: "/admin/settings" },
    { done: settings.hasPhoto, name: "Your photo", now: "“Why this exists” shows with no face beside it.", fix: "Add a photo", href: "/admin/settings" },
    { done: !!kit.price, name: "A price", now: "“On your own” reads “Not open yet”.", fix: "Set the price", href: "/admin/settings#offer" },
    { done: kit.payUrl.startsWith("https://"), name: "A payment link", now: "Nobody can pay. The plan page collects “text me when it opens”.", fix: "Paste your payment link", href: "/admin/settings#offer" },
    { done: kit.open, name: "The plan switched open", now: "Even with a price and a link, it stays closed until you open it.", fix: "Open it", href: "/admin/settings#offer" },
    { done: email, name: "Emails that reach people", now: "A visitor's plan opens on their screen, but no copy is emailed. Sign-in emails only reach you.", fix: "Verify your sending domain where your email is sent from, then add AUTH_EMAIL_FROM where the site is hosted" },
    { done: kit.auto, name: "Paying lets them straight in", now: "After paying they fill a form and you make their account by hand.", fix: "Add STRIPE_SECRET_KEY where the site is hosted", extra: true },
    { done: aiConfigured(), name: "The AI helpers", now: "Members don't see Bench, Till, Desk or Scout. The board still answers.", fix: "Add an AI key where the site is hosted", extra: true },
    { done: !!kit.kickoff, name: "A kickoff date", now: "The sign-up can't say “save my seat”.", fix: "Type when it is", href: "/admin/settings#offer", extra: true },
  ];
  const need = items.filter((i) => !i.extra);
  const left = need.filter((i) => !i.done).length;
  const extrasLeft = items.filter((i) => i.extra && !i.done).length;
  if (!left && !extrasLeft) return null;
  const done = need.length - left;

  return (
    <section className="card overflow-hidden p-0">
      <div className={`px-5 py-4 sm:px-6 ${left ? "bg-warn/10" : "bg-ok/10"}`}>
        <p className="eyebrow">{left ? "Before anyone can buy" : "Open for business"}</p>
        <h2 className="mt-1 font-display text-2xl font-extrabold leading-tight tracking-tight text-ink">
          {left ? `${done} of ${need.length} switched on. A customer who likes it today can't pay.` : "Someone can buy today. A few extras are still off."}
        </h2>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" aria-hidden>
          <div className={`h-full rounded-full ${left ? "bg-warn" : "bg-ok"}`} style={{ width: `${Math.round((done / need.length) * 100)}%` }} />
        </div>
      </div>
      <ul className="divide-y divide-line">
        {items
          .filter((i) => !i.done || !i.extra)
          .map((i) => (
            <li key={i.name} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 sm:px-6">
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 text-xs font-extrabold ${i.done ? "border-ok bg-ok/15 text-ok" : "border-line text-faint"}`} aria-hidden>
                {i.done ? "✓" : ""}
              </span>
              <div className="min-w-0 flex-1">
                <p className={`font-semibold ${i.done ? "text-sub" : "text-ink"}`}>
                  {i.name}
                  {i.extra && <span className="ml-2 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-faint">extra</span>}
                </p>
                {!i.done && <p className="text-sm text-sub">{i.now}</p>}
              </div>
              {!i.done &&
                (i.href ? (
                  <Link href={i.href} className="btn btn-ghost shrink-0 text-sm">
                    {i.fix} →
                  </Link>
                ) : (
                  <p className="max-w-xs text-xs leading-snug text-faint">{i.fix}</p>
                ))}
            </li>
          ))}
      </ul>
    </section>
  );
}
