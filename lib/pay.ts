// Paying opens the door.
//
// The plan is sold through a payment link (Settings). When the owner's payment
// account key is set (STRIPE_SECRET_KEY), the page people land on after paying
// can check the payment itself and let them straight in: no waiting for a text.
// Without the key, or if anything here is unsure, nothing changes: the page
// takes their details and the owner lets them in by hand, as before.
//
// The payment link's "after payment" address has to be
//   https://<site>/kit/thanks?session_id={CHECKOUT_SESSION_ID}
// so the checkout's id comes back with them.

export const payConfigured = () => !!process.env.STRIPE_SECRET_KEY;

const DAY = 24 * 60 * 60 * 1000;
export const CLAIM_WINDOW = DAY; // how long after paying the link still opens the door

// Tests point this at a stand-in on this machine. Anything else is ignored.
function apiBase() {
  const b = process.env.STRIPE_API_BASE ?? "";
  return /^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(b) ? b : "https://api.stripe.com";
}

async function get(path: string): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(`${apiBase()}/v1/${path}`, {
      headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? ((await res.json()) as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const sameLink = (a: string, b: string) => {
  try {
    const x = new URL(a);
    const y = new URL(b);
    return x.origin === y.origin && x.pathname.replace(/\/+$/, "") === y.pathname.replace(/\/+$/, "");
  } catch {
    return false;
  }
};

export type Payment = { id: string; email: string; name: string; phone: string; yearly: boolean; paidAt: Date };

// A finished, paid checkout for THIS plan's payment link, made in the last day.
// Null for anything else: unpaid, another product, an old link, a made-up id.
export async function readPayment(sessionId: string, payUrl: string): Promise<Payment | null> {
  if (!payConfigured() || !payUrl || !/^cs_(test|live)_[A-Za-z0-9]{8,200}$/.test(sessionId)) return null;
  const s = await get(`checkout/sessions/${sessionId}`);
  if (!s || s.id !== sessionId || s.status !== "complete" || s.payment_status !== "paid") return null;

  const paidAt = new Date(Number(s.created) * 1000);
  if (Number.isNaN(paidAt.getTime()) || Date.now() - paidAt.getTime() > CLAIM_WINDOW) return null;

  // it has to be this plan, not something else sold from the same account
  const linkId = str(s.payment_link);
  if (!/^plink_[A-Za-z0-9]+$/.test(linkId)) return null;
  const link = await get(`payment_links/${linkId}`);
  if (!link || !sameLink(str(link.url), payUrl)) return null;

  const who = (s.customer_details && typeof s.customer_details === "object" ? s.customer_details : {}) as Record<string, unknown>;
  const email = str(who.email).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) return null;
  return { id: sessionId, email, name: str(who.name).slice(0, 80), phone: str(who.phone).slice(0, 30), yearly: s.mode === "subscription", paidAt };
}
