// The library: business words in plain words. Each one is written the way
// you'd explain it to a friend across the table: what it means, why you'd
// care, and one thing to do about it today. No numbers we can't stand behind,
// no "studies show". If a word isn't useful to an owner this week, it isn't
// here. Grouped by the four things a business runs on.

import type { Part } from "./board";

export type Word = {
  key: string;
  word: string;
  aka?: string; // other names people use for it
  means: string; // one or two plain sentences
  why: string; // why an owner would care
  doIt: string; // one thing to do, today
};

export const WORDS_INTRO = {
  title: "Business words, in plain words",
  lead: "Nobody hands you a dictionary when you start working for yourself. Here are the words people throw around, what they mean, and one thing to do about each.",
  note: "Written to teach, not to impress. If a word here is still confusing, that's on us. Tell us and we'll fix it.",
};

export const PART_NAME: Record<Part, { name: string; line: string }> = {
  WORK: { name: "The work", line: "What you do, and who it's for." },
  MONEY: { name: "Money", line: "What you charge, and what you keep." },
  MEETINGS: { name: "Meetings", line: "Turning “I'm interested” into “I'm booked.”" },
  AWARENESS: { name: "Awareness", line: "The right people thinking of you when they need you." },
};

export const WORDS: Record<Part, Word[]> = {
  WORK: [
    {
      key: "offer",
      word: "Offer",
      means: "The one clear thing someone can buy from you: what they get, what it costs, and how to say yes.",
      why: "“I do a bit of everything” is hard to buy. One clear thing is easy to say yes to, and easy for a friend to repeat.",
      doIt: "Finish this sentence out loud: “I help ___ get ___ for $___.” If you can't, that's the first thing to fix.",
    },
    {
      key: "niche",
      word: "Niche",
      aka: "your people, target customer",
      means: "The kind of person you're best for. Not everyone who could pay you. The ones you do your best work for.",
      why: "When you talk to one kind of person, they feel like you're talking to them. When you talk to everyone, nobody looks up.",
      doIt: "Think of your three favorite customers. Write down what they have in common. That's your niche for now.",
    },
    {
      key: "scope",
      word: "Scope",
      means: "What's included in the job, and what isn't.",
      why: "Most “difficult customers” are really unclear jobs. If you didn't say what's not included, they'll assume it is.",
      doIt: "Add one line to your next quote: “This covers ___. It doesn't cover ___.”",
    },
    {
      key: "proof",
      word: "Proof",
      aka: "social proof, testimonials, before and after",
      means: "Anything that shows you can do what you say: a photo, a before and after, a kind text from a customer.",
      why: "People trust what they can see more than what you tell them. One real photo beats a paragraph about quality.",
      doIt: "Ask your last happy customer: “Mind if I share a photo of this?” Save their answer and the photo in one album.",
    },
    {
      key: "process",
      word: "Process",
      aka: "system, SOP",
      means: "The steps you do the same way every time, written down.",
      why: "If it only lives in your head, you can't hand it off, and you redo your thinking on every job.",
      doIt: "Next job, write each step on your phone as you do it. Don't clean it up. That's your first process.",
    },
    {
      key: "fulfillment",
      word: "Fulfillment",
      aka: "delivery",
      means: "Doing the thing you were paid for. The work itself.",
      why: "It's the part most owners are already good at. The other three exist to bring more of it, at a better price.",
      doIt: "Write the one moment in your work when customers say “wow.” Make sure every job has that moment.",
    },
  ],
  MONEY: [
    {
      key: "revenue",
      word: "Revenue",
      aka: "sales, gross, top line",
      means: "All the money that came in, before you paid for anything.",
      why: "It's the number people brag about. It's not the number you live on.",
      doIt: "Add up what came in last month. Write it down. Then read the next word.",
    },
    {
      key: "profit",
      word: "Profit",
      aka: "net, bottom line, what you keep",
      means: "What's left after everything the work cost you: supplies, fees, gas, help, and your own hours.",
      why: "You can be busy every day and keep almost nothing. You can't see that until you do this math once.",
      doIt: "Take one recent job. Price minus what it cost you to do it. Divide by the hours it took. That's what you really made per hour.",
    },
    {
      key: "margin",
      word: "Margin",
      means: "The share of the price you keep. If a job is $100 and it costs you $60 to do, your margin is $40, or 40%.",
      why: "A low margin means you have to stay busy just to stand still. A healthy one gives you room to breathe and to fix mistakes.",
      doIt: "Find your margin on your most common job. If the number surprises you, that's the job to reprice first.",
    },
    {
      key: "deposit",
      word: "Deposit",
      means: "Part of the price, paid before you start.",
      why: "It covers your supplies, holds the date, and tells you they're serious. No-shows drop when money is down.",
      doIt: "On your next booking, say: “To hold your spot it's ___ up front, the rest when we're done.” Then stop talking.",
    },
    {
      key: "upsell",
      word: "Upsell",
      aka: "add-on",
      means: "Offering a little more to someone who's already buying.",
      why: "It's the easiest sale you'll ever make: they already trust you and they're already paying. And it often helps them.",
      doIt: "Pick one add-on that makes your main job better. Ask every customer this week: “Want me to add ___ while I'm here?”",
    },
    {
      key: "recurring",
      word: "Recurring",
      aka: "repeat, retainer, membership",
      means: "Money that comes in again without you finding a new customer: a weekly visit, a monthly plan, a season.",
      why: "It turns a scramble into something you can plan around. Ten regulars beat a hundred one-timers for peace of mind.",
      doIt: "Ask one happy customer: “Want me to put you on the schedule every ___?”",
    },
  ],
  MEETINGS: [
    {
      key: "lead",
      word: "Lead",
      aka: "prospect, inquiry",
      means: "Someone who raised their hand: they called, messaged, or asked a friend about you.",
      why: "A lead isn't a customer yet. What you do in the next hour decides a lot about whether they become one.",
      doIt: "Keep one list of every person who asks, with the date. A note on your phone is enough.",
    },
    {
      key: "follow-up",
      word: "Follow-up",
      means: "Reaching back out after someone showed interest and went quiet.",
      why: "Quiet usually means busy, not no. Most owners ask once and give up, so the one who checks back kindly often gets the job.",
      doIt: "Text the last three people who went quiet: “Still want help with ___? I have ___ or ___ open.”",
    },
    {
      key: "cta",
      word: "Call to action",
      aka: "CTA, next step",
      means: "Telling someone exactly what to do next: “Text me your address,” “Pick a day.”",
      why: "If you end with “let me know,” most people won't. Give one clear step and they take it.",
      doIt: "End your next quote with two choices: “I've got Thursday or Saturday. Which works?”",
    },
    {
      key: "discovery",
      word: "Discovery",
      aka: "the first call, consult",
      means: "The first conversation, where you ask questions before you talk about price.",
      why: "People buy when they feel understood. And you can't quote a job right until you know what they really need.",
      doIt: "Before your next price, ask: “What made you look for this now?” Then listen all the way through.",
    },
    {
      key: "objection",
      word: "Objection",
      means: "A reason someone gives for not buying yet: “it's too much,” “I need to think,” “let me ask my husband.”",
      why: "An objection is a question in disguise. It usually means they don't have enough to feel sure.",
      doIt: "Write down the one you hear most. Then write the honest answer you wish you'd given. Use it next time.",
    },
    {
      key: "close",
      word: "Close",
      aka: "closing, the ask",
      means: "Asking for the yes.",
      why: "Lots of owners explain everything and never ask. The customer leaves meaning to “get back to you.”",
      doIt: "Next conversation, say the words: “Want me to put you down?”",
    },
    {
      key: "pipeline",
      word: "Pipeline",
      aka: "funnel, CRM",
      means: "The list of people between “asked about it” and “paid,” and where each one is.",
      why: "Without it, people fall through. With it, you always know who to text today.",
      doIt: "Make three columns: Asked. Quoted. Booked. Put every open name in one. Look at it each morning.",
    },
  ],
  AWARENESS: [
    {
      key: "awareness",
      word: "Awareness",
      aka: "marketing, visibility",
      means: "The right people knowing you exist, and thinking of you when they need what you do.",
      why: "The best at the work loses to the one people remember. This is how you get remembered.",
      doIt: "Ask your next customer: “How'd you hear about me?” Write it down every time. That's where to put your effort.",
    },
    {
      key: "referral",
      word: "Referral",
      aka: "word of mouth",
      means: "A customer who comes because someone they trust told them about you.",
      why: "They show up already trusting you, and it costs you nothing but asking.",
      doIt: "When a customer says thanks, say: “Who else do you know that needs this?” Ask for one name.",
    },
    {
      key: "content",
      word: "Content",
      means: "Anything you put out that teaches or shows something: a post, a video, a photo, a flyer.",
      why: "It lets people get to know you before they need you. It doesn't need to be fancy. It needs to be useful.",
      doIt: "Take the question customers ask most. Answer it in a 30-second video, one take. Post it.",
    },
    {
      key: "hook",
      word: "Hook",
      means: "The first line or first second that makes someone stop and pay attention.",
      why: "If the start doesn't land, nobody sees the rest. A good hook is usually just their own question, said back.",
      doIt: "Start your next post with the exact question a customer asked you this week.",
    },
    {
      key: "audience",
      word: "Audience",
      aka: "followers, your list",
      means: "People who chose to hear from you: followers, phone numbers, emails.",
      why: "A phone number or email is yours to keep. A follower lives on someone else's app, and the app decides who sees you.",
      doIt: "Start one list of customer phone numbers today, with permission to text them.",
    },
    {
      key: "owned",
      word: "Owned traffic",
      aka: "your own list, your own page",
      means: "Ways to reach people that nobody else controls: your text list, your email list, your own website.",
      why: "If an app changes its rules or your account gets locked, this is what you still have.",
      doIt: "Save every customer's number with a note on what they bought. Check in with five of them this week.",
    },
    {
      key: "partner",
      word: "Referral partner",
      aka: "feeder",
      means: "Another business that sees your customer right before you do, and can send them your way.",
      why: "One good partner can send you more work than a hundred posts. And you can send them work back.",
      doIt: "Name one business whose customers need you next. Take the owner for coffee. Ask what a good referral looks like for them.",
    },
    {
      key: "brand",
      word: "Brand",
      means: "What people say about you when you're not in the room.",
      why: "It isn't your logo. It's whether you showed up on time, did what you said, and how you made them feel.",
      doIt: "Ask three customers for one word they'd use to describe working with you. That's your brand today.",
    },
  ],
};

export const ALL_WORDS = (Object.keys(WORDS) as Part[]).flatMap((p) => WORDS[p]);
