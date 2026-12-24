export type Milestone = {
  id: string; year: string; when: string; role: string; org: string; place: string; href?: string;
  summary: string; did: string[]; stack: string[];
};

/** Oldest first: the order the rickshaw drives past them. */
export const career: Milestone[] = [
  {
    id: "alphatron", year: "2020", when: "Dec 2020 – Mar 2021", role: "Frontend Web Developer (Internship)", org: "Alphatron Technologies", place: "Karachi, Pakistan",
    summary: "Where it started: an internship, while finishing a computer science degree.",
    did: ["First professional role, in frontend web development."], stack: ["Frontend web"],
  },
  {
    id: "futurealiti", year: "2021", when: "Apr 2021 – Dec 2022", role: "Full Stack Developer", org: "Futurealiti (Appsnation)", place: "Karachi, Pakistan", href: "https://appsnation.co/",
    summary: "From screens to systems: whole products, both sides of the API.",
    did: ["Built an internal task-management system and an employee-monitoring product, including client- and server-side architecture and database design.", "Contributed to frontend development for CNBC as part of a larger team.", "Named Employee of the Month, July 2022."],
    stack: ["React", "Redux", "REST APIs"],
  },
  {
    id: "sayeagle", year: "2023", when: "Jan 2023 – Nov 2023", role: "Full Stack Developer", org: "SayEagle", place: "Karachi, Pakistan", href: "https://sayeagle.web.app/",
    summary: "First time leading a product's design and delivery.",
    did: ["Led design and delivery of a property-management SaaS with role-based portals for managers, admins, tenants and vendors.", "Built the React frontend and a serverless Node.js backend on Firebase, with real-time data and secure sign-in for every portal.", "Mentored junior developers and worked with product managers and designers."],
    stack: ["React", "Node.js", "Firebase", "Firestore"],
  },
  {
    id: "sohomax", year: "2023", when: "Oct 2023 – Jan 2025", role: "Frontend Developer", org: "Sohomax (Forsit)", place: "South Korea, remote", // no link: the certificate on sohomax.co is broken, so browsers warn
    summary: "Remote, across time zones, pulling four marketplaces into one view.",
    did: ["Built the Vue.js and Nuxt.js frontend of Compass, an internal sales platform that brings together orders from Amazon, Qoo10, Walmart and Shopify.", "Built web-scraping services to collect product and market data from sites such as TikTok and Amazon."],
    stack: ["Vue.js", "Nuxt.js", "Node.js", "Puppeteer"],
  },
  {
    id: "wraplet", year: "2025", when: "Jan 2025 – Present", role: "Founder", org: "Wraplet", place: "Karachi, Pakistan (remote)", href: "https://wraplet.app/",
    summary: "Started a product studio, and became responsible for everything.",
    did: ["Founded a product studio that ships its own games, apps and web tools.", "Handle product, architecture, development, store releases and growth."],
    stack: ["React Native", "TypeScript", "Firebase", "SQLite", "Unity", "Cloudflare Workers"],
  },
  {
    id: "mercor", year: "2025", when: "Mar 2025 – Jun 2025", role: "Web Development & Design Expert", org: "Mercor Intelligence", place: "Remote contract", href: "https://mercor.com/",
    summary: "LLM training and evaluation: learning where models are confidently wrong.",
    did: ["Evaluated model-generated React, Vue, Next.js, Node.js and TypeScript code for correctness, quality and fit with real project requirements.", "Designed prompts and evaluation pipelines to measure and improve code-generation quality.", "Wrote reference implementations and documentation for model training and validation, working with AI researchers."],
    stack: ["LLM evaluation", "Prompt design", "React", "Vue", "TypeScript"],
  },
  {
    id: "teamlead", year: "2025", when: "Jul 2025 – Aug 2026", role: "Software Development Team Lead", org: "Elevatech Solutions", place: "Karachi, Pakistan", href: "https://elevatechsol.com/",
    summary: "Building the AI features, and the team that ships them.",
    did: ["Designed and built AI chatbots and voice agents with OpenAI and Gemini, including speech-to-text, text-to-speech, prompt design and conversation context.", "Built multi-tenant SaaS applications, dashboards and REST APIs.", "Led a team of developers through sprint planning, code reviews and mentoring."],
    stack: ["React", "Next.js", "Node.js", "MongoDB", "Firebase", "OpenAI", "Gemini"],
  },
  {
    id: "techlead", year: "2026", when: "Aug 2026 – Present", role: "Technical Lead", org: "Elevatech Solutions", place: "Karachi, Pakistan", href: "https://elevatechsol.com/",
    summary: "Promoted from Team Lead. Fewer keystrokes, bigger decisions.",
    did: ["Lead and mentor developers across web, mobile, backend and AI projects through code reviews, technical guidance and task planning, and support technical hiring and onboarding.", "Drive architecture decisions and oversee AI agents, chatbots and voice agents built on the OpenAI and Gemini APIs.", "Work with product, QA, design and management teams to estimate, plan and deliver projects.", "Manage App Store and Google Play releases, CI/CD pipelines and production deployments."],
    stack: ["Architecture", "Code review", "CI/CD", "OpenAI", "Gemini"],
  },
];
