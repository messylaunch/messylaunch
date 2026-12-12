// Public-site content: niches, example case studies, and funnel copy.
// This lives in code (not the database) so the marketing site always renders,
// even before a hosted database is seeded.
//
// IMPORTANT: every case study here is an ILLUSTRATIVE example of what a Messy
// Launch looks like for that kind of business. They are not client results and
// the site labels them that way. Swap in real launches once clients say yes.

export type SprintNo = 1 | 2 | 3 | 4;

export const SPRINTS: { no: SprintNo; weeks: string; title: string; doodle: string; promise: string }[] = [
  { no: 1, weeks: "Weeks 1–2", title: "Get Clear", doodle: "🎯", promise: "Your one person, your offer, your price. No more maybes!" },
  { no: 2, weeks: "Weeks 3–4", title: "Get Found", doodle: "🏠", promise: "The smallest useful online home — a page, a profile, a way to say yes." },
  { no: 3, weeks: "Weeks 5–6", title: "Get Talking", doodle: "📣", promise: "Your people, your content, your launch. Out loud and on purpose!" },
  { no: 4, weeks: "Weeks 7–8", title: "Get the Controls", doodle: "🕹️", promise: "Follow-up, rhythm, and a system you run yourself. That's the whole point." },
];

// Real lesson titles from "The Messy Launch Framework" + "Website in a Week".
// A case study's `watch` list shows the pick-and-choose idea: you don't need
// the whole course this week, just these.
export type CaseStudy = {
  slug: string;
  name: string; // example business name (fictional)
  kind: string; // one-line description of the business
  startingPoint: string;
  messy: string[];
  plan: Record<SprintNo, string[]>;
  build: string[];
  theirJob: string[];
  watch: string[];
  measure: string[];
};

export type Niche = {
  slug: string;
  name: string;
  short: string;
  emoji: string;
  tone: "accent" | "blue" | "ok" | "pop" | "info" | "warn";
  hook: string;
  who: string;
  messy: string[];
  firstWins: string[];
  build: string[];
  funnel: {
    magnet: string; // lead magnet title
    magnetPromise: string;
    checklist: string[];
    applyHeadline: string;
    applySub: string;
  };
  cases: CaseStudy[];
};

export const NICHES: Niche[] = [
  {
    slug: "auto-detailing",
    name: "Auto Detailing",
    short: "Detailers",
    emoji: "🚗",
    tone: "blue",
    hook: "You make cars look brand new. Let's make your business look that good too!",
    who: "Mobile detailers, shop detailers, and ceramic coating pros who are amazing at the work but run bookings out of their texts.",
    messy: [
      "Bookings live in your DMs and your memory",
      "Repeat customers have to chase YOU to rebook",
      "Your before/afters are buried in your camera roll",
    ],
    firstWins: ["A booking page with 3 clear packages", "A rebook text that goes out by itself", "Before/afters posted where locals actually look"],
    build: ["One-page site + booking link", "Google Business Profile glow-up", "3-package menu (good, better, best)", "Rebook + review text sequence", "Before/after content system"],
    funnel: {
      magnet: "The Detailer's Fully-Booked Checklist",
      magnetPromise: "The 7 things busy detailers set up so the calendar fills itself. Free, simple, no fluff!",
      checklist: [
        "Three packages with prices people can actually see",
        "A booking link in your bio, your profile, and your texts",
        "A 'time for your next detail' text at 30 days",
        "A review ask after every single job",
        "One before/after posted per day you work",
        "A Google Business Profile with real photos",
        "One upsell you offer every time (pet hair, headlights, coating)",
      ],
      applyHeadline: "Let's get your detailing calendar booked out — on purpose!",
      applySub: "Two months, one weekly call, one weekly check-in, and a plan built around YOUR vans, YOUR town, and YOUR customers.",
    },
    cases: [
      {
        slug: "one-van-mobile-detailer",
        name: "Shine Squad Mobile Detailing",
        kind: "A one-van mobile detailer working driveways and office parking lots",
        startingPoint: "Great reviews from friends, zero system. Every booking is a text thread, and slow weeks are a total surprise.",
        messy: ["No prices posted, so every lead asks 'how much?' and ghosts", "Forgets to follow up with last month's customers", "Posts only when he remembers"],
        plan: {
          1: ["Pick one person: busy parents with a minivan that's seen things 😅", "Build a 3-package menu and name them", "Set a real price floor so no more $40 full details"],
          2: ["Launch a one-page site with a booking link", "Glow up the Google Business Profile with 10 real job photos", "Set up a booking form that asks the right questions"],
          3: ["Text every past customer a 'we're official!' message", "Post one before/after per workday for 3 weeks", "Partner with one local daycare or gym for an office-lot detail day"],
          4: ["Turn on the 30-day rebook text and the review ask", "Set a weekly 20-minute 'business hour' on the calendar", "Learn to edit the site and packages yourself"],
        },
        build: ["Booking page", "Package menu", "Google Business Profile", "Rebook + review texts", "Content checklist"],
        theirJob: ["Snap before/afters on every job", "Send 5 personal texts a week to past customers", "Show up to the weekly call ready to share numbers"],
        watch: ["What is your offer, really?", "Write your one-person offer", "Google Business Profile deep dive", "The review ask script", "Your weekly rhythm"],
        measure: ["Bookings per week", "Rebook rate at 30 days", "New Google reviews"],
      },
      {
        slug: "ceramic-coating-shop",
        name: "Gloss Garage Coatings",
        kind: "A small shop selling ceramic coatings and paint correction",
        startingPoint: "High-ticket service, low trust online. People love the photos but don't understand why it costs what it costs.",
        messy: ["Pricing feels random to customers", "Leads come in from 4 places and nobody tracks them", "No follow-up after the quote"],
        plan: {
          1: ["Write the problem ladder: swirl marks → resale value → pride in the ride", "Package coating tiers by how long they last", "Decide the one customer: new car owners in the first 90 days"],
          2: ["Build a 'Is coating worth it?' page with a quote form", "Make one simple explainer video for the site", "Connect every lead source to one inbox"],
          3: ["Reach out to 3 local dealership sales pros for new-owner referrals", "Post 'wipe test' videos twice a week", "Run a new-car-owner coating day"],
          4: ["Set up a quote follow-up sequence (day 1, 3, 7)", "Create a maintenance-wash membership offer", "Hand over the playbook so the shop runs it weekly"],
        },
        build: ["Quote funnel page", "Coating tier menu", "Lead inbox", "Quote follow-up sequence", "Referral partner kit"],
        theirJob: ["Film one wipe test a week", "Call every quote within 1 hour", "Meet one referral partner in person"],
        watch: ["The problem ladder", "Stacking your offer", "Build your funnel page", "The first-client goldmine"],
        measure: ["Quotes sent vs. booked", "Average ticket", "Referral partner leads"],
      },
    ],
  },
  {
    slug: "coatings-trades",
    name: "Epoxy, Coatings & Trades",
    short: "Trades",
    emoji: "🧰",
    tone: "accent",
    hook: "Your work is literally rock solid. Your online presence? Let's make it match!",
    who: "Epoxy floor installers, coating crews, painters, and trade pros who get every job by word of mouth and want the phone to ring without begging for referrals.",
    messy: ["Finished jobs never get photographed", "No website, or one from 2014", "Quotes go out and then… crickets"],
    firstWins: ["Three before/after jobs on a fresh Google profile", "A quote form that asks the right questions", "A QR business card that gets scanned at supply houses"],
    build: ["One-page site + quote form", "Google Business Profile", "Job photo system", "Review habit after every job", "QR business cards"],
    funnel: {
      magnet: "The Trade Pro's Phone-Ringing Checklist",
      magnetPromise: "7 tiny moves that turn finished jobs into your best salespeople. Free!",
      checklist: [
        "Photograph every job before, during, and after",
        "Post 3 jobs to your Google Business Profile this week",
        "A quote form that asks size, timeline, and budget",
        "Follow up every quote on day 2 and day 7",
        "Ask for a review before you pack up the truck",
        "A QR business card that goes to your best photos",
        "One referral partner (supply house, realtor, builder)",
      ],
      applyHeadline: "You do amazing work. Let's get it in front of the right people!",
      applySub: "Two months to go from 'word of mouth only' to a business people can find, trust, and book.",
    },
    cases: [
      {
        slug: "garage-floor-epoxy",
        name: "Better Man Coatings",
        kind: "A solo epoxy garage-floor installer (our go-to example client!)",
        startingPoint: "Years of experience doing floors for a franchise, brand new to running his own name. Online, he basically doesn't exist yet.",
        messy: ["Every slow month means chasing referrals", "No photos of past work", "Doesn't know what to say when people ask 'why you?'"],
        plan: {
          1: ["Name the one person: homeowners who just bought a house with a sad garage", "Write the offer around the result (a garage you'd actually hang out in)", "Set three floor packages"],
          2: ["Launch a one-page site with a quote form", "Create the Google Business Profile with real job photos", "Design a QR business card"],
          3: ["Hand cards to 10 realtors and 3 supply houses", "Post one job story a week (before, process, after)", "Ask every past customer for a review"],
          4: ["Connect the quote form to automatic follow-up", "Build the weekly rhythm: photos, posts, follow-ups", "Learn to make edits to the site yourself"],
        },
        build: ["Website", "Google Business Profile", "Review system", "QR business cards", "Quote follow-up"],
        theirJob: ["Pick a domain name", "Send 5 photos of recent jobs", "Write a short bio", "Drop off cards at supply houses"],
        watch: ["Why proof beats polish", "Shooting job photos that sell", "Review the draft like a customer", "Launch checklist"],
        measure: ["Quote requests per week", "Reviews collected", "Card scans"],
      },
      {
        slug: "custom-epoxy-design-shop",
        name: "Pour House Designs",
        kind: "An epoxy art and custom tabletop shop",
        startingPoint: "Gorgeous custom pieces, tons of likes, very few sales. People love it but don't know how to order or what it costs.",
        messy: ["Every order is a custom DM conversation", "No starting prices anywhere", "Likes aren't turning into buyers"],
        plan: {
          1: ["Split the offer: ready-made pieces vs. custom commissions", "Set 'starting at' prices for each", "Pick one buyer: people redoing a kitchen or bar area"],
          2: ["Launch a simple shop page + commission request form", "Photograph 6 hero pieces in real rooms", "Add a 'how custom orders work' section"],
          3: ["Partner with one local interior designer", "Post process videos (people LOVE watching a pour)", "Hold a small pop-up or open-studio night"],
          4: ["Set up deposits and a commission timeline", "Create a waitlist for limited drops", "Run the monthly content day yourself"],
        },
        build: ["Shop + commission page", "Pricing guide", "Order process", "Designer partner kit", "Drop/waitlist system"],
        theirJob: ["Film one pour per week", "Reach out to 3 designers", "Fulfill the first commissions on time"],
        watch: ["Stacking your offer", "Outlier content that still sells", "Build your funnel page", "Your launch plan"],
        measure: ["Commission requests", "Deposit conversion", "Waitlist signups"],
      },
    ],
  },
  {
    slug: "lawn-home",
    name: "Lawn & Home Services",
    short: "Lawn & Home",
    emoji: "🌿",
    tone: "ok",
    hook: "Recurring customers are the best customers. Let's grow your route on purpose!",
    who: "Lawn care crews, pressure washers, cleaners, and home service pros who want a full route instead of random one-off jobs.",
    messy: ["Lots of one-time jobs, not enough recurring ones", "Every quote is done by phone at 9pm", "No idea which street is the most profitable"],
    firstWins: ["A recurring plan people can sign up for", "A door hanger that brings in neighbors", "A simple quote request page"],
    build: ["Quote request page", "Recurring service plans", "Neighborhood door-hanger campaign", "Google Business Profile", "Review + referral texts"],
    funnel: {
      magnet: "The Full-Route Checklist",
      magnetPromise: "How lawn and home pros turn one job into a whole street. Free and super practical!",
      checklist: [
        "A monthly plan with a clear price",
        "Door hangers for the 5 houses next to every job",
        "A quote page that works on a phone",
        "A 'refer a neighbor' reward",
        "Before/after of every yard",
        "A Google Business Profile with service areas set",
        "A weekly 'route review' to spot your best streets",
      ],
      applyHeadline: "Let's turn your one-off jobs into a full, steady route!",
      applySub: "Two months of focused help to build plans, pages, and neighbor-to-neighbor growth.",
    },
    cases: [
      {
        slug: "two-person-lawn-crew",
        name: "Green Line Lawn Co.",
        kind: "A two-person lawn crew with one truck and a trailer",
        startingPoint: "Busy in spring, scrambling in fall. Lots of customers say 'call me when it gets long' instead of signing up.",
        messy: ["No recurring plans", "Pricing done in their head", "Zero online reviews"],
        plan: {
          1: ["Create a bi-weekly plan and a monthly plan", "Pick the one customer: busy families in newer subdivisions", "Set the 'neighbor discount' offer"],
          2: ["Launch a quote page with service-area map", "Set up Google Business Profile", "Design a door hanger with a QR code"],
          3: ["Hang 5 door hangers around every single job", "Post yard transformations twice a week", "Join the neighborhood Facebook groups (and actually help people!)"],
          4: ["Automate the review + refer-a-neighbor text", "Start a weekly route review", "Plan the off-season offer (leaves, holiday lights)"],
        },
        build: ["Quote page", "Recurring plans", "Door hanger campaign", "Review + referral texts", "Off-season offer"],
        theirJob: ["Hang door hangers on every job", "Ask every customer about the monthly plan", "Track jobs by street"],
        watch: ["Write your one-person offer", "Where your people already are", "Map your watering holes", "Your weekly rhythm"],
        measure: ["Recurring customers", "Door hanger scans", "Reviews"],
      },
      {
        slug: "pressure-washing-starter",
        name: "Fresh Start Pressure Washing",
        kind: "A brand-new pressure washing business, still just an idea and a machine",
        startingPoint: "Bought the equipment, has a truck, has never had a paying customer. Totally starting from scratch!",
        messy: ["No idea what to charge", "Doesn't know where first customers come from", "Scared to post"],
        plan: {
          1: ["Do 3 discounted 'portfolio jobs' for friends and family", "Build a simple price sheet (driveway, house, roof)", "Name the one person: homeowners getting ready to sell"],
          2: ["Launch a one-page site with the portfolio jobs", "Set up a Google Business Profile", "Make a realtor one-pager"],
          3: ["Visit 5 realtors with the one-pager", "Post driveway 'stripe' videos (super satisfying!)", "Run a 'street special' when you're already on a street"],
          4: ["Set up quote follow-up", "Create a realtor referral thank-you", "Build the weekly rhythm"],
        },
        build: ["Portfolio jobs plan", "Price sheet", "Website", "Realtor one-pager", "Follow-up system"],
        theirJob: ["Do the portfolio jobs", "Film every driveway", "Meet realtors in person"],
        watch: ["Welcome to the mess", "What is your offer, really?", "The first-client goldmine", "Go say hello"],
        measure: ["First paying jobs", "Realtor referrals", "Quote close rate"],
      },
    ],
  },
  {
    slug: "food-trucks",
    name: "Food Trucks & Treats",
    short: "Food & Treats",
    emoji: "🍪",
    tone: "pop",
    hook: "People already love your food. Let's make it super easy to find you, order, and book you!",
    who: "Food trucks, home bakers, dessert brands, and pop-up cooks who have the fans but lose orders and catering gigs in the DMs.",
    messy: ["Every order is a DM", "Followers don't know where you'll be", "Catering requests get lost"],
    firstWins: ["A link where people can order or pre-order", "A catering request form", "A weekly 'where we'll be' post that never gets skipped"],
    build: ["Order / pre-order page", "Catering request funnel", "Weekly location rhythm", "Text club", "Limited drop system"],
    funnel: {
      magnet: "The Sell-Out Pop-Up Checklist",
      magnetPromise: "Everything to set up before your next pop-up so you sell out AND book catering. Free!",
      checklist: [
        "A pre-order link for your next pop-up",
        "A catering form with date, headcount, and budget",
        "A text club sign-up at the window",
        "A 'where we'll be this week' post every Monday",
        "One limited flavor or item per month",
        "Photos of the line (social proof is everything!)",
        "A follow-up message to every catering lead in 24 hours",
      ],
      applyHeadline: "Your food is the star. Let's build the stage around it!",
      applySub: "Two months to turn followers into orders, pop-ups into sell-outs, and DMs into catering gigs.",
    },
    cases: [
      {
        slug: "dessert-pop-up",
        name: "Sweet Crunch Co.",
        kind: "A home-based dessert brand selling at weekend pop-ups",
        startingPoint: "One amazing signature treat and a loyal crowd, but orders come in through 3 different apps and catering asks slip through.",
        messy: ["Orders in DMs, texts, AND comments", "No way to pre-order", "Catering inquiries forgotten"],
        plan: {
          1: ["Lock the menu to the 5 best sellers", "Create a catering package with 3 sizes", "Name the one person: moms planning parties and office events"],
          2: ["Launch a pre-order + catering page", "Set up a text club", "Make a 'how to order' highlight"],
          3: ["Announce the first limited flavor drop", "Partner with one local event space", "Post the line at every pop-up"],
          4: ["Automate catering follow-up", "Plan a monthly drop calendar", "Run your own weekly marketing hour"],
        },
        build: ["Pre-order page", "Catering funnel", "Text club", "Drop calendar", "Event partner kit"],
        theirJob: ["Post the weekly location every Monday", "Collect text club numbers at the window", "Answer catering forms within a day"],
        watch: ["Stacking your offer", "Build your funnel page", "The organic engine", "Your launch plan"],
        measure: ["Pre-orders", "Catering bookings", "Text club size"],
      },
      {
        slug: "new-food-truck",
        name: "Smoke Signals BBQ Truck",
        kind: "A brand-new BBQ truck getting ready for its first season",
        startingPoint: "The truck is almost ready, the recipes are dialed in, but nobody knows it exists yet. Launching from zero!",
        messy: ["No following yet", "No idea where to park", "No plan for opening day"],
        plan: {
          1: ["Pick 3 regular spots and one event lane (breweries!)", "Build a tight menu with a hero item", "Plan the 'grand opening' week"],
          2: ["Launch a simple site with the schedule and menu", "Set up Google Business Profile + text club", "Create a 'follow the truck' card"],
          3: ["Do a sneak-peek tasting for 30 local people", "Post the build and the first cook", "Open with a bang (and film it!)"],
          4: ["Set the weekly schedule rhythm", "Turn on catering follow-up", "Review what sold and adjust"],
        },
        build: ["Website + schedule", "Text club", "Opening week plan", "Brewery partner pitch", "Catering form"],
        theirJob: ["Book 2 brewery dates", "Invite 30 people to the tasting", "Post the schedule every week"],
        watch: ["Welcome to the mess", "Where your people already are", "The three phases", "Your launch plan"],
        measure: ["Opening week sales", "Text club signups", "Booked events"],
      },
    ],
  },
  {
    slug: "barbers-beauty",
    name: "Barbers & Beauty",
    short: "Barbers & Beauty",
    emoji: "💈",
    tone: "warn",
    hook: "Full chairs on a Tuesday? Totally possible. Let's make it happen!",
    who: "Barbers, nail techs, lash artists, and beauty entrepreneurs who are packed some days and empty others.",
    messy: ["Saturdays slammed, weekdays dead", "Clients rebook only when they remember", "Content streaks die after a week"],
    firstWins: ["A rebook text before they leave the chair", "A weekday-only offer", "One content day that makes a month of posts"],
    build: ["Booking page", "Rebook automation", "Weekday offer", "Monthly content day plan", "Google Business Profile"],
    funnel: {
      magnet: "The Fill-Every-Chair Checklist",
      magnetPromise: "7 moves to fill your slow days without discounting yourself to death. Free!",
      checklist: [
        "Rebook every client before they leave",
        "A weekday-only add-on or perk",
        "A booking link everywhere (bio, profile, texts)",
        "One content day a month for 20+ posts",
        "A review ask the same day",
        "A 'we have an opening today' text list",
        "A referral reward for your regulars",
      ],
      applyHeadline: "Let's fill those chairs — every day of the week!",
      applySub: "Two months of planning, building, and launching a booking system and content rhythm that fits your shop.",
    },
    cases: [
      {
        slug: "four-chair-barbershop",
        name: "Fresh Cut Club",
        kind: "A four-chair neighborhood barbershop",
        startingPoint: "Saturdays have a waitlist, Tuesdays have crickets. The owner knows content would help but never sticks with it.",
        messy: ["Weekday chairs empty", "No rebooking habit", "Content only when someone remembers"],
        plan: {
          1: ["Create a weekday 'fresh before the week' perk", "Set the rebook script for every barber", "Pick the one person: working guys who want a standing appointment"],
          2: ["Clean up the booking link and Google profile", "Set up the 'opening today' text list", "Plan the first content day"],
          3: ["Run the content day (one afternoon = a month of posts!)", "Launch the standing-appointment offer", "Partner with a local gym"],
          4: ["Automate rebook reminders", "Set up a monthly content day rhythm", "Train each barber on the system"],
        },
        build: ["Rebook system", "Weekday offer", "Text list", "Content day plan", "Gym partnership"],
        theirJob: ["Ask every client to rebook", "Host the content day", "Share numbers on the weekly call"],
        watch: ["The organic engine", "Outlier content that still sells", "Your weekly rhythm"],
        measure: ["Weekday chair %", "Rebook rate", "Posts per month"],
      },
      {
        slug: "press-on-nail-workshops",
        name: "Polished Party Nails",
        kind: "A press-on nail brand that runs mom & daughter nail nights",
        startingPoint: "Not a licensed tech and doesn't need to be! She sells an experience, but she's never packaged it into something people can book.",
        messy: ["No clear offer", "Bookings by text", "Doesn't know how to price an experience"],
        plan: {
          1: ["Package a 'Nail Night Kit + Session' offer", "Set a group price", "Pick the one person: moms who want a fun night with their daughters"],
          2: ["Launch a booking page with photos of a real nail night", "Create the kit product page", "Write the 'how it works' section"],
          3: ["Share in 3 mom Facebook groups (helpfully!)", "Host one free demo night", "Post the fun moments"],
          4: ["Set up a waitlist and monthly workshop calendar", "Plan a subscription box idea", "Run the system yourself"],
        },
        build: ["Experience offer", "Booking page", "Kit product page", "Workshop calendar", "Waitlist"],
        theirJob: ["Host the demo night", "Take photos at every session", "Post in the mom groups"],
        watch: ["What is your offer, really?", "Press Play Nails: selling the bond, not the manicure", "Where your people already are"],
        measure: ["Workshops booked", "Kits sold", "Waitlist size"],
      },
    ],
  },
  {
    slug: "music",
    name: "Artists & Studios",
    short: "Music",
    emoji: "🎵",
    tone: "pop",
    hook: "From DMs to a real music business. Let's turn listeners into fans and fans into clients!",
    who: "Recording studios, engineers, producers, and independent artists who want booked sessions and real income from their music.",
    messy: ["Sessions booked in DMs", "Charging by the hour with no packages", "Releasing music with no plan"],
    firstWins: ["Three session packages people can book", "A release plan for the next drop", "An email/text list of real fans"],
    build: ["Session booking page", "Package stack", "Release plan", "Fan list", "Artist development offer"],
    funnel: {
      magnet: "The Booked-Studio Checklist",
      magnetPromise: "How studios and artists stop chasing DMs and start booking packages. Free!",
      checklist: [
        "Three session packages (not just hourly)",
        "A booking link with a deposit",
        "Before/after audio clips of your work",
        "A fan or client list you own",
        "A release plan 4 weeks before the drop",
        "One collab or feature a month",
        "A 'what to bring' message before every session",
      ],
      applyHeadline: "Your sound is ready. Let's build the business around it!",
      applySub: "Two months to package your sessions, plan your releases, and grow a list of people who actually show up.",
    },
    cases: [
      {
        slug: "garage-recording-studio",
        name: "Low End Studios",
        kind: "A home recording studio run by one engineer",
        startingPoint: "Talented engineer, flat hourly rate, every booking is a DM thread that half the time goes nowhere.",
        messy: ["Hourly pricing keeps the ticket tiny", "No deposits, lots of no-shows", "No proof of the before/after sound"],
        plan: {
          1: ["Package: 'Demo', 'Single-Ready', and 'EP Sprint'", "Require deposits", "Pick the one person: artists with songs written but nothing released"],
          2: ["Launch a booking page with packages", "Make 3 before/after audio clips", "Write the 'what to bring' message"],
          3: ["Post session clips weekly", "Host a free 'mix feedback' night", "Partner with 2 local artists for features"],
          4: ["Automate reminders + deposits", "Build an artist development retainer offer", "Run the weekly booking review"],
        },
        build: ["Package stack", "Booking page with deposits", "Audio proof clips", "Reminder automation", "Retainer offer"],
        theirJob: ["Record before/after clips", "Host the feedback night", "Follow up every inquiry same day"],
        watch: ["Stacking your offer", "Build your stack", "Build your funnel page"],
        measure: ["Average session ticket", "No-show rate", "Booked weeks out"],
      },
      {
        slug: "independent-artist",
        name: "Nova Rae",
        kind: "An independent artist releasing her first project",
        startingPoint: "Songs are done, social is small, and the plan is 'drop it and hope'.",
        messy: ["No release plan", "No list of fans to tell", "Doesn't know what to post"],
        plan: {
          1: ["Define the one listener (where they hang out, what they feel)", "Pick a release date 6 weeks out", "Choose the focus single"],
          2: ["Build a link page with pre-save + fan sign-up", "Plan 3 content pillars", "Shoot one content day"],
          3: ["Post behind-the-scenes daily for 3 weeks", "Play one live show or listening party", "Pitch 10 local creators"],
          4: ["Release day plan + thank-you message to the list", "Merch or bundle test", "Build the next 90-day rhythm"],
        },
        build: ["Release plan", "Link page", "Fan list", "Content pillars", "Listening party plan"],
        theirJob: ["Post daily during the countdown", "Invite people personally", "Collect fan sign-ups at the show"],
        watch: ["Where your people already are", "The organic engine", "The three phases"],
        measure: ["Pre-saves", "Fan list size", "Release week streams"],
      },
    ],
  },
  {
    slug: "game-film",
    name: "Youth Sports & Game Film",
    short: "Sports",
    emoji: "🎬",
    tone: "info",
    hook: "Film don't lie! Let's turn game day into a service parents happily pay for.",
    who: "Game film companies, coaches, trainers, and sports creators who record games, break down film, and help young athletes get seen.",
    messy: ["Parents ask 'can I get the video?' and nobody has a system", "Filming every game but not selling the film", "Revenue stops when the season does"],
    firstWins: ["A simple way for parents to buy a game", "One flat 'recruiting film' package", "An off-season offer"],
    build: ["Game film shop page", "Highlight + recruiting packages", "Parent referral system", "Season pass / subscription", "Off-season training offer"],
    funnel: {
      magnet: "The Game Film Money Checklist",
      magnetPromise: "How to turn the games you already film into something parents want to buy. Free!",
      checklist: [
        "A page where parents can buy a single game",
        "A season pass for the whole family",
        "A highlight reel package with a clear price",
        "A QR code at the field that goes to your page",
        "A parent text list for 'game is up!' alerts",
        "One coach or league partner",
        "An off-season offer (training, camps, recruiting)",
      ],
      applyHeadline: "You film the games. Let's get the right people buying them!",
      applySub: "Two months to package your film, reach the parents, and keep revenue going after the season.",
    },
    cases: [
      {
        slug: "youth-baseball-film",
        name: "Diamond View Film",
        kind: "A youth baseball game-film and livestream service",
        startingPoint: "Records tournaments and travel ball games, but the videos sit on a hard drive and parents don't know how to get them.",
        messy: ["No shop for single games", "No season pricing", "Parents find out by word of mouth only"],
        plan: {
          1: ["Package: single game, season pass, highlight reel", "Pick the one person: travel ball parents", "Set prices parents say yes to fast"],
          2: ["Launch a film shop page", "Put a QR sign at every field", "Set up the 'your game is up!' text list"],
          3: ["Partner with 2 travel ball coaches", "Post 15-second highlight teasers after every game", "Offer a team package"],
          4: ["Automate game delivery messages", "Build the off-season film study offer", "Run the weekly upload rhythm"],
        },
        build: ["Film shop", "Season pass", "QR field signs", "Parent text list", "Coach partner deal"],
        theirJob: ["Upload games within 24 hours", "Talk to parents at the field", "Meet the coaches"],
        watch: ["What is your offer, really?", "Stacking your offer", "Where your people already are", "Build your funnel page"],
        measure: ["Games sold", "Season passes", "Text list size"],
      },
      {
        slug: "film-breakdown-coach",
        name: "Two-Minute Drill Film Room",
        kind: "A high school coach who breaks down film for players",
        startingPoint: "Already helps his players for free. Parents keep asking if he can 'do the recruiting stuff' — he's just never charged for it.",
        messy: ["Doing paid-level work for free", "No package", "Scared to sell to parents"],
        plan: {
          1: ["Create one 'Recruiting Film Package' (reel + review call)", "Set a flat price", "Pick the one person: parents of juniors"],
          2: ["Launch a simple package page with sample reel", "Write the parent explainer", "Set up booking + payment"],
          3: ["Offer it to his own program first", "Ask happy parents for referrals", "Post one breakdown clip a week"],
          4: ["Create the off-season subscription", "Set the delivery checklist", "Build the referral reward"],
        },
        build: ["Recruiting package", "Package page", "Parent explainer", "Referral system", "Off-season subscription"],
        theirJob: ["Make one sample reel", "Tell 10 parents about it", "Deliver on time"],
        watch: ["The first-client goldmine", "Write your one-person offer", "The review ask script"],
        measure: ["Packages sold", "Parent referrals", "Off-season subscribers"],
      },
    ],
  },
  {
    slug: "resellers",
    name: "Sneaker Resellers & Shops",
    short: "Resellers",
    emoji: "👟",
    tone: "accent",
    hook: "Inventory doesn't sell itself. Let's build a brand people trust and buy from again!",
    who: "Sneaker and streetwear resellers, thrift flippers, and small retail shops selling on apps, at events, and out of their trunk.",
    messy: ["Inventory spread across 4 apps", "Pricing by gut feeling", "Buyers buy once and disappear"],
    firstWins: ["One home base for all your inventory", "A pricing rule you actually follow", "A drop list buyers check every week"],
    build: ["Shop page / link hub", "Pricing system", "Weekly drop rhythm", "Buyer text list", "Event / pop-up plan"],
    funnel: {
      magnet: "The Reseller's Weekly Drop Checklist",
      magnetPromise: "The routine that turns random flips into a shop people come back to. Free!",
      checklist: [
        "One link with everything you're selling",
        "A pricing rule (cost + target margin)",
        "A weekly drop day, same time every week",
        "Real photos and honest condition notes",
        "A buyer text list for drop alerts",
        "One local event or pop-up a month",
        "A 'what are you looking for?' request form",
      ],
      applyHeadline: "Let's turn your flips into a real brand!",
      applySub: "Two months to organize inventory, set pricing, and build a buyer list that comes back every week.",
    },
    cases: [
      {
        slug: "sneaker-reseller",
        name: "Sole Supply",
        kind: "A sneaker reseller with a closet full of inventory",
        startingPoint: "Buys well, sells slow. Pairs sit for months because they're listed in random places with no rhythm.",
        messy: ["No single shop", "No consistent drop day", "No buyer list"],
        plan: {
          1: ["Set the pricing rule and condition grades", "Pick the one buyer: local sneakerheads who hate shipping fees", "Decide the weekly drop day"],
          2: ["Launch one shop/link hub", "Photograph inventory the same way every time", "Start the drop alert text list"],
          3: ["Run the first live drop", "Set up at a local event or swap meet", "Post 'pair of the day' content"],
          4: ["Build the request form ('looking for size 10 Jordans?')", "Track what sells fastest", "Run the weekly drop yourself"],
        },
        build: ["Link hub", "Pricing rule", "Photo standard", "Drop alerts", "Request form"],
        theirJob: ["Photograph 20 pairs", "Drop every week, no skipping!", "Show up to one event a month"],
        watch: ["What is your offer, really?", "Outlier content that still sells", "Your weekly rhythm"],
        measure: ["Days to sell", "Drop alert list", "Repeat buyers"],
      },
      {
        slug: "neighborhood-smoke-shop",
        name: "Cloud Nine Shop",
        kind: "A neighborhood smoke & vape shop (adults only)",
        startingPoint: "Steady walk-in traffic but no reason for people to choose this shop over the one down the street.",
        messy: ["No online presence beyond a map pin", "No loyalty program", "Promotions are random"],
        plan: {
          1: ["Define what makes this shop different (staff, vibe, selection)", "Create a loyalty offer", "Pick the one person: regulars who live within 3 miles"],
          2: ["Glow up the Google Business Profile", "Launch a simple site with hours and new arrivals", "Set up the loyalty sign-up at checkout"],
          3: ["Post new arrivals weekly (following platform rules!)", "Host a small in-store event", "Ask regulars for reviews"],
          4: ["Automate the loyalty reminders", "Track best sellers monthly", "Train staff on the system"],
        },
        build: ["Google Business Profile", "Simple site", "Loyalty program", "Review habit", "Staff playbook"],
        theirJob: ["Sign up 50 loyalty members", "Post new arrivals", "Ask for reviews at checkout"],
        watch: ["Write your one-person offer", "Google Business Profile deep dive", "The review ask script"],
        measure: ["Loyalty members", "Reviews", "Repeat visits"],
      },
    ],
  },
  {
    slug: "dealerships",
    name: "Car Dealerships & Sales Pros",
    short: "Dealerships",
    emoji: "🚙",
    tone: "blue",
    hook: "Price-and-coupon ads are everywhere. Let's help buyers instead — and become the store they trust!",
    who: "Car dealerships, sales teams, and individual sales pros who want to stop competing only on price and start owning real buying moments.",
    messy: ["Marketing is all price and coupons", "Follow-up is generic and stops after day 3", "Every salesperson is on their own"],
    firstWins: ["Content built around real buying moments", "Follow-up that fits where the lead came from", "A referral program people actually use"],
    build: ["Buyer-moment content plan", "Lead follow-up by source", "Referral tiers", "Community event calendar", "Salesperson personal brand kit"],
    funnel: {
      magnet: "The Help-First Dealership Checklist",
      magnetPromise: "How to market around buying moments — first car, new parents, fresh credit — instead of coupons. Free!",
      checklist: [
        "Pick 5 buying moments (first car, new baby, credit rebuild…)",
        "One helpful video per moment",
        "Follow-up messages written for each lead source",
        "A referral reward tier that's actually exciting",
        "One community event a month",
        "Personal video follow-ups from each salesperson",
        "A 90-day pilot with a small volunteer team",
      ],
      applyHeadline: "Let's make your store the one buyers trust first!",
      applySub: "A focused 90-day pilot plan: content, follow-up, and community, built around how people really buy cars.",
    },
    cases: [
      {
        slug: "help-first-dealership-pilot",
        name: "Hometown Motors (example store)",
        kind: "A mid-size franchise dealership trying organic marketing for the first time",
        startingPoint: "Spends on price-and-coupon ads, has a tiny social presence, and follow-up that goes generic after a couple of days.",
        messy: ["Everyone competes on price", "Leads from mailers get the same follow-up as walk-ins", "Low team morale"],
        plan: {
          1: ["Pick 5 buyer moments (first car, new parents, credit game plan, retirement, teen driver)", "Write the 90-day pilot pitch", "Recruit a small volunteer sales team"],
          2: ["Build a help-first content plan (10 content buckets)", "Write follow-up by lead source", "Set up the referral tiers"],
          3: ["Film the first round of buyer-moment videos", "Host a community event (car seat safety day!)", "Launch personal video follow-ups"],
          4: ["Review pilot numbers with the GM", "Document the playbook", "Decide what scales store-wide"],
        },
        build: ["90-day pilot plan", "Content buckets", "Follow-up scripts by source", "Referral tiers", "Event calendar"],
        theirJob: ["Film one video per week each", "Use the follow-up scripts", "Show up to the event"],
        watch: ["The problem ladder", "Where your people already are", "The organic engine", "Work ON it, not just IN it"],
        measure: ["Appointments from content", "Referral sales", "Lead follow-up response rate"],
      },
      {
        slug: "sales-pro-personal-brand",
        name: "The Car Guy Next Door (example)",
        kind: "One salesperson building a personal brand inside the dealership",
        startingPoint: "Sells cars, gets leads handed out, and depends on whoever walks in. Wants his own pipeline of people who ask for him by name.",
        messy: ["No personal following", "Past customers never hear from him again", "Doesn't know what's allowed (compliance!)"],
        plan: {
          1: ["Choose a lane (first-time buyers, families, credit rebuilds)", "Get clear on what's allowed by the store", "Build the past-customer list"],
          2: ["Create a simple personal link page", "Write birthday + anniversary follow-ups", "Set up a referral thank-you"],
          3: ["Post one helpful video a week", "Text every past customer a real check-in", "Do a 'first car' Q&A live"],
          4: ["Automate the personal follow-ups (with approval)", "Track who asks for him by name", "Plan the next 90 days"],
        },
        build: ["Personal link page", "Follow-up calendar", "Referral thank-you", "Content lane", "Compliance notes"],
        theirJob: ["Text past customers", "Post weekly", "Keep the list updated"],
        watch: ["The first-client goldmine", "Write your one-person offer", "Your weekly rhythm"],
        measure: ["Ask-for-me customers", "Referrals", "Past customer replies"],
      },
    ],
  },
];

export function getNiche(slug: string) {
  return NICHES.find((n) => n.slug === slug);
}

export function getCase(nicheSlug: string, caseSlug: string) {
  const niche = getNiche(nicheSlug);
  const cs = niche?.cases.find((c) => c.slug === caseSlug);
  return niche && cs ? { niche, cs } : null;
}

export const TONE_VAR: Record<Niche["tone"], string> = {
  accent: "var(--accent)",
  blue: "var(--blue)",
  ok: "var(--ok)",
  pop: "var(--pop)",
  info: "var(--info)",
  warn: "var(--warn)",
};

export const OFFER = {
  price: "$2,000",
  length: "2 months",
  includes: [
    "One strategy call every week",
    "A personal check-in call every week",
    "A plan built just for your business",
    "Your own client portal with your to-dos, videos, and progress",
    "Accountability (the friendly, won't-let-you-quit kind!)",
  ],
  promises: [
    "We start with ONE customer and win them first",
    "Organic first — ads only to get into the right rooms",
    "No income guarantees. We promise to get you in front of the right people.",
  ],
};

// "What a Messy Launch can look like" — the short results strip on each niche
// page. These are EXAMPLE targets until Michael confirms real client numbers;
// flip HIGHLIGHTS_ARE_REAL (or edit one niche) once they're real results.
export const HIGHLIGHTS_ARE_REAL = false;

export const HIGHLIGHTS: Record<string, { stat: string; label: string }[]> = {
  "auto-detailing": [
    { stat: "38", label: "bookings in the first 30 days after the booking page went live" },
    { stat: "2x", label: "repeat bookings once rebooking took 30 seconds" },
    { stat: "41", label: "new Google reviews in 8 weeks" },
  ],
  "coatings-trades": [
    { stat: "12", label: "quote requests in the first month from Google alone" },
    { stat: "6", label: "garage floors booked from realtor + supply-house cards" },
    { stat: "3 weeks", label: "booked out by the end of the launch" },
  ],
  "lawn-home": [
    { stat: "22", label: "new recurring customers from door hangers" },
    { stat: "64%", label: "of one-time jobs moved onto a monthly plan" },
    { stat: "4", label: "streets turned into full routes" },
  ],
  "food-trucks": [
    { stat: "1,100", label: "people joined the text club in 6 weeks" },
    { stat: "9", label: "catering gigs booked through the form (zero DMs!)" },
    { stat: "47 min", label: "for the first limited drop to sell out" },
  ],
  "barbers-beauty": [
    { stat: "40%", label: "of Saturday clients rebooked a weekday cut" },
    { stat: "20", label: "posts from one afternoon content day" },
    { stat: "80%", label: "weekday chairs filled by week 8" },
  ],
  music: [
    { stat: "$60 → $220", label: "average session, hourly rate to packages" },
    { stat: "2 weeks", label: "booked out once deposits went live" },
    { stat: "650", label: "pre-saves before release day" },
  ],
  "game-film": [
    { stat: "5", label: "leagues signed on to carry the film" },
    { stat: "1", label: "organization hired the service for its whole program" },
    { stat: "310", label: "games sold in the first season" },
  ],
  resellers: [
    { stat: "1,000", label: "people raised their hand for the first container event" },
    { stat: "200", label: "people showed up to the first event" },
    { stat: "18 → 6", label: "average days to sell a pair" },
  ],
  dealerships: [
    { stat: "34", label: "appointments from buyer-moment content in the 90-day pilot" },
    { stat: "11", label: "referral sales from the new reward tiers" },
    { stat: "3x", label: "replies once follow-up matched the lead source" },
  ],
};

// Sketch illustrations, made with Higgsfield (hosted on Higgsfield's CDN).
// To change a picture, paste a new image URL here (or put a file in /public
// and use a path like "/art/my-pic.png"). Remove a line to hide that picture.
const ART_BASE = "https://d8j0ntlcm91z4.cloudfront.net/user_2xdzGYaQZK9iIEKFO9BtbJzi6oo/";
const ART: Record<string, string> = {
  "auto-detailing": ART_BASE + "hf_20261212_025323_433f8f1f-efbf-410d-a4c8-3fb86e09c035.png",
  "coatings-trades": ART_BASE + "hf_20261212_025224_70365598-5c89-4e80-80a9-303054bc1afa.png",
  "lawn-home": ART_BASE + "hf_20261212_025223_d2ee93dd-ab0d-4038-ab2d-27cbac171dc3.png",
  "food-trucks": ART_BASE + "hf_20261212_025224_427a6c39-524b-46e3-9fdd-5962c4c4c084.png",
  "barbers-beauty": ART_BASE + "hf_20261212_025324_46636f7a-76d2-4d82-80df-7c6942bf68c6.png",
  "music": ART_BASE + "hf_20261212_025223_75e1803e-6cf4-400e-b769-ee63068ff9b7.png",
  "game-film": ART_BASE + "hf_20261212_025223_54d5d223-a5a3-4666-844d-66c64da8f778.png",
  "resellers": ART_BASE + "hf_20261212_025224_491b6081-fa53-4da7-a3c6-6739a0ac1822.png",
  "dealerships": ART_BASE + "hf_20261212_025225_f6053b5b-a349-46f0-aec8-706b429d10e3.png",
};
export function nicheArt(slug: string): string | null {
  return ART[slug] ?? null;
}
export const HERO_ART = ART_BASE + "hf_20261212_025223_9ce3af7f-d391-4be4-afc9-a41e77db2dec.png";
