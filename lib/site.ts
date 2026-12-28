// Every word on the public site lives here, plus the tap-through content
// (the notes, the questions, and the "first move" each answer leads to).
//
// One brand = one object of this shape. Spin-off brands get their own copy of
// SITE with different words; the experience component reads whatever it's given.
//
// Ground rules for anything written here:
//   • The reader is already good at their work and already has customers.
//     Never talk to them like they're starting out.
//   • No invented proof: no testimonials, numbers, or guarantees that aren't real.
//   • Short. If a line needs a second sentence, it's probably two lines.

export type ProblemKey = "AWARENESS" | "MEETINGS" | "MONEY";

export type Note = { id: string; problem: ProblemKey; text: string };

export type Trade = {
  key: string;
  label: string;
  who: string; // what they call the people who pay them
  one: string; // …and one of them
  proof: string; // the thing they'd photograph
  room: string; // where those people already gather
  ask: string; // the one question to ask before quoting a price
  back: string; // the message that brings a past customer back
};

export type Move = { title: string; body: string };

// ---------------------------------------------------------------------------
// The call. Everything that is a promise to a visitor is set here, in one place.
// ---------------------------------------------------------------------------
export const CALL = {
  minutes: 20,
  free: true,
  replyWithin: "a day",
  // Set NEXT_PUBLIC_BOOKING_URL (a calendar link) to offer "pick a time now"
  // after someone leaves their number.
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL ?? "",
  // The panel's #1 ask before giving a phone number was a name and a face.
  // Fill these in to show them next to the form.
  caller: { name: "", photoUrl: "" },
  // Leave empty to keep price off the page; any text here shows under the offer.
  priceLine: "",
};

// How long the work together runs. Used in the two places the site mentions it.
export const OFFER = { weeks: 8 };

export const SITE = {
  name: "MessyLaunch",
  tagline: "Great at the work. Guessing at the business.",
  meta: {
    title: "MessyLaunch — great at the work, guessing at the business",
    description:
      "You're good at what you do. We help with the rest: getting known, getting booked, and getting paid what it's worth. Tap what's loudest and get your first move in a minute.",
  },

  nav: { cta: "Free call", login: "Log in" },

  hero: {
    lead: "You're great at the work.",
    question: { before: "What's still a ", mark: "mess", after: "?" },
    hint: "Tap the one that sounds like you.",
    skip: "Rather just talk?",
    skipCta: "Get a call or a text",
  },

  // The pile. Phones show the first six (two per problem); wider screens show all nine.
  notes: [
    { id: "a1", problem: "AWARENESS", text: "Great weeks. Then dead ones." },
    { id: "m1", problem: "MEETINGS", text: "They ask “how much?” Then vanish." },
    { id: "d1", problem: "MONEY", text: "Booked solid. Still broke." },
    { id: "a2", problem: "AWARENESS", text: "Referrals dried up." },
    { id: "m2", problem: "MEETINGS", text: "Lots of likes. No bookings." },
    { id: "d2", problem: "MONEY", text: "Scared to raise my price." },
    { id: "a3", problem: "AWARENESS", text: "I post. Crickets." },
    { id: "m3", problem: "MEETINGS", text: "Always chasing people down." },
    { id: "d3", problem: "MONEY", text: "Same money as last year." },
  ] satisfies Note[],

  problems: {
    AWARENESS: {
      verdict: { before: "That's an ", mark: "awareness", after: " problem." },
      line: "The work is good. Not enough of the right people know it yet.",
      question: "How do people find you now?",
      options: [
        { key: "wom", label: "Word of mouth" },
        { key: "post", label: "I post. Not much happens." },
        { key: "search", label: "Google or search" },
        { key: "none", label: "Honestly, they don't" },
      ],
    },
    MEETINGS: {
      verdict: { before: "That's a ", mark: "meetings", after: " problem." },
      line: "People are interested. They're not turning into booked, paying customers.",
      question: "Someone's interested. Then what?",
      options: [
        { key: "vanish", label: "They ask the price and vanish" },
        { key: "chase", label: "I end up chasing them" },
        { key: "few", label: "They book. Just not enough of them." },
        { key: "nostep", label: "There's no clear next step" },
      ],
    },
    MONEY: {
      verdict: { before: "That's a ", mark: "money", after: " problem." },
      line: "You're busy enough. The price and the profit haven't caught up.",
      question: "Raising your price feels…",
      scale: { low: "Easy", high: "Terrifying" },
    },
  },

  tradeQuestion: "What's the work?",
  trades: [
    {
      key: "cars",
      label: "Cars & detailing",
      who: "customers",
      one: "customer",
      proof: "before-and-afters",
      room: "the gym lot, the office park, or a dealership service lane",
      ask: "“What's it been through: kids, dogs, or a road trip?”",
      back: "“It's been about a month. Want me back out this week?”",
    },
    {
      key: "trades",
      label: "Trades & home",
      who: "customers",
      one: "customer",
      proof: "finished jobs",
      room: "the supply house, the neighborhood group, or a realtor's office",
      ask: "“What's the space, and when do you need it done?”",
      back: "“How's it holding up? I'm in your area next week.”",
    },
    {
      key: "food",
      label: "Food",
      who: "customers",
      one: "customer",
      proof: "today's menu",
      room: "the office park at lunch, the school pickup line, or the weekend market",
      ask: "“What's the occasion, and how many people?”",
      back: "“Anything coming up? I'm booking the next two weeks.”",
    },
    {
      key: "beauty",
      label: "Hair, nails & beauty",
      who: "clients",
      one: "client",
      proof: "fresh work",
      room: "the gym, the shop next door, or the campus",
      ask: "“What look are you going for, and when's the day?”",
      back: "“You're due. I've got Tuesday or Wednesday open.”",
    },
    {
      key: "fitness",
      label: "Fitness",
      who: "clients",
      one: "client",
      proof: "client wins",
      room: "the run club, an office wellness chat, or the physio down the road",
      ask: "“What have you tried, and what date are you working toward?”",
      back: "“Ready for another round? Two spots are opening.”",
    },
    {
      key: "creative",
      label: "Photo, video & music",
      who: "clients",
      one: "client",
      proof: "your three best pieces",
      room: "the venue, the league group chat, or the studio next door",
      ask: "“What's it for, and when do you need it?”",
      back: "“Got anything coming up this season? I'm booking now.”",
    },
    {
      key: "sales",
      label: "Sales",
      who: "buyers",
      one: "buyer",
      proof: "happy handovers",
      room: "the credit union, the barbershop, or a community group",
      ask: "“What matters most: the payment, the timing, or the exact one?”",
      back: "“How's it treating you? Know anyone who's looking?”",
    },
    {
      key: "other",
      label: "Something else",
      who: "customers",
      one: "customer",
      proof: "your best recent work",
      room: "the one place they already gather",
      ask: "“What do you need, and by when?”",
      back: "“It's been a while. Want to get on the calendar?”",
    },
  ] satisfies Trade[],

  move: {
    eyebrow: "Your first move · this week",
    cta: "Get my next two moves",
    ctaNote: `${CALL.free ? "Free " : ""}${CALL.minutes}-minute call. Or we text, if you'd rather.`,
    again: "Pick a different one",
    back: "Back",
  },

  call: {
    title: "Where do we reach you?",
    sub: `${CALL.free ? "Free. " : ""}${CALL.minutes} minutes. You leave with your next two moves.`,
    name: "First name",
    phone: "Phone number",
    prefer: { call: "Call me", text: "Text me first" },
    timeLabel: "Best time",
    times: [
      { key: "morning", label: "Morning" },
      { key: "afternoon", label: "Afternoon" },
      { key: "evening", label: "Evening" },
    ],
    submit: "Get my next two moves",
    sending: "Sending…",
    fine: "We only use this to reach you about the call.",
    stepsTitle: "On the call",
    steps: [
      "You show us the mess.",
      "We map your next two moves, for your business.",
      `If it's a fit, we walk you through the ${OFFER.weeks} weeks. If not, keep the moves.`,
    ],
    who: "A real person reaches out. No bots.",
    errors: {
      name: "Add your first name.",
      phone: "Add a phone number we can reach you on.",
      failed: "That didn't send. Try once more.",
    },
  },

  sent: {
    title: (name: string) => `You're in, ${name}.`,
    line: (prefer: "call" | "text") =>
      `We'll ${prefer === "text" ? "text" : "call"} you within ${CALL.replyWithin} to lock a time.`,
    book: "Or pick a time right now",
    keep: "Your first move, so you can start today:",
    noMove: "Want a head start? Find your first move.",
    home: "Back to the top",
  },

  // ----- below the fold: for the people who scroll instead of tap -----
  four: {
    eyebrow: "How a business actually runs",
    title: "Four things. You already have the hard one.",
    parts: [
      { key: "AWARENESS", name: "Awareness", line: "The right people know you." },
      { key: "MEETINGS", name: "Meetings", line: "They reach out and book." },
      { key: "MONEY", name: "Money", line: "You're paid what it's worth." },
      { key: "WORK", name: "The work", line: "You deliver. You've got this one." },
    ],
    after: "We build the other three with you, backwards from the work you already do.",
  },

  how: {
    title: `${OFFER.weeks} weeks. Small steps. A real person.`,
    cards: [
      { name: "Learn the why", line: "Short lessons on why each piece works. Nothing to binge." },
      { name: "Take one small step", line: "Then one small step in your own business. No template." },
      {
        name: "Never stuck alone",
        line: "Message when you're stuck. Call when you need one. AI does the heavy lifting. A real person keeps you moving.",
      },
    ],
  },

  isnt: {
    title: "What this isn't.",
    items: ["A course to binge and forget.", "A system you have to install.", "“Post three times a day.”"],
    after: "It's already in your business. We pull it out.",
  },

  close: {
    title: "Bring the mess.",
    line: `${CALL.free ? "Free. " : ""}${CALL.minutes} minutes. You leave with your next two moves.`,
    cta: "Get my next two moves",
  },

  footer: { strip: "bring the mess" },

  notFound: {
    title: "That page isn't here.",
    line: "It moved, or it never existed.",
    home: "Back home",
  },
};

// ---------------------------------------------------------------------------
// First moves. Small enough to do this week, specific enough to their trade.
// ---------------------------------------------------------------------------

export function fearBand(n: number): "low" | "mid" | "high" {
  if (n <= 3) return "low";
  if (n <= 7) return "mid";
  return "high";
}

export function getMove(problem: ProblemKey, answer: string, t: Trade): Move {
  if (problem === "AWARENESS") {
    switch (answer) {
      case "wom":
        return {
          title: "Ask for the referral you've been waiting on.",
          body: `Text your last five happy ${t.who} today: “Who else do you know who needs this?” Word of mouth works. It's waiting on you to ask.`,
        };
      case "post":
        return {
          title: "Stop posting to everybody.",
          body: `Pick one kind of customer. Make your next three posts answer the question they ask you most, and show ${t.proof}. Same person, three times.`,
        };
      case "search":
        return {
          title: "Win the search you're already in.",
          body: `Add five photos of ${t.proof} to your Google profile this week, and ask three recent ${t.who} for a review. People who search decide right there.`,
        };
      default:
        return {
          title: "Go where they already are.",
          body: `Your ${t.who} already gather somewhere: ${t.room}. Show up at one this week and meet one person. One room beats a hundred posts.`,
        };
    }
  }
  if (problem === "MEETINGS") {
    switch (answer) {
      case "vanish":
        return {
          title: "Answer “how much?” with a question.",
          body: `Before the price, ask one thing back: ${t.ask} Then give the price with a next step: “I've got Thursday or Saturday. Which works?”`,
        };
      case "chase":
        return {
          title: "End every conversation with two choices.",
          body: `Next time a ${t.one} goes quiet, drop “let me know.” Offer two specific times instead. People pick between two. They ignore open-ended.`,
        };
      case "few":
        return {
          title: "More turns. Same swing.",
          body: `Your process works. It needs more turns. Message ten past ${t.who} this week: ${t.back}`,
        };
      default:
        return {
          title: "Make one way to say yes.",
          body: `One link or one number. Put it in your bio, your posts, and your texts. If ${t.who} have to ask how to book, most won't.`,
        };
    }
  }
  const band = fearBand(Number(answer) || 5);
  if (band === "low") {
    return {
      title: "Raise it for the next one only.",
      body: `Add 10% for your next new ${t.one}. Just that one. Nobody else changes. Watch what actually happens.`,
    };
  }
  if (band === "mid") {
    return {
      title: "Add a top option.",
      body: `Make one option at double your usual price, with one real extra in it. A few ${t.who} will take it. For everyone else, your regular price becomes the sensible one.`,
    };
  }
  return {
    title: "Find your real number first.",
    body: `Leave the price alone this week. Write down what your last ${t.one} truly cost you: hours, supplies, driving. Fear shrinks once the number is on paper.`,
  };
}

export const PROBLEM_LABEL: Record<string, string> = {
  AWARENESS: "Awareness",
  MEETINGS: "Meetings",
  MONEY: "Money",
};

export function findNote(id: string): Note | undefined {
  return SITE.notes.find((n) => n.id === id);
}

export function findTrade(key: string): Trade | undefined {
  return SITE.trades.find((t) => t.key === key);
}

/** The visitor's answer, in words, for the admin's lead card. */
export function answerLabel(problem: ProblemKey, answer: string): string {
  const p = SITE.problems[problem];
  if ("options" in p) {
    const o = p.options.find((x) => x.key === answer);
    return o ? `${p.question} ${o.label}` : "";
  }
  const n = Math.round(Number(answer));
  return n >= 1 && n <= 10 ? `Raising the price feels ${n}/10 scary` : "";
}
