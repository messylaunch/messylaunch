"use server";

// "Use it inside Claude": making and removing a member's personal key.
// Identity comes from the session. A key can be made by the member themselves
// (when the owner has switched the connector on) or by the owner on the sample
// client. Anyone who may see the plan may turn a key off.

import { revalidatePath } from "next/cache";
import { getSessionUser } from "./auth";
import { hashKey, newKey } from "./connector";
import { db } from "./db";
import { isSample } from "./sample";
import { getSettings } from "./settings";

export type KeyState = { key?: string; error?: string };

async function who(clientId: string) {
  const user = await getSessionUser();
  if (!user || !clientId) return null;
  const client = await db.client.findUnique({ where: { id: clientId }, include: { user: true } });
  if (!client || client.user.role !== "CLIENT") return null;
  const self = user.role === "CLIENT" && user.client?.id === client.id;
  const owner = user.role === "ADMIN";
  if (!self && !owner) return null;
  return { client, self, owner, sample: isSample(client.user.email) };
}

export async function makeConnectorKey(_prev: KeyState, formData: FormData): Promise<KeyState> {
  const w = await who(String(formData.get("clientId") ?? ""));
  const allowed = w && (w.sample ? w.owner : w.self && (await getSettings()).connector);
  if (!w || !allowed) return { error: "That didn't work. Refresh the page and try again." };
  const key = newKey();
  await db.client.update({ where: { id: w.client.id }, data: { connectorHash: hashKey(key), connectorAt: new Date() } });
  revalidatePath("/portal");
  return { key };
}

export async function dropConnectorKey(formData: FormData) {
  const w = await who(String(formData.get("clientId") ?? ""));
  if (!w) return;
  await db.client.update({ where: { id: w.client.id }, data: { connectorHash: null, connectorAt: null } });
  revalidatePath("/portal");
}
