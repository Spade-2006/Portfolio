export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  tags: string[];
  featured?: boolean;
  category: string;
  links?: {
    github?: string;
    live?: string;
  };
  accentColor: "amber" | "ember";
  badgeText: string;
}

export const PROJECTS_DATA: Project[] = [
  {
    id: "algoverse",
    title: "AlgoVerse",
    tagline: "Interactive DSA learning and algorithm visualization platform",
    description:
      "A platform engineered to make complex data structures and algorithmic concepts intuitive through step-by-step visual execution and interactive state tracking.",
    tags: ["React", "TypeScript", "Algorithms", "Data Structures", "Tailwind CSS"],
    featured: true,
    category: "01 // FEATURED PLATFORM",
    badgeText: "Interactive Learning",
    accentColor: "amber",
  },
  {
    id: "disciplined-af",
    title: "Disciplined AF",
    tagline: "Fitness & physique tracking platform with interactive 3D experiences",
    description:
      "A fitness tracking application combining consistency tracking, workout data, and interactive 3D visuals to create an engaging personal progression experience.",
    tags: ["Next.js", "Three.js / 3D", "TypeScript", "Web Tech"],
    featured: false,
    category: "02 // 3D & WELLNESS",
    badgeText: "3D Experience",
    accentColor: "ember",
  },
  {
    id: "af-motion",
    title: "AF Motion",
    tagline: "JavaScript animation and frontend effects library",
    description:
      "A focused JavaScript animation and UI effects library designed for lightweight, composable micro-interactions and smooth choreography on the web.",
    tags: ["JavaScript", "Animation", "UI Engineering", "Performance"],
    featured: false,
    category: "03 // FRONTEND TOOLING",
    badgeText: "Animation Library",
    accentColor: "amber",
  },
  {
    id: "solosaathi-circle",
    title: "SoloSaathi Circle",
    tagline: "Navratri social matchmaking and waitlist platform",
    description:
      "A community matchmaking and early-access waitlist platform developed for the Navratri festival, connecting solo attendees and building social circles.",
    tags: ["Full-Stack Web", "Form Handling", "Community", "UI / UX"],
    featured: false,
    category: "04 // SOCIAL & COMMUNITY",
    badgeText: "Social Platform",
    accentColor: "ember",
  },
];

