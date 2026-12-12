export const site = {
  name: "Satyansh Acharya",
  katakana: "サティヤンシュ・アーチャーリヤ",
  role: "Software Engineer — Backend & Systems",
  description:
    "Satyansh Acharya — CSE student at Lovely Professional University, building backend systems, data-structure-heavy tools and the occasional thing that moves.",
  email: "satyanshacharya8894958062@gmail.com",
  github: "https://github.com/Spade-2006",
  url: "https://satyanshacharya.com",
};

export type Chapter = {
  numeral: string;
  label: string;
  title: string;
  body?: string;
  groups?: { name: string; items: string[] }[];
  entries?: { when?: string; title: string; where: string; points: string[] }[];
};

export const chapters: Chapter[] = [
  {
    numeral: "一",
    label: "About",
    title: "I like knowing what happens under the hood.",
    body:
      "I'm a Computer Science undergrad at Lovely Professional University. Most of my time goes into backend work and CS fundamentals — graphs, APIs, databases — and into turning ideas into things people can actually click on.",
  },
  {
    numeral: "二",
    label: "Skills",
    title: "Tools I reach for.",
    groups: [
      { name: "Languages", items: ["C++", "TypeScript", "JavaScript", "SQL", "Python"] },
      { name: "Backend", items: ["Node.js", "Express", "REST APIs", "Next.js Route Handlers"] },
      { name: "Data", items: ["PostgreSQL", "SQLite", "Schema design"] },
      { name: "Frontend", items: ["React", "Next.js", "Three.js", "Tailwind"] },
      { name: "Fundamentals", items: ["DSA", "OOP", "DBMS", "Operating Systems", "Networks"] },
    ],
  },
  {
    numeral: "三",
    label: "Experience",
    title: "Where I've shipped.",
    entries: [
      {
        title: "SDE Intern",
        where: "Kritz Vyonera AI Studio — SoloSaathi Circle",
        points: [
          "Built frontend pieces for a community matchmaking and waitlist platform.",
          "Designed and researched an event-discovery pipeline for the product.",
        ],
      },
    ],
  },
  {
    numeral: "四",
    label: "Education",
    title: "Where I'm learning.",
    entries: [
      {
        title: "B.Tech, Computer Science & Engineering",
        where: "Lovely Professional University",
        points: ["Coursework: Data Structures & Algorithms, OOP, DBMS, Operating Systems, Computer Networks."],
      },
    ],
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
};

export const projects: Project[] = [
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
    id: "algoverse",
    title: "AlgoVerse",
    kanji: "道",
    pattern: "ichimatsu",
    tagline: "Learn DSA by playing through it",
    description:
      "An RPG-style game where data-structure and algorithm patterns become quests and puzzles you solve by moving through the world.",
    tags: ["React", "Phaser", "Node.js", "Express"],
    repo: "https://github.com/Spade-2006/Algoverse",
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
    id: "disciplined-af",
    title: "Disciplined AF",
    kanji: "律",
    pattern: "yagasuri",
    tagline: "Fitness tracking with a 3D physique view",
    description:
      "A workout and consistency tracker that pairs your training data with an interactive 3D physique simulation.",
    tags: ["Node.js", "React", "Three.js"],
    repo: "https://github.com/Spade-2006/Disciplined-AF",
  },
  {
    id: "af-motion",
    title: "AF Motion",
    kanji: "動",
    pattern: "seigaiha",
    tagline: "An animation engine, published on npm",
    description:
      "Auto Flow Motion — a framework-independent JavaScript and TypeScript animation toolkit with optional React bindings.",
    tags: ["TypeScript", "npm package", "Animation"],
    repo: "https://github.com/Spade-2006/af-motion",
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
