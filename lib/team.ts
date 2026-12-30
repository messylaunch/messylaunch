// The team: four AI helpers, one for each part of the business.
//
// They are drawn characters with object names (components/plan/Team.tsx), and
// every place they show says "AI". They are not staff and never pretend to be.
// Each one answers from the same quick-help path (lib/help.ts) with its own
// corner of the business in mind, and with the member's page in front of it.
// They only show when an AI key is set; without one the plan's quick help
// answers from the board as it always has.

import type { Part } from "./board";

export type Helper = {
  key: Part;
  name: string;
  role: string; // the part they look after, as the plan names it
  asks: string; // what to bring them, in a few words
  corner: string; // told to the model: what this helper looks after
};

export const TEAM: Helper[] = [
  {
    key: "WORK",
    name: "Bench",
    role: "The work",
    asks: "What you sell and how it shows",
    corner:
      "the work itself. The one thing they sell and the one line that says it, proof people can see (photos, reviews), their list of past customers, and for someone not paid yet, getting the first paid yes.",
  },
  {
    key: "MONEY",
    name: "Till",
    role: "Money",
    asks: "Your number, your price, saying it",
    corner:
      "money. What a job really costs them, what they keep, a price they can say out loud without flinching, a top option, raising the price, deposits and getting paid on time. Use their own numbers when they are given.",
  },
  {
    key: "MEETINGS",
    name: "Desk",
    role: "Meetings",
    asks: "Booking, “how much?”, following up",
    corner:
      "meetings. One way to book, what to say when someone asks “how much?”, the follow-up after a quote goes quiet, reminders, and bringing past customers back.",
  },
  {
    key: "AWARENESS",
    name: "Scout",
    role: "Awareness",
    asks: "Being found by the right people",
    corner:
      "awareness. Being findable where their customers already look, the people and places that send them work, a small weekly rhythm of showing up, and referrals from happy customers. No ad spend advice unless they ask.",
  },
];

export const findHelper = (key: string | null | undefined) => TEAM.find((h) => h.key === key);
