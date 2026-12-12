import type { Theme } from "@/types/theme";

export interface NavItem {
  label: string;
  href: string;
}

export interface SiteConfig {
  name: string;
  title: string;
  description: string;
  url: string;
  email: string;
  github: string;
  author: {
    name: string;
    role: string;
    bio: string;
  };
  defaultTheme: Theme;
  themeStorageKey: string;
  locale: string;
  navItems: NavItem[];
}

export const siteConfig: SiteConfig = {
  name: "Satyansh Acharya",
  title: "Satyansh Acharya — Portfolio",
  description:
    "Personal portfolio of Satyansh Acharya — Full-stack developer & software engineer crafting thoughtful digital experiences.",
  url: "https://satyanshacharya.com",
  email: "satyanshacharya8894958062@gmail.com",
  github: "https://github.com/Spade-2006",
  author: {
    name: "Satyansh Acharya",
    role: "Software Engineer / Full-Stack Developer",
    bio: "Passionate engineer building performant, modern, and high-impact web products.",
  },
  defaultTheme: "light",
  themeStorageKey: "portfolio_theme_preference",
  locale: "en_US",
  navItems: [
    { label: "About", href: "/#about" },
    { label: "Skills", href: "/#skills" },
    { label: "Projects", href: "/#projects" },
    { label: "Education", href: "/#education" },
    { label: "Contact", href: "/#contact" },
  ],
};

export default siteConfig;
