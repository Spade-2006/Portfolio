export const site = {
  name: "Satyansh Acharya",
  katakana: "サティヤンシュ・アーチャーリヤ",
  role: "Software Engineer — Backend & Systems",
  description:
    "Satyansh Acharya — CSE undergrad at Lovely Professional University (CGPA 9.16) from Palampur, Himachal. Backend systems, DSA (800+ LeetCode problems) and things that move.",
  email: "acharyasatyansh@gmail.com",
  github: "https://github.com/Spade-2006",
  linkedin: "https://www.linkedin.com/in/satyansh-acharya/",
  resume: "/Satyansh_Acharya_CV.pdf",
  location: "Palampur, Himachal · studying in Phagwara, Punjab",
};

export type Social = { label: string; href: string; handle: string; download?: boolean };

/** Contact links, shown in this order in the Contact section. */
export const socials: Social[] = [
  { label: "Email", href: `mailto:${site.email}`, handle: site.email },
  { label: "LinkedIn", href: site.linkedin, handle: "satyansh-acharya" },
  { label: "GitHub", href: site.github, handle: "Spade-2006" },
  { label: "Instagram", href: "https://www.instagram.com/__satyanshh/", handle: "__satyanshh" },
  { label: "LeetCode", href: "https://leetcode.com/u/spadeX014/", handle: "spadeX014" },
  { label: "Codeforces", href: "https://codeforces.com/profile/SpadeXX014", handle: "SpadeXX014" },
  { label: "GFG", href: "https://www.geeksforgeeks.org/profile/spadex014", handle: "spadex014" },
  { label: "Résumé", href: site.resume, handle: "Download PDF", download: true },
];

/** The "Who am I" section. Words wrapped in *asterisks* are highlighted. */
export const about = {
  title: "I like knowing what happens *under the hood*.",
  statement:
    "I'm Satyansh — from *Palampur* in the hills of Himachal, now a *Computer Science* undergrad at *Lovely Professional University*. I spend my time on *backend* systems and CS fundamentals — *800+ LeetCode problems* and counting — and on turning ideas into things people can actually *click on*. Off screen I host events, write, and sketch.",
  facts: [
    { kanji: "名", label: "Name", value: "Satyansh Acharya" },
    { kanji: "郷", label: "From", value: "Palampur, Himachal Pradesh" },
    { kanji: "学", label: "Studying", value: "B.Tech CSE · LPU, Punjab · CGPA 9.16" },
    { kanji: "職", label: "Last role", value: "SDE Intern · Kritz Vyonera AI Studio" },
    { kanji: "今", label: "Now", value: "Open to internships & new-grad roles" },
  ],
  /** Counters. `decimals` for non-integers, `suffix` appended. */
  stats: [
    { n: 800, suffix: "+", label: "LeetCode problems solved" },
    { n: 1773, label: "peak LeetCode contest rating" },
    { n: 9.16, decimals: 2, label: "CGPA at LPU" },
    { n: 3468, label: "tests behind AF Motion" },
  ],
};

export type Entry = {
  when: string;
  title: string;
  where: string;
  place?: string;
  /** A highlighted figure, e.g. a grade. */
  badge?: string;
  points: string[];
  stamp?: string;
};

export type Chapter = {
  numeral: string;
  /** Large outlined kanji drifting behind the chapter. */
  kanji: string;
  label: string;
  title: string;
  body?: string;
  groups?: { name: string; items: string[] }[];
  entries?: Entry[];
  /** Small tags under the entries (certificates). */
  extras?: { name: string; items: string[] };
};

export const chapters: Chapter[] = [
  {
    numeral: "二",
    kanji: "技",
    label: "Skills",
    title: "Tools I reach for.",
    groups: [
      { name: "Languages", items: ["C++", "JavaScript", "TypeScript", "Java"] },
      { name: "Backend", items: ["Node.js", "Express", "REST APIs", "JWT & OAuth", "MCP"] },
      { name: "Data", items: ["PostgreSQL", "MongoDB", "Mongoose", "Cloudflare R2"] },
      { name: "Frontend", items: ["React", "Next.js", "Vite", "Three.js", "Phaser"] },
      { name: "Tooling", items: ["Git & GitHub", "Linux", "Vitest"] },
      { name: "Core CS", items: ["DSA", "OOP", "DBMS", "Operating Systems", "Computer Networks"] },
    ],
  },
  {
    numeral: "三",
    kanji: "経",
    label: "Experience",
    title: "Where I've shipped.",
    entries: [
      {
        when: "Sep – Nov 2026",
        title: "SDE Intern",
        where: "Kritz Vyonera AI Studio",
        stamp: "職",
        points: [
          "Built the Privacy Policy and Festive Guide pages in React, including a 15-outfit Navratri gallery.",
          "Wired the new pages into the navbar, footer and mobile bottom navigation with React Router.",
          "Researched an event-discovery pipeline and prototyped it on mock data — 76% of events passed.",
        ],
      },
      {
        when: "2025 – now",
        title: "Event Manager & Anchor",
        where: "Inferno · DSO, LPU",
        stamp: "司",
        points: ["Managing and hosting events for the student organisation — on stage and behind it."],
      },
    ],
  },
  {
    numeral: "四",
    kanji: "学",
    label: "Education",
    title: "Where I'm learning.",
    entries: [
      {
        when: "2024 – now",
        title: "B.Tech, Computer Science & Engineering",
        where: "Lovely Professional University",
        place: "Phagwara, Punjab",
        badge: "CGPA 9.16",
        stamp: "学",
        points: ["DSA, OOP, DBMS, Operating Systems and Computer Networks."],
      },
      {
        when: "2023 – 2024",
        title: "Intermediate (Class XII)",
        where: "Mount Carmel School",
        place: "Palampur, Himachal Pradesh",
        badge: "90.6%",
        points: [],
      },
      {
        when: "2021 – 2022",
        title: "Matriculation (Class X)",
        where: "Mount Carmel School",
        place: "Palampur, Himachal Pradesh",
        badge: "88.6%",
        points: [],
      },
    ],
    extras: {
      name: "Certificates",
      items: ["Cloud Computing · NPTEL", "Competitive Programming · Coding Spoon", "MERN Full Stack · 30 Days Coding", "SQL · HackerRank"],
    },
  },
];

export type Project = {
  id: string;
  title: string;
  kanji: string;
  pattern: "seigaiha" | "asanoha" | "ichimatsu" | "kikko" | "same" | "yagasuri";
  tagline: string;
  description: string;
  tags: string[];
  repo: string;
  /** Deployed URL — shows a "Live demo" button when set. */
  demo?: string;
};

export const projects: Project[] = [
  {
    id: "af-motion",
    title: "AF Motion",
    kanji: "動",
    pattern: "seigaiha",
    tagline: "An MCP-oriented animation library for React",
    description:
      "Auto-Flow Motion — a TypeScript animation library that exposes an MCP server with 20 tools so AI agents can drive it. Split entry points make the core import 80% lighter, a 6-command CLI handles setup and diagnostics, and 3,468 Vitest tests back it.",
    tags: ["TypeScript", "React", "MCP", "Vitest"],
    repo: "https://github.com/Spade-2006/af-motion",
  },
  {
    id: "algoverse",
    title: "AlgoVerse",
    kanji: "道",
    pattern: "ichimatsu",
    tagline: "A story-driven RPG for learning DSA",
    description:
      "Players learn DSA patterns by solving movement-based puzzles. Attempt limits are tuned to the optimal approach (73% fewer tries than brute force), and Phaser scenes talk to React menus through a shared event bus with versioned saves.",
    tags: ["React", "Phaser", "JavaScript", "Vite"],
    repo: "https://github.com/Spade-2006/Algoverse",
  },
  {
    id: "disciplined-af",
    title: "Disciplined AF",
    kanji: "律",
    pattern: "yagasuri",
    tagline: "Fitness tracking with a 3D physique viewer",
    description:
      "Workouts, nutrition and goals with an interactive 3D physique. 8 Express route modules and 6 Mongoose schemas behind JWT, OAuth and rate limiting; uploads go straight to Cloudflare R2; lazy loading cut the initial JS by 41%.",
    tags: ["React", "Express", "MongoDB", "Three.js"],
    repo: "https://github.com/Spade-2006/Disciplined-AF",
  },
  {
    id: "portfolio",
    title: "This Portfolio",
    kanji: "季",
    pattern: "kikko",
    tagline: "The site you're on — spring to autumn in one scroll",
    description:
      "Next.js 16 and raw Three.js with hand-written GLSL: a liquid-mask portrait with a robot x-ray underneath, a particle dissolve, a torii flyover and this cylinder carousel. A canvas leaf system changes season as you scroll, and weak devices get a lighter version automatically.",
    tags: ["Next.js", "Three.js", "GLSL", "TypeScript"],
    repo: "https://github.com/Spade-2006/Portfolio",
  },
  {
    id: "social-networks",
    title: "Social Networks",
    kanji: "網",
    pattern: "asanoha",
    tagline: "A social graph you can query from the terminal",
    description:
      "A C++17 CLI simulator that models users as vertices and friendships as edges, then runs graph algorithms over it: BFS connection paths, mutual friends, ranked friend suggestions and community detection.",
    tags: ["C++17", "Graphs", "BFS / DFS", "CLI"],
    repo: "https://github.com/Spade-2006/Social-Networks",
  },
  {
    id: "justiq",
    title: "JUSTIQ AI",
    kanji: "法",
    pattern: "kikko",
    tagline: "Judgment summaries for district courts",
    description:
      "A legal case-management platform: upload long court orders, pull out the facts and reasoning, and track hearings — with a separate React frontend and Next.js backend.",
    tags: ["Next.js API", "React", "Vite", "AI"],
    repo: "https://github.com/Spade-2006/JUSTIQ-AI",
  },
  {
    id: "hillflow",
    title: "HillFlow AI",
    kanji: "流",
    pattern: "same",
    tagline: "Traffic decision support for hill cities",
    description:
      "Uses map data and AI to understand congestion in hill towns and suggest adaptive traffic interventions.",
    tags: ["Python", "React", "TypeScript", "Maps"],
    repo: "https://github.com/Spade-2006/HillFlow-AI",
  },
];

/** "Off the clock" — life outside tech, hung as ema (shrine prayer plaques). */
export const beyond: { kanji: string; title: string; line: string }[] = [
  { kanji: "読", title: "Reading", line: "Pages away from the screen — the slow kind of input." },
  { kanji: "書", title: "Writing", line: "Putting thoughts into sentences until they make sense." },
  { kanji: "詩", title: "Poetry", line: "For the things that don't fit in prose." },
  { kanji: "鍛", title: "Gym", line: "Lifting and staying consistent — the reason Disciplined AF exists." },
  { kanji: "競", title: "Sports", line: "Getting out, playing hard, losing gracefully (mostly)." },
  { kanji: "描", title: "Sketching", line: "Pencil, paper and whatever catches my eye." },
  { kanji: "遊", title: "Games", line: "Playing them — and building one to teach DSA with AlgoVerse." },
  { kanji: "音", title: "Music", line: "Always something playing in the background." },
];
