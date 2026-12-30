// The address a member gives Claude as a custom connector (lib/connector.ts).
//
// A small MCP server over plain HTTP: every POST is answered with one JSON
// reply, nothing is kept between requests. Listing the tools needs no key
// (the list is the same for everyone); every tool call does.

import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { INSTRUCTIONS, SERVER, TOOLS, callTool, readKey } from "@/lib/connector";

export const dynamic = "force-dynamic";

const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const MAX_BODY = 20_000;

type Msg = Record<string, unknown>;
const ok = (id: unknown, result: unknown) => ({ jsonrpc: "2.0", id, result });
const fail = (id: unknown, code: number, message: string) => ({ jsonrpc: "2.0", id, error: { code, message } });

async function handle(m: unknown, req: Request) {
  if (!m || typeof m !== "object" || Array.isArray(m)) return fail(null, -32600, "Invalid request");
  const msg = m as Msg;
  if (typeof msg.method !== "string") return "result" in msg || "error" in msg ? null : fail(msg.id ?? null, -32600, "Invalid request");
  if (msg.id === undefined || msg.id === null) return null; // a notification: nothing to answer
  const params = (msg.params && typeof msg.params === "object" ? msg.params : {}) as Msg;

  switch (msg.method) {
    case "initialize": {
      const want = typeof params.protocolVersion === "string" ? params.protocolVersion : "";
      return ok(msg.id, {
        protocolVersion: VERSIONS.includes(want) ? want : VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER,
        instructions: INSTRUCTIONS,
      });
    }
    case "ping":
      return ok(msg.id, {});
    case "tools/list":
      return ok(msg.id, { tools: TOOLS });
    case "tools/call": {
      const name = typeof params.name === "string" ? params.name : "";
      if (!TOOLS.some((t) => t.name === name)) return fail(msg.id, -32602, "Unknown tool");
      const args = (params.arguments && typeof params.arguments === "object" && !Array.isArray(params.arguments) ? params.arguments : {}) as Msg;
      try {
        const out = await callTool(readKey(req), name, args);
        if (name === "log_today" && !out.isError) revalidatePath("/portal");
        return ok(msg.id, { content: [{ type: "text", text: out.text }], isError: !!out.isError });
      } catch (e) {
        console.error("connector call failed", e);
        return ok(msg.id, { content: [{ type: "text", text: "That didn't work just now. Try again in a minute." }], isError: true });
      }
    }
    default:
      return fail(msg.id, -32601, "Method not found");
  }
}

export async function POST(req: Request) {
  const raw = await req.text().catch(() => "");
  if (raw.length > MAX_BODY) return NextResponse.json(fail(null, -32600, "Too large"), { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json(fail(null, -32700, "Parse error"), { status: 400 });
  }
  const batch = Array.isArray(body);
  const list = batch ? (body as unknown[]).slice(0, 20) : [body];
  const out = [];
  for (const m of list) {
    const r = await handle(m, req);
    if (r) out.push(r);
  }
  if (!out.length) return new Response(null, { status: 202 });
  return NextResponse.json(batch ? out : out[0], { headers: { "Cache-Control": "no-store" } });
}

// No stream to listen on and nothing kept between requests.
const no = () => new Response(null, { status: 405, headers: { Allow: "POST" } });
export { no as GET, no as DELETE };
