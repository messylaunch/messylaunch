import Link from "next/link";
import { createClient } from "@/lib/actions";
import { OFFER, SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  name: "Add their name.",
  email: "Add an email address. It's the name on their login.",
  exists: "Someone already has that email. Look for them under Clients.",
};

const label = "mb-1.5 block text-sm font-semibold text-ink";

// Add a client by hand. A link like
//   /admin/clients/new?name=…&email=…&businessName=…&trade=sales
// opens this form already filled in.
export default async function NewClient({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const q = await searchParams;
  const v = (k: string) => (typeof q[k] === "string" ? (q[k] as string) : "");
  const error = ERRORS[v("error")];

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/admin/clients" className="text-sm text-faint hover:text-sub">
        ← Clients
      </Link>
      <h1 className="mt-3 font-display text-3xl font-black text-ink">Add a client</h1>
      <p className="mt-1 text-sub">
        This makes their login and their business. Next you&apos;ll get a link to send them, and you can start their plan.
      </p>

      {error && (
        <p role="alert" className="mt-5 rounded-xl border border-err/40 bg-err/10 px-4 py-3 text-sm font-medium text-err">
          {error}
        </p>
      )}

      {v("lead") && !error && (
        <p className="mt-5 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-ink">
          Filled in from their request. Check the email, then add them. Their request gets marked converted, and anything they ticked on the
          site&apos;s board is already on their plan.
        </p>
      )}

      <form action={createClient} className="card mt-6 space-y-5 p-6">
        <input type="hidden" name="lead" value={v("lead")} />
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className={label}>Their name</span>
            <input name="name" required maxLength={80} defaultValue={v("name")} autoComplete="off" className="input" />
          </label>
          <label className="block">
            <span className={label}>Email</span>
            <input name="email" type="email" required maxLength={160} defaultValue={v("email")} autoComplete="off" className="input" />
          </label>
          <label className="block">
            <span className={label}>
              Phone <span className="font-normal text-faint">optional</span>
            </span>
            <input name="phone" type="tel" maxLength={30} defaultValue={v("phone")} autoComplete="off" className="input" />
          </label>
          <label className="block">
            <span className={label}>
              Business name <span className="font-normal text-faint">optional</span>
            </span>
            <input name="businessName" maxLength={80} defaultValue={v("businessName")} autoComplete="off" className="input" />
          </label>
        </div>

        <label className="block">
          <span className={label}>Kind of work</span>
          <select name="trade" defaultValue={v("trade")} className="input">
            <option value="">Not sure yet</option>
            {SITE.trades.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className={label}>Start them on</span>
          <select name="start" defaultValue={v("start") || "COACHED"} className="input">
            <option value="COACHED">
              The four-step plan, {OFFER.coach.name.toLowerCase()} (you review each move)
            </option>
            <option value="SOLO">
              The four-step plan, {OFFER.solo.name.toLowerCase()} (they check their own work; you read it and say one thing)
            </option>
            <option value="NONE">Nothing yet</option>
          </select>
        </label>

        <label className="block">
          <span className={label}>
            Private notes <span className="font-normal text-faint">only you see these</span>
          </span>
          <textarea name="notes" rows={3} maxLength={2000} defaultValue={v("notes")} className="input" />
        </label>

        <button className="btn btn-primary">Add client</button>
      </form>
    </div>
  );
}
