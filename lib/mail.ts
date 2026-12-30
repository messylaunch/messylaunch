// Login email delivery via Resend's plain HTTP API (no SDK dependency).
// Only used when RESEND_API_KEY is set; otherwise auth runs in dev mode.

// `invite` is the longer-lived link the owner sends a client from Mission Control.
export async function sendLoginEmail(to: string, link: string, opts: { invite?: boolean; days?: number } = {}) {
  const lasts = opts.invite ? `${opts.days ?? 7} days` : "15 minutes";
  const from = process.env.AUTH_EMAIL_FROM ?? "Messy Launch <onboarding@resend.dev>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: opts.invite ? "Your Messy Launch plan is ready 🚀" : "Your Messy Launch login link 🚀",
      html: `
        <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px">
          <h2 style="margin:0 0 8px">${opts.invite ? "Your plan is waiting" : "Ready for liftoff"}</h2>
          <p style="color:#555;line-height:1.6">Click the button below to log in to Messy Launch.
          This link works once and expires in ${lasts}.</p>
          <a href="${link}" style="display:inline-block;margin:16px 0;padding:12px 24px;background:#e05500;color:#fff;
             text-decoration:none;border-radius:10px;font-weight:600">Log in to Messy Launch</a>
          <p style="color:#999;font-size:13px">If you didn't request this, you can safely ignore it.</p>
        </div>`,
    }),
  });
  if (!res.ok) throw new Error(`Resend failed: ${res.status} ${await res.text()}`);
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

// A short "something needs you" email to the owner. It says what happened and
// links to Mission Control; phone numbers stay in Mission Control.
export async function sendOwnerAlert(to: string[], alert: { title: string; body?: string; link: string }) {
  if (!process.env.RESEND_API_KEY || !to.length) return;
  const from = process.env.AUTH_EMAIL_FROM ?? "Messy Launch <onboarding@resend.dev>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to,
      subject: alert.title.slice(0, 120),
      html: `
        <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px">
          <h2 style="margin:0 0 8px">${esc(alert.title)}</h2>
          ${alert.body ? `<p style="color:#555;line-height:1.6">${esc(alert.body)}</p>` : ""}
          <a href="${esc(alert.link)}" style="display:inline-block;margin:16px 0;padding:12px 24px;background:#e05500;color:#fff;
             text-decoration:none;border-radius:10px;font-weight:600">Open Mission Control</a>
        </div>`,
    }),
  });
  if (!res.ok) throw new Error(`Resend failed: ${res.status}`);
}

// The small action plan a visitor asked for (lib/action-plan.ts). The email is
// short on purpose: their first move and the link, so the plan itself is read
// on the page. Best-effort: until a sending domain is verified in Resend this
// only reaches the owner's own address, and the plan still opens on screen.
export async function sendPlanEmail(to: string, plan: { first: string; stuck: string; move: string; say?: string; question: string; link: string }) {
  if (!process.env.RESEND_API_KEY) return false;
  const from = process.env.AUTH_EMAIL_FROM ?? "Messy Launch <onboarding@resend.dev>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `${plan.first}, your small action plan`,
      html: `
        <div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#222">
          <p style="line-height:1.6">Hi ${esc(plan.first)},</p>
          <p style="line-height:1.6">Here's the plan we built from what you told us. The short version:</p>
          <p style="line-height:1.6;font-weight:700;font-size:18px;margin:16px 0 4px">${esc(plan.stuck)}</p>
          <p style="line-height:1.6;margin:0 0 4px"><strong>Your first move:</strong> ${esc(plan.move)}</p>
          ${plan.say ? `<p style="line-height:1.6;border-left:4px solid #e05500;padding-left:12px;color:#444">${esc(plan.say)}</p>` : ""}
          <a href="${esc(plan.link)}" style="display:inline-block;margin:16px 0;padding:12px 24px;background:#e05500;color:#fff;
             text-decoration:none;border-radius:10px;font-weight:600">Open my plan</a>
          <p style="line-height:1.6">One question back, and you can just reply to this email:</p>
          <p style="line-height:1.6;font-weight:600">${esc(plan.question)}</p>
          <p style="color:#999;font-size:13px;line-height:1.6">You asked for this on messylaunch.com. If that wasn't you, ignore it and you won't hear from us again.</p>
        </div>`,
    }),
  }).catch(() => null);
  return !!res?.ok;
}
