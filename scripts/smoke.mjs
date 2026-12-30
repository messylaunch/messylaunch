#!/usr/bin/env node
// Route smoke test: boots the production build and checks every route returns 200.
// Usage: npm run build && node scripts/smoke.mjs
// Exits non-zero on any failure. Requires a seeded database.

import { spawn } from "node:child_process";

const PORT = process.env.SMOKE_PORT ?? "3100";
const BASE = `http://localhost:${PORT}`;

const server = spawn("npx", ["next", "start", "-p", PORT], { stdio: "pipe" });
const kill = () => { try { server.kill("SIGTERM"); } catch {} };
process.on("exit", kill);

async function waitForServer(tries = 40) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(BASE, { redirect: "manual" });
      if (res.status < 500) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("server never came up");
}

async function main() {
  await waitForServer();

  // public pages → 200; protected areas must REDIRECT logged-out visitors
  const routes = [
    ["/start", 200],
    ["/", 200],
    ["/?note=m1&from=smoke", 200],
    ["/first", 200],
    ["/kit", 200],
    ["/kit/thanks", 200],
    ["/privacy", 200],
    ["/words", 200],
    ["/terms", 200],
    // the first site's pages are retired: old links land on the new front door
    ["/niches", 307],
    ["/niches/coatings-trades", 307],
    ["/niches/coatings-trades/garage-floor-epoxy", 307],
    ["/work", 307],
    ["/inside", 307],
    ["/go/food-trucks", 307],
    ["/go/food-trucks/checklist", 307],
    ["/login", 200],
    ["/manifest.webmanifest", 200],
    ["/sw.js", 200],
    ["/offline.html", 200],
    ["/definitely-not-a-page", 404],
    // auth walls (307 = redirected to /login)
    ["/portal", 307],
    ["/admin", 307],
    ["/admin/courses", 307],
    ["/admin/projects", 307],
    ["/admin/projects/better-man-website-build", 307],
    ["/admin/clients", 307],
    ["/admin/ai", 307],
    ["/admin/leads", 307],
    ["/admin/settings", 307],
    ["/portal/anyone/lessons/anything", 307],
  ];

  let failed = 0;
  for (const [route, expect] of routes) {
    let status = "ERR";
    try {
      status = (await fetch(`${BASE}${route}`, { redirect: "manual" })).status;
    } catch {}
    const ok = status === expect;
    if (!ok) failed++;
    console.log(`${ok ? "✓" : "✗"} ${route} → ${status}${ok ? "" : ` (expected ${expect})`}`);
  }

  // API smoke: AI generate must refuse anonymous callers
  const gen = await fetch(`${BASE}/api/ai/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind: "COURSE", prompt: "smoke test", useExisting: false }),
  });
  const genOk = gen.status === 403;
  if (!genOk) failed++;
  console.log(`${genOk ? "✓" : "✗"} POST /api/ai/generate (anon) → ${gen.status} (expected 403)`);

  const notif = await fetch(`${BASE}/api/notifications`);
  const notifOk = notif.status === 401;
  if (!notifOk) failed++;
  console.log(`${notifOk ? "✓" : "✗"} GET /api/notifications (anon) → ${notif.status} (expected 401)`);

  // the instant call: anyone may ask if it's on; only an admin sees the inbox
  // or flips the switch; a request can't be read without its key
  const checks = [
    ["GET /api/call (anon)", () => fetch(`${BASE}/api/call`), 200],
    ["GET /api/call/inbox (anon)", () => fetch(`${BASE}/api/call/inbox`), 401],
    [
      "POST /api/call/inbox (anon)",
      () => fetch(`${BASE}/api/call/inbox`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "open", minutes: 60 }) }),
      401,
    ],
    ["GET /api/call/[id] (no key)", () => fetch(`${BASE}/api/call/anything`), 404],
    // the daily reminder: safe to call by hand (a plan is nudged once a day at most)
    ["GET /api/cron/nudge", () => fetch(`${BASE}/api/cron/nudge`), 200],
    // the Claude connector: lists its tools to anyone, opens no plan without a member's key
    [
      "POST /api/mcp (tools, then a call with no key)",
      async () => {
        const rpc = (method, params) =>
          fetch(`${BASE}/api/mcp`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) }).then((r) => r.json());
        const tools = await rpc("tools/list", {});
        const call = await rpc("tools/call", { name: "get_my_plan", arguments: {} });
        return tools.result?.tools?.length === 4 && call.result?.isError === true ? new Response(null, { status: 200 }) : new Response(null, { status: 500 });
      },
      200,
    ],
    // after-payment claim: answers, and lets nobody in, without a real paid checkout
    [
      "POST /api/kit/claim (made-up checkout)",
      async () => {
        const res = await fetch(`${BASE}/api/kit/claim`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ session: "cs_test_madeup0001" }) });
        const json = await res.clone().json().catch(() => ({}));
        return json.ok === false && !res.headers.get("set-cookie") ? res : new Response(null, { status: 500 });
      },
      200,
    ],
    [
      "POST /api/leads (no name)",
      () => fetch(`${BASE}/api/leads`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: "5550100" }) }),
      400,
    ],
  ];
  for (const [label, run, expect] of checks) {
    let status = "ERR";
    try {
      status = (await run()).status;
    } catch {}
    const ok = status === expect;
    if (!ok) failed++;
    console.log(`${ok ? "✓" : "✗"} ${label} → ${status} (expected ${expect})`);
  }

  kill();
  if (failed) {
    console.error(`\n${failed} route(s) failed`);
    process.exit(1);
  }
  console.log("\nAll routes healthy 🚀");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  kill();
  process.exit(1);
});
