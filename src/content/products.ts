export type Shot = { src: string; alt: string; w: number; h: number };
export type Product = {
  slug: string; group: "game" | "app"; name: string;
  /** The name as it is set in giant letters. */ lines: string[];
  /** A few words for the shelf. */ short: string;
  kind: string; line: string; status: string; platform: string; color: string; ink: "ink" | "cream";
  problem: string; built: string; challenge: string; contribution: string; features: string[]; stack: string[];
  links: { label: string; href: string }[]; shots: Shot[];
  /** Real, silent gameplay. */ clip?: Shot & { poster: string };
  /** YouTube id. */ trailer?: string;
  /** What its toy says when clicked, and which background plays beside it. Both are made in src/stage/synth.ts. */ sound: string; mood: number;
};

const p = (slug: string, n: string, alt: string, w: number, h: number): Shot => ({ src: `/products/${slug}/${n}.webp`, alt, w, h });
const clip = (slug: string, alt: string, w: number, h: number) => ({ src: `/products/${slug}/clip.mp4`, poster: `/products/${slug}/clip.webp`, alt, w, h });
const play = (id: string) => ({ label: "Google Play", href: `https://play.google.com/store/apps/details?id=${id}` });
const itch = (id: string, label = "Play it on itch.io") => ({ label, href: `https://kashifalirajper.itch.io/${id}` });
const FOUNDER = "Founder's work: product, architecture, development, store release and growth.";
const GAME = "Wraplet's own game: the idea, the design brief, production and release.";

/** Everything made at Wraplet, in the order it is unpacked. Each has a toy: scripts/world/<slug>.mjs and src/stage/toys/<slug>.ts. */
export const products: Product[] = [
  {
    slug: "oddcity", group: "game", name: "ODDCITY", lines: ["ODDCITY"], short: "Everyone has a secret", kind: "Social party game", line: "A party game in a small 3D city, where everyone has a secret.",
    status: "Live on Google Play and in the browser (55 MB on the first visit)", platform: "Android, web", color: "#3B1C78", ink: "cream", sound: "horn", mood: 5,
    problem: "Party games usually need a sofa and a console. ODDCITY puts the whole group in one small city on a phone.",
    built: "Up to ten players and bots share one clock. Drive, chat, work and vote for Mayor, then watch the reveal show every secret when time runs out.",
    challenge: "A match has to work online or solo, so the city is filled with residents who have their own personalities.",
    contribution: FOUNDER, features: ["Up to 10 players or bots", "Secret missions for everyone", "Drive, work and vote for Mayor", "Online or solo"],
    stack: ["Unity"], links: [{ label: "Play in the browser", href: "https://oddcity.wraplet.app/play/" }, play("com.wraplet.oddcity"), { label: "oddcity.wraplet.app", href: "https://oddcity.wraplet.app" }],
    clip: clip("oddcity", "Driving an orange car from Downtown, past parked cars, through a crossing and towards the sea", 960, 540),
    shots: [p("oddcity", "plaza", "The plaza fountain with a gold crown on top, in front of City Hall", 1100, 619), p("oddcity", "home", "A player's apartment at night", 1100, 619), p("oddcity", "secret", "The secret card at the start of a match. This one says: walk a dog", 1100, 619)],
  },
  {
    slug: "penguin-scoops", group: "game", name: "Penguin Scoops", lines: ["Penguin", "Scoops"], short: "Ice cream, on ice", kind: "Ice cream shop game", line: "Run a snowy island ice cream shop as a very small penguin chef.",
    status: "Live on Google Play and in the browser", platform: "Android, web", color: "#FF9CC2", ink: "ink", sound: "spring", mood: 6,
    problem: "Shop games are at their best when there's always one more thing you can almost afford.",
    built: "Pick strawberries, make cones and milkshakes, stock the counters and serve the queue. Coins buy a cashier, helpers, a cow and a fish land, shops in the city, and in the end a boat to the next island.",
    challenge: "Everything happens by walking up to it, so one thumb on a phone or the arrow keys in a browser are the only controls anyone has to learn.",
    contribution: GAME, features: ["Cones and shakes, carried by hand", "Hire a cashier and helpers", "Rush hours and star guests", "New islands with their own colours"],
    stack: ["Unity", "WebGL"], links: [itch("penguin-scoops"), play("com.wraplet.boltbots"), { label: "CrazyGames", href: "https://www.crazygames.com/game/penguin-scoops" }, { label: "Playgama", href: "https://playgama.ai/play/a6nkot6ds3mif4" }],
    clip: clip("penguin-scoops", "The penguin carries a stack of cones to the counter, customers queue, and a new land unlocks with confetti", 960, 540),
    shots: [p("penguin-scoops", "mint", "Mint Island: a cow between a pink and a purple machine", 1100, 619), p("penguin-scoops", "city", "The city square, just after buying the toy shop", 1100, 619)],
  },
  {
    slug: "delivery-empire", group: "game", name: "Delivery Empire", lines: ["Delivery", "Empire"], short: "One bike, too many boxes", kind: "3D courier game, demo", line: "Take the order, ride the bike, sort the parcels, survive the customer.",
    status: "Free demo on itch.io", platform: "Web", color: "#FFC857", ink: "ink", sound: "horn", mood: 5,
    problem: "Management games tend to begin with menus. This one begins with a pedal bike and a door that needs a parcel.",
    built: "Collect parcels around a small town, sort them by colour at the depot and bring them to customers who answer back. The money buys a motorcycle, a van, the first machines and the first helper. Its full title is Parcel Panic: Delivery Empire.",
    challenge: "One button always does the next step, so it plays the same with a mouse, a finger or a keyboard, and boxes, cones and lamp posts can be knocked over on the way.",
    contribution: GAME, features: ["Ride, sort and deliver in one loop", "Boxes, cones and lamp posts that topple", "Customers who answer back", "Upgrades from a hand trolley to a van"],
    stack: ["three.js", "HTML5"], links: [itch("parcel-panic-delivery-empire-demo", "Play the demo")], trailer: "vgQo52c092c",
    clip: clip("delivery-empire", "The courier rides through town, bursts two stacks of boxes and knocks over a lamp post", 960, 540),
    shots: [p("delivery-empire", "sort", "The depot: a parcel slides down the chute that matches its colour", 1100, 619), p("delivery-empire", "door", "A customer at the door rates the delivery with five stars", 1100, 619)],
  },
  {
    slug: "tiny-airport-tycoon", group: "game", name: "Tiny Airport Tycoon", lines: ["Tiny Airport", "Tycoon"], short: "You are the whole staff", kind: "3D airport game, demo", line: "Carry the bags, drive the tractor, wave the plane off. You're the only employee.",
    status: "Free demo on itch.io", platform: "Web", color: "#2BB6A3", ink: "ink", sound: "whoosh", mood: 4,
    problem: "Airport games usually keep you up in the control room. This one puts you outside, next to the plane, with a suitcase in your hand.",
    built: "Suncoast is a small airfield between the beach and the hills. Wave the planes in, move the bags, call the passengers, then spend what you earn on the airport and its first staff. The demo covers the first two airport levels, with two flights you fly yourself.",
    challenge: "A whole 3D airport, from day to sunset to night, that opens in a browser tab and always shows what to do next.",
    contribution: GAME, features: ["Four vehicles to drive", "Twelve things to build", "Two flights you fly yourself", "Mouse, keyboard or touch"],
    stack: ["three.js", "WebGL"], links: [itch("tiny-airport-tycoon-demo", "Play the demo")], trailer: "xQz7KwpbUm8",
    clip: clip("tiny-airport-tycoon", "The orange luggage tractor pulls its cart across the grass while a propeller plane rolls onto its stand", 960, 540),
    shots: [p("tiny-airport-tycoon", "wave", "Waving a small propeller plane in with two orange wands", 1100, 619), p("tiny-airport-tycoon", "night", "Carrying a suitcase to a plane at night", 1100, 619)],
  },
  {
    slug: "scrap-to-supercar", group: "game", name: "Scrap to Supercar", lines: ["Scrap to", "Supercar"], short: "Mud in, shine out", kind: "Car restoration game", line: "Buy a wreck, tow it home, fix it by hand, sell it to someone difficult.",
    status: "Free on itch.io", platform: "Web", color: "#FF6B2C", ink: "ink", sound: "clack", mood: 3,
    problem: "In most car games you buy the shiny one. Here you haggle for the muddy one at the back of the yard.",
    built: "Motorvale is a small town to walk and drive around. Talk Hob down on a wreck, winch it onto the tow truck, then wash off the mud, sand the rust, pull the dents and spray on fresh paint before it goes on your lot.",
    challenge: "Every repair happens on the 3D car itself, by hand, with a mouse or a finger, so before and after is something you did rather than a button you pressed.",
    contribution: GAME, features: ["Wash, sand, repair and repaint by hand", "Haggle with sellers and buyers", "Auctions, parts and a test track", "Traffic, weather, day and night"],
    stack: ["three.js"], links: [itch("scrap-to-supercar")], trailer: "vsrat_zSGkU",
    clip: clip("scrap-to-supercar", "Three short cuts: a muddy car is winched onto the tow truck, washed clean, then sprayed coral red", 960, 540),
    shots: [p("scrap-to-supercar", "haggle", "Haggling with Hob over a muddy wreck: he wants 365, the offer is 300", 1100, 619), p("scrap-to-supercar", "paint", "The paint booth, halfway from faded pink to mint green", 1100, 619), p("scrap-to-supercar", "tow", "Towing a wreck through Motorvale at sunset", 1100, 619)],
  },
  {
    slug: "bolt-bots", group: "game", name: "Bolt Bots", lines: ["Bolt Bots"], short: "Unscrew. Sort. Repair.", kind: "Screw-sorting puzzle", line: "Tap the bolts loose, sort them into matching robots, and rebuild their city.",
    status: "Free on itch.io", platform: "Web", color: "#CDB8FF", ink: "ink", sound: "spring", mood: 3,
    problem: "Sorting puzzles are satisfying for a minute. A city that gets repaired by your stars is a reason for the next level.",
    built: "Plates hang on coloured bolts. Take one out and it flies to the robot with the same symbol; the freed plate swings, falls and can knock the next one loose. A bolt without a match waits in a tray with five places, so plan ahead.",
    challenge: "Every bolt carries a symbol as well as a colour, so the puzzle never depends on telling colours apart.",
    contribution: GAME, features: ["Plates that swing and fall", "Knock-on combos", "Symbols as well as colours", "Repair Robot City between levels"],
    stack: ["Unity"], links: [itch("bolt-bots")], clip: clip("bolt-bots", "Bolts are tapped out one after another and fly into robots with the same symbol while the plates fall", 540, 960),
    shots: [p("bolt-bots", "home", "Bolt the robot on his floating island", 600, 1067), p("bolt-bots", "combo", "A knock-on combo while a full box celebrates", 600, 1067)],
  },
  {
    slug: "island-mart", group: "game", name: "Island Mart", lines: ["Island", "Mart"], short: "One shelf, then a bridge", kind: "Island shop game", line: "Fill the shelves, serve the queue, then build a bridge to the next island.",
    status: "Free in the browser", platform: "Web", color: "#27BDE8", ink: "ink", sound: "ship", mood: 6,
    problem: "A shop game gets quiet once the shop is full. Here the next island is always in sight, and it costs one more bridge.",
    built: "It starts with one shelf of cans on a small beach. Coins pay for more shelves, helpers with names like Penny and Gus, and bridges to a farm, a bakery, a fishing dock, a dairy, a toy island and further out. What grows there ends up on your shelves.",
    challenge: "Carrying, stocking and selling all happen by walking up to things, so nobody needs a tutorial.",
    contribution: GAME, features: ["Stock, serve and collect on foot", "Hire helpers who do it for you", "Bridges to new islands", "Rush hours and golden customers"],
    stack: ["three.js"], links: [{ label: "Play in the browser", href: "https://island-mart.netlify.app" }],
    clip: clip("island-mart", "The shopkeeper fills the shelves while customers queue, then crosses the bridge to pick tomatoes on the farm island", 960, 540),
    shots: [p("island-mart", "farm", "Farm Island, with a windmill, wheat and rows of vegetables", 1100, 619), p("island-mart", "bakery", "Bringing tomatoes to Bakery Island", 1100, 619), p("island-mart", "first-day", "The first day: one shelf, one till and no coins", 1100, 619)],
  },
  {
    slug: "openpocket-pos", group: "app", name: "OpenPocket POS", lines: ["OpenPocket"], short: "A till with no internet", kind: "Offline point of sale", line: "A free, open-source till that runs a real shop from a phone, with no internet.",
    status: "Live on Google Play, open source", platform: "Android", color: "#0FA678", ink: "ink", sound: "till", mood: 2,
    problem: "Small shops are offered software that assumes a steady connection, a monthly licence and an account before the first sale.",
    built: "Everything needed to sell runs on the phone: products, barcode scanning, staff PINs, receipts and reports. Cloud sync is the one paid extra, at $2 a month.",
    challenge: "Money must be exact. Every amount is stored as integer minor units, never floating point, so tax, discounts and change always add up. Cloud sync is optional, and the app never needs it.",
    contribution: FOUNDER + " The code is public under the MIT licence.", features: ["Sells with no internet", "Barcode scanning", "Receipts over Bluetooth, Wi-Fi or USB", "Stock, staff roles and profit reports"],
    stack: ["React Native", "Expo", "TypeScript", "SQLite", "Zustand", "Cloudflare Workers"], links: [play("io.openpocket.pos"), { label: "openpocket.wraplet.app", href: "https://openpocket.wraplet.app" }, { label: "Source on GitHub", href: "https://github.com/wraplet-app/openpocket-pos" }],
    shots: [p("openpocket-pos", "home", "Shop dashboard with today's sales and quick actions", 600, 1333), p("openpocket-pos", "cart", "Building a cart from the product list", 600, 1333), p("openpocket-pos", "reports", "Sales report with gross profit and payment methods", 600, 1333)],
  },
  {
    slug: "savenest", group: "app", name: "SaveNest", lines: ["SaveNest"], short: "Money, kept warm", kind: "Budget & expense tracker", line: "Expenses, budgets, goals and bills, with Nest AI to make sense of it.",
    status: "Live on Google Play", platform: "Android", color: "#DCE4FF", ink: "ink", sound: "spring", mood: 0,
    problem: "Everyday money is several connected questions: what was spent, what's left, and what needs saving.",
    built: "Expenses, budgets, savings goals, bills and instalments live in one app, with a guided setup for the first week. Nest AI answers questions about your budget and spending pace.",
    challenge: "An AI assistant that still helps when it can't reach the cloud, so insights fall back to on-device logic. It never connects to your bank: you choose what to record.",
    contribution: FOUNDER, features: ["Expenses and monthly budgets", "Savings goals", "Bills, subscriptions and instalments", "Nest AI insights"],
    stack: ["React Native", "TypeScript", "Firebase"], links: [play("com.savenest.app")],
    shots: [p("savenest", "home", "SaveNest home with quick actions for expense, budget, savings and bills", 540, 1200)],
  },
  {
    slug: "milo-wellness", group: "app", name: "Milo Wellness", lines: ["Milo"], short: "Habits that grow a world", kind: "Habit tracker & wellness", line: "A calm habit tracker with a pet whose world grows as you do.",
    status: "Live on Google Play, 500+ downloads", platform: "Android", color: "#FF9E80", ink: "ink", sound: "hum", mood: 1,
    problem: "Keeping up with everyday wellbeing can mean juggling habits, activity and reminders in separate places.",
    built: "Check in with your energy and Milo suggests something that fits, from a breathing session to a brisk walk. Completed habits earn XP that grows Green Valley, your pet's world.",
    challenge: "Keeping guided activities working offline, and designing progress that a missed day never wipes.",
    contribution: FOUNDER, features: ["Custom habits and reminders", "Daily energy check-in", "Guided workouts and breathing", "A pet world that grows"],
    stack: ["React Native", "Expo", "TypeScript", "Firebase", "Cloudflare Workers"], links: [play("com.milo.wellness"), { label: "milo.wraplet.app", href: "https://milo.wraplet.app" }],
    shots: [p("milo-wellness", "today", "Milo's Today screen with the pet waving and a suggested brisk walk", 600, 1226), p("milo-wellness", "valley", "Green Valley, the pet's world, at level 1", 600, 1226), p("milo-wellness", "breathe", "A guided breathing session with a countdown", 600, 1226)],
  },
  {
    slug: "pip-talk", group: "app", name: "Pip Talk", lines: ["Pip", "Talk"], short: "Say “sss”, fill a balloon", kind: "Speech practice for kids", line: "The child's voice drives the game: a long “sss” fills the balloon.",
    status: "Live on Google Play", platform: "Android", color: "#84CEFF", ink: "ink", sound: "spring", mood: 1,
    problem: "Speech practice works best a few minutes a day, but repeating sounds on cue is hard to keep fun.",
    built: "Six voice-controlled games that follow the way therapists practise sounds: sound alone, syllables, words, phrases, then sentences. Grown-ups get a progress report they can share.",
    challenge: "Judging a small child's speech on the phone and offline, so the voice never leaves the device.",
    contribution: FOUNDER + " Designed with input from a speech-language pathologist.", features: ["Six voice-controlled games", "Therapist-style practice steps", "Checked on the phone, offline", "Progress reports for grown-ups"],
    stack: ["React Native", "Expo"], links: [play("app.piptalk"), { label: "piptalk.wraplet.app", href: "https://piptalk.wraplet.app" }],
    shots: [p("pip-talk", "home", "Pip the chick on the home screen with a big Play button", 540, 1200), p("pip-talk", "balloon", "The balloon game reacting to a long s sound", 540, 1200), p("pip-talk", "progress", "The grown-ups' report: sessions and accuracy by sound", 600, 1203)],
  },
  {
    slug: "gold-rates-pakistan", group: "app", name: "Gold Rates Pakistan", lines: ["Gold", "Rates"], short: "What a tola costs today", kind: "Gold & silver rates", line: "Today's estimated gold price per tola, in English and Urdu, with a calculator.",
    status: "Live on Google Play, 100+ downloads", platform: "Android", color: "#17120C", ink: "cream", sound: "clack", mood: 2,
    problem: "Gold prices in Pakistan's markets change during the day, and shops quote them in different units. You have to convert before the number means anything.",
    built: "Buy and sell estimates side by side, in whichever unit and karat you use, with a calculator for a specific weight and a chart of the recent trend. The last rates stay on screen offline.",
    challenge: "A full Urdu version with a proper right-to-left layout, not a translated left-to-right one.",
    contribution: FOUNDER, features: ["24K, 22K, 21K and 18K", "Tola (11.66 grams), 10 gram and gram", "Calculator and trend chart", "Full Urdu, right to left"],
    stack: ["React Native", "Expo"], links: [play("com.goldratespk.app"), { label: "goldratespk.vercel.app", href: "https://goldratespk.vercel.app" }],
    shots: [p("gold-rates-pakistan", "trends", "The recent trend of 24K gold per tola", 600, 1247), p("gold-rates-pakistan", "prices", "Gold rate per tola on 1 September 2026, with buy and sell rates by karat", 600, 1247), p("gold-rates-pakistan", "urdu", "The same 1 September 2026 rates in Urdu, laid out right to left", 600, 1247)],
  },
  {
    slug: "volume-booster", group: "app", name: "Volume Booster", lines: ["Volume", "Booster"], short: "One quiet tab, 6× louder", kind: "Chrome extension", line: "Makes any Chrome tab up to 6× louder, without touching the others.",
    status: "Live on the Chrome Web Store", platform: "Chrome", color: "#FFC73A", ink: "ink", sound: "ship", mood: 3,
    problem: "Some videos and calls are too quiet even at full volume, and turning the computer up makes every other tab louder too.",
    built: "One-click presets up to 600%, Voice Boost for dialogue, Bass Boost, and a level that each tab remembers for itself.",
    challenge: "Getting louder while a limiter holds distortion back. Audio is processed locally and nothing is collected.",
    contribution: FOUNDER, features: ["Up to 600% louder", "Voice Boost for dialogue", "Bass Boost", "Per-tab levels, no data collected"],
    stack: ["Chrome extension"], links: [{ label: "Chrome Web Store", href: "https://chromewebstore.google.com/detail/hobkanbmmijnimondhkdidlgmclnhgbi" }],
    shots: [p("volume-booster", "popup-tight", "The extension popup at 600% with voice and bass boost", 398, 504)],
  },
  {
    slug: "marukit", group: "app", name: "Marukit", lines: ["Marukit"], short: "A menu in one QR code", kind: "Digital menus & catalogues", line: "Menus, catalogues and business cards your customers open with one QR code.",
    status: "Live at marukit.com", platform: "Web", color: "#B7F03A", ink: "ink", sound: "steam", mood: 2,
    problem: "A printed menu is out of date as soon as one price changes, and reprinting costs money every time.",
    built: "Each business gets a page at a permanent address. Owners edit prices and photos from a phone, and orders arrive as ready-made WhatsApp messages.",
    challenge: "The printed code can never change, so every edit goes live behind the same address, within a minute.",
    contribution: FOUNDER, features: ["QR code menus and catalogues", "Edit any time, same printed code", "Orders on WhatsApp", "AI menu import from a photo (Pro)"],
    stack: ["JavaScript", "Cloudflare Workers", "Workers KV"], links: [{ label: "marukit.com", href: "https://marukit.com" }],
    shots: [p("marukit", "menu-editor", "Menu editor beside the live menu and its QR code", 1100, 474), p("marukit", "menu", "Restaurant menu landing page with a phone preview", 1100, 619), p("marukit", "home", "Marukit home page", 1100, 619)],
  },
];

export type ClientWork = { slug: string; name: string; kind: string; text: string; role: string; stack: string[]; links: { label: string; href: string }[]; shot?: Shot };

/** Everything outside Wraplet. */
export const clientWork: ClientWork[] = [
  {
    slug: "florida-insurance", name: "Florida Home Insurance Calculator", kind: "Insurtech", text: "Estimates Florida home insurance premiums. The product spans a marketing site, a web calculator and native mobile apps.",
    role: "Built the React Native app end to end and released it on the App Store and Google Play.", stack: ["React Native", "iOS", "Android"],
    links: [{ label: "Website", href: "https://flhomeinsuranceestimate.com/" }, { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.floridainsurance.consumer" }, { label: "App Store", href: "https://apps.apple.com/us/app/florida-insurance-estimator/id6760091100" }],
    shot: { src: "/products/client/florida.webp", alt: "Store artwork: the insurance estimator dashboard", w: 600, h: 1067 },
  },
  {
    slug: "tastetrip", name: "TasteTrip", kind: "AI travel agent", text: "Turns your favourite music, films and food into a city itinerary. Built for the Qloo Agentic Hackathon.",
    role: "Built the agent loop, the MCP integration and a server-side check that labels anything the tools can't verify.", stack: ["Node.js", "Gemini", "MCP"],
    links: [{ label: "Source on GitHub", href: "https://github.com/Kashifalirajper/tastetrip" }],
  },
  {
    slug: "vertexai-chat", name: "VertexAI-Chat", kind: "AI service concierge", text: "An assistant to explore services, start projects and book meetings in one conversation.",
    role: "AI product engineering across conversation design, lead qualification and mobile delivery.", stack: ["React Native", "Conversational AI"],
    links: [play("com.kashif.elevatech.vertexaichat")], shot: { src: "/products/client/vertexchat.webp", alt: "Store artwork: starting a project in chat", w: 600, h: 1067 },
  },
  {
    slug: "diet-planner", name: "VertexAI Diet Planner", kind: "AI nutrition", text: "Recipes, meal planning, calories and nutrition tracking.", role: "Shipped mobile app.", stack: [],
    links: [play("com.appvertices.vertexAIDietPlanner")], shot: { src: "/products/client/diet.webp", alt: "Store artwork: daily calorie goal and meal plan", w: 600, h: 1067 },
  },
  {
    slug: "triploom", name: "Triploom", kind: "Travel", text: "Trip planning and itinerary management in one mobile experience.", role: "Shipped mobile app.", stack: [],
    links: [play("com.triploom")], shot: { src: "/products/client/triploom.webp", alt: "Store artwork: an itinerary for Dubai", w: 600, h: 1067 },
  },
  {
    slug: "vertex-ride", name: "Vertex Ride", kind: "Mobility", text: "Ride booking, live location, fares and trip history.", role: "Shipped mobile app.", stack: [],
    links: [play("com.appvertices.vertexRide")], shot: { src: "/products/client/ride.webp", alt: "Store artwork: live GPS navigation", w: 600, h: 800 },
  },
  {
    slug: "pride-real-estate", name: "Pride Real Estate", kind: "Property", text: "Listings, maps, filters, favourites and direct agent contact.", role: "Shipped mobile app.", stack: [],
    links: [play("com.appvertices.priderealestate")], shot: { src: "/products/client/pride.webp", alt: "Store artwork: property home screen", w: 600, h: 1067 },
  },
  {
    slug: "sayeagle", name: "SayEagle", kind: "Property management SaaS", text: "Role-based portals for managers, admins, tenants and vendors, with real-time data.",
    role: "Led design and delivery: React frontend and a serverless Node.js backend on Firebase.", stack: ["React", "Node.js", "Firebase"], links: [{ label: "Website", href: "https://sayeagle.web.app/" }],
    shot: { src: "/products/client/sayeagle.webp", alt: "The SayEagle website", w: 864, h: 508 },
  },
  {
    slug: "shorts-pipeline", name: "YouTube Shorts Pipeline", kind: "Automation", text: "Generates, brands and publishes short videos on a schedule, with a safety check before each upload.",
    role: "Independent project.", stack: ["Docker", "GitHub Actions"], links: [{ label: "Source on GitHub", href: "https://github.com/Kashifalirajper/kashii4you-youtube-automation" }],
  },
  {
    slug: "easy-travel-planner", name: "Easy Travel Planner", kind: "AI trip planner", text: "Generates itineraries from a destination, budget and preferences, with hotel recommendations.",
    role: "Independent project.", stack: ["React", "Gemini API", "Firebase", "Tailwind CSS"], links: [{ label: "Live", href: "https://easy-travel-planner.vercel.app/" }, { label: "Source on GitHub", href: "https://github.com/Kashifalirajper/easy-travel-planner" }],
    shot: { src: "/products/client/etp.webp", alt: "The Easy Travel Planner website", w: 864, h: 581 },
  },
];

