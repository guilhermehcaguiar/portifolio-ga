import type { Dictionary } from "./dictionary";

export const en: Dictionary = {
  nav: {
    projects: "Projects",
    case: "Case study",
    about: "About",
    stack: "Stack",
    contact: "Contact",
    label: "Main navigation",
    open: "Open navigation menu",
    close: "Close navigation menu",
    language: "Select language",
    resume: "Résumé PDF",
    search: "Search",
    searchSite: "Search the site",
    theme: "Toggle light or dark theme",
    sections: "Page sections",
  },
  skip: "Skip to content",
  newTab: " (opens in a new tab)",
  hero: {
    kicker: "Full-stack developer",
    course: "Computer Science · 4th semester",
    description:
      "I build systems meant for real use, from the database to the interface. Some of them are already up and running.",
    projects: "View projects",
    contact: "Get in touch",
    stageLabel:
      "3D illustration of three stacked layers: database, API and interface",
    dragHint: "Drag to rotate",
    sqlTable: "projects",
    layers: ["Database", "API", "Interface"],
    facts: {
      live: "In use",
      online: "Live",
      projects: "Projects",
      count: "{n} in the index",
    },
  },
  projects: {
    title: ["Project", "index"],
    filterLabel: "Filter by",
    filterAll: "All",
    total: "{n} projects",
    filtered: "{n} of {total} projects use {tech}",
    kinds: {
      public: "Public",
      internal: "Internal",
      academic: "Academic",
      personal: "Personal",
    },
    website: "Visit website",
    repository: "View code",
    detail: {
      context: "Context",
      contribution: "Contribution",
      result: "Result",
      close: "Close",
      github: "View on GitHub",
      site: "View site",
    },
  },
  case: {
    lead: "A football jersey e-commerce site. I planned, built and shipped it on my own, from organizing the pages to deploying on Vercel.",
    steps: {
      home: {
        title: "Home",
        text: "Its own brand identity and direct access to the collections.",
      },
      catalog: {
        title: "Catalog",
        text: "Browsing by collection and league, with product pages.",
      },
      cart: {
        title: "Cart",
        text: "Size selection and order checkout through WhatsApp.",
      },
    },
    website: "Visit website",
    repository: "View code",
  },
  about: {
    pull: [
      "I start with the problem.",
      "Then I pick the technology that solves it.",
    ],
    focus: "What I’m focusing on",
  },
  stack: { title: ["What I use", "day to day"] },
  beyond: { label: "Beyond the code", title: ["Outside", "working hours"] },
  contact: {
    title: ["Let’s", "talk?"],
    copyHint: "click to copy",
    copied: "Email copied",
    openMail: "Open in your email app",
    resume: "Download résumé",
  },
  palette: {
    label: "Quick search",
    placeholder: "Where do you want to go?",
    goTo: "Go to",
    actions: "Actions",
    projects: "Projects",
    copyEmail: "Copy email",
    openGithub: "Open GitHub",
    openLinkedin: "Open LinkedIn",
    toggleTheme: "Toggle light or dark theme",
    switchLanguage: "Ver em português",
    empty: "Nothing found",
    hintMove: "↑↓ move",
    hintOpen: "↵ open",
    hintClose: "esc close",
  },
  footer: {
    hint: "Press / anywhere to search",
    top: "Back to top",
  },
  seo: {
    title: "Guilherme Aguiar | Software Developer",
    description:
      "Guilherme Aguiar’s software development portfolio: projects, studies in front-end development, Java and Python, and interests in Machine Learning, cybersecurity and automation.",
  },
};
