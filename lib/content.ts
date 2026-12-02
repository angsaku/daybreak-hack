// All page copy lives here so sections stay markup-only. Content is placeholder fiction.

export const navLinks = [
  { href: "#tracks", label: "Tracks" },
  { href: "#prizes", label: "Prizes" },
  { href: "#schedule", label: "Schedule" },
  { href: "#judges", label: "Judges" },
  { href: "#faq", label: "FAQ" },
];

export const heroWords = ["Build", "through", "the", "night.", "Ship", "at"];

export const heroMeta = [
  { term: "When", value: "13 Mar, 18:00 → 06:00" },
  { term: "Where", value: "Jakarta + online" },
  { term: "Teams", value: "2–4 people, free entry" },
];

export const stats = [
  { count: 12, suffix: "h", text: "From doors open to demo. One night, no second day." },
  { count: 400, text: "Builders in the room and online." },
  { count: 5, text: "Tracks to choose from, plus a wildcard." },
  { count: 50, prefix: "$", suffix: "k", text: "Prize pool, split across winners and tracks." },
];

export type Stage = {
  date: string;
  title: string;
  text: string;
  link?: { before: string; href: string; label: string; after: string };
  start: string;
  end: string;
  colour: string;
  nodeColour: string;
  key?: boolean;
};

export const stages: Stage[] = [
  { date: "6 Jan – 7 Feb", title: "Registration", text: "Sign up solo or as a team of 2–4. Tell us your track and what you'd build.", start: "2027-01-06", end: "2027-02-07", colour: "var(--sky-3)", nodeColour: "var(--moon)" },
  { date: "8 – 14 Feb", title: "Curation", text: "Curators review every registration and invite a shortlist to submit a deck. Solo entrants get matched into teams.", start: "2027-02-08", end: "2027-02-14", colour: "var(--violet)", nodeColour: "var(--moon)" },
  { date: "15 – 28 Feb", title: "Deck submission", text: "Up to 8 slides: the problem, who it's for, your idea, and a plan for the night.", start: "2027-02-15", end: "2027-02-28", colour: "var(--blue)", nodeColour: "var(--moon)" },
  { date: "5 Mar", title: "Top 30 announced", text: "Thirty teams are selected for the night, with a mix of student and professional teams.", start: "2027-03-05", end: "2027-03-05", colour: "var(--sky-5)", nodeColour: "var(--ink)" },
  { date: "13 Mar · 18:00 → 06:00", title: "Hackathon night", text: "", link: { before: "Twelve hours to build it. ", href: "#schedule", label: "See the night's schedule", after: "." }, start: "2027-03-13", end: "2027-03-14", colour: "var(--cyan)", nodeColour: "var(--ink)", key: true },
  { date: "20 Mar", title: "Demo Day", text: "", link: { before: "All 30 teams pitch live. Winners and the ", href: "#prizes", label: "$50k in prizes", after: " are announced on stage." }, start: "2027-03-20", end: "2027-03-20", colour: "var(--moon)", nodeColour: "var(--ink)", key: true },
];

export const typerLines = [
  ["prompt", "$ "], ["", 'agent.run("ship by 06:00")'], ["br"],
  ["ok", "✓ "], ["", "plan drafted · 14 steps"], ["br"],
  ["ok", "✓ "], ["", "tests passing · 41/41"], ["br"],
  ["prompt", "$ "], ["", "deploy --prod"],
];

export const tracks = [
  { cls: "t-a", icon: "i-bot", title: "AI agents that do real work", text: "Build an agent that finishes a task end to end: booking, filing, triage, research. It's judged on whether it actually works at 06:00, not on the slide deck.", terminal: true },
  { cls: "t-b", icon: "i-leaf", title: "Climate & cities", text: "Tools for floods, heat, transit and air quality, built on open city data." },
  { cls: "t-c", icon: "i-wallet", title: "Money for everyone", text: "Payments, savings and credit for people who banks usually skip." },
  { cls: "t-d", icon: "i-heart", title: "Health & care", text: "Help patients, carers and clinics: scheduling, reminders, access to care in more languages.", tags: ["clinics", "accessibility", "mental health"] },
  { cls: "t-e", icon: "i-spark", title: "Wildcard", text: "No brief. Build the strange, delightful thing you've been thinking about. If it makes the judges laugh, that counts.", tags: ["games", "hardware", "art"] },
];

export const timeline = [
  { time: "18:00", title: "Doors open", text: "Check in, find your table, meet the mentors." },
  { time: "19:00", title: "Kickoff & track briefs", text: "Fifteen-minute brief for each track, then questions." },
  { time: "19:30", title: "Hacking starts", text: "Teams are locked in. Start building.", key: true },
  { time: "22:00", title: "Mentor round one", text: "Check your scope with a mentor before it grows too big." },
  { time: "00:00", title: "Midnight noodles", text: "Hot food for everyone in the room. Online teams get delivery credit." },
  { time: "02:30", title: "Lightning demos", text: "Optional two-minute check-ins. Show what's working so far." },
  { time: "05:30", title: "Code freeze", text: "Push your last commit. No new code after this.", key: true },
  { time: "06:00", title: "Sunrise demos", text: "Three minutes per team, live, on the rooftop or the stream.", key: true },
  { time: "07:30", title: "Winners & breakfast", text: "Prizes announced, then breakfast for everyone." },
];

export const criteria = [
  { label: "It works, live", weight: 0.4 },
  { label: "Real-world impact", weight: 0.25 },
  { label: "Craft & usability", weight: 0.2 },
  { label: "Three-minute story", weight: 0.15 },
];

export const judges = [
  { initials: "ML", name: "Mei Lin Tan", role: "Staff ML Engineer, Halcyon AI", tag: "AI agents · lead", a1: "var(--sky-2)", a2: "var(--violet)" },
  { initials: "DO", name: "Daniel Okafor", role: "Founder, Gridline Labs", tag: "Climate & cities · lead", a1: "var(--sky-1)", a2: "var(--blue-deep)" },
  { initials: "AP", name: "Ayu Prameswari", role: "Head of Engineering, Lintas Pay", tag: "Money for everyone · lead", a1: "var(--sky-3)", a2: "var(--blue-deeper)" },
  { initials: "NR", name: "Dr. Nadia Rahman", role: "Physician & digital health advisor", tag: "Health & care · lead", a1: "var(--sky-2)", a2: "var(--cyan-deep)" },
  { initials: "RH", name: "Rizky Hidayat", role: "Product Designer, Kopi Studio", tag: "Wildcard · lead", a1: "var(--sky-0)", a2: "var(--violet)" },
  { initials: "TF", name: "Tomás Ferreira", role: "Open-source maintainer", tag: "Grand prize panel", a1: "var(--sky-1)", a2: "var(--sky-3)" },
];

export const communityPartners = [
  { name: "Nightowl Collective" },
  { name: "kampus_kode", mono: true },
  { name: "Open Bench" },
  { name: "STACKHOUSE" },
  { name: "Pixel Pantry" },
  { name: "ferro/hw", mono: true },
];

export const faqs = [
  { q: "Who can join?", a: "Anyone 18 or older: students, professionals, designers, first-time hackers. About a third of past teams included someone who had never been to a hackathon." },
  { q: "Do I need a team or an idea?", a: "No. Register solo and we'll match you at 18:30 based on skills and the track you picked. Ideas can come from the track briefs." },
  { q: "How much does it cost?", a: "Nothing. Entry, food, drinks and breakfast are free for every registered participant." },
  { q: "Can I use code I wrote before the event?", a: "Open-source libraries and APIs are fine. The project itself must start after 19:30, and judges may look at your commit history." },
  { q: "Will I be able to sleep?", a: "There's a quiet room with beanbags and dimmed lights. Most teams take turns resting for 20–30 minutes around 03:00." },
  { q: "What should I bring?", a: "A laptop, charger, ID and a warm layer for the 06:00 rooftop demos. We'll have power strips, Wi-Fi and coffee." },
];

export const footerLinks = [
  ...navLinks.slice(0, 4),
  { href: "#sponsors", label: "Sponsors" },
  { href: "#faq", label: "FAQ" },
  { href: "#top", label: "Back to midnight" },
];
