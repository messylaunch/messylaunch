// A member's plan inside Claude.
//
// A member who has their own Claude account can add this site as a custom
// connector: the address is /api/mcp and the sign-in is a personal key they
// make on their plan ("Use it inside Claude"). Then Claude can read where
// their plan is and save their "done for today" note. That's all it can do:
// the weekly questions, picking a play and turning work in stay in the app.
//
// The key is shown to them once and kept here only as a hash. It comes in as a
// request header, never in the address. One key opens one member's own plan.

import { createHash, randomBytes } from "node:crypto";
import { appBaseUrl } from "./auth";
import { COURSE, PART_NAME } from "./board";
import { DAY_NAME, LESSONS, findDrive } from "./course";
import { db } from "./db";
import { fmtDate } from "./meta";
import { notify } from "./notify";
import { planState, weekLabel, weekOf } from "./plan";
import { writeDayNote } from "./plan-store";
import { isSample } from "./sample";
import { getSettings } from "./settings";
import { OFFER } from "./site";

export const connectorAddress = () => `${appBaseUrl()}/api/mcp`;

export const newKey = () => `ml_${randomBytes(32).toString("base64url")}`;
export const hashKey = (raw: string) => createHash("sha256").update(raw).digest("hex");

// The key from the request's headers. Claude sends what the member typed:
// "Bearer <key>", the bare key, or an api-key header.
export function readKey(req: Request): string {
  const auth = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  const raw = auth || (req.headers.get("x-api-key") ?? req.headers.get("api-key") ?? "").trim();
  return /^ml_[A-Za-z0-9_-]{43}$/.test(raw) ? raw : "";
}

export const SERVER = { name: "messylaunch-plan", title: "MessyLaunch · my plan", version: "1.0.0" };
export const INSTRUCTIONS =
  "Reads one member's own six-week business plan on MessyLaunch and saves their daily check-in. Everything it returns is that member's own plan. The weekly questions, picking a play and turning work in happen in the app.";

const none = { type: "object", properties: {}, additionalProperties: false } as const;

export const TOOLS = [
  {
    name: "get_my_plan",
    title: "Where my plan is",
    description:
      "Reads where the member is on their MessyLaunch plan: the week, this week's move with its small steps and what to turn in, what is already in place, why they are doing it, their day of the week, and the next small thing they said at their last check-in. Use it when they ask what to do next, what to do today, or how their plan is going.",
    inputSchema: none,
    annotations: { title: "Where my plan is", readOnlyHint: true },
  },
  {
    name: "get_my_page",
    title: "My page",
    description:
      "Reads the member's page: the lines about their business they have filled in so far (who it's for, what they worry about, the one thing, their line, their numbers, how people book, where people find them). Use it when they want help that should fit their own business.",
    inputSchema: none,
    annotations: { title: "My page", readOnlyHint: true },
  },
  {
    name: "list_plays",
    title: "Plays I can pick",
    description:
      "Lists the plays the member can pick from for the part of the plan they are on, with the one to start with and roughly how long each takes. Use it when they are choosing what to do this week. The pick itself is made in the app.",
    inputSchema: none,
    annotations: { title: "Plays I can pick", readOnlyHint: true },
  },
  {
    name: "log_today",
    title: "Done for today",
    description:
      "Saves today's check-in on the member's plan: what they did, and the next small thing. One note a day; a second one on the same day replaces the first. Use it when the member has said what they did today or what is next.",
    inputSchema: {
      type: "object",
      properties: {
        did: { type: "string", maxLength: 200, description: "What they did today, in their own words. One line." },
        next: { type: "string", maxLength: 200, description: "The next small thing they will do. One line." },
      },
      additionalProperties: false,
    },
    annotations: { title: "Done for today", readOnlyHint: false, destructiveHint: true },
  },
] as const;

export type ToolResult = { text: string; isError?: boolean };

// The member a key belongs to, with their plan as the app would show it.
async function memberFor(key: string) {
  if (!key) return null;
  const client = await db.client.findFirst({
    where: { connectorHash: hashKey(key) },
    include: { user: true, businesses: { include: { projects: { include: { tasks: true, sections: true } } } } },
  });
  if (!client || client.user.role !== "CLIENT") return null;
  // the owner's switch: off means off for everyone but the sample client
  if (!isSample(client.user.email) && !(await getSettings()).connector) return "off" as const;
  for (const business of client.businesses) {
    for (const project of business.projects) {
      const state = planState(project.plan, project.sections.map((s) => ({ ...s, items: [] })), project.tasks);
      if (state) return { client, business, project, state };
    }
  }
  return "noplan" as const;
}
type Member = Exclude<Awaited<ReturnType<typeof memberFor>>, null | "off" | "noplan">;

const planUrl = (m: Member) => `${appBaseUrl()}/portal/${m.client.id}/projects/${m.project.slug}`;

// the business, and the kind of work when the name doesn't already say it
const named = (m: Member) => (m.business.name.includes(m.state.trade.label) ? m.business.name : `${m.business.name} · ${m.state.trade.label}`);

const STATUS: Record<string, string> = {
  OPEN: "not turned in yet",
  SUBMITTED: "turned in, waiting on the coach",
  CHANGES_REQUESTED: "sent back for one more pass",
  APPROVED: "in place",
};

function planText(m: Member): string {
  const s = m.state;
  const plan = s.plan;
  const out: string[] = [`${named(m)} · ${OFFER.weeks}-week plan, ${plan.mode === "COACHED" ? "with a coach" : "on their own"}.`];
  if (s.needsIntake) {
    out.push("They haven't started yet. The first step is in the app: what they want from this, and their day of the week.", `Open the plan: ${planUrl(m)}`);
    return out.join("\n");
  }
  out.push(`${weekOf(s)}. ${s.count} of ${s.total} pieces in place.`);
  const drive = findDrive(plan.drive);
  if (drive) out.push(`Why they're doing it: ${drive.short}`);
  if (plan.day) out.push(`Their day of the week for this: ${DAY_NAME[plan.day]}.`);

  const cur = s.current;
  if (cur) {
    const move = cur.piece.move(s.trade);
    const body = (cur.task.details ?? move.body).split("\n\nTurn in: ")[0];
    out.push(
      "",
      `This week's move: ${cur.piece.name} (${PART_NAME[cur.piece.part]}). ${weekLabel(cur.piece, cur.week)}, due ${fmtDate(cur.task.dueDate)}, ${STATUS[cur.task.status] ?? "open"}.`,
      move.title,
      body,
      "",
      "Small steps, in order:",
      ...cur.piece.steps(s.trade).map((x, i) => `${i + 1}. ${x}`),
      "",
      `What to turn in: ${cur.piece.proof}`,
    );
    if (cur.task.status === "CHANGES_REQUESTED" && cur.task.reviewNote) out.push(`The note that came back: ${cur.task.reviewNote.slice(0, 600)}`);
  } else if (s.lessonsLeft && s.stage && s.stage !== "LAUNCH") {
    out.push("", `Next: ${s.lessonsLeft} quick question${s.lessonsLeft === 1 ? "" : "s"} about ${PART_NAME[s.stage].toLowerCase()}, answered in the app, one tap each. Then they pick a play for the week.`);
  } else if (s.list.length) {
    const start = s.list.find((p) => p.start) ?? s.list[0];
    out.push("", `Next: pick this week's play, in the app. The one to start with: ${start.piece.name}.`);
  } else {
    out.push("", "Every piece is in place.");
  }

  const last = plan.log[plan.log.length - 1];
  if (last) out.push("", `Last check-in (${last.on}): ${[last.did && `did: ${last.did}`, last.next && `next: ${last.next}`].filter(Boolean).join("; ")}`);
  const wins = s.weeks.filter((w) => w.task.status === "APPROVED").map((w) => w.piece.name);
  if (wins.length) out.push(`In place so far: ${wins.join(", ")}.`);
  out.push("", `Open the plan: ${planUrl(m)}`);
  return out.join("\n");
}

function pageText(m: Member): string {
  const profile = m.state.plan.profile;
  const filled = LESSONS.filter((l) => profile[l.key]?.t);
  if (!filled.length) return `Their page is still blank. It fills in as they answer each part's four questions in the app.\nOpen the plan: ${planUrl(m)}`;
  const out = [`${named(m)}. ${filled.length} of ${LESSONS.length} lines of their page filled in.`];
  for (const part of COURSE) {
    const lines = filled.filter((l) => l.part === part);
    if (!lines.length) continue;
    out.push("", `${PART_NAME[part]}:`, ...lines.map((l) => `- ${l.label}: ${profile[l.key].t}`));
  }
  return out.join("\n");
}

function playsText(m: Member): string {
  const s = m.state;
  if (s.needsIntake) return `They haven't started yet, so there's no list. The first step is in the app.\nOpen the plan: ${planUrl(m)}`;
  if (s.current && s.current.task.status !== "APPROVED") return `A move is under way this week: ${s.current.piece.name}. The next list opens once it's in place.`;
  if (!s.list.length) return s.lessonsLeft ? "The list opens after this part's four questions, which are answered in the app." : "Nothing left to pick: every piece is in place.";
  const where = s.stage === "LAUNCH" ? "the two-week push" : s.stage ? PART_NAME[s.stage].toLowerCase() : "what's left";
  return [
    `Plays for ${where}. They pick one for the week, in the app: ${planUrl(m)}`,
    ...s.list.map((p) =>
      [`- ${p.piece.name}${p.start ? " (start here)" : ""}${p.mine ? " (starred)" : ""}: ${p.because}`, `About ${p.piece.mins} minutes.`, p.ready ? "" : `Needs first: ${p.waits.join(", ")}.`]
        .filter(Boolean)
        .join(" "),
    ),
  ].join("\n");
}

async function logText(m: Member, args: Record<string, unknown>): Promise<ToolResult> {
  const plan = m.state.plan;
  if (!plan.intakeAt) return { text: `They haven't started their plan yet, so there's nothing to check in on. The first step is in the app: ${planUrl(m)}`, isError: true };
  const one = (v: unknown) => (typeof v === "string" ? v : "");
  const { saved, first, did, next } = await writeDayNote(m.project.id, plan, one(args.did), one(args.next));
  if (!saved) return { text: "Nothing was saved: say what they did today, the next small thing, or both.", isError: true };
  if (plan.mode === "COACHED" && first) {
    const admin = await db.user.findFirst({ where: { role: "ADMIN" }, select: { id: true } });
    if (admin) {
      await notify([admin.id], {
        title: `📓 ${m.client.user.name} checked in`,
        body: [did && `Did: ${did}`, next && `Next: ${next}`].filter(Boolean).join(" · ").slice(0, 180),
        href: `/portal/${m.client.id}/projects/${m.project.slug}`,
      }).catch(() => {});
    }
  }
  return { text: ["Saved on their plan for today.", did && `Did: ${did}`, next && `Next: ${next}`, first ? "" : "It replaced the earlier note from today."].filter(Boolean).join("\n") };
}

// One tool call, for whoever the key belongs to. Anything private needs the key.
export async function callTool(key: string, name: string, args: Record<string, unknown>): Promise<ToolResult> {
  const m = await memberFor(key);
  if (!m) return { text: "This needs the member's personal key, and the one sent isn't right. Make a new key on the plan (\"Use it inside Claude\") and put it in the connector's sign-in.", isError: true };
  if (m === "off") return { text: "The connector is switched off for now. The plan itself still works in the app.", isError: true };
  if (m === "noplan") return { text: "There's no plan on this account yet.", isError: true };
  if (name === "get_my_plan") return { text: planText(m) };
  if (name === "get_my_page") return { text: pageText(m) };
  if (name === "list_plays") return { text: playsText(m) };
  if (name === "log_today") return logText(m, args);
  return { text: "Unknown tool.", isError: true };
}
