// The board: the whole method on one page.
//
// Four parts (the work, money, meetings, awareness), four pieces each. A piece
// is something that EXISTS in a business when it's done: a named offer, a price
// you can say, a link people book through. Not a lesson and not a habit.
//
// One piece a week is the pace: pick one, do its small steps, turn in the
// proof, get it looked at, pick the next. The public site lets a visitor walk
// around this board; the portal runs a client through it week by week.
//
// Ground rules for anything written here:
//   • A piece is finished when it has left your phone: sent, posted, pinned or
//     said out loud. Every piece says what to turn in, and it's always a
//     receipt someone can check in two minutes (a screenshot, a link, a count).
//   • Steps are small enough to start today. Five at most.
//   • Every move leans on the owner's kind of work (the Trade: its script, its
//     rooms, its costs), never just a swapped noun.
//   • No invented proof and no promised income. We promise the piece, built
//     and looked at. Nothing else.

import { EXTRAS } from "./plays";
import { fearBand, findTrade, type Move, type Trade } from "./site";

export type Part = "WORK" | "MONEY" | "MEETINGS" | "AWARENESS";

// Two ways in. "running": good at the work and already has customers.
// "starting": has a craft or a service, but it isn't a business yet.
export type Door = "running" | "starting";

export type Piece = {
  key: string;
  part: Part;
  name: string; // on the board
  have: string; // said in the first person: what you'd tap if it's already true
  done: string; // what exists when it's in place
  why: string[]; // the short lesson: why this piece works
  move: (t: Trade) => Move; // the week's move, in their kind of work
  steps: (t: Trade) => string[]; // small steps, in order
  proof: string; // what to turn in
  check: string[]; // what a coach looks for (and the self-check on the kit)
  okay: string; // the call a coach would make for you
  blank: (t: Trade) => string; // one sentence to start from, with the gaps left in
  mins: number; // roughly how long the move takes
  look: (word: string) => string[]; // what to search when you want to see it done
  needs?: string[]; // pieces this one can't be built without
  needsNew?: string[]; // …and the ones it also needs when there are no customers yet
  first?: string; // something to check before doing it at all
  words: string[]; // how people ask about it when they're stuck
};

// Bottom to top, the way it gets built: the work is the engine, awareness is
// the nose. That's "working backwards" drawn as a rocket.
export const PARTS: { key: Part; name: string; line: string }[] = [
  { key: "WORK", name: "The work", line: "One thing a stranger can buy." },
  { key: "MONEY", name: "Money", line: "Paid what it's worth." },
  { key: "MEETINGS", name: "Meetings", line: "Interest turns into bookings." },
  { key: "AWARENESS", name: "Awareness", line: "The right people know you." },
];

export const PART_NAME: Record<Part, string> = Object.fromEntries(PARTS.map((p) => [p.key, p.name])) as Record<Part, string>;

export const PIECES: Piece[] = [
  // ------------------------------------------------------------ THE WORK
  {
    key: "thing",
    part: "WORK",
    name: "One thing, one line",
    have: "My bio says, in one line, what I sell and who it's for.",
    done: "One named thing, for one kind of person, said in one line. In your bio right now.",
    why: [
      "People can't buy “whatever you need.” They buy one thing with a name.",
      "The more exactly you say who it's for, the more that person feels you mean them.",
      "One line travels. A friend can repeat it, and that's how word of mouth works.",
    ],
    move: (t) => ({
      title: "Name the one thing. Say it in one line.",
      body: `Look at the last five things ${t.who} paid you for, or asked you for. One keeps coming up. Name it, say who it's for, and put that one line in your bio today.`,
    }),
    steps: (t) => [
      `List the last five things ${t.who} paid you for. Not there yet? The five things people ask you for most.`,
      "Circle the one you'd happily do every day. Give it a name a friend could repeat.",
      `Think of your three best ${t.who}. What do they have in common? That's who it's for.`,
      "Fill in: “I help [who] get [what] without [the part they dread].”",
      "Put it in your bio. Then say it to one person and ask them to say it back.",
    ],
    proof: "A screenshot of your bio with the line in it.",
    check: [
      "Could a stranger repeat it after hearing it once?",
      "Does it say who it's for and what they walk away with?",
      "Is it in your bio right now, not in your notes?",
    ],
    okay: "It's okay to pick one and leave the rest off the page. You're choosing a front door. The other doors stay open.",
    blank: () => "I help ___ get ___ without ___.",
    mins: 30,
    look: (w) => [`${w} bio examples that get customers`, "how to explain what you do in one sentence"],
    words: ["offer", "package", "service", "sell", "what do i sell", "idea", "ideas", "in my head", "menu", "too many", "focus", "niche", "bio", "explain", "describe", "what i do", "pitch", "tagline", "intro", "audience", "target", "ideal"],
  },
  {
    key: "show",
    part: "WORK",
    name: "Work people can see",
    have: "My best work is pinned where people look me up.",
    done: "Five real photos of your work, the best three pinned where people look first.",
    why: [
      "Nobody takes your word for it. They take a picture, a number, or a before-and-after.",
      "Three strong ones beat thirty random ones.",
      "Once they're pinned, every post, text and quote gets faster.",
    ],
    move: (t) => ({
      title: "Pin your best three.",
      body: `Pull five real ${t.proof} off your phone. Pin the best three where people look you up first. Next time someone asks, you send one before they finish the question.`,
    }),
    steps: (t) => [
      `Scroll your camera roll and your messages. Pull five of your ${t.proof}.`,
      "Pick the three a stranger would understand without you explaining.",
      "Add one line to each: what it was, and what changed.",
      "Pin those three to the top of the profile people check first.",
      "Nothing worth showing yet? Do one this week and shoot it properly: same spot, before and after.",
    ],
    proof: "A screenshot of the three, pinned.",
    check: [
      "Would a stranger get it without you explaining?",
      "Are they pinned where people actually look?",
      "Does each one show a result, not only effort?",
    ],
    okay: "It's okay if they're phone photos. Real beats polished.",
    blank: () => "This was ___. Now it's ___.",
    mins: 30,
    look: (w) => [`how to take before and after photos ${w}`, "phone photos that sell your work"],
    words: ["photo", "photos", "picture", "pictures", "portfolio", "proof", "before and after", "examples", "camera", "show", "pin", "pinned"],
  },
  {
    key: "list",
    part: "WORK",
    name: "Your list",
    have: "Everyone who's paid me is in one list I can text from.",
    done: "Everyone who has paid you or asked, name and number, in one place you can open in ten seconds.",
    why: [
      "The quickest work you'll ever get comes from people who already said yes once.",
      "Right now they're scattered: old texts, DMs, a booking app, your head.",
      "One list turns “I should reach out” into a ten-minute job. Half the moves after this one start here.",
    ],
    move: (t) => ({
      title: "Put everyone in one place.",
      body: `Go back through your payment app, your texts and your DMs. Every one of your ${t.who} goes in one list: first name, number, what they got, when. Don't message anyone yet. Just build it.`,
    }),
    steps: (t) => [
      "Open one note or one sheet. Call it “My people.”",
      `Start with your payment app: every one of your ${t.who} who paid. First name, number.`,
      "Then your texts and DMs: everyone who asked, even if they didn't book.",
      "Next to each: what they got, and roughly when.",
      "Count them. Write the number at the top.",
    ],
    proof: "A screenshot of the list, and the count.",
    check: ["Is it in one place, not three?", "Does each person have a number or a handle you can message?", "Did you count them?"],
    okay: "It's okay if it's twelve names. Twelve people who already paid you beat a thousand followers.",
    blank: () => "People who've paid me: ___. People who asked and didn't book: ___.",
    mins: 45,
    look: (w) => [`how to keep a customer list ${w}`, "simple customer list in google sheets"],
    words: ["list", "contacts", "customer list", "client list", "crm", "spreadsheet", "numbers", "database", "email list", "scattered", "organize", "organized"],
  },
  {
    key: "yes",
    part: "WORK",
    name: "A paid yes",
    have: "People already pay me for this.",
    done: "Someone outside your family paid for the one thing, at your real price.",
    why: [
      "Compliments are free. A yes with money attached is the only real test.",
      "One paid yes turns “people say I should” into “I do.”",
      "You don't need a website for it. You need one thing, one price, and five people to ask.",
    ],
    move: (t) => ({
      title: "Get one yes.",
      body: `Offer your one thing to five people you already know, at your real price. Not free. Not “whatever you think.” One paying ${t.one} is the whole goal this week.`,
    }),
    steps: (t) => [
      "Write the names of five people who've asked you for this, or said “you should charge for that.”",
      "Send each one line: what the thing is, the price, and two times you can do it.",
      "Do it for the first one who says yes.",
      "Take the money. All of it.",
      `Shoot it while you're there: ${t.proof}.`,
    ],
    proof: "Proof they paid (a screenshot is fine), and one photo of the work.",
    check: ["Did money change hands?", "Was it your real price, not a favor price?", "Did you keep a photo of the work?"],
    okay: "It's okay if the first one is someone you know. A paid yes from a friend is still a paid yes.",
    blank: () => "It's ___. It's $___. I can do ___ or ___.",
    mins: 60,
    look: (w) => [`how to get your first paying ${w} customer`, "how to ask friends to pay for your service"],
    needsNew: ["thing", "price"],
    first:
      "Check first: some kinds of work need a licence or a permit where you live, and charging people you already serve through a job, a school or a team can be a conflict. Ask whoever issues the licence, or the organisation, before you take money. We can't give legal advice.",
    words: ["first customer", "first client", "for free", "friends", "family", "get started", "first sale", "paying customer", "allowed", "licence", "license", "legal"],
  },

  // --------------------------------------------------------------- MONEY
  {
    key: "number",
    part: "MONEY",
    name: "Your real number",
    have: "I know what a job really pays me per hour, after costs.",
    done: "What one job really pays you per hour, after what it costs you.",
    why: [
      "Busy and broke usually means one thing: the price was a guess.",
      "What they paid isn't what you made. Costs and hours come out first.",
      "Once you know the real number, raising the price stops being scary and starts being math.",
    ],
    move: (t) => ({
      title: "Find your real number.",
      body: `Take your last ${t.one} and add up what it cost you: ${t.costs}. Subtract that from what they paid, then divide by your hours. That's what you really made, and it's the number to price from.`,
    }),
    steps: (t) => [
      `Take your last ${t.one}. Write down what they paid.`,
      `Add up what it cost you: ${t.costs}.`,
      "Subtract. Then divide by every hour it took, messages and driving included.",
      "Do the same for two more.",
      "Circle the lowest one. That's the job to fix or stop.",
    ],
    proof: "The number, with the math for three jobs.",
    check: [
      "Did you count every hour, not only the hours on the job?",
      "Did you take out every cost?",
      "Do you now know your worst-paying kind of job?",
    ],
    okay: "It's okay if the number is ugly. Now it's a number, and numbers can be fixed.",
    blank: () => "They paid $___. It cost me $___ and ___ hours. That's $___ an hour.",
    mins: 30,
    look: (w) => [`how to price ${w} jobs for profit`, "how to work out your real hourly rate self employed"],
    words: ["profit", "broke", "hourly", "costs", "margin", "busy", "money", "making", "afford", "expenses", "thin"],
  },
  {
    key: "price",
    part: "MONEY",
    name: "A price you can say",
    have: "I say my price without flinching or discounting.",
    done: "One price for the one thing, said the same way every time, and quoted to a real person.",
    why: [
      "A price you can't say out loud isn't a price yet. It's a negotiation.",
      "Most discounts happen before anyone asks for one. You give them away in the pause.",
      "Say the number. Then stop talking.",
    ],
    move: (t) => ({
      title: "Say the number. Then stop talking.",
      body: `Write the price for your one thing on a card and say it out loud ten times. Then send one of your ${t.who} a real quote at that exact number, with no “but I can do less.”`,
    }),
    steps: (t) => [
      "Write the price for your one thing. One number, not a range.",
      "Not sure of the number? Look up three people near you who do this. Land in the top half.",
      "Say it out loud ten times: “It's ___.” Full stop.",
      `Send your next ${t.one} a quote at that exact number.`,
      "Write down what they actually said.",
    ],
    proof: "A screenshot of one real quote you sent at that number.",
    check: ["Is it one number, not a range?", "Did you say it without adding a discount?", "Did a real person hear it?"],
    okay: "It's okay if one says no. A price nobody ever refuses is too low.",
    blank: () => "It's $___.",
    mins: 20,
    look: (w) => [`how much to charge for ${w}`, "how to say your price with confidence"],
    needsNew: ["thing"],
    words: ["price", "charge", "should i charge", "what to charge", "quote", "rate", "discount", "cheap", "expensive", "worth", "pricing"],
  },
  {
    key: "top",
    part: "MONEY",
    name: "A top option",
    have: "I offer a bigger version above my regular price.",
    done: "One option at about double, with one real extra in it, shown next to your regular one.",
    why: [
      "Some people always want the best one. Without a top option, they can't buy it from you.",
      "Next to a bigger number, your regular price becomes the sensible one.",
      "It costs nothing to offer and you only need a few to take it.",
    ],
    move: (t) => ({
      title: "Add a top option.",
      body: `Make one option at about double your usual price that includes ${t.extra}. A few ${t.who} will take it. For everyone else, your regular price becomes the sensible one.`,
    }),
    steps: (t) => [
      `Write what the top version includes: your one thing, plus ${t.extra}.`,
      "Price it at about double.",
      "Add it wherever your price lives, right next to the regular one.",
      `Offer both to your next five ${t.who}: “Most people take the regular. Some want the full one.”`,
      "Count who took which.",
    ],
    proof: "A screenshot showing both options side by side.",
    check: [
      "Does it include something real, not only a bigger number?",
      "Are both options written where people can see them?",
      "Did you say both out loud to someone?",
    ],
    okay: "It's okay if nobody takes it this week. It's already doing its job: making your regular price look fair.",
    blank: () => "The regular is $___. The full one is $___ and includes ___.",
    mins: 30,
    look: (w) => [`${w} premium package ideas`, "good better best pricing small business"],
    needsNew: ["price"],
    words: ["premium", "packages", "upsell", "tier", "tiers", "options", "vip", "more money", "bigger"],
  },
  {
    key: "raise",
    part: "MONEY",
    name: "The raise",
    have: "I've raised my price in the last year.",
    done: "A new price, live for every new customer, with a date on it.",
    why: [
      "If you're full, the price is the only lever left.",
      "New customers have never seen your old price. They can't miss it.",
      "Ten percent is small enough to say and big enough to feel.",
    ],
    move: (t) => ({
      title: "Raise it for the next new one.",
      body: `Pick a date this week. From then on, every new ${t.one} hears a price 10% higher. Regulars keep theirs for now. Send the first quote at the new number.`,
    }),
    steps: (t) => [
      "Pick the date. This week.",
      "New price: your old price plus 10%. Write it down.",
      `Every new ${t.one} from that date gets the new number. Regulars keep theirs for now.`,
      "Change it everywhere it's written.",
      "Send the first quote at the new number. Write down what they said.",
    ],
    proof: "The date, the new number, and one quote sent at it.",
    check: ["Is the new price live, not planned?", "Did you change it everywhere it's written?", "Did you quote it at least once?"],
    okay: "It's okay to keep your regulars where they are. This one is for people who haven't met you yet.",
    blank: () => "From ___, new customers pay $___.",
    mins: 15,
    look: (w) => [`how to raise prices ${w} without losing customers`, "how to tell customers about a price increase"],
    needs: ["number"],
    words: ["raise", "increase", "lose customers", "undercharging", "full", "booked", "too low"],
  },

  // ------------------------------------------------------------ MEETINGS
  {
    key: "way",
    part: "MEETINGS",
    name: "One way to say yes",
    have: "There's one link or number to book me, and it's everywhere.",
    done: "One link or one number, everywhere you show up.",
    why: [
      "If people have to ask how to book, most won't.",
      "Three ways to reach you feels helpful. It's actually a decision you're making them do.",
      "One way, in every place they could meet you.",
    ],
    move: (t) => ({
      title: "Make one way to say yes.",
      body: `One link or one number. Put it in your bio, your posts, and your texts. If ${t.who} have to ask how to book, most won't.`,
    }),
    steps: () => [
      "Pick one: a booking link, or one number to text.",
      "Put it in your bio, your profile, and your pinned post.",
      "Add it to your text signature and your voicemail.",
      "Ask a friend to book you without help. Watch where they get stuck.",
      "Fix that one spot.",
    ],
    proof: "The link or number (we'll tap it), and a screenshot of your bio with it in.",
    check: ["Is it the same one everywhere?", "Could a stranger book in under a minute?", "Did someone else try it without your help?"],
    okay: "It's okay if it's just your phone number. One clear way beats three clever ones.",
    blank: () => "To book: ___.",
    mins: 20,
    look: (w) => [`easy booking setup for ${w}`, "link in bio that gets bookings"],
    words: ["book", "booking", "link", "dm", "dms", "calendar", "schedule", "contact", "website", "page", "order", "orders"],
  },
  {
    key: "answer",
    part: "MEETINGS",
    name: "The “how much?” answer",
    have: "I have a saved reply for “how much?” that ends with two times.",
    done: "Your answer, saved as a reply: one question back, then the price with two times.",
    why: [
      "“How much?” is the only question they know how to ask. It doesn't mean price is all they care about.",
      "A number alone gives them something to compare and nothing to book.",
      "One question back, then the price with a next step. Now they're choosing a time, not a price.",
    ],
    move: (t) => ({
      title: "Answer “how much?” with a question.",
      body: `Before the price, ask one thing back: ${t.ask} Then give the price with a next step: “I've got Thursday or Saturday. Which works?”`,
    }),
    steps: (t) => [
      `Save this as a reply on your phone: ${t.ask}`,
      "Under it, write your price and two times you're free.",
      "Next time someone asks “how much?”, send the question first.",
      "When they answer, send the price with the two times.",
      "Screenshot the first time you use it.",
    ],
    proof: "A screenshot of the saved reply, used on a real person.",
    check: [
      "Is it saved where you can paste it in five seconds?",
      "Does it end with two times, not “let me know”?",
      "Did a real person get it?",
    ],
    okay: "It's okay to ask before you answer. You're not dodging. You're making sure the price fits what they need.",
    blank: () => "It's $___ for ___. I've got ___ or ___. Which works?",
    mins: 20,
    look: (w) => [`how to answer how much do you charge ${w}`, "what to say when customers ask for the price"],
    needsNew: ["price"],
    words: ["how much", "ghost", "ghosted", "ghosted me", "after the price", "vanish", "disappear", "price shoppers", "inquiry", "inquiries", "respond", "reply", "commission", "my rate", "my fee", "my fees", "asks about", "asks the price", "ask the price", "what do i say when"],
  },
  {
    key: "follow",
    part: "MEETINGS",
    name: "The follow-up",
    have: "Everyone who goes quiet gets a follow-up from me.",
    done: "A saved follow-up with two choices in it, sent to everyone who went quiet.",
    why: [
      "Quiet usually means busy. It rarely means no.",
      "“Just checking in” gives them nothing to answer. Two specific times does.",
      "Two messages, then let it go. That's a rule you can keep.",
    ],
    move: (t) => ({
      title: "End every conversation with two choices.",
      body: `Scroll back 60 days and find every ${t.one} who asked and went quiet. Skip “just checking in.” Send two specific times: “I can do Thursday or Saturday. Which one?”`,
    }),
    steps: () => [
      "Scroll back 60 days. List everyone who asked and went quiet.",
      "Send each: “Still want this? I can do Thursday or Saturday. Which one?”",
      "No reply in three days? One more: “Should I close this out, or keep a spot for you?”",
      "Then let it go. Two messages is the rule.",
      "Put it in your calendar: same thing, every Friday.",
    ],
    proof: "Three follow-ups you sent (screenshots), and who replied.",
    check: ["Did at least three people get it?", "Did each message offer two specific times?", "Is the Friday reminder in your calendar?"],
    okay: "It's okay to message them again. You're not bothering them. You're saving them from having to restart the conversation.",
    blank: () => "Still want this? I can do ___ or ___. Which one?",
    mins: 20,
    look: (w) => [`follow up message for ${w} leads`, "how to follow up without being annoying"],
    words: ["follow up", "follow-up", "chase", "chasing", "quiet", "no reply", "no response", "left on read", "leads", "annoying"],
  },
  {
    key: "back",
    part: "MEETINGS",
    name: "The come-back message",
    have: "Past customers hear from me every month.",
    done: "One message to the people on your list, sent, with a date to send it again.",
    why: [
      "They aren't gone. They just aren't thinking about you today.",
      "If they only buy once, they still know the next person who needs you.",
      "One message a month, same day, and the slow weeks start filling themselves.",
    ],
    move: (t) => ({
      title: "Bring ten back.",
      body: `Open your list and message ten past ${t.who} today: ${t.back} The quickest work comes from people who already paid you once.`,
    }),
    steps: (t) => [
      `Open your list. Pick ten past ${t.who}.`,
      `Send each one this: ${t.back}`,
      "Book whoever replies.",
      "Ask the happy ones for one name: “Who else do you know who needs this?”",
      "Make it repeat: same message, first Monday of every month.",
    ],
    proof: "Ten sent. How many replied. How many booked.",
    check: ["Did ten people get the message?", "Did you ask at least one for a name?", "Is next month's date in your calendar?"],
    okay: "It's okay to message people who haven't asked. They hired you once. You're not a stranger.",
    blank: (t) => t.back.replace(/[“”]/g, ""),
    mins: 30,
    look: (w) => [`how to get repeat ${w} customers`, "text message to bring back old customers"],
    needs: ["list"],
    words: ["repeat", "again", "past customers", "old customers", "slow", "dead", "rebook", "regulars", "frequency", "come back", "twice"],
  },

  // ----------------------------------------------------------- AWARENESS
  {
    key: "public",
    part: "AWARENESS",
    name: "Other people saying it",
    have: "I have recent reviews where people look me up.",
    done: "Reviews from real customers, on the page people check before they message you.",
    why: [
      "Before anyone messages you, they look you up. What other people said decides it.",
      "Happy people like being asked. They just never think of it.",
      "You don't need fifty. Five recent ones beat a wall of old ones.",
    ],
    move: (t) => ({
      title: "Ask five people.",
      body: `Pick the one place people check first: your Google profile, or your main page. Send five recent ${t.who} the exact link and one line: “Would you say a few words about how it went?”`,
    }),
    steps: (t) => [
      "Pick the one place people check first. Get its review link.",
      `Open your list. Pick five recent ${t.who} who were happy.`,
      "Send each the link and one line: “Would you say a few words about how it went? It really helps.”",
      "Thank whoever does it. By name.",
      "Search yourself on a friend's phone. Fix what looks empty.",
    ],
    proof: "The five asks you sent, and the link to the page.",
    check: ["Did five real people get the exact link?", "Is it the page people actually check?", "Did you search yourself to see what they see?"],
    okay: "It's okay to ask. Nobody minds “would you say a few words?” from someone who did good work.",
    blank: () => "Would you say a few words about how it went? Here's the link: ___",
    mins: 30,
    look: (w) => [`google business profile setup ${w}`, "how to ask customers for a review"],
    needs: ["list"],
    words: ["google", "review", "reviews", "search", "found", "profile", "find me", "online", "testimonial", "testimonials", "seo", "reputation"],
  },
  {
    key: "feeder",
    part: "AWARENESS",
    name: "Someone who sends you work",
    have: "One person or place sends me customers regularly.",
    done: "One named person who sees your customer first, and a date to talk about sending each other work.",
    why: [
      "Referrals come from people, so choose one on purpose.",
      "Someone already sees your customer right before they need you.",
      "One good partner can out-send a year of posting.",
    ],
    move: (t) => ({
      title: "Pick the person who sends you work.",
      body: `Who sees your ${t.one} right before you do? ${t.feeder}. Ask one of them for coffee this week and work out how to send each other business.`,
    }),
    steps: (t) => [
      `Who sees your ${t.one} right before you do? Start here: ${t.feeder}.`,
      "Write down three real names.",
      "Message one: “I think we have the same customers. Coffee this week?”",
      "Ask what a good referral looks like for them. Offer to send the first one.",
      `No names? Pick one room instead: ${t.room}. Show up once this week.`,
    ],
    proof: "Who you asked, and the date you're meeting.",
    check: ["Is it a real name, not a type of business?", "Did the invite actually go out?", "Do you know what you'll offer to send them?"],
    okay: "It's okay to ask for coffee before you have anything to offer. Sending them one customer is the offer.",
    blank: () => "I think we have the same customers. Coffee this week?",
    mins: 45,
    look: (w) => [`referral partners for ${w}`, "how to ask another business for referrals"],
    words: ["referral", "referrals", "partner", "partners", "network", "networking", "word of mouth", "dried up", "events", "meet"],
  },
  {
    key: "three",
    part: "AWARENESS",
    name: "Your weekly three",
    have: "I post every week, and I know what to post.",
    done: "Ten customer questions in the bank, and your first three posts out: one answers, one shows, one asks.",
    why: [
      "You don't run out of ideas. You run out of a system for them.",
      "Three posts, three jobs: answer the question they always ask, show the work, say how to book.",
      "Same person every time. One person seeing you three times beats three people seeing you once.",
    ],
    move: (t) => ({
      title: "Three posts. One person.",
      body: `Write down the questions ${t.who} ask you most. Post one answers the first. Post two shows ${t.proof}. Post three says exactly how to book. Same person, three times.`,
    }),
    steps: (t) => [
      `Write down ten questions ${t.who} ask you. That's ten weeks of post one, banked.`,
      "Post one: answer the first question, the way you'd text it.",
      `Post two: one of your ${t.proof}, with one line on what changed.`,
      "Post three: exactly how to book, and what happens next.",
      "Next week: same three, next question, new proof.",
    ],
    proof: "Links to your first three posts.",
    check: ["Did all three go out?", "Does one say exactly how to book?", "Did you write them the way you talk?"],
    okay: "It's okay if it isn't pretty. Posted beats perfect, every week.",
    blank: () => "The question I get every week: ___?",
    mins: 60,
    look: (w) => [`${w} content ideas that get customers`, "what to post when you don't know what to post"],
    needs: ["way"],
    words: ["post", "posts", "posting", "content", "social", "social media", "instagram", "tiktok", "facebook", "reel", "reels", "video", "videos", "crickets", "likes", "caption", "what to post"],
  },
  {
    key: "launch",
    part: "AWARENESS",
    name: "A two-week push",
    have: "I've run a push for one offer, with a start and an end date.",
    done: "One offer, one reason to act now, a start date and an end date. Run once, and counted.",
    why: [
      "Pieces on their own are quiet. Pointed at one offer for two weeks, people notice.",
      "A push has an end date. That's what makes people act now instead of someday.",
      "You aren't launching a business. You're pushing one offer to people who already know you, then everyone else.",
    ],
    move: (t) => ({
      title: "One offer. Two weeks. Everything points at it.",
      body: `Pick the offer, the reason now, and the two weeks. Your past ${t.who} hear first, then your three posts each week, then the person who sends you work. One way to book. Count it at the end.`,
    }),
    steps: (t) => [
      "Pick the one offer, the reason to act now, and the start and end dates.",
      `Day one: message your list. Past ${t.who} hear before anyone.`,
      "Each week: your three posts. The question, the proof, how to book.",
      "Tell the person who sends you work. Give them the exact words to pass on.",
      "Last day: count it. Told, replied, booked.",
    ],
    proof: "The plan (offer, reason, dates), your first post, and the count at the end.",
    check: ["Did past customers hear first?", "Did every message point at the same one way to book?", "Did you count it at the end?"],
    okay: "It's okay if it's messy. Done and counted beats planned and perfect.",
    blank: () => "From ___ to ___: ___ for ___. To book: ___.",
    mins: 120,
    look: (w) => [`how to promote a ${w} offer in two weeks`, "simple launch plan for a small business"],
    needs: ["thing", "way", "three"],
    words: ["launch", "promote", "promotion", "announce", "campaign", "push", "sale", "special", "event"],
  },
];

// The two-week push is the piece everything else builds toward.
export const LAUNCH: Piece = PIECES.find((p) => p.key === "launch")!;

export const ALL_KEYS = PIECES.map((p) => p.key);

// A board piece, or one of the extra plays (lib/plays.ts): anything a week can be spent on.
export function findPiece(key: string | null | undefined): Piece | undefined {
  return PIECES.find((p) => p.key === key) ?? EXTRAS.find((p) => p.key === key);
}

// How many of each part's four pieces are in a set of piece keys.
export function partCounts(placed: Iterable<string>): Record<Part, number> {
  const out: Record<Part, number> = { WORK: 0, MONEY: 0, MEETINGS: 0, AWARENESS: 0 };
  for (const key of new Set(placed)) {
    const piece = findPiece(key);
    if (piece) out[piece.part]++;
  }
  return out;
}

export function piecesOf(part: Part): Piece[] {
  return PIECES.filter((p) => p.part === part);
}

// The word we search with for each kind of work.
const LOOK_WORD: Record<string, string> = {
  cars: "mobile detailing",
  trades: "contractor",
  home: "cleaning business",
  food: "food business",
  beauty: "salon",
  fitness: "personal trainer",
  creative: "photographer",
  products: "reseller",
  sales: "sales",
  sports: "sports videography",
  homes: "real estate agent",
  teach: "tutoring and classes",
  other: "small business",
};

export function lookWord(tradeKey: string): string {
  return LOOK_WORD[tradeKey] ?? LOOK_WORD.other;
}

export function tradeOrOther(key: string | null | undefined): Trade {
  return findTrade(key ?? "") ?? findTrade("other")!;
}

// ---------------------------------------------------------------------------
// What to build next.
//
// Everything a business tells us ends up as an Intake. The order below is the
// method:
//   1. The floor comes first: one thing in one line, and one way to say yes.
//      Nothing loud is worth doing until those two exist.
//   2. Then whatever is loudest (unless they're full: then money goes first).
//   3. A piece never gets built on one that's missing ("needs").
//   4. From week five, the two-week push: everything built so far, pointed at
//      one offer.
// ---------------------------------------------------------------------------

// "What's loudest right now?" in the owner's own words. Each one names a part.
export const LOUD: { key: string; part: Part; label: string }[] = [
  { key: "known", part: "AWARENESS", label: "Not enough people know me" },
  { key: "book", part: "MEETINGS", label: "They ask, then don't book" },
  { key: "thin", part: "MONEY", label: "Busy, but the money's thin" },
  { key: "post", part: "AWARENESS", label: "I don't know what to post" },
  { key: "what", part: "WORK", label: "I'm not sure what I'm selling" },
];

export const FULL: { key: string; label: string }[] = [
  { key: "lots", label: "I could take a lot more" },
  { key: "few", label: "A few more" },
  { key: "full", label: "I'm full" },
];

export type Intake = {
  door: Door;
  trade: string; // a key from the trades list in lib/site.ts
  loud?: string; // what's loudest, as they picked it (a LOUD key)
  loudest: Part | null; // …and the part that names
  found?: string; // how people find them now: wom | post | search | none
  then?: string; // someone's interested, then what: vanish | chase | few | nostep | repeat
  fear?: number; // saying the price out loud: 1 (easy) to 10 (terrifying)
  full?: string; // how full they are: lots | few | full
  have: string[]; // pieces already in place
  skip?: string[]; // pieces that don't fit this business at all
};

const FLOOR = ["thing", "way"];

const LEAD: Record<Part, (i: Intake) => string[]> = {
  AWARENESS: (i) => {
    switch (i.found) {
      case "wom":
        return ["list", "feeder", "back", "public", "three"];
      case "post":
        return ["three", "public", "feeder", "show"];
      case "search":
        return ["public", "show", "three", "feeder"];
      default:
        return ["show", "feeder", "public", "three"];
    }
  },
  MEETINGS: (i) => {
    switch (i.then) {
      case "vanish":
        return ["answer", "follow", "back"];
      case "chase":
        return ["follow", "answer", "back"];
      case "few":
      case "repeat":
        return ["list", "back", "follow", "answer"];
      default:
        return ["answer", "follow", "back"];
    }
  },
  MONEY: (i) => {
    const band = fearBand(i.fear ?? 5);
    if (band === "low") return ["number", "raise", "top", "price"];
    if (band === "mid") return ["number", "top", "price", "raise"];
    return ["number", "price", "top", "raise"];
  },
  WORK: () => ["show", "list", "price"],
};

// Someone with customers: after the floor and the loud part, the pieces that
// pay back fastest.
const RUNNING = ["list", "back", "answer", "number", "show", "public", "three", "follow", "feeder", "price", "top", "raise", "launch", "yes"];

// Someone not there yet: one thing, a price, one person asked, a way to say
// yes. Only then the pieces that bring in more of them.
const STARTING = ["thing", "price", "yes", "way", "show", "list", "three", "back", "public", "number", "answer", "feeder", "follow", "top", "raise", "launch"];

function fullOrder(i: Intake): string[] {
  const lead = [...(i.loud === "post" ? ["three"] : []), ...(i.loudest ? LEAD[i.loudest](i) : [])];
  // full already: more attention makes it worse, so the money gets fixed first
  const money = i.full === "full" ? LEAD.MONEY(i).slice(0, 2) : [];
  const seq = i.door === "starting" ? ["thing", "price", "yes", "way", ...lead, ...STARTING] : [...FLOOR, ...money, ...lead, ...RUNNING];
  return [...new Set(seq)];
}

export function needsOf(key: string, door: Door): string[] {
  const p = findPiece(key);
  return [...(p?.needs ?? []), ...(door === "starting" ? (p?.needsNew ?? []) : [])];
}

function firstUnmet(key: string, door: Door, done: Set<string>, seen = new Set<string>()): string | null {
  if (seen.has(key)) return null;
  seen.add(key);
  for (const n of needsOf(key, door)) {
    if (done.has(n)) continue;
    return firstUnmet(n, door, done, seen) ?? n;
  }
  return null;
}

// "line": next in line (the method's pick). "quick": the smallest piece they
// could finish instead. Two choices, never the whole board.
export type Suggestion = { piece: Piece; because: string; tag?: "line" | "quick" };

const BECAUSE: Record<string, (i: Intake) => string> = {
  thing: (i) =>
    i.door === "starting"
      ? "Everything else needs one clear thing to point at."
      : "Every post, price and pitch gets easier once your bio says the one thing.",
  show: () => "People believe what they can see.",
  list: (i) =>
    i.found === "wom" ? "Word of mouth already works for you. This is where it lives." : "Your past customers are the quickest work there is, once they're in one place.",
  yes: () => "One paid yes turns the idea into a business.",
  number: (i) => (i.full === "full" ? "You're full. The price is the only lever left, and this is where it starts." : i.loudest === "MONEY" ? "You said money is the loud one. This shows where it's going." : "You can't fix a price you haven't measured."),
  price: (i) => (i.door === "starting" ? "You can't get a paid yes without a price to say." : "A price you can say stops the discounting."),
  top: () => "It lifts what you earn without finding one more customer.",
  raise: (i) => (fearBand(i.fear ?? 5) === "low" ? "You said the price is easy to say. So raise it." : "You have the number now. This is the step it was for."),
  way: (i) => (i.then === "nostep" ? "You said booking is different every time. This makes it one way." : "Interest goes nowhere without one clear way to book."),
  answer: (i) => (i.then === "vanish" ? "They ask the price and vanish. This is what you send instead." : "It turns “how much?” into a booking."),
  follow: (i) => (i.then === "chase" ? "You're chasing. This makes it two messages, and done." : "Money is sitting in conversations that went quiet."),
  back: () => "The people who already said yes are the fastest way to more.",
  public: (i) => (i.found === "search" ? "People are already searching. This is what they find." : "Everyone looks you up before they message."),
  feeder: (i) => (i.found === "wom" ? "Word of mouth already works for you. This gives it a second source." : "One person who sends you work beats a hundred posts."),
  three: (i) => (i.loud === "post" ? "You said you don't know what to post. After this you will, every week." : i.found === "post" ? "You post and not much happens. This gives every post a job." : "It ends the “what do I post?” question for good."),
  launch: () => "You've built enough to point it all at one offer.",
};

const reason = (key: string, i: Intake) => (BECAUSE[key] ?? (() => ""))(i);

// What counts as already there. Someone with customers has a paid yes by
// definition, whether or not they tapped it.
export function placedFor(i: Intake, extra: Iterable<string> = []): Set<string> {
  const off = new Set(i.skip ?? []);
  return new Set([...i.have, ...extra, ...(i.door === "running" ? ["yes"] : [])].filter((k) => !off.has(k)));
}

// The pieces that count for this business (everything but the ones marked
// "not for them").
export function keysFor(i: { skip?: string[] }): string[] {
  const off = new Set(i.skip ?? []);
  return ALL_KEYS.filter((k) => !off.has(k));
}

// Is the two-week push on the table? Never before week five, and only once
// what it points at exists.
export function launchReady(placed: Set<string>, builtHere: number): boolean {
  return builtHere >= 4 && (LAUNCH.needs ?? []).every((n) => placed.has(n));
}

// The pieces still to build, best first. `placedNow` holds everything already
// in place or under way; `builtHere` is how many were built in this plan.
export function rankAll(i: Intake, placedNow: Iterable<string>, builtHere = 0): Suggestion[] {
  const placed = placedFor({ ...i, have: [] }, placedNow);
  const off = new Set(i.skip ?? []);
  const out: Suggestion[] = [];
  const add = (key: string, because: string) => {
    const piece = findPiece(key);
    if (piece && !placed.has(key) && !off.has(key) && !out.some((s) => s.piece.key === key)) out.push({ piece, because });
  };
  // Enough built, and room for more customers: time to point it all at one
  // offer. Someone still getting their first yes gets the basics down first.
  const early = builtHere >= (i.door === "starting" ? 6 : 4) && i.full !== "full";
  const order = early ? ["launch", ...fullOrder(i)] : fullOrder(i);
  for (const key of order) {
    if (placed.has(key) || off.has(key)) continue;
    if (key === "launch" && builtHere < 4) continue;
    for (let guard = 0; guard < 4; guard++) {
      const need = firstUnmet(key, i.door, new Set([...placed, ...off, ...out.map((s) => s.piece.key)]));
      if (!need) break;
      add(need, `First, because “${findPiece(key)!.name}” leans on it.`);
    }
    add(key, reason(key, i));
  }
  return out;
}

// The six weeks: four parts in a fixed order (the work first, awareness last),
// one move from each, then the two-week push. After that it's one move a
// week, in whatever order the board says.
export const COURSE: Part[] = ["WORK", "MONEY", "MEETINGS", "AWARENESS"];

// Which stretch a plan is on once `builtHere` moves are done: the four parts
// in order, then the push, then (null) whatever is next.
export function stageOf(builtHere: number): Part | "LAUNCH" | null {
  return builtHere < COURSE.length ? COURSE[builtHere] : builtHere === COURSE.length ? "LAUNCH" : null;
}

// The pieces on offer for the stretch they're on, best first.
export function staged(i: Intake, placedNow: Iterable<string>, builtHere = 0): Suggestion[] {
  const all = rankAll(i, placedNow, builtHere);
  const stage = stageOf(builtHere);
  if (!stage) return all;
  const placed = placedFor({ ...i, have: [] }, placedNow);
  const off = new Set(i.skip ?? []);
  const rest = all.filter((s) => s.piece.key !== LAUNCH.key);
  if (stage === "LAUNCH") {
    return placed.has(LAUNCH.key) || off.has(LAUNCH.key) ? rest : [{ piece: LAUNCH, because: reason(LAUNCH.key, i) }, ...rest];
  }
  const ready = (s: Suggestion) => needsOf(s.piece.key, i.door).every((n) => placed.has(n));
  let mine = rest.filter((s) => s.piece.part === stage);
  // not paid yet: the week for meetings is the week they ask one person
  if (i.door === "starting" && stage === "MEETINGS") mine = [...rest.filter((s) => s.piece.key === "yes"), ...mine];
  // what can be done now comes before what leans on something missing
  mine = [...mine.filter(ready), ...mine.filter((s) => !ready(s))];
  // a part that's already whole: the best of the rest
  return mine.length ? mine : rest;
}

// What the client is offered: the next piece in line, and one quick win.
export function nextTwo(i: Intake, placedNow: Iterable<string>, builtHere = 0): Suggestion[] {
  const all = staged(i, placedNow, builtHere);
  if (!all.length) return [];
  const placed = placedFor({ ...i, have: [] }, placedNow);
  const line = all[0];
  const open = all.slice(1).filter((s) => s.piece.key !== "launch" && needsOf(s.piece.key, i.door).every((n) => placed.has(n)));
  const quick = [...open].sort((a, b) => a.piece.mins - b.piece.mins)[0];
  return [
    { ...line, tag: "line" as const },
    ...(quick && quick.piece.mins <= line.piece.mins ? [{ ...quick, because: `About ${quick.piece.mins} minutes. ${quick.because}`, tag: "quick" as const }] : []),
  ];
}

export function rankNext(i: Intake, placedNow: Iterable<string>, count = 3): Suggestion[] {
  return rankAll(i, placedNow).slice(0, count);
}

// ---------------------------------------------------------------------------
// Quick help: direction, not answers. Match a question to the closest pieces
// and hand back the next small steps, the call a coach would make, and what
// to search to watch someone do it.
// ---------------------------------------------------------------------------

export type Play = { key: string; title: string; steps: string[]; okay: string; blank?: string };

// Stuck in ways that aren't about one piece. `first` plays always lead when
// they match: they're the ones where doing a piece first would be the wrong
// order (check you're allowed before you charge).
const STUCK: (Play & { words: string[]; look: string; first?: boolean })[] = [
  {
    key: "check",
    title: "Not sure you're allowed? Ask first.",
    first: true,
    words: [
      "allowed", "legal", "legally", "illegal", "license", "licence", "licensed", "permit", "insurance", "liability", "rules", "policy",
      "conflict of interest", "my own team", "my team", "own team", "my players", "my students", "my employer", "my boss", "my job", "league", "school", "district", "hoa", "non compete", "noncompete", "in trouble",
    ],
    steps: [
      "Write down exactly what you want to charge for, and who would pay.",
      "Ask the people who decide: your city or county business office, and any league, school or employer that's involved.",
      "Ask it this way: “I want to charge for ___. What do I need?” Get the answer in writing if you can.",
    ],
    okay: "It's okay to ask before you start. We can't give legal advice. We can help with everything after the answer.",
    look: "do I need a license or permit to charge for {work}",
  },
  {
    key: "nobody",
    title: "Nobody's asked yet? Help three for free.",
    words: ["nobody has asked", "no one has asked", "nobody asked", "no one asked", "never been asked", "hasn't asked", "havent been asked", "haven't been asked", "no one asks", "nobody asks", "not sure anyone wants", "would anyone pay", "will anyone pay", "does anyone want"],
    steps: [
      "Name three people you could help with this, this month. Real names.",
      "Offer each of them the help for free, once. Ask for one thing back: an honest “was that worth it?”",
      "The day one of them asks what you charge, you have your first person to ask.",
    ],
    okay: "It's okay that nobody has asked. They can't ask for something they haven't seen you do. Three free ones fix that.",
    look: "how to get your first client when nobody knows what you do",
  },
  {
    key: "community",
    title: "Want a community? Start with five.",
    words: ["community", "following", "followers", "audience", "members", "membership", "tribe", "facebook group", "discord", "group chat"],
    steps: [
      "Write down the five people you've already helped, or who have asked you for help.",
      "Put them in one place you already use: a group text is enough.",
      "Once a week, send that group one useful thing. Ask each of them to bring one person.",
    ],
    okay: "It's okay that it's five people. Five who answer you beat five hundred who scroll past. The big one grows out of this one.",
    look: "how to start a community from your first five customers",
  },
  {
    key: "product",
    title: "Thinking course or product? Teach it live first.",
    words: ["course", "product", "ebook", "e book", "write a book", "digital product", "curriculum", "merch", "passive income", "online class", "workshop", "sell what i know", "what i know", "monetize", "turn this into"],
    steps: [
      "Pick the one thing you've already explained to three different people.",
      "Help one person through it live, for money, this month. Write down every step you take.",
      "Do it a second and a third time. What you repeated all three times is the product.",
    ],
    okay: "It's okay not to build it yet. Three paid, live run-throughs write the product for you, and they prove someone wants it.",
    look: "how to validate a course idea before you build it",
  },
  {
    key: "time",
    title: "No time this week?",
    words: ["time", "busy", "behind", "overwhelmed", "too much", "later", "day job", "kids", "tired"],
    steps: ["Do step one only. Today. Set a 15-minute timer.", "Turn in what you have when it rings.", "Say it's the short version. That's allowed."],
    okay: "It's okay to turn in the 15-minute version. A small move every week beats a big one never.",
    look: "how to work on your business with a full time job",
  },
  {
    key: "fear",
    title: "Nervous to put it out there?",
    words: ["scared", "nervous", "afraid", "embarrassed", "judge", "cringe", "confidence", "imposter", "fear", "anxious", "shy"],
    steps: ["Send it to one person first: someone who likes you.", "Ask them one thing: “Does this make sense?”", "Then send it to the next three."],
    okay: "It's okay to feel that. It means it's real. Send it to one person and the feeling drops by half.",
    look: "how to stop being scared to post about your business",
  },
  {
    key: "decide",
    title: "Can't decide?",
    words: ["decide", "decision", "choose", "which", "not sure", "unsure", "stuck", "confused", "overthinking", "perfect", "can't decide", "cant decide", "too many"],
    steps: ["Write the two options down. Just two.", "Pick the one you could finish this week.", "Do it for seven days, then look at what happened."],
    okay: "It's okay to pick the wrong one. You'll know in a week, and a week is cheap. Not picking costs more.",
    look: "how to make a business decision when you're stuck",
  },
  {
    key: "silence",
    title: "Did it. Nothing happened.",
    words: ["nothing happened", "no one", "nobody", "didn't work", "didnt work", "no results", "zero", "ignored", "no response", "failed", "crickets"],
    steps: ["Count it: how many people actually saw it or got it?", "Under ten? That wasn't a no. It wasn't seen. Send it to ten more.", "Over ten and silence? Change one thing only: the first line."],
    okay: "It's okay. One week of silence is a small sample, not a verdict.",
    look: "why nobody responds to my business posts",
  },
];

const norm = (s: string) => ` ${s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9$']+/g, " ").trim()} `;

function score(q: string, words: string[]): number {
  let n = 0;
  for (const w of words) if (q.includes(` ${w} `) || (w.includes(" ") && q.includes(w))) n += w.includes(" ") ? 3 : 2;
  return n;
}

export type Help = {
  plays: Play[];
  searches: string[]; // what to type into YouTube
};

// Words in a piece's name that turn up in almost any question ("someone asked me…").
const COMMON = new Set(["someone", "people", "other", "sends", "your", "says", "saying"]);

export function helpFor(question: string, tradeKey: string, currentKey?: string | null): Help {
  const t = tradeOrOther(tradeKey);
  const q = norm(question);
  const word = lookWord(t.key);

  const fromPiece = (p: Piece): Play => ({ key: p.key, title: p.move(t).title, steps: p.steps(t).slice(0, 3), okay: p.okay, blank: p.blank(t) });

  const pieces = PIECES
    .map((p) => ({ p, n: score(q, [...p.words, ...p.name.toLowerCase().split(" ").filter((w) => w.length > 3 && !COMMON.has(w))]) + (p.key === currentKey ? 1 : 0) }))
    .filter((x) => x.n >= 2)
    .sort((a, b) => b.n - a.n);
  const stuck = STUCK.map((s) => ({ s, n: score(q, s.words) }))
    .filter((x) => x.n >= 2)
    .sort((a, b) => b.n - a.n);

  const asPlay = (x: (typeof STUCK)[number]): Play => ({ key: x.key, title: x.title, steps: x.steps, okay: x.okay });
  // "Am I allowed to?" leads whenever it shows up at all: asking comes before charging.
  const feeling = stuck.find((x) => x.s.first)?.s ?? stuck[0]?.s;
  // Otherwise a feeling ("no time", "scared") leads only when it's clearly the
  // point; on a tie the piece wins, because the piece is something to do.
  const feelingFirst = !!feeling && (!!feeling.first || !pieces[0] || stuck[0].n > pieces[0].n);

  const plays: Play[] = [];
  if (feeling && feelingFirst) plays.push(asPlay(feeling));
  // after "ask first", one piece is plenty
  for (const x of pieces.slice(0, feeling?.first ? 1 : 2)) plays.push(fromPiece(x.p));
  if (feeling && !feelingFirst) plays.push(asPlay(feeling));

  // nothing matched: point at this week's piece, then the "can't decide" play
  const cur = findPiece(currentKey);
  if (!plays.length) {
    if (cur) plays.push(fromPiece(cur));
    plays.push(asPlay(STUCK.find((x) => x.key === "decide")!));
  }

  const top = pieces[0]?.p ?? cur;
  const asked = question.trim().replace(/\s+/g, " ").replace(/[?.!]+$/, "").slice(0, 80);
  const searches = [
    ...(feeling && feelingFirst ? [feeling.look.replace("{work}", word)] : []),
    ...(top ? top.look(word) : []),
    // their own words, once they're a real question about something we recognised
    ...((pieces.length || feeling) && asked.split(" ").length >= 4 ? [`${asked} ${word}`] : []),
  ];

  return { plays: plays.slice(0, 3), searches: [...new Set(searches)].slice(0, 3) };
}

export const youtubeSearchUrl = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

// ---------------------------------------------------------------------------
// Example plans. The same engine the portal uses, run on an ordinary business
// of each kind, so a visitor can see what their first weeks would be.
// These are plans, never results: no names, no faces, no numbers, and nothing
// here says what anyone earned. Written as what we WOULD do.
// ---------------------------------------------------------------------------

export type Example = {
  key: string;
  title: string; // "If you detail cars and the slow weeks keep coming"
  now: string; // where things stand, in one line
  intake: Intake;
};

export type PlannedWeek = Suggestion & { week: number; weeks: number };

// A plan, week by week. The push takes two weeks; everything else takes one.
export function planFor(i: Intake, weeks: number): PlannedWeek[] {
  const placed = placedFor(i);
  const out: PlannedWeek[] = [];
  let week = 1;
  const spanOf = (s: Suggestion) => (s.piece.key === "launch" ? 2 : 1);
  while (week <= weeks) {
    // a push never starts in the last week: there'd be no room to finish it
    const next = staged(i, placed, out.length).find((s) => week + spanOf(s) - 1 <= weeks);
    if (!next) break;
    const span = spanOf(next);
    out.push({ ...next, week, weeks: span });
    placed.add(next.piece.key);
    week += span;
  }
  return out;
}

// An example as the public pages show it: plain data, so it can cross from
// the server to a client component. The first weeks in full, then the rest by name.
export type ExampleView = {
  key: string;
  title: string;
  now: string;
  open: { label: string; part: string; name: string; because: string; move: Move; proof: string }[];
  rest: { label: string; name: string }[];
  before: Record<Part, number>;
  after: Record<Part, number>;
  had: number;
  built: number;
};

export function viewExample(e: Example, weeks: number, open = 3): ExampleView {
  const t = tradeOrOther(e.intake.trade);
  const plan = planFor(e.intake, weeks);
  const before = placedFor(e.intake);
  const after = new Set([...before, ...plan.map((w) => w.piece.key)]);
  // steps, not weeks: one per part, then the launch
  const label = (w: PlannedWeek) => (w.week <= 4 ? `Step ${w.week}` : "The launch");
  return {
    key: e.key,
    title: e.title,
    now: e.now,
    open: plan.slice(0, open).map((w) => ({
      label: label(w),
      part: PART_NAME[w.piece.part],
      name: w.piece.name,
      because: w.because,
      move: w.piece.move(t),
      proof: w.piece.proof,
    })),
    rest: plan.slice(open).map((w) => ({ label: label(w), name: w.piece.name })),
    before: partCounts(before),
    after: partCounts(after),
    had: before.size,
    built: plan.length,
  };
}

export const EXAMPLES: Example[] = [
  {
    key: "known",
    title: "If you detail cars and the slow weeks keep coming",
    now: "Great weeks, then dead ones. Every job comes by word of mouth, and past customers are scattered through old texts.",
    intake: { door: "running", trade: "cars", loud: "known", loudest: "AWARENESS", found: "wom", full: "lots", have: ["show"] },
  },
  {
    key: "book",
    title: "If your food truck has the followers but the orders get lost",
    now: "Plenty of people watching. Orders come in by DM, the price gets asked ten ways, and half of them never turn into a pickup.",
    intake: { door: "running", trade: "food", loud: "book", loudest: "MEETINGS", then: "nostep", found: "post", full: "few", have: ["thing", "show", "three"] },
  },
  {
    key: "thin",
    title: "If you cut hair and you're booked solid but still tight",
    now: "The chair is full and Saturdays are slammed. The price hasn't moved in years, and there's no room to add more hours.",
    intake: { door: "running", trade: "beauty", loud: "thin", loudest: "MONEY", fear: 8, full: "full", have: ["thing", "way", "show"] },
  },
];

export const STARTER_EXAMPLES: Example[] = [
  {
    key: "bake",
    title: "If you bake and everyone says you should sell them",
    now: "People ask for them at every party. There's no name for it, no price, and nobody has been asked to pay.",
    intake: { door: "starting", trade: "food", loud: "what", loudest: "WORK", have: [] },
  },
  {
    key: "teach",
    title: "If you teach it for free and people keep offering to pay",
    now: "You already do it well, and people already ask. It's never been a thing with a name, or a number you've said out loud.",
    intake: { door: "starting", trade: "teach", loud: "what", loudest: "WORK", have: [] },
  },
];
