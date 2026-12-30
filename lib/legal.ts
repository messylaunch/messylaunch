// The plain-language privacy page and terms. Public copy, kept apart from
// lib/site.ts because it is long and changes for different reasons.
//
// This describes what the code actually does. If the code changes (a new
// form field, a new outside service), change this in the same commit.
// It was written to be clear and true; it has not been reviewed by a lawyer.

import { CALL, SITE } from "./site";

export const LEGAL_UPDATED = "December 29, 2026";

export type LegalSection = { title: string; body: string[]; list?: string[] };

export const PRIVACY: { title: string; lead: string; sections: LegalSection[] } = {
  title: "Privacy, in plain words.",
  lead: "What we take, why, who sees it, and how to get it deleted.",
  sections: [
    {
      title: "What you give us",
      body: ["Only what you type or tap:"],
      list: [
        "On the public pages: your first name, your phone number, an email if you add one, the kind of work you do, the note you tapped, any pieces you ticked on the board, and one line in your own words if you write one.",
        "If you ask to talk right now: your first name, your number, and what you type while it rings.",
        "If you become a client: your login email, your answers to the plan's questions, what you turn in each week, and your messages with your coach.",
      ],
    },
    {
      title: "What we use it for",
      body: [
        "To call or text you about what you asked for, to set up your plan, and to run it with you. That's all. We don't sell it, rent it, or hand it to anyone for their own marketing.",
      ],
    },
    {
      title: "Calls and texts",
      body: [
        "Giving us your number means we can call or text you about your request. It's a person reaching out, a handful of messages at most. Reply STOP and we stop. Your carrier's normal message and data rates apply.",
        "We don't record calls.",
      ],
    },
    {
      title: "Who else touches it",
      body: ["The companies whose tools run this site hold the data for us, and only to do that job:"],
      list: [
        "Website hosting and the database the site runs on.",
        "The email service that sends login links and alerts us when someone writes in.",
        "The customer list we keep our contacts in, when one is connected.",
        "The payment company you pay through, if you buy the plan. Your card details go to them. We never see or store them. They tell us that you paid, and the name and email you paid with, so we can open your plan.",
        "If quick help uses an AI model, the question you type there is sent to that model's provider to write the answer, along with what's on your page in the plan and, when you check a move in on your own, what you turned in. Don't put anything private in those boxes.",
        "If you connect your plan to your own Claude account (\"Use it inside Claude\"), Claude can read your plan and your page and save your daily note, and what it reads is handled under your agreement with them. You can turn it off on your plan at any time.",
      ],
    },
    {
      title: "Counting visits",
      body: [
        "We count how many people reach each step of the page (landed, tapped a note, opened the form), and which link they came in on. Those are plain totals. They aren't tied to you, and we don't use advertising trackers.",
        "If you log in, the site sets one cookie to keep you logged in. Your light or dark setting is remembered on your device.",
      ],
    },
    {
      title: "Keeping and deleting",
      body: [
        "We keep a request for as long as it's useful to follow up on, and a client's plan for as long as they're a client and a reasonable time after.",
        "Want yours gone, or want to see what we have? Reply to any text or email from us and say so. We'll do it and tell you when it's done.",
      ],
    },
    {
      title: "Kids",
      body: ["This site is for adults running or starting a business. It isn't meant for anyone under 18."],
    },
    {
      title: "Changes",
      body: ["If this page changes in a way that matters, the date at the top changes with it."],
    },
  ],
};

export const TERMS: { title: string; lead: string; sections: LegalSection[] } = {
  title: "Terms, in plain words.",
  lead: "What you get, what we promise, and what we don't.",
  sections: [
    {
      title: "What this is",
      body: [
        `${SITE.name} is coaching and a planning tool for the business side of your work: getting known, getting booked, getting paid. The ${CALL.free ? "free " : ""}first call costs nothing and commits you to nothing.`,
      ],
    },
    {
      title: "What it isn't",
      body: [
        "It isn't legal, tax, accounting or financial advice, and it doesn't replace a licence, a permit or a professional who knows your local rules. When a question is one of those, we'll say so and point you to who decides.",
        "We don't promise results. Nobody honestly can. What happens depends on your work, your market, and what you do with the plan. The example plans on this site are examples, not anyone's results.",
      ],
    },
    {
      title: "Paying",
      body: [
        "Prices are the ones shown on the page when you buy. Payment is taken by the payment company on the checkout page.",
        "If the page you bought from named a money-back period, that's the deal: ask inside it and you get all of it back. Coaching terms are agreed with you before you pay for coaching.",
      ],
    },
    {
      title: "Your account",
      body: [
        "Your login is for you. Keep the link we send you to yourself. If you think someone else has got into your account, tell us and we'll lock it and send you a new one.",
      ],
    },
    {
      title: "Your work stays yours",
      body: [
        "What you write, upload and turn in belongs to you. We use it to coach you and for nothing else. We won't show your board, your numbers or your name publicly unless you say yes first.",
        "The plan, the pieces and the wording of the moves are ours. Use them in your own business as much as you like. Please don't resell or republish them.",
      ],
    },
    {
      title: "Being decent",
      body: [
        "Don't use the site to break the law, to send spam, or to get at anyone else's account. We can close an account that does.",
      ],
    },
    {
      title: "If something goes wrong",
      body: [
        "We do our best to keep the site up and your plan safe, and we don't guarantee it will never be down. As far as the law allows, what we owe you if something goes wrong is limited to what you paid us in the three months before it.",
      ],
    },
    {
      title: "Changes",
      body: ["If these terms change in a way that matters, the date at the top changes with it. Using the site after that means you're okay with the new ones."],
    },
  ],
};
