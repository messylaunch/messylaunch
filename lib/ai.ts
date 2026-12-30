// AI outline builder: describe the customer, get a course or project outline.
// Supports Anthropic Claude (ANTHROPIC_API_KEY) and DeepSeek (DEEPSEEK_API_KEY).
// When neither key is set, returns a sample outline so the flow can be demoed.

import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { db } from "./db";

export type OutlineItem = { title: string; type: string; content: string };
export type OutlineSection = { title: string; items: OutlineItem[] };
export type Outline = {
  kind: "COURSE" | "PROJECT";
  title: string;
  description: string;
  durationWeeks?: number;
  sections: OutlineSection[];
  tasks?: { title: string; details: string; assignedTo: "ADMIN" | "CLIENT" }[];
};

// ---- Provider detection ----

export type AIProvider = "anthropic" | "deepseek";

export function aiProvider(): AIProvider | null {
  if (process.env.DEEPSEEK_API_KEY) return "deepseek";
  if (process.env.ANTHROPIC_API_KEY) return "anthropic";
  return null;
}

export function aiConfigured(): boolean {
  return aiProvider() !== null;
}

export function aiProviderLabel(): string {
  const p = aiProvider();
  if (p === "deepseek") return "DeepSeek";
  if (p === "anthropic") return "Anthropic Claude";
  return "AI";
}

export function aiProviderModel(): string {
  const p = aiProvider();
  if (p === "deepseek") return process.env.DEEPSEEK_MODEL ?? "deepseek-chat";
  return process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5";
}

// ---- Quick help: direction, not answers ----
//
// A short reply for a client who's stuck on this week's piece. It runs only
// when a key is set; without one (or if the call fails) the portal still
// answers from the board itself, so this is never the only help on the page.

const DIRECTION_SYSTEM = `You are the quick-help voice inside Messy Launch, a coaching program that builds the business side of a small business one piece a week. An owner is stuck on this week's piece and has typed a question.

Give direction, not the finished answer:
1. In one sentence, name what is actually in the way.
2. Give the next two or three small steps they can take today, in the terms of their kind of work.
3. Make the call a good coach would make, and say plainly that it is okay to go with it.

Never write the finished thing for them (no complete bios, posts, scripts or price lists). The shape of it and one short example fragment is the most you give: it has to be theirs to work in their business. Never promise income, customers or results. If the question is outside business, say so in a line and point them back to this week's piece.

Under 120 words. Plain words, short sentences, no headings, no lists longer than three items.`;

// One short reply from whichever provider is configured. Null when there is no
// key, the call fails, or the model declines: callers always have a fallback.
async function shortReply(system: string, user: string): Promise<string | null> {
  const provider = aiProvider();
  if (!provider) return null;
  try {
    if (provider === "deepseek") {
      const deepseek = new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey: process.env.DEEPSEEK_API_KEY!, timeout: 12_000, maxRetries: 0 });
      const res = await deepseek.chat.completions.create({
        model: aiProviderModel(),
        max_tokens: 400,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      });
      return res.choices[0]?.message?.content?.trim() || null;
    }
    const anthropic = new Anthropic();
    const res = await anthropic.messages.create(
      // room for the model's own thinking as well as the short reply
      { model: aiProviderModel(), max_tokens: 2000, system, messages: [{ role: "user", content: user }] },
      { timeout: 12_000, maxRetries: 0 }
    );
    if (res.stop_reason === "refusal") return null;
    const out = res.content
      .filter((b) => b.type === "text")
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("\n")
      .trim();
    return out || null;
  } catch (e) {
    console.warn("[quick help] AI reply unavailable", e);
    return null;
  }
}

// `corner` is the helper answering (lib/team.ts): what they look after.
export async function coachDirection(question: string, context: string, corner?: string): Promise<string | null> {
  return shortReply(corner ? `${DIRECTION_SYSTEM}\n\nYour corner of the business: ${corner}` : DIRECTION_SYSTEM, `${context}\n\nTheir question: ${question}`);
}

// ---- A second look at what someone on their own turned in ----

const LOOK_SYSTEM = `You are one of the AI helpers inside Messy Launch, a program that builds the business side of a small business one piece a week. An owner working on their own has just turned in this week's piece and checked it against the list themselves. Give it a second look.

Reply in two or three short sentences: first what is strong in what they turned in (be specific to their words), then the one thing you would tighten next, as a suggestion. If what they turned in doesn't show the piece is actually in place, say plainly what's missing.

Never rewrite it for them. Never promise income, customers or results. Plain words. Under 70 words. No headings or lists.`;

export async function secondLook(context: string, corner?: string): Promise<string | null> {
  return shortReply(corner ? `${LOOK_SYSTEM}\n\nYour corner of the business: ${corner}` : LOOK_SYSTEM, context);
}

// ---- Constants ----

const ITEM_TYPE_LIST =
  "OVERVIEW, LESSON, TUTORIAL, SCENARIO, REAL_WORLD, BRAINSTORM, ASSIGNMENT, KNOWLEDGE_CHECK, CONCLUSION, BOOK_CALL";

const OUTLINE_SCHEMA = {
  type: "object" as const,
  properties: {
    title: { type: "string" },
    description: { type: "string" },
    durationWeeks: { type: "number" },
    sections: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          items: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                type: { type: "string" },
                content: { type: "string" },
              },
              required: ["title", "type", "content"],
            },
          },
        },
        required: ["title", "items"],
      },
    },
    tasks: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          details: { type: "string" },
          assignedTo: { type: "string", enum: ["ADMIN", "CLIENT"] },
        },
        required: ["title", "details", "assignedTo"],
      },
    },
  },
  required: ["title", "description", "sections"],
};

const SYSTEM_PROMPT = (kind: "COURSE" | "PROJECT") =>
  `You design ${kind === "COURSE" ? "courses" : "client projects"} for Messy Launch, a company that helps business owners through the messy early stage — getting clear on their offer, building their online presence, launching organically, and learning to run the business themselves.

A COURSE is premade and resellable: one goal, self-paced within a time frame (1/2/4/8 weeks), organized as modules containing items.
A PROJECT is a tailored collaboration with one client: same section/item structure, but it also has two-way tasks — things the client owes Michael (assignedTo CLIENT) and things Michael owes the client (assignedTo ADMIN) — with real deadlines and an approval flow.

Every item must use one of these types: ${ITEM_TYPE_LIST}. Write item content as practical, plain-spoken guidance (2-5 sentences or a short list). ${kind === "PROJECT" ? "Include 4-8 tasks split between ADMIN and CLIENT." : "Set a realistic durationWeeks of 1, 2, 4, or 8."}`;

// ---- Shared context builder ----

async function existingWorkContext(useExisting: boolean): Promise<string> {
  if (!useExisting) return "";
  const courses = await db.course.findMany({
    include: { modules: { include: { lessons: true }, orderBy: { order: "asc" } } },
  });
  const projects = await db.project.findMany({
    include: {
      business: true,
      sections: { include: { items: true }, orderBy: { order: "asc" } },
      tasks: true,
    },
  });
  const courseText = courses
    .map(
      (c) =>
        `COURSE: ${c.title} (${c.durationWeeks} wk)\n` +
        c.modules
          .map((m) => `  Module: ${m.title}\n` + m.lessons.map((l) => `    [${l.type}] ${l.title}`).join("\n"))
          .join("\n")
    )
    .join("\n\n");
  const projectText = projects
    .map(
      (p) =>
        `PROJECT: ${p.title} (for ${p.business.name})\n` +
        p.sections
          .map((s) => `  Section: ${s.title}\n` + s.items.map((i) => `    [${i.type}] ${i.title}`).join("\n"))
          .join("\n") +
        (p.tasks.length ? `\n  Tasks: ${p.tasks.map((t) => `(${t.assignedTo}) ${t.title}`).join("; ")}` : "")
    )
    .join("\n\n");
  return `\n\nHere are the outlines of past Messy Launch courses and projects. Use them as a rough framework — mirror their structure and pacing where it fits, but tailor everything to this customer:\n\n${courseText}\n\n${projectText}`;
}

// ---- Anthropic path (Claude) ----

async function generateWithAnthropic(
  kind: "COURSE" | "PROJECT",
  prompt: string,
  context: string
): Promise<Outline> {
  const system = SYSTEM_PROMPT(kind) + context;
  const anthropic = new Anthropic();
  const res = await anthropic.messages.create({
    model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5",
    max_tokens: 8000,
    system,
    messages: [{ role: "user", content: `Build a ${kind.toLowerCase()} outline for this customer/situation:\n\n${prompt}` }],
    tools: [
      {
        name: "save_outline",
        description: "Save the finished outline",
        input_schema: OUTLINE_SCHEMA,
      },
    ],
    tool_choice: { type: "tool", name: "save_outline" },
  });

  const toolUse = res.content.find((b) => b.type === "tool_use");
  if (!toolUse || toolUse.type !== "tool_use") throw new Error("AI did not return an outline");
  const out = toolUse.input as Omit<Outline, "kind">;
  return { kind, ...out };
}

// ---- DeepSeek path (OpenAI-compatible) ----

async function generateWithDeepSeek(
  kind: "COURSE" | "PROJECT",
  prompt: string,
  context: string
): Promise<Outline> {
  const system = SYSTEM_PROMPT(kind) + context;
  const deepseek = new OpenAI({
    baseURL: "https://api.deepseek.com/v1",
    apiKey: process.env.DEEPSEEK_API_KEY!,
  });

  const res = await deepseek.chat.completions.create({
    model: process.env.DEEPSEEK_MODEL ?? "deepseek-chat",
    max_tokens: 8000,
    temperature: 0.7,
    messages: [
      { role: "system", content: system },
      { role: "user", content: `Build a ${kind.toLowerCase()} outline for this customer/situation:\n\n${prompt}` },
    ],
    tools: [
      {
        type: "function",
        function: {
          name: "save_outline",
          description: "Save the finished outline",
          parameters: OUTLINE_SCHEMA,
        },
      },
    ],
    tool_choice: { type: "function", function: { name: "save_outline" } },
  });

  const toolCall = res.choices[0]?.message?.tool_calls?.[0];
  if (!toolCall || !("function" in toolCall) || toolCall.function.name !== "save_outline") {
    throw new Error("AI did not return an outline");
  }
  const out = JSON.parse(toolCall.function.arguments) as Omit<Outline, "kind">;
  return { kind, ...out };
}

// ---- Main entry point ----

export async function generateOutline(opts: {
  kind: "COURSE" | "PROJECT";
  prompt: string;
  useExisting: boolean;
}): Promise<Outline> {
  const provider = aiProvider();
  if (!provider) {
    return sampleOutline(opts.kind, opts.prompt);
  }

  const context = await existingWorkContext(opts.useExisting);

  if (provider === "deepseek") {
    return generateWithDeepSeek(opts.kind, opts.prompt, context);
  }
  return generateWithAnthropic(opts.kind, opts.prompt, context);
}

// ---- Deterministic fallback so the AI builder is demoable without any API key ----

function sampleOutline(kind: "COURSE" | "PROJECT", prompt: string): Outline {
  const topic = prompt.slice(0, 60) || "your customer";
  if (kind === "COURSE") {
    return {
      kind,
      title: `Launch Plan: ${topic}`,
      description: `(Sample outline — set ANTHROPIC_API_KEY or DEEPSEEK_API_KEY to generate real ones.) A guided path from idea to first customers for: ${prompt}`,
      durationWeeks: 4,
      sections: [
        {
          title: "Get Clear",
          items: [
            { title: "Where we're going", type: "OVERVIEW", content: "The goal of this course and what done looks like." },
            { title: "Your one person", type: "LESSON", content: "Define exactly who you help and the problem you solve." },
            { title: "Offer stack workshop", type: "BRAINSTORM", content: "List everything you could include in your offer, then rank it." },
          ],
        },
        {
          title: "Build the Basics",
          items: [
            { title: "Set up your page", type: "TUTORIAL", content: "Walk through building your one-page site step by step." },
            { title: "A business like yours", type: "REAL_WORLD", content: "How a similar business used this exact setup to get clients." },
            { title: "Publish it", type: "ASSIGNMENT", content: "Get your page live and send the link." },
          ],
        },
        {
          title: "Launch",
          items: [
            { title: "Did it stick?", type: "KNOWLEDGE_CHECK", content: "Five quick questions on your offer and funnel." },
            { title: "Wrap up", type: "CONCLUSION", content: "What you built and what to do every week from here." },
            { title: "Launch review call", type: "BOOK_CALL", content: "Book 30 minutes to review your launch together." },
          ],
        },
      ],
    };
  }
  return {
    kind,
    title: `Project: ${topic}`,
    description: `(Sample outline — set ANTHROPIC_API_KEY or DEEPSEEK_API_KEY to generate real ones.) A collaboration plan for: ${prompt}`,
    sections: [
      {
        title: "Kickoff",
        items: [
          { title: "What we're building together", type: "OVERVIEW", content: "Scope, timeline, and who owes what." },
          { title: "Kickoff call", type: "BOOK_CALL", content: "Book the kickoff so we can lock the plan." },
        ],
      },
      {
        title: "Build & Review",
        items: [
          { title: "How the tool works", type: "TUTORIAL", content: "Short walkthrough so you can make edits yourself." },
          { title: "First draft review", type: "ASSIGNMENT", content: "Review the draft and leave your notes." },
        ],
      },
      {
        title: "Launch",
        items: [{ title: "Go live checklist", type: "CONCLUSION", content: "Everything checked before we launch." }],
      },
    ],
    tasks: [
      { title: "Send 5 photos of your work", details: "Phone photos are fine — recent jobs, before/after if you have them.", assignedTo: "CLIENT" },
      { title: "Write a short bio", details: "3-4 sentences: who you are, who you help, why you started.", assignedTo: "CLIENT" },
      { title: "First website draft", details: "Build and share the first draft for review.", assignedTo: "ADMIN" },
      { title: "QR code + business card file", details: "Print-ready card with QR code to the new site.", assignedTo: "ADMIN" },
    ],
  };
}
