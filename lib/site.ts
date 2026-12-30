// Every word on the public site lives here, plus the tap-through content
// (the notes, the questions, and the "first move" each answer leads to).
//
// One brand = one object of this shape. Spin-off brands get their own copy of
// SITE with different words; the experience component reads whatever it's given.
//
// Ground rules for anything written here:
//   • The reader of `/` is already good at their work and already has
//     customers. Never talk to them like they're starting out.
//   • The reader of `/first` (SITE.first) is good at something, or knows a lot
//     about something, and isn't paid for it yet. That page is theirs; nothing
//     for them goes on the main stage beyond one quiet link. The line we hold:
//     someone has asked them for help at least once.
//   • `/kit` sells the plan without the calls. Its price and its Buy button
//     come from Mission Control (lib/settings.ts), never from this file.
//   • No invented proof: no testimonials, numbers, or guarantees that aren't real.
//   • Short. If a line needs a second sentence, it's probably two lines.

export type ProblemKey = "AWARENESS" | "MEETINGS" | "MONEY";

// `answer` on a note means the note already says it: the question is skipped.
// `line` is the one-sentence read of that exact situation, shown with the verdict.
export type Note = { id: string; problem: ProblemKey; text: string; line: string; answer?: string };

// One kind of work. These are what make a first move specific instead of generic.
export type Trade = {
  key: string;
  label: string;
  who: string; // what they call the people who pay them
  one: string; // …and one of them
  proof: string; // the thing they'd photograph
  room: string; // where those people already gather
  ask: string; // the one question to ask before quoting a price
  back: string; // the message that brings a past customer back
  feeder: string; // who sees their customer right before they do
  extra: string; // what a top-priced option would add
  costs: string; // what a job really costs them
  slow: string; // what their slowest day could be the day for
  // lib/course.ts: who they'd take ten more of, what they'd sell ten more of,
  // and what those people are really worried about. Short, lower case, written
  // to drop into "I help [people] get [thing] without [worry]."
  people?: string[];
  things?: string[];
  worries?: string[];
  skip?: string[]; // board pieces (lib/board.ts) that don't fit this kind of work
};

// A note on /first: what's in the way, and the board piece (lib/board.ts) that
// answers it. "check" is the one that gets a direction instead of a piece.
export type FirstNote = { id: string; piece: "thing" | "price" | "yes" | "list" | "check"; text: string; line: string };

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
  // The owner sets these in Mission Control → Settings (lib/settings.ts); the
  // values here are only what shows before anything has been saved.
  caller: { name: "", photoUrl: "" },
  // A number people can text or call themselves. Same: set in Settings.
  phone: "",
};

// How long the work together runs, and the two ways to do it. Prices stay off
// the page until they're filled in here: an empty price hides the price line.
export const OFFER = {
  weeks: 6, // how long a run of coaching calls lasts. The plan itself has no clock.
  steps: 4, // the work, money, meetings, awareness. Then a launch.
  // the owner's own words about his clients' pace: a fact, never a promise
  pace: "Most people take about six weeks. Some are done in one.",
  coach: { name: "With a coach", price: "" },
  solo: { name: "On your own", price: "", open: false },
};

export const SITE = {
  name: "MessyLaunch",
  tagline: "You're great at the work. We help with the rest.",
  meta: {
    title: "MessyLaunch — great at the work? We help with the rest.",
    description:
      "You're good at what you do. We build the business side with you: getting known, getting booked, and getting paid what it's worth. Tap what's loudest and get your first move in a minute.",
  },

  nav: { cta: "Free call", login: "Log in" },

  hero: {
    lead: "You're great at the work.",
    question: { before: "What's still a ", mark: "mess", after: "?" },
    hint: "Tap the one that sounds like you.",
    // the promise, on the first screen: what a tap gets them
    promise: "Tap one. In about two minutes you get a small action plan. Free.",
    // a look at what they leave with, drawn on the first screen. Pointing at a
    // note writes it onto the sheet.
    peek: {
      label: "What you leave with",
      tag: "Free · about 2 minutes · no call",
      title: "Your small action plan",
      said: "You said",
      stuck: "Where it's really stuck",
      moves: ["Move 1", "Move 2", "Move 3"],
      foot: "Three small moves, with the exact words to say. Built from your answers.",
    },
    skip: "Something else?",
    skipCta: "Tell us in your words",
    // one line for the person who wants to know what this is before they tap
    what: "A business needs four things: the work, getting paid right, getting booked, getting known. You have the first. We build the rest with you.",
    more: "How it works",
    // the quiet door for someone who isn't a business yet (their page: /first)
    first: { text: "No paying customers yet?", cta: "Start here" },
  },

  // The pile. Phones show the first six (two per problem); wider screens show all nine.
  notes: [
    {
      id: "a1",
      problem: "AWARENESS",
      text: "Great weeks. Then dead ones.",
      line: "People know you. They just aren't thinking of you on the slow days.",
    },
    {
      id: "m1",
      problem: "MEETINGS",
      text: "They ask “how much?” Then vanish.",
      line: "They're interested. The price is landing before the reason to book.",
      answer: "vanish",
    },
    {
      id: "d1",
      problem: "MONEY",
      text: "Booked solid. Still broke.",
      line: "You're full. The price hasn't caught up with the demand.",
    },
    {
      id: "a2",
      problem: "AWARENESS",
      text: "Referrals dried up.",
      line: "The work is good. It needs new people hearing about it.",
    },
    {
      id: "m2",
      problem: "MEETINGS",
      text: "Lots of likes. No bookings.",
      line: "People like what they see. Nothing is turning that into a booking.",
    },
    {
      id: "d2",
      problem: "MONEY",
      text: "Scared to raise my price.",
      line: "The work is worth more than the price says.",
    },
    {
      id: "a3",
      problem: "AWARENESS",
      text: "I post. Crickets.",
      line: "You're showing up. The right people aren't seeing it yet.",
      answer: "post",
    },
    {
      id: "a4",
      problem: "AWARENESS",
      text: "I don't know what to post.",
      line: "You know the work cold. Nobody's shown you what to say first.",
      answer: "post",
    },
    {
      id: "d3",
      problem: "MONEY",
      text: "Same money as last year.",
      line: "Plenty of work. The profit isn't growing with it.",
    },
  ] satisfies Note[],

  problems: {
    AWARENESS: {
      verdict: { before: "Not enough people ", mark: "know you're there", after: "." },
      question: "How do people find you now?",
      options: [
        { key: "wom", label: "Word of mouth" },
        { key: "post", label: "I post. Not much happens." },
        { key: "search", label: "Google or search" },
        { key: "none", label: "Honestly, they don't" },
      ],
    },
    MEETINGS: {
      verdict: { before: "They're interested. Then ", mark: "nothing", after: "." },
      question: "Someone's interested. Then what?",
      options: [
        { key: "vanish", label: "They ask the price and vanish" },
        { key: "chase", label: "I end up chasing them" },
        { key: "few", label: "They book. Just not enough of them." },
        { key: "nostep", label: "There's no clear next step" },
      ],
    },
    MONEY: {
      verdict: { before: "You're busy. The ", mark: "money", after: " doesn't show it." },
      question: "Raising your price feels…",
      scale: { low: "Easy", high: "Terrifying" },
    },
  },

  tradeQuestion: "What's the work?",
  trades: [
    {
      key: "cars",
      people: ["busy parents with a lived-in car", "people who love their car", "small fleets and work trucks"],
      things: ["a full interior reset", "a monthly wash plan", "a ceramic coat"],
      worries: ["giving up their Saturday", "swirl marks and shortcuts"],
      label: "Detailing & car care",
      who: "customers",
      one: "customer",
      proof: "before-and-afters",
      room: "the gym lot, the office park, or a dealership service lane",
      ask: "“What's it been through: kids, dogs, or a road trip?”",
      back: "“It's been about a month. Want me back out this week?”",
      feeder: "The tint shop, the body shop, the dealership service desk",
      extra: "a ceramic coat or a full interior",
      costs: "hours, products, driving",
      slow: "work trucks and small fleets",
    },
    {
      key: "trades",
      people: ["homeowners with something broken right now", "landlords and property managers", "people fixing up a place to sell"],
      things: ["same-week repairs", "a yearly check-up visit", "the jobs other people won't take"],
      worries: ["a no-show", "a bill that grows after the quote"],
      label: "Trades & repair",
      who: "customers",
      one: "customer",
      proof: "finished jobs",
      room: "the supply house, the neighborhood group, or a realtor's office",
      ask: "“What's the job, and when do you need it done?”",
      back: "“How's it holding up? I'm in your area next week if you need anything.”",
      feeder: "Realtors, builders, property managers",
      extra: "a warranty and a follow-up visit",
      costs: "hours, materials, driving",
      slow: "maintenance visits for past customers",
    },
    {
      key: "home",
      people: ["busy families", "people with a move coming up", "older homeowners who can't keep up with it"],
      things: ["a standing visit every two weeks", "a move-out deep clean", "a yard that's handled all season"],
      worries: ["a stranger in their house", "having to redo it themselves"],
      label: "Cleaning & lawn",
      who: "customers",
      one: "customer",
      proof: "before-and-afters",
      room: "the neighborhood group, the HOA meeting, or a realtor's office",
      ask: "“How big is the place, and how often do you want it done?”",
      back: "“Want me to put you on a regular schedule? I have a spot every other week.”",
      feeder: "Realtors, property managers, move-out crews",
      extra: "a deep clean or a full seasonal cleanup",
      costs: "hours, supplies, driving",
      slow: "one-time deep cleans and cleanups",
    },
    {
      key: "food",
      people: ["office lunch crowds", "families planning a party", "regulars who order every week"],
      things: ["catering for a crowd", "a weekly pre-order", "the one dish people drive for"],
      worries: ["running out before the party ends", "food that shows up late"],
      label: "Food",
      who: "customers",
      one: "customer",
      proof: "today's menu",
      room: "the office park at lunch, the school pickup line, or the weekend market",
      ask: "“What's the occasion, and how many people?”",
      back: "“Anything coming up? I'm booking the next two weeks.”",
      feeder: "Event planners, office managers, the venue down the road",
      extra: "delivery and setup",
      costs: "ingredients, hours, packaging",
      slow: "one standing lunch spot, same place every week",
    },
    {
      key: "beauty",
      people: ["people with a big day coming", "clients fixing someone else's work", "regulars who rebook before they leave"],
      things: ["a look they don't have to explain twice", "a standing appointment", "their first big piece"],
      worries: ["walking out with something they hate", "being rushed"],
      label: "Hair, nails & tattoo",
      who: "clients",
      one: "client",
      proof: "fresh work",
      room: "the gym, the shop next door, or the campus",
      ask: "“What are you going for, and when do you need it by?”",
      back: "“You're due. I've got Tuesday or Wednesday open.”",
      feeder: "The shop next door, makeup artists, photographers",
      extra: "a touch-up or a take-home kit",
      costs: "hours, supplies, booth rent",
      slow: "touch-ups and walk-ins",
    },
    {
      key: "fitness",
      people: ["beginners who feel out of place in a gym", "people coming back from an injury", "busy parents with thirty minutes"],
      things: ["a plan they'll actually follow", "three sessions a week", "their first real result"],
      worries: ["being judged", "quitting by week three"],
      label: "Fitness & coaching",
      who: "clients",
      one: "client",
      proof: "client wins",
      room: "the run club, an office wellness chat, or the physio down the road",
      ask: "“What have you tried, and what date are you working toward?”",
      back: "“Ready for another round? I'm opening spots for next month.”",
      feeder: "Physios, chiropractors, the smoothie place by the gym",
      extra: "a weekly check-in",
      costs: "session hours, prep, travel",
      slow: "a small-group session",
    },
    {
      key: "creative",
      people: ["couples planning a wedding", "small businesses that need to look the part", "families who want it done once, properly"],
      things: ["one shoot that covers the year", "a wedding day they can watch back", "photos they're proud to post"],
      worries: ["feeling awkward on camera", "waiting months for the files"],
      label: "Photo, video & music",
      who: "clients",
      one: "client",
      proof: "your three best pieces",
      room: "the venue, the league group chat, or the studio next door",
      ask: "“What's it for, and when do you need it?”",
      back: "“Got anything coming up this season? I'm booking now.”",
      feeder: "Venues, planners, coaches, studio owners",
      extra: "rush delivery or extra edits",
      costs: "hours on the job, editing, travel",
      slow: "short mini sessions",
    },
    {
      key: "products",
      people: ["people buying a gift", "repeat buyers who reorder", "shops that stock small makers"],
      things: ["the one product people reorder", "a gift that's ready to give", "a bundle"],
      worries: ["it not looking like the photo", "it arriving late"],
      label: "Selling products",
      who: "buyers",
      one: "buyer",
      proof: "what just came in",
      room: "the swap meet, the group chat, or the local market",
      ask: "“What size and style, and what's your budget?”",
      back: "“Something just came in that's your style. Want first look?”",
      feeder: "Sellers who don't carry what you do, local shops, group admins",
      extra: "a bundle with first look at new arrivals",
      costs: "what you paid, fees, shipping",
      slow: "a weekly drop",
    },
    {
      key: "homes",
      people: ["first-time buyers", "sellers who need to move up", "people relocating who don't know the area"],
      things: ["the keys to their first home", "top dollar for the house they're selling", "the right neighborhood"],
      worries: ["not getting approved", "getting lost in the paperwork"],
      label: "Real estate",
      who: "clients",
      one: "client",
      proof: "closings and showings",
      room: "the open house, the HOA meeting, or the credit union",
      ask: "“Are you buying, selling or renting, and what's your timing?”",
      back: "“Happy home-iversary! How's the house treating you? Who do you know that's thinking about a move?”",
      feeder: "Loan officers, insurance agents, property managers",
      extra: "a move-in hand-off: movers, cleaners and utilities lined up",
      costs: "your split, fees, marketing, gas and hours",
      slow: "check-in calls with past clients",
      skip: ["top", "raise"],
    },
    {
      key: "teach",
      people: ["kids who are just starting", "adults who always wanted to learn", "players getting ready for tryouts"],
      things: ["the first skill, done properly", "a weekly lesson", "ready for the next level"],
      worries: ["falling behind the group", "paying for lessons that go nowhere"],
      label: "Teaching & classes",
      who: "students",
      one: "student",
      proof: "a session in action",
      room: "the school pickup line, the league group chat, or the community center",
      ask: "“Who's it for, and what do they want to be able to do?”",
      back: "“Ready for the next one? I'm opening a new round.”",
      feeder: "Coaches, teachers, school and league organizers",
      extra: "a one-on-one session",
      costs: "prep time, the room, supplies",
      slow: "a small-group session",
    },
    {
      // game film, team video, league and tournament coverage. Three kinds of
      // payer: the team or club, the parents, and the people who fund a season.
      key: "sports",
      people: ["club and travel teams", "parents who want their kid's games", "leagues and tournaments running a full weekend"],
      things: ["every game on film, the same night", "a highlight reel a kid can send to coaches", "a season package the whole team shares"],
      worries: ["paying for film nobody watches", "one more thing for the coach to manage"],
      label: "Youth sports & game film",
      who: "teams and parents",
      one: "team",
      proof: "a clip from last weekend's game",
      room: "the tournament sideline, the booster meeting, or the team group chat",
      ask: "“Who's it for: the coaches, the kids, or the parents? And when's your next game?”",
      back: "“Season's coming up. Want your games filmed again? I can hold your weekends.”",
      feeder: "Club directors, tournament organizers, team managers",
      extra: "a highlight reel for every player",
      costs: "hours at the field, editing, gear, driving",
      slow: "one team's full season, paid up front",
    },
    {
      key: "sales",
      people: ["first-time buyers", "people replacing something that just broke", "repeat customers who send their friends"],
      things: ["the right one, the first time", "a deal they understand", "a straight answer"],
      worries: ["being pushed", "finding out about the fees later"],
      label: "Sales & commission",
      who: "clients",
      one: "client",
      proof: "happy closings",
      room: "the credit union, the barbershop, or a community group",
      ask: "“What matters most: the payment, the timing, or the exact one?”",
      back: "“How's it treating you? Who do you know that's looking?”",
      feeder: "Loan officers, insurance agents, mechanics",
      extra: "a faster, hands-on service",
      costs: "hours, follow-ups, driving",
      slow: "check-in calls with past clients",
      skip: ["top", "raise"],
    },
    {
      key: "other",
      people: ["people who need it done this week", "people who've never bought this before", "people who come back every time"],
      things: ["the thing you're asked for most", "a regular booking", "the full job, start to finish"],
      worries: ["it going wrong", "a surprise on the bill"],
      label: "Something else",
      who: "customers",
      one: "customer",
      proof: "your best recent work",
      room: "the one place they already gather",
      ask: "“What do you need, and by when?”",
      back: "“It's been a while. Want to get on the calendar?”",
      feeder: "The business they visit just before they need you",
      extra: "one real extra",
      costs: "hours, supplies, driving",
      slow: "your quickest, easiest job",
    },
  ] satisfies Trade[],

  // The result screen: what Messy Launch is, in one look. Four things every
  // business runs on, the one they have, and the one that's leaking. The pain
  // line is written from their kind of work; it says what it costs, never what
  // they'll earn.
  frame: {
    said: "You said",
    title: "Every business runs on four things",
    have: "You have this.",
    gap: "Yours is leaking here.",
    line: "That gap is the messy part. Messy Launch finds yours and builds it with you: a short lesson, then one small thing to do. Then the next one.",
    parts: [
      { key: "WORK", name: "The work", line: "You're good at it." },
      { key: "MONEY", name: "Money", line: "Paid what it's worth." },
      { key: "MEETINGS", name: "Meetings", line: "They reach out and book." },
      { key: "AWARENESS", name: "Awareness", line: "The right people know you." },
    ],
    pain: {
      AWARENESS: (t: Trade) => `Right now new ${t.who} only find you when someone happens to mention you. On the days nobody does, the calendar is empty, and that has nothing to do with how good you are.`,
      MEETINGS: (t: Trade) => `A ${t.one} asks what it costs, you answer, and then it goes quiet. Every one who drifts off is time you already spent for free.`,
      MONEY: (t: Trade) => `After ${t.costs}, a full calendar can still leave you short. Getting busier won't fix a price that started as a guess.`,
      WORK: (t: Trade) => `Until one of your ${t.who} pays for one thing, it stays an idea. That first yes is the only thing missing.`,
    },
  },

  // Messy Launch in five cards, under the stage. One idea a card, picture first.
  swipe: {
    eyebrow: "What this is",
    title: "Messy Launch, in five cards.",
    hint: "Swipe →",
    cards: [
      { art: "pile", title: "You're good at the work.", line: "The business around it is the messy part. Everybody's is. That's normal, and it's fixable." },
      { art: "rocket", title: "A business runs on four things.", line: "You have the first. We build the other three backwards from it.", parts: ["The work", "Money", "Meetings", "Awareness"] },
      { art: "roads", title: "One of them is leaking.", line: "That's where the money and the hours go. We find yours first, so you're not fixing the wrong thing." },
      { art: "tap", title: "A short lesson. One small thing.", line: "You learn one idea, in your kind of work. You do one thing with it. Then the next. No rabbit holes." },
      { art: "page", title: "You end with it built.", line: "Your business on one page, and each piece in place. At your own pace, on your own or with a coach." },
    ] as { art: "pile" | "rocket" | "roads" | "tap" | "page"; title: string; line: string; parts?: string[] }[],
  },

  // The taste: the first five minutes of the course, free. A one-minute lesson
  // said the way the owner would say it to one person, then the one small
  // thing, then "did you do it?". One idea, one example from their work, one
  // thing to do.
  taste: {
    cta: "Show me what to do about it",
    ctaNote: "A one-minute lesson. Then one small thing.",
    eyebrow: "A taste · one-minute lesson",
    now: "Now the one small thing.",
    did: "Did it ✓",
    later: "I'll do it today",
    didNote: "Good. That's one piece in place. Every step in Messy Launch feels like that: a short lesson, one small thing, done.",
    laterNote: "Fair. It'll be here. Every step in Messy Launch works like this: a short lesson, then one small thing.",
    lesson: {
      AWARENESS: {
        title: "Awareness isn't posting more.",
        says: (t: Trade) => [
          `Here's what nobody tells you. Awareness only means the right people think of you at the moment they need you.`,
          `You don't need strangers yet. The quickest ${t.who} are the ones who already paid you once, and the people who see them right before you do.`,
          "So that's where we start. Not a content plan. One message.",
        ],
      },
      MEETINGS: {
        title: "They didn't leave over the price.",
        says: (t: Trade) => [
          "When someone asks “how much?” and goes quiet, it feels like the price scared them off. Most of the time a number was simply all they got.",
          `A price with nothing around it is easy to walk away from. One question first changes that: ${t.ask}`,
          "Now they're telling you what they need, and your price lands on something.",
        ],
      },
      MONEY: {
        title: "Busy and broke is a math problem.",
        says: (t: Trade) => [
          "If you're full and still tight, you aren't bad with money. Your price is a guess you made a long time ago.",
          `What they pay isn't what you keep. First come ${t.costs}.`,
          "Once you can see the real number, changing it stops being scary. It's just math.",
        ],
      },
      WORK: {
        title: "It's real when one person pays.",
        says: (t: Trade) => [
          "You don't need a logo, a website or a business name yet.",
          `You need one thing you do, one price for it, and one of your ${t.who} asked.`,
          "Everything else gets built on top of that first yes.",
        ],
      },
    },
  },

  move: {
    eyebrow: "Your first move",
    // what the call adds: said out loud, so the free move isn't a dead end
    next: "That's move one. On a call we look at your actual business and map the next two with you.",
    cta: "Plan my next two moves",
    ctaNote: `${CALL.free ? "Free " : ""}${CALL.minutes} minutes. Call or text, your pick.`,
    again: "Pick a different one",
    back: "Back",
  },

  // One door, two kinds of reader: the switch on the pile says which.
  who: { label: "Which one is you?", running: "I have paying customers", starting: "No paying customers yet" },

  // Level one: their business on one page. The questions are in lib/course.ts.
  page: {
    cta: "Put my business on one page",
    ctaNote: "Five taps. About two minutes. Free.",
    or: "Rather talk it through?",
    level: "Level one · The work",
    own: "Use this",
    lineDone: "That's my line",
    kept: (work: string) => `Your page is still here: ${work}.`,
    keptCta: "Pick it up",
    stakes: { same: "If nothing changes", ahead: "With this in place" },
  },

  // After level one: the two roads, and the ways to keep going.
  offer: {
    title: { before: "Level one, ", mark: "done", after: "." },
    sub: "That's the first quarter of your page. Three more, then one small move at a time.",
    solo: (price: string) => `Keep going on your own · ${price}`,
    closed: "Text me when the rest opens",
    // when the owner has set a kickoff call (Settings): getting on the list is saving a seat
    early: "Get in early · save my seat",
    kickoff: (when: string) => `Get in early and you're on the free kickoff call: ${when}. The whole thing, walked through live, with your questions.`,
    closedNote: "The rest isn't open yet. One text when it is. Your page is saved with it.",
    coach: "Do it with a coach",
    save: "Not yet. Save my page.",
    saveTitle: "Where do we send it?",
    saveSub: "We'll text you your line and the next step. One text.",
    saveSubmit: "Save my page",
    saveFine: "One text. Nothing else.",
    saveSent: "Saved. We'll text you your line and the next step.",
  },

  // Under the stage: the whole thing in one short clip.
  how: { eyebrow: "How it goes", title: "A mess in. A plan out.", examples: "See an example plan" },

  call: {
    title: "Where do we reach you?",
    sub: `${CALL.free ? "Free. " : ""}${CALL.minutes} minutes. We look at your business and map your next two moves.`,
    name: "First name",
    phone: "Phone number",
    said: "What's loudest right now?",
    saidHint: "One line is plenty. Optional.",
    prefer: { text: "Text me first", call: "Call me" },
    timeLabel: "Best time",
    times: [
      { key: "morning", label: "Morning" },
      { key: "afternoon", label: "Afternoon" },
      { key: "evening", label: "Evening" },
    ],
    submit: "Plan my next two moves",
    sending: "Sending…",
    fine: "We only use this to reach you about the call.",
    consent: "Sending this means we can call or text you about it. Reply STOP and we stop.",
    privacy: "Privacy",
    who: "A real person reaches out.",
    whoNamed: (name: string) => `${name} reaches out. A real person.`,
    direct: "Rather reach out yourself?",
    stepsTitle: "On the call",
    steps: [
      "You show us the mess.",
      "We map your next two moves, for your business.",
      "Want help doing them? We'll tell you how working together goes. If not, the moves are yours.",
    ],
    errors: {
      name: "Add your first name.",
      phone: "Add a phone number we can reach you on.",
      failed: "That didn't send. Try once more.",
      down: "Our form is down for a moment. Give it a minute and try again.",
    },
  },

  // After the first move: the four pieces of the part they tapped. A list they
  // tick, never a score, and it has to be able to say "you've got this part."
  check: {
    title: (part: string) => `Your ${part} side has four pieces.`,
    hint: "Tap what's already true.",
    all: "All four. You've got this part. The call is about the other two.",
    some: (n: number) => `${n} of 4 in place.`,
    next: "Next after this one:",
    plan: "One piece at a time. That's the plan, not a promise about your sales.",
  },

  // The plan without the calls (/kit). Closed, the page takes a number for the
  // day it opens. Open (a price and a payment link set in Mission Control), the
  // same page shows the price and a Buy button.
  kit: {
    meta: {
      title: "The plan, on your own · MessyLaunch",
      description: "One piece of your business side at a time: the why, the small steps, and a check before you move on. No calls.",
    },
    title: "The plan, on your own.",
    sub: "Four steps, one piece at a time: the why, the small steps, and a check before you move on. No calls. It isn't open yet. Leave your number and we'll text you the day it is.",
    want: { kit: "Text me when it opens", talk: "I'd rather talk first" },
    submit: "Put me on the list",
    fine: "One text, the day it opens. Nothing else.",
    sent: "You're on the list. One text, the day it opens.",
    sentTalk: "You're on the list, and a real person will text you to set up a time.",
    open: {
      sub: "Four steps, one piece at a time: the why, the small steps, and a check before you move on. No calls. Start today.",
      buy: (price: string) => `Get the plan · ${price}`,
      once: "One payment. Go at your own pace.",
      yearly: "One payment a year. Go at your own pace.",
      refund: (days: number) => `Not for you? Tell us inside ${days} days and you get it all back.`,
      after: `After you pay, you tell us your name and number and we text you your login. Within ${CALL.replyWithin}, usually much sooner.`,
      afterAuto: "After you pay, you land straight in your plan. No waiting on anyone.",
      talk: "Rather talk to a person first?",
      talkCta: "Free call",
    },
    gets: {
      eyebrow: "What you get",
      title: "What a coach would hand you. Without the coach.",
      items: [
        { name: "Your page", line: "A few taps a step and your business is on one sheet: who it's for, what a job costs, how people book, who sends you work." },
        { name: "One move at a time", line: "Picked for where you are and written for your kind of work. A short why, small steps, and a sentence to start from." },
        { name: "A check before you move on", line: "The same list a coach looks at. A piece counts when it has left your phone: sent, posted, pinned, or said out loud." },
        { name: "Quick help", line: "Stuck? Type it the way you'd say it. You get the next small step and something to watch. It points the way. The answer stays yours." },
      ],
    },
    not: {
      title: "What it doesn't include.",
      items: ["Calls.", "A person reading your work.", "Anyone chasing you."],
      after: "That's coaching. You can add it whenever you want.",
    },
    sample: {
      eyebrow: "Try a move",
      title: "Pick your work. See a real move.",
      pick: "What's the work?",
      which: "Which piece?",
      mins: (n: number) => (n >= 120 ? "Takes two weeks" : `About ${n} minutes`),
      check: "Before you move on, you check",
      start: "A sentence to start from",
    },
    faq: {
      title: "Fair questions.",
      items: [
        { q: "Is this a course?", a: "No. There's nothing to binge. Each move is one piece of your own business: a line in your bio, a price you can say, one way to book." },
        { q: "How long does it take?", a: "Most moves take under an hour. The last one is a two-week push. Most people take about six weeks. Some are done in one. You go at your own pace." },
        { q: "What if it isn't a business yet?", a: "Then your first three steps are one thing, one price, and one person asked. The plan starts wherever you are." },
        { q: "Can I add a coach later?", a: "Yes. Ask for a call from inside your plan." },
        { q: "Will this get me customers?", a: "We can't promise that, and nobody honestly can. We promise the pieces: built, checked, and yours." },
      ],
    },
    close: { title: "One piece today.", closed: "Text me when it opens" },
    // after paying: where to send the login
    thanks: {
      meta: { title: "You're in · MessyLaunch" },
      // when the payment can be checked on the spot (lib/pay.ts)
      checking: "Checking your payment…",
      opening: "You're in. Opening your plan…",
      have: "There's already an account with that email.",
      haveLine: "Your payment is noted on it. Sign in with that email to get to your plan.",
      haveCta: "Sign in",
      unsure: "We couldn't check the payment by ourselves just now. Leave your details and we'll get you in.",
      title: "You're in.",
      sub: `One more thing: where do we send your login? We text it to you within ${CALL.replyWithin}, usually much sooner.`,
      email: "Email",
      emailHint: "It's the name on your login.",
      trade: "What's the work?",
      tradeNone: "Pick one",
      submit: "Send my login",
      fine: "We match this to your payment, then text you a link that logs you in.",
      sent: (name: string) => `Got it, ${name}.`,
      sentLine: `Your login link is on its way by text. Within ${CALL.replyWithin}, usually much sooner.`,
      notPaid: "Haven't paid yet?",
      notPaidCta: "See the plan",
      errors: { email: "Add an email address. It's the name on your login.", trade: "Pick the kind of work that's closest." },
    },
  },

  sent: {
    title: (name: string) => `Got it, ${name}.`,
    line: (prefer: "call" | "text") =>
      `A real person will ${prefer === "text" ? "text" : "call"} you within ${CALL.replyWithin} to lock a time for your ${CALL.minutes} minutes.`,
    book: "Or pick a time right now",
    keep: "Your first move, so you can start today:",
    noMove: "Want a head start? Find your first move.",
    more: "See how it works",
  },

  // ----- below the fold: for the people who scroll instead of tap -----
  four: {
    eyebrow: "The whole thing, in four parts",
    title: "Four things. You already have the hard one.",
    parts: [
      { key: "AWARENESS", name: "Awareness", line: "The right people know you.", tag: "we help here" },
      { key: "MEETINGS", name: "Meetings", line: "They reach out and book.", tag: "we help here" },
      { key: "MONEY", name: "Money", line: "You're paid what it's worth.", tag: "we help here" },
      { key: "WORK", name: "The work", line: "You deliver. You've got this one.", tag: "you've got this" },
    ],
    after: "We work backwards from what you already do well, and build up the other three with you.",
  },

  // The walk-around: the whole board, to tap through before any call.
  walk: {
    eyebrow: "Walk around it",
    title: "Sixteen pieces. You already have some.",
    sub: "Four parts, four pieces each. A piece is something that exists when it's done: a line in your bio, a price you can say, one link to book. Tap the ones that are already true for you.",
    given: "You have customers, so this one's already yours.",
    start: "Where we'd start",
    startAll: "You've tapped all of them. Then the call is about pointing them at one offer.",
    week: "What that move looks like",
    labels: { why: "Why it works", steps: "Small steps", turnIn: "You turn in", back: "We write back" },
    back: "What worked. One thing to fix. And the call: “Go with it. It's okay.”",
    plan: "The lighter fill is the plan: one piece at a time, four steps. A plan, not a promise about your sales.",
    legend: { now: "in place now", plan: "built in four steps" },
    cta: "Plan my next two moves",
    solo: "Or do it on your own",
    peek: "In place when:",
    trade: "What's the work?",
    reset: "Start over",
    tapped: (n: number, of: number) => `${n} of ${of} in place`,
    because: "Why this one first",
  },

  // How a week goes. This replaced the three "how it runs" cards.
  loop: {
    eyebrow: "How a move goes",
    title: "Pick. Do. Turn in.",
    steps: [
      { name: "Pick", line: "One piece. The next in line, or a quick win. Your call." },
      { name: "Do", line: "A short why, then small steps in your own business. Most take under an hour." },
      { name: "Turn in", line: "A screenshot, a link, a number. Proof it left your phone." },
      { name: "We write back", line: "A real person tells you what worked, one thing to fix, and makes the call: “Go with it.”" },
    ],
    // without a coach, the fourth step is your own check
    solo: { name: "Check it off", line: "The same list a coach looks at. When it has left your phone, it counts. Then pick the next one." },
    stuck: "Stuck at 11pm? Quick help gives you the next small step and something to watch. It points the way. The answer stays yours.",
    months: {
      title: "The next few months are coming either way.",
      same: { name: "Without a plan", line: "Same bio. Same price. Same “I should really…”" },
      built: { name: "One move at a time", line: "Four steps and a launch. Most people take about six weeks. Some are done in one. Each move looked at by a person." },
      builtSolo: { name: "One move at a time", line: "Four steps and a launch. Most people take about six weeks. Some are done in one. Checked off as you go." },
      fine: "That's the plan. What it earns is up to your market, and we won't pretend otherwise.",
    },
  },

  examples: {
    eyebrow: "Example plans",
    title: "What your first steps could look like.",
    label: "Example plan. Not a client story. We don't have those to show yet.",
    now: "Where it starts",
    week: "Step",
    weeks: "Step",
    by: "In place after four steps and a launch",
    foot: "Yours gets built on the call, around your actual business.",
  },

  // Two ways to do the same plan. Prices come from Mission Control.
  ways: {
    eyebrow: "Two ways to do it",
    title: "Same plan. Your pace, or with a push.",
    coach: {
      name: OFFER.coach.name,
      line: "A real person reads everything you turn in, tells you what worked and the one thing to fix, and makes the call with you.",
      points: ["Your plan mapped with you on a call", "Every move looked at by a person", "Message your coach any time"],
      cta: `Start with a ${CALL.free ? "free " : ""}call`,
    },
    solo: {
      name: OFFER.solo.name,
      line: "The same board and the same moves, without the calls. You check your own work against the list a coach uses. Then a person reads it.",
      points: ["Your business on one page", "One move at a time, written for your kind of work", "A person reads what you turn in"],
      cta: "See the plan",
      closed: "Not open yet",
    },
    fine: "Coaching goes faster because someone pushes, reads, and decides with you. The plan itself is the same.",
  },

  // "Talk to a person now": the instant call. Shown only while the owner has
  // calls switched on in Mission Control.
  talk: {
    pill: (name: string) => (name ? `Talk to ${name} now` : "Talk to a person now"),
    live: "On right now",
    title: (name: string) => (name ? `${name} can call you right now.` : "We can call you right now."),
    sub: "Leave your number and your phone rings in about a minute. A real person, no bots.",
    name: "First name",
    phone: "Phone number",
    go: "Ring me",
    going: "Ringing…",
    fine: "We only use your number for this call.",
    ringing: (name: string) => (name ? `Ringing ${name}…` : "Ringing…"),
    seen: (name: string) => (name ? `${name} has it. One moment.` : "Someone has it. One moment."),
    question: "While it rings: what's the one thing you want fixed this week?",
    questionClient: "While it rings: what are you stuck on?",
    questionHint: "Type it the way you'd say it. If we miss each other, this is the message we get.",
    saved: "Saved",
    joined: {
      title: (name: string) => (name ? `${name} is calling you now.` : "We're calling you now."),
      line: "Pick up. It'll be a number you don't know yet.",
      video: "Rather see a face? Join on video",
      missed: "Didn't get the call?",
    },
    missed: {
      title: "Couldn't get to the phone in time.",
      line: (name: string) => `Your message is with ${name || "us"}. How should we get back to you?`,
    },
    left: { title: "No problem.", line: "Want us to get back to you instead?" },
    when: { morning: "Morning", afternoon: "Afternoon", evening: "Evening" },
    whenAsk: "When's good?",
    closed: { title: "Not on the phone right now." },
    busy: { title: "On another call right now." },
    message: "What's the one thing you want fixed? Leave it here and it gets read.",
    follow: {
      text: "Text me back",
      time: "Call me at a better time",
      book: "Pick a time on the calendar",
      none: "No thanks",
      send: "Done",
    },
    done: {
      text: (name: string) => `Done. ${name || "A real person"} will text you within ${CALL.replyWithin}.`,
      time: (when: string) => `Done. We'll call you in the ${when}.`,
      none: "All good. The door's open whenever you want it.",
      talked: "Good talking with you.",
    },
    hang: "Never mind",
    close: "Close",
    portal: { pill: "Talk to your coach now", title: "Your coach can call you right now." },
    errors: {
      name: "Add your first name.",
      phone: "Add a phone number we can call.",
      failed: "That didn't go through. Try once more.",
      slow: "Give it a minute before trying again.",
    },
  },

  // ----- /first: for someone who's good at something and isn't paid for it yet -----
  first: {
    open: true,
    meta: {
      title: "Not getting paid for it yet? Start here · MessyLaunch",
      description: "You've got the skill. Tap what's in the way and get the first small move toward one person paying you for one thing.",
    },
    lead: "You've got the skill.",
    question: { before: "What's in the ", mark: "way", after: "?" },
    hint: "Tap the one that sounds like you.",
    what: "One thing. One price. One person asked. Whatever they say, you'll finally know.",
    // The first six are what a phone shows before any scrolling.
    notes: [
      { id: "s1", piece: "thing", text: "People say I should sell this.", line: "They're telling you there's a business in it. It needs one thing they can buy." },
      { id: "s8", piece: "thing", text: "I know a lot. No idea what I'd sell.", line: "Knowing a lot isn't the product. One result, for one kind of person, is." },
      { id: "s2", piece: "price", text: "People offer to pay. I say no.", line: "The demand is already there. What's missing is a number you can say." },
      { id: "s4", piece: "price", text: "No idea what to charge.", line: "Nobody does at first. You find the number by saying one." },
      { id: "s9", piece: "yes", text: "I want to build a community.", line: "A community is the first ten people you've helped. It starts with one of them saying yes." },
      { id: "s5", piece: "yes", text: "Got the gear. No customers.", line: "You're ready. It takes one person asked, not a hundred followers." },
      { id: "s3", piece: "price", text: "I charge friends sometimes.", line: "You've been paid. Now it needs a real price, the same for everyone." },
      { id: "s6", piece: "list", text: "Sold a few. Then nothing.", line: "A few people already said yes. They're where the next ones come from." },
      { id: "s7", piece: "check", text: "Am I even allowed to?", line: "Good thing to ask before you take anyone's money." },
    ] satisfies FirstNote[],
    verdict: {
      thing: { before: "First: ", mark: "one thing", after: "." },
      price: { before: "First: a ", mark: "price", after: "." },
      yes: { before: "First: one ", mark: "yes", after: "." },
      list: { before: "First: your ", mark: "list", after: "." },
      check: { before: "First: ", mark: "ask", after: "." },
    },
    // "Am I even allowed to?" gets a direction, never an answer
    checkMove: {
      title: "Ask the people who decide.",
      body: "Some kinds of work need a licence or a permit, and the rules change by city and state. Call your city or county business office and ask: “I want to charge for ___. What do I need?” If a job, a school or a team is involved, ask them too. We can't give legal advice. We can help with everything after the answer.",
    },
    eyebrow: "Your first move",
    plan: "The three steps after that",
    next: "One thing, one price, one person asked. Three steps, and then you know if it's real.",
    cta: "Text me when the plan opens",
    ctaNote: "The do-it-yourself plan isn't open yet. One text when it is.",
    // once the plan can be bought, the same button sells it
    ctaOpen: "Do these three steps",
    ctaOpenNote: (price: string, yearly = false) => `The plan, on your own. ${price}${yearly ? "." : ", one payment."}`,
    home: { text: "Already have customers?", cta: "This way" },
    examplesTitle: "What the first steps could look like.",
    // a community, a course, a product: all real, all later
    later: {
      eyebrow: "The order matters",
      title: "The community comes after the first yes.",
      steps: [
        { name: "One person", line: "One thing, one price, one person asked. Three steps, and you know if it's real." },
        { name: "Ten people", line: "The first ten you've helped, in one place. That's your community. It was never the followers." },
        { name: "A product", line: "Whatever you've done the same way three times. Build it then, when you know what goes in it." },
      ],
    },
    // the line we hold, said plainly
    notYet: {
      title: "One honest thing.",
      line: "This works when someone has already asked you for help with it, even once. If nobody has yet, help three people for free first. Come back the day one of them asks what you charge.",
    },
  },

  isnt: {
    title: "What this isn't.",
    items: ["A template.", "A system you have to install.", "“Post three times a day.”"],
    after: "It's already in your business. We pull it out.",
  },

  close: {
    title: "Bring the mess.",
    line: "Free. About two minutes. You leave with three small moves and the exact words to say.",
    cta: "Get my action plan",
    or: "Rather talk to a person?",
    orCta: `${CALL.free ? "Free call" : "Book a call"}`,
  },

  // Why this exists, in the owner's own words (tightened from what he said).
  // His name and photo show beside it once they're set in Settings.
  why: {
    eyebrow: "Why this exists",
    title: "I wanted to be the person standing next to you.",
    lines: [
      "Not the boss. The one beside the owner who says: do this next.",
      "I can't stand in every shop. So I put what I'd say, in the order I'd say it, somewhere you can keep it.",
    ],
    last: "Now it's in your pocket.",
    notFor: "It isn't for you if you want money without doing the work, or you don't have a skill yet.",
  },

  footer: {
    strip: "bring the mess",
    pages: [
      { href: "/words", label: "Plain words" },
      { href: "/kit", label: "On your own" },
      { href: "/first", label: "No paying customers yet?" },
    ],
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ],
  },

  notFound: {
    title: "That page isn't here.",
    line: "It moved, or it never existed.",
    home: "Back home",
  },
};

// ---------------------------------------------------------------------------
// First moves. Small enough to do this week, and specific to their kind of work:
// every move leans on something from the trade (its script, its rooms, its
// costs), never just a swapped noun.
// ---------------------------------------------------------------------------

export function fearBand(n: number): "low" | "mid" | "high" {
  if (n <= 3) return "low";
  if (n <= 7) return "mid";
  return "high";
}

const rebook = (title: string, t: Trade): Move => ({
  title,
  body: `Message ten past ${t.who} today: ${t.back} The quickest work comes from people who already paid you once.`,
});

const slowDay = (t: Trade): Move => ({
  title: "Give the dead day a job.",
  body: `Pick your slowest day and make it the day for one thing: ${t.slow}. Then tell your last ten ${t.who} it exists. A day with a purpose fills faster than an empty one.`,
});

export function getMove(note: Note, answer: string, t: Trade): Move {
  if (note.problem === "AWARENESS") {
    switch (answer) {
      case "wom":
        // "referrals dried up" needs a new source, not a reminder to ask
        if (note.id === "a2") {
          return {
            title: "Pick the person who sends you work.",
            body: `Referrals come from people, so choose one. Who sees your ${t.one} right before you do? ${t.feeder}. Take one of them for coffee this week and work out how to send each other business.`,
          };
        }
        if (note.id === "a1") return rebook("Fill the slow days first.", t);
        return {
          title: "Ask for one name.",
          body: `Text your last five happy ${t.who} today: “Who else do you know who needs this?” One name each is plenty.`,
        };
      case "post":
        if (note.id === "a1") {
          return {
            title: "Sell the slow days out loud.",
            body: `Post this week's open spots with one photo of ${t.proof}. Nobody can book a day they don't know is open.`,
          };
        }
        return {
          title: "Three posts. One person.",
          body: `Pick the question ${t.who} ask you most. Post one answers it. Post two shows ${t.proof}. Post three says exactly how to book. Same person, three times.`,
        };
      case "search":
        if (note.id === "a1") return slowDay(t);
        return {
          title: "Win the search you're already in.",
          body: `Add five photos of ${t.proof} to your Google profile this week, and ask three recent ${t.who} for a review. People who search decide right there.`,
        };
      default:
        if (note.id === "a1") return slowDay(t);
        return {
          title: "Go where they already are.",
          body: `Your ${t.who} already gather somewhere: ${t.room}. Show up at one this week and meet one person. One room beats a hundred posts.`,
        };
    }
  }

  if (note.problem === "MEETINGS") {
    switch (answer) {
      case "vanish":
        return {
          title: "Answer “how much?” with a question.",
          body: `Before the price, ask one thing back: ${t.ask} Then give the price with a next step: “I've got Thursday or Saturday. Which works?”`,
        };
      case "chase":
        return {
          title: "End every conversation with two choices.",
          body: `Next time a ${t.one} goes quiet, skip “just checking in.” Send two specific times instead: “I can do Thursday or Saturday. Which one?” People pick between two. They ignore open-ended.`,
        };
      case "few":
        return rebook("Go back to the ones who said yes.", t);
      case "repeat":
        return rebook("Bring one back this week.", t);
      default:
        return {
          title: "Make one way to say yes.",
          body: `One link or one number. Put it in your bio, your posts, and your texts. If ${t.who} have to ask how to book, most won't.`,
        };
    }
  }

  // Money. Being full changes the answer: if there's no room left, the price is the only lever.
  const band = fearBand(Number(answer) || 5);
  if (note.id === "d1") {
    if (band === "low") {
      return {
        title: "Raise it today, for everyone new.",
        body: `You're full, so the price is the only lever left. Every new ${t.one} from today pays 10% more. Regulars keep their price for now.`,
      };
    }
    if (band === "mid") {
      return {
        title: "Raise it for the next new one.",
        body: `You're full, so losing one ${t.one} costs you nothing. Quote the next new one 10% more. Just that one. Watch what actually happens.`,
      };
    }
    return {
      title: "Raise it once. Just once.",
      body: `Being full means your price is low, not that you're stuck. Quote one new ${t.one} 10% more this week. If they say yes, you have your answer.`,
    };
  }
  if (band === "low") {
    return {
      title: "Raise it for the next one only.",
      body: `Add 10% for your next new ${t.one}. Just that one. Nobody else changes. Watch what actually happens.`,
    };
  }
  if (band === "mid") {
    return {
      title: "Add a top option.",
      body: `Make one option at double your usual price that includes ${t.extra}. A few ${t.who} will take it. For everyone else, your regular price becomes the sensible one.`,
    };
  }
  return {
    title: "Find your real number first.",
    body: `Leave the price alone this week. Take your last ${t.one} and add up what it cost you: ${t.costs}. Subtract that from what they paid, then divide by your hours. That's what you really made, and it's the number to price from.`,
  };
}

export const PROBLEM_LABEL: Record<string, string> = {
  AWARENESS: "Awareness",
  MEETINGS: "Meetings",
  MONEY: "Money",
  WORK: "The work",
};

export function findFirstNote(id: string): FirstNote | undefined {
  return SITE.first.notes.find((n) => n.id === id);
}

/** A ?from= tag off a link, cleaned up. "ig-quiet-week" style: letters, numbers, dashes. */
export function cleanTag(v: unknown): string {
  return typeof v === "string" ? v.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 32) : "";
}

export function findNote(id: string): Note | undefined {
  return SITE.notes.find((n) => n.id === id);
}

export function findTrade(key: string): Trade | undefined {
  return SITE.trades.find((t) => t.key === key);
}

/** The visitor's answer, in words, for the admin's lead card. Empty when the note said it all. */
export function answerLabel(note: Note, answer: string): string {
  if (note.answer) return "";
  const p = SITE.problems[note.problem];
  if ("options" in p) {
    const o = p.options.find((x) => x.key === answer);
    return o ? `${p.question} ${o.label}` : "";
  }
  const n = Math.round(Number(answer));
  return n >= 1 && n <= 10 ? `Raising the price feels ${n}/10 scary` : "";
}

/** Whether `answer` is one this note can have (its own, an option, or 1 to 10). */
export function validAnswer(note: Note, answer: string): boolean {
  if (note.answer) return answer === note.answer;
  const p = SITE.problems[note.problem];
  if ("options" in p) return p.options.some((x) => x.key === answer);
  const n = Number(answer);
  return Number.isInteger(n) && n >= 1 && n <= 10;
}
