// Seed content. Pages read through src/lib/data.ts, which uses the Neon
// database when DATABASE_URL is set and falls back to this file otherwise.
// `npm run db:seed` copies this file into the database.
// TODO before launch: the reel breakdowns, client names and results below are
// SAMPLE data written to show the layout. Replace them with real projects.

export type Breakdown = {
  slug: string;
  hook: string; // caption shown on the phone frame
  title: string;
  niche: string;
  platform: "Instagram Reel" | "YouTube Short" | "TikTok" | "YouTube";
  published: string;
  length: string;
  views: string;
  retention: number; // %
  shares: string;
  poster: 0 | 1 | 2 | 3; // background treatment for the phone frame
  video?: string; // muted preview MP4, no music
  featured?: boolean; // shown in the spec-sheet card on the home page
  analysis: {
    hook: string[];
    whyViral: string[];
    script: string[];
    emotions: string[];
    visuals: string[];
    lessons: string[];
  };
};

export const breakdowns: Breakdown[] = [
  {
    slug: "ramadan-dates",
    hook: "We almost threw away 400 kg of dates.",
    title: "The Ramadan stock story",
    niche: "Halal food brand",
    platform: "Instagram Reel",
    published: "Mar 2026",
    length: "0:41",
    views: "2.5M",
    retention: 71,
    shares: "38K",
    poster: 0,
    analysis: {
      hook: ["Opens on a loss, not a product", "Specific number makes it real"],
      whyViral: ["Shared as a lesson, not an ad", "Ramadan timing lifted saves"],
      script: ["Problem in 3 s", "Turn at 12 s: the iftar idea", "Ends on a dua, not a CTA"],
      emotions: ["Worry", "Relief", "Barakah"],
      visuals: ["Handheld warehouse shots", "Hard cuts on every sentence"],
      lessons: ["Tell the story behind the stock", "Let the brand appear last"],
    },
  },
  {
    slug: "halal-investing",
    hook: "Your savings account is not halal. Here's why.",
    title: "Riba in 45 seconds",
    niche: "Islamic finance",
    platform: "YouTube Short",
    published: "Jan 2026",
    length: "0:45",
    views: "1.1M",
    retention: 64,
    shares: "21K",
    poster: 1,
    analysis: {
      hook: ["Direct claim about the viewer's money", "Creates an open loop: why?"],
      whyViral: ["Comment debate drove reach", "Clear, citeable answer"],
      script: ["Claim", "One verse reference", "Three alternatives", "Follow for part 2"],
      emotions: ["Concern", "Clarity", "Confidence"],
      visuals: ["Kinetic captions", "Simple on-screen diagrams"],
      lessons: ["Teach one thing per video", "Series formats build followers"],
    },
  },
  {
    slug: "umrah-checklist",
    hook: "Pack these 7 things before Umrah.",
    title: "The Umrah checklist",
    niche: "Travel agency",
    platform: "TikTok",
    published: "Feb 2026",
    length: "0:38",
    views: "860K",
    retention: 69,
    shares: "54K",
    poster: 2,
    analysis: {
      hook: ["Numbered list promises a quick win"],
      whyViral: ["Saved and sent to family", "Evergreen every season"],
      script: ["7 items, 4 seconds each", "Pin comment with full list"],
      emotions: ["Excitement", "Preparedness"],
      visuals: ["Top-down flat lays", "Item counter on screen"],
      lessons: ["Make content people forward to their parents"],
    },
  },
  {
    slug: "attar-craft",
    hook: "This bottle took 90 days to make.",
    title: "Slow attar",
    niche: "Fragrance brand",
    platform: "Instagram Reel",
    published: "Dec 2025",
    length: "0:52",
    views: "640K",
    retention: 58,
    shares: "9K",
    poster: 3,
    analysis: {
      hook: ["Time investment signals value"],
      whyViral: ["Satisfying process footage", "Premium positioning"],
      script: ["Raw material", "Process", "Finished bottle", "Price reveal"],
      emotions: ["Curiosity", "Admiration"],
      visuals: ["Macro shots", "Warm grade matching the product"],
      lessons: ["Show the craft and the price justifies itself"],
    },
  },
  {
    slug: "quran-app",
    hook: "I finished the Qur'an for the first time at 31.",
    title: "A first khatam",
    niche: "Qur'an learning app",
    platform: "YouTube Short",
    published: "Apr 2026",
    length: "0:57",
    views: "3.2M",
    retention: 74,
    shares: "112K",
    poster: 1,
    featured: true,
    analysis: {
      hook: ["Personal confession with an age", "Viewers see themselves"],
      whyViral: ["Deeply shareable milestone", "Positive comment section"],
      script: ["Confession", "What stopped me", "What changed", "Soft app mention"],
      emotions: ["Vulnerability", "Hope", "Motivation"],
      visuals: ["Talking head, natural light", "Mushaf close-ups"],
      lessons: ["Lead with the customer's story, not features"],
    },
  },
  {
    slug: "masjid-appeal",
    hook: "Our masjid had 14 days to raise £80,000.",
    title: "The 14-day appeal",
    niche: "Charity & masjid",
    platform: "Instagram Reel",
    published: "Mar 2026",
    length: "1:04",
    views: "410K",
    retention: 61,
    shares: "27K",
    poster: 0,
    analysis: {
      hook: ["Deadline and a number create urgency"],
      whyViral: ["Community sharing", "Progress updates as a series"],
      script: ["Stakes", "Who it serves", "Progress bar", "How to give"],
      emotions: ["Urgency", "Belonging"],
      visuals: ["Real congregation, no staged actors", "Live counter graphic"],
      lessons: ["Turn one appeal into an episodic story"],
    },
  },
  {
    slug: "coach-podcast",
    hook: "Stop asking for barakah while doing this.",
    title: "Podcast clip: business ethics",
    niche: "Muslim business coach",
    platform: "YouTube Short",
    published: "May 2026",
    length: "0:49",
    views: "980K",
    retention: 66,
    shares: "31K",
    poster: 2,
    analysis: {
      hook: ["Pattern interrupt with a gentle challenge"],
      whyViral: ["Quotable line", "Stitched by other creators"],
      script: ["Challenge", "Story", "Principle", "Invite to full episode"],
      emotions: ["Self-reflection", "Resolve"],
      visuals: ["Two-camera podcast cut", "Word-by-word captions"],
      lessons: ["Long podcasts hide your best 45 seconds: cut them out"],
    },
  },
  {
    slug: "halal-cafe",
    hook: "Opening a halal café with no investors.",
    title: "Day 1 to day 100",
    niche: "Hospitality",
    platform: "TikTok",
    published: "Jan 2026",
    length: "0:55",
    views: "1.7M",
    retention: 63,
    shares: "44K",
    poster: 3,
    analysis: {
      hook: ["Underdog setup"],
      whyViral: ["Build-in-public series", "Local pride shares"],
      script: ["Day 1 fear", "Montage", "Day 100 queue outside"],
      emotions: ["Empathy", "Triumph"],
      visuals: ["Time-lapse", "Before/after split screen"],
      lessons: ["Document the journey before the launch"],
    },
  },
];

// TODO: replace with real client names (or logos in /public/clients)
export const clients = [
  "Barakah Foods",
  "Noor Academy",
  "Ummah Finance",
  "Rihla Travel",
  "Dar Al Attar",
  "Hikmah Podcast",
  "Sabr Studio",
  "Ilm Lab",
];

// TODO: replace with real, verifiable client results
export const results = [
  { client: "Noor Academy", metric: "subscribers", from: 12_000, to: 48_000, period: "in 5 months" },
  { client: "Barakah Foods", metric: "Ramadan orders", from: 310, to: 1_420, period: "in one season" },
  { client: "Ummah Finance", metric: "monthly views", from: 40_000, to: 1_100_000, period: "in 4 months" },
  { client: "Rihla Travel", metric: "Umrah enquiries", from: 18, to: 96, period: "per month" },
  { client: "Hikmah Podcast", metric: "episode downloads", from: 2_100, to: 9_800, period: "per episode" },
  { client: "Dar Al Attar", metric: "online orders", from: 90, to: 240, period: "per month" },
];

export const services = [
  {
    name: "YouTube long-form",
    summary:
      "Full edits of 7–8 minute videos: structure, pacing, captions, colour and sound design without musical instruments.",
    price: "From Rs 15,000 per video",
  },
  {
    name: "Reels and Shorts",
    summary:
      "Vertical edits built around a tested hook, for Instagram, TikTok and YouTube Shorts. Ideal cut from your long-form footage.",
    price: "Priced per batch",
  },
  {
    name: "Thumbnails and packaging",
    summary:
      "Thumbnail design and title options for every video, so the edit actually gets clicked.",
    price: "Rs 1,000 per thumbnail",
  },
];

// From the brand-kit invoice terms
export const process = [
  { title: "Mood board", body: "You send your raw footage and a mood board of the look you want." },
  { title: "Structure", body: "We take three days to align the mood board and plan the edit." },
  { title: "Edit", body: "Each finished video is delivered within five working days." },
  { title: "Review", body: "Every frame is checked against our Sharia guidelines before it reaches you." },
];

export const faqs = [
  {
    q: "How is payment handled?",
    a: "Projects are paid in full in advance. That lets us reserve editing time for you and start straight away.",
  },
  {
    q: "What does Sharia-compliant editing mean in practice?",
    a: "No musical instruments, no inappropriate visuals, and no female representation where it contradicts Islamic guidelines. We use voice, nasheed vocals and sound design instead.",
  },
  {
    q: "How long does a video take?",
    a: "Three days to set up your mood board and structure at the start, then five working days per finished video.",
  },
  {
    q: "What do I need to send?",
    a: "Your raw footage and a mood board. If you don't have a mood board yet, we'll build one with you on the strategy call.",
  },
];

export const fit = {
  yes: [
    "You're an expert, but invisible online",
    "You've tried making content and it didn't work",
    "You're serious about growing, with purpose",
  ],
  no: [
    "You want overnight results",
    "You want visibility by crossing the boundaries Allah has set",
  ],
};

export const resources = [
  { title: "Halal Beats, vol. 1", mood: "Reflective", body: "Vocal-only loops for talking-head and reminder videos." },
  { title: "Halal Beats, vol. 2", mood: "Uplifting", body: "Percussion-free rhythm beds for product and brand reels." },
  { title: "Halal Beats, vol. 3", mood: "Documentary", body: "Ambient textures and swells for storytelling and long-form." },
  { title: "Halal Beats, vol. 4", mood: "Ramadan", body: "Nasheed-style vocal pads for seasonal campaigns." },
];
