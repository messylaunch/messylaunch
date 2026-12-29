"use server";

// Quick help on a plan: "direction, not answers".
//
// Always answers from the board itself (the closest pieces, their next small
// steps, the call a coach would make, what to search). When keys are set it
// adds real videos (YOUTUBE_API_KEY) and a short written direction (an AI key).
// Both extras fail soft: the box never comes back empty.

import { redirect } from "next/navigation";
import { getSessionUser } from "./auth";
import { coachDirection } from "./ai";
import { helpFor, youtubeSearchUrl, type Play } from "./board";
import { db } from "./db";
import { projectParties } from "./notify";
import { planState } from "./plan";

export type HelpVideo = { title: string; by: string; url: string };
export type HelpState = {
  asked?: string;
  plays?: Play[];
  searches?: { label: string; url: string }[];
  videos?: HelpVideo[];
  direction?: string | null;
  error?: string;
};

async function findVideos(query: string): Promise<HelpVideo[]> {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return [];
  try {
    const url = new URL("https://www.googleapis.com/youtube/v3/search");
    url.search = new URLSearchParams({
      part: "snippet",
      type: "video",
      maxResults: "3",
      videoDuration: "short", // under four minutes: watch one, then go do it
      safeSearch: "strict",
      q: query,
      key,
    }).toString();
    const res = await fetch(url, { signal: AbortSignal.timeout(4000), cache: "no-store" });
    if (!res.ok) return [];
    const data = (await res.json()) as { items?: { id?: { videoId?: string }; snippet?: { title?: string; channelTitle?: string } }[] };
    return (data.items ?? [])
      .filter((it) => it.id?.videoId && it.snippet?.title)
      .map((it) => ({
        title: decodeEntities(it.snippet!.title!),
        by: it.snippet!.channelTitle ?? "",
        url: `https://www.youtube.com/watch?v=${it.id!.videoId}`,
      }));
  } catch {
    return [];
  }
}

const decodeEntities = (s: string) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, "“").replace(/&#39;/g, "’").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

export async function askHelp(_prev: HelpState, formData: FormData): Promise<HelpState> {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const projectId = String(formData.get("projectId") ?? "");
  const parties = await projectParties(projectId);
  // the plan's own client, or the coach: nobody else gets an answer about it
  if (!parties || (user.id !== parties.adminId && user.id !== parties.clientUserId)) redirect("/portal");

  const asked = String(formData.get("question") ?? "").trim().replace(/\s+/g, " ").slice(0, 300);
  if (asked.length < 3) return { error: "Type it the way you'd say it. One line is plenty." };

  const project = await db.project.findUnique({ where: { id: projectId }, include: { sections: { include: { items: true } }, tasks: true } });
  const state = project ? planState(project.plan, project.sections, project.tasks) : null;
  if (!state) return { error: "Quick help lives on your plan." };

  const current = state.current?.piece ?? null;
  const help = helpFor(asked, state.trade.key, current?.key);

  const [videos, direction] = await Promise.all([
    findVideos(help.searches[0] ?? asked),
    coachDirection(
      asked,
      [
        `Kind of work: ${state.trade.label}. They call the people who pay them “${state.trade.who}”.`,
        current ? `This week's piece: ${current.name}. It's in place when: ${current.done}` : "They are between pieces, choosing the next one.",
        current ? `This week's move: ${current.move(state.trade).body}` : "",
        `Pieces in place so far: ${state.count} of ${state.total}.`,
      ]
        .filter(Boolean)
        .join("\n")
    ),
  ]);

  return {
    asked,
    plays: help.plays,
    searches: help.searches.map((q) => ({ label: q, url: youtubeSearchUrl(q) })),
    videos,
    direction,
  };
}
