// "Something needs you": tells every admin in the app (and by web push when
// that's set up), and by email when email is set up. Best-effort all the way:
// an alert that fails must never fail the thing that caused it.

import { appBaseUrl } from "./auth";
import { db } from "./db";
import { sendOwnerAlert } from "./mail";
import { notify } from "./notify";

export async function alertOwner(alert: { title: string; body?: string; href: string; email?: boolean }) {
  const admins = await db.user.findMany({ where: { role: "ADMIN" }, select: { id: true, email: true } }).catch(() => []);
  if (!admins.length) return;
  await notify(
    admins.map((a) => a.id),
    { title: alert.title, body: alert.body, href: alert.href },
  ).catch(() => {});
  if (alert.email !== false) {
    await sendOwnerAlert(
      admins.map((a) => a.email),
      { title: alert.title, body: alert.body, link: `${appBaseUrl()}${alert.href}` },
    ).catch(() => {});
  }
}
