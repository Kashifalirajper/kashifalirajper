// Facts on this page come from public/resume.pdf, wraplet.app and the public GitHub repos.
// See docs/CONTENT-SOURCES.md before changing a claim.
export const profile = {
  name: "Kashif Ali Rajper",
  url: "https://kashifalirajper.vercel.app",
  roles: ["Technical Lead at Elevatech Solutions", "Founder of Wraplet", "Full Stack & AI Engineer"],
  location: "Karachi, Pakistan. Open to remote.",
  email: "kashifrajperali@gmail.com",
  linkedin: "https://www.linkedin.com/in/kashifalirajper/",
  github: "https://github.com/Kashifalirajper",
  wraplet: "https://wraplet.app/",
  wrapletEmail: "info@wraplet.app",
  resume: "/resume.pdf",
  summary:
    "Senior full stack and AI engineer with 5+ years in React, Next.js and Node.js. I take web, mobile and AI products from the first architecture decision to App Store and Google Play release. Technical Lead at Elevatech Solutions, and founder of Wraplet, a product studio that ships its own games, apps and web tools.",
} as const;

export type SkillGroup = { id: string; name: string; items: string[]; proof: string };

export const skills: SkillGroup[] = [
  {
    id: "monitor", name: "Frontend",
    items: ["React", "Next.js", "TypeScript", "JavaScript", "Vue.js", "Nuxt.js", "Redux", "Zustand", "React Query", "Tailwind CSS", "Material UI", "shadcn/ui"],
    proof: "99th percentile for React on TestGorilla, June 2026.",
  },
  {
    id: "phones", name: "Mobile",
    items: ["React Native", "Expo", "iOS", "Android", "App Store publishing", "Google Play publishing"],
    proof: "Florida Home Insurance Calculator is live on both the App Store and Google Play.",
  },
  {
    id: "server", name: "Backend & data",
    items: ["Node.js", "Express", "REST APIs", "Firestore", "Cloud Functions", "Firebase Auth", "Cloudflare Workers", "MongoDB", "MySQL", "SQLite", "Puppeteer"],
    proof: "OpenPocket POS keeps a whole shop in SQLite on the phone and syncs through a Cloudflare Worker.",
  },
  {
    id: "diagram", name: "Architecture & delivery",
    items: ["Multi-tenant SaaS", "Role-based access control", "CI/CD", "GitHub Actions", "Docker", "Vercel", "Git", "Agile / Scrum", "Jira", "Figma"],
    proof: "SayEagle: separate role-based portals for managers, admins, tenants and vendors on one backend.",
  },
  {
    id: "robot", name: "AI engineering",
    items: ["OpenAI API", "Google Gemini API", "LLM chatbots", "Voice agents", "AI agents", "MCP & tool calling", "Prompt design", "LLM output evaluation", "Claude & Claude Code"],
    proof: "Evaluated model-written React, Vue and Node.js code at Mercor.",
  },
];

export const certifications = [
  { by: "Anthropic (Claude Academy)", when: "Dec 2026", items: ["Claude 101", "Claude Code 101", "Claude Code in Action"] },
  { by: "Mercor", when: "Oct 2026", items: ["Introduction to Agents", "Mastering Model Mechanics"] },
  { by: "TestGorilla", when: "Jun 2026", items: ["React, 99th percentile", "Problem Solving, 99th percentile"] },
  { by: "HackerRank", when: "Oct 2024", items: ["Frontend Developer (React)"], href: "https://www.hackerrank.com/certificates/c9e3c15092b3" },
  { by: "HackerRank", when: "Jun 2023", items: ["JavaScript (Intermediate)"], href: "https://www.hackerrank.com/certificates/c4cbdd47a3c2" },
];

export const education = { degree: "BS Computer Science", school: "Sindh Madressatul Islam University, Karachi", when: "Sep 2017 – Aug 2021" };
export const languages = ["English", "Urdu"];

export const hq = {
  story: "Wraplet is the product studio I founded in January 2025. It builds apps, websites, games and AI products for clients, and ships its own. I handle product, architecture, development, store releases and growth.",
  belief: "Building is half the job. The other half is the store.",
};
