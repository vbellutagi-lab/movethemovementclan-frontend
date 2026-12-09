// Everything editable about the marketing page lives here — coach roster, plan
// pricing, reviews, copy. Section components read from this object; nothing
// below is hardcoded in JSX. Source: documents/internals/design/readme.md
// (brand copy/voice) and documents/internals/packages.png (plan pricing).

export const client = {
  // todo: add more fileds for address
  centre: {
    name: "Basaveshwar Nagar",
    address:
      "No 28, Modi Hospital Rd, West of Chord Road, Stage 2, Basaveshwar Nagar, Bengaluru, Karnataka 560079, India",
    hours: "05:30 – 22:00",
    phone: "+91 6366-385855",
    whatsapp: "+91 6366-385855",
    email: "movethemovementclan@gmail.com",
  },

  social: {
    instagram: "https://www.instagram.com/_move_clan",
    facebook:
      "https://www.facebook.com/people/MOVE-The-Movement-Clan/61593119798493/",
  },

  hero: {
    eyebrow: "Basaveshwar Nagar",
    title: "Every Movement Sparks Evolution",
    body: "You walk in on a Tuesday morning or a Thursday night, and whoever is leading the floor knows your injury history, your current maxes, and your daily programming. No repeating yourself. No lost progress.",
    ctaPrimary: { label: "Book a session", href: "#contact" },
    ctaSecondary: { label: "See plans", href: "#pricing" },
  },

  syncStrip: [
    {
      icon: "users",
      title: "Group energy",
      detail: "Small groups, never a class.",
    },
    {
      icon: "target",
      title: "1-1 precision",
      detail: "Programming written for your body.",
    },
    {
      icon: "shield-check",
      title: "Omnipresent coaching",
      detail: "Every coach knows your profile.",
    },
  ] as const,

  sessionTypes: [
    {
      type: "SGPT",
      name: "Small Group PT",
      copy: "Four to six people, one coach, individual programming. The Move default.",
      icon: "users",
      illustration: "/icons/session-sgpt.png",
    },
    {
      type: "PT",
      name: "Personal Training",
      copy: "One coach, one athlete, full hour. For rebuilds, big lifts and specifics.",
      icon: "dumbbell",
      illustration: "/icons/session-pt.png",
    },
    {
      type: "CONDITIONING",
      name: "Conditioning",
      copy: "Engine work. Intervals, carries, sled and bell — capacity under fatigue.",
      icon: "flame",
      illustration: "/icons/session-conditioning.png",
    },
  ] as const,

  about: {
    eyebrow: "Info",
    title: "An ego-free, distraction-free ecosystem",
    lead: "At Move, you don't just get a trainer; you get an entire coaching ecosystem. We've eliminated the disconnect of traditional gyms. Through our synchronized coaching network, every trainer on our floor is tapped into your specific profile.",
    body: "You walk in on a Tuesday morning or a Thursday night, and whoever is leading the floor knows your injury history, your current maxes, and your daily programming.",
    // Phrases from `body` to render in gold — exact substring matches, case-insensitive.
    highlights: ["injury history", "current maxes", "daily programming"],
    stats: [
      { label: "Members", value: "30" },
      { label: "Coaches", value: "3" },
      { label: "Max per group", value: "8" },
    ],
    image: "/images/studio/studio.png",
  },

  coaches: [
    {
      name: "Akshay Krishna Bharadwaj",
      role: "Head of Trainers",
      qualification:
        "MSc Sports & Health Sciences, University of Exeter · L3 Diploma in Gym Instruction & PT, CIMSPA",
      experience: "6+ years",
      specialisations: [
        "SGPT",
        "Kettlebell workshops",
        "Spin",
        "Strength & conditioning",
      ],
    },
    {
      name: "Sampath PK",
      role: "S&C Coach",
      qualification: "L6 Strength & Conditioning, ACE Certified",
      experience: "1+ year",
      specialisations: ["SGPT", "Barbell workshops", "S&C"],
    },
    {
      name: "Pavan Kumar TH",
      role: "Personal Trainer",
      qualification: "L6 Women's Health & Fitness · L2 Nutrition",
      experience: "5+ years",
      specialisations: [
        "PT",
        "Women's health workshops",
        "Nutrition counseling",
      ],
    },
  ],

  reviews: {
    average: 4.9,
    count: 412,
    list: [
      {
        quote:
          "I came in able to deadlift nothing and terrified of a barbell. Eighteen months later my coach had to talk me down from a 130 kg pull. Nobody here let me guess at form.",
        name: "Arjun Rao",
        since: "Member since 2023",
        type: "SGPT",
      },
      {
        quote:
          "The group is four people, so there is nowhere to hide — and no one watching you either. My programming changed the week I mentioned my shoulder, not the month after.",
        name: "Priya Nair",
        since: "Member since 2024",
        type: "SGPT",
      },
      {
        quote:
          "I travel every other week. Credits carry, coaches read the same notes, and I have never once had to re-explain my knee.",
        name: "Rohan Desai",
        since: "Member since 2022",
        type: "PT",
      },
    ],
  },

  // From documents/internals/packages.png — 4 tiers x 4 durations, prices in INR.
  plans: {
    eyebrow: "Plans",
    title: "Pick your training format",
    lead: "Four formats, four durations — the longer the commitment, the better the rate per month.",
    durations: ["1 month", "3 months", "6 months", "12 months"],
    months: [1, 3, 6, 12],
    tiers: [
      {
        id: "small-group",
        name: "Small group",
        prices: [5000, 14000, 27000, 50000],
        features: [
          "16 sessions per month",
          "Shared floor programming",
          "Profile synced to every coach",
        ],
        featured: false,
      },
      {
        id: "hybrid-1",
        name: "Hybrid 1",
        prices: [7000, 20000, 37000, 60000],
        features: [
          "1 one-on-one session / week",
          "3 small group sessions / week",
          "1 conditioning session / week (complimentary)",
        ],
        featured: false,
      },
      {
        id: "hybrid-2",
        name: "Hybrid 2",
        prices: [9000, 25000, 47000, 90000],
        features: [
          "2 one-on-one sessions / week",
          "2 small group sessions / week",
          "1 conditioning session / week (complimentary)",
        ],
        featured: true,
      },
      {
        id: "pt",
        name: "PT — one on one",
        prices: [12000, 32000, 60000, 110000],
        features: [
          "16 one-on-one sessions per month",
          "1 conditioning session (complimentary)",
          "Individual programming",
        ],
        featured: false,
      },
    ],
  },

  careers: {
    eyebrow: "Careers",
    title: "Join the clan",
    lead: "We hire coaches who like being read by other coaches. Send us your resume and we'll call within a week.",
    roles: [
      {
        title: "Small group coach",
        meta: "Full-time · Basaveshwar Nagar",
        detail: "L2 kettlebell or equivalent, 2+ years on a floor.",
      },
      {
        title: "Personal trainer",
        meta: "Full-time · Basaveshwar Nagar",
        detail: "CSCS/CPT with rehab-adjacent experience.",
      },
      {
        title: "Front desk & member ops",
        meta: "Part-time · Basaveshwar Nagar",
        detail: "Mornings, 5:30–11:00.",
      },
    ],
  },

  // Fill in date / venue / format as they are confirmed; "TBA" values render as
  // "Announced soon" on /events.
  events: {
    eyebrow: "Events",
    title: "Happening at Move",
    lead: "Challenges, open days and community sessions from the clan. Here's what's coming up.",
    upcoming: [
      {
        slug: "movex",
        name: "MoveX",
        tagline: "Get ready for the challenge",
        pillars: ["Strength", "Stamina", "Movement"],
        status: "Happening soon",
        date: "TBA",
        venue: "TBA",
        summary:
          "A Movement Clan challenge built to test strength, stamina and movement in one event. Full details are on the way. Register your interest and we'll message you first.",
      },
    ],
  },

  contact: {
    eyebrow: "Contact",
    title: "Come stand on the floor",
    lead: "Walk in for a session, or send a note and we'll set one up.",
  },

  footer: {
    tagline: "One profile. Every coach. Zero gaps.",
    train: ["Small group PT", "Personal training", "Conditioning", "Plans"],
    clan: [
      "Our coaches",
      "Contact",
      "Events",
      "Careers",
      "Client login",
      "Privacy policy",
      "Blog",
    ],
    year: 2026,
  },
} as const;

export type Client = typeof client;
export type SessionType = (typeof client.sessionTypes)[number]["type"];
