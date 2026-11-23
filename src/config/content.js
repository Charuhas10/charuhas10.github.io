/**
 * All portfolio copy and data in one place. The windows render it and the terminal prints it,
 * so a change here shows up everywhere.
 */

export const ABOUT = [
  "Hi, I'm Charuhas. I'm a software developer at Myntra, where I mostly write React Native and Go.",
  "I like the stubborn problems, the ones that take a few wrong turns before they finally work. Some of what I've built is used by millions of people in the Myntra app. Some of it started as a 2am side project. Either way, I want it to be fast and nice to use.",
  "Away from the keyboard, I'm usually on a tennis court, reading, playing games, or a few films into a movie marathon.",
];

export const PROJECTS = [
  {
    title: "LLM-NET",
    description: "A directory of 100+ large language models from different companies and developers.",
    bullets: [
      "Search, filters and categories to find a model quickly",
      "Light and dark themes that remember your choice",
      "A page for each model with its benchmarks and details",
    ],
    tech: ["Next.js", "MongoDB", "Vercel"],
    live: "https://llm-net.vercel.app/",
    github: null,
  },
  {
    title: "MOODMAP",
    description: "A daily mood journal that picks up on patterns in how you feel.",
    bullets: [
      "Uses the OpenAI API to write a short summary of each day's entries",
      "Charts your mood over time so you can see how it changes",
      "Sign-in through Supabase, so everyone only sees their own journal",
    ],
    tech: ["Next.js", "Supabase", "OpenAI API"],
    live: null,
    github: "https://github.com/Charuhas10/MoodMap",
  },
  {
    title: "PLOTFORGE",
    description: "Give it a rough idea and it writes a movie plot and makes a poster to go with it.",
    bullets: [
      "A React front end sends your idea to a Flask back end that talks to OpenAI",
      "Creates a matching poster with DALL·E",
      "Two panels: type on the left, see the result on the right",
    ],
    tech: ["React", "Flask", "OpenAI API", "Python"],
    live: null,
    github: "https://github.com/Charuhas10/PlotForge",
  },
];

export const EXPERIENCE = [
  {
    company: "Myntra",
    role: "Software Development Engineer",
    period: "Aug 2024 – Present",
    location: "Bangalore, India",
    inTheNews: true,
    bullets: [
      "Built a React Native widget for the Myntra home page: an AI-generated slideshow of rooms where you can tap tagged items to jump straight to the products.",
      "It launched as Dream Room Inspirations, made with Google Cloud, and lets people shop home decor by room style.",
      "Redesigned the error page so each kind of error gets its own clear message.",
    ],
  },
  {
    company: "Mercedes-Benz R&D India",
    role: "Software Development Engineer Intern",
    period: "Jun 2024 – Jul 2024",
    location: "Pune, India",
    inTheNews: false,
    bullets: [
      "Improved an internal training tool that explains the features being built at MBRDI.",
      "Built a car simulator with a second-person view to make that training more hands-on.",
    ],
  },
  {
    company: "SmartBridge",
    role: "SDE Intern, Full Stack",
    period: "Jan 2024 – May 2024",
    location: "Hyderabad, India",
    inTheNews: false,
    bullets: [
      "Worked on Skill Treasury, an online learning platform.",
      "Built the profile and login pages from scratch, including form validation.",
    ],
  },
  {
    company: "RCTS Lab, IIIT Hyderabad",
    role: "Full Stack Developer Intern",
    period: "May 2023 – Jul 2023",
    location: "Telangana, India",
    inTheNews: false,
    bullets: [
      "Worked on SELSCA in a team of five at the Raj Reddy Center for Technology and Society, under Dr. Arjun Rajasekar.",
      "Built the syllabus screens and connected them to the back end, which cut data loading time by 30%.",
    ],
  },
];

export const PRESS = [
  {
    publication: "The Hindu",
    headline:
      "Google Cloud and Myntra create AI-powered Dream Room Inspirations experience for home decor shopping",
    url: "https://www.thehindu.com/sci-tech/technology/google-cloud-and-myntra-create-ai-powered-dream-room-inspirations-experience-for-home-decor-shopping/article69620450.ece",
  },
  {
    publication: "Business Standard",
    headline: "Myntra, Google Cloud's AI home decor feature: Dream Room Inspirations",
    url: "https://www.business-standard.com/companies/start-ups/myntra-google-cloud-ai-home-decor-dream-room-inspirations-125052601155_1.html",
  },
  {
    publication: "LinkedIn",
    headline: "Myntra taps Google Cloud's AI to elevate home decor shopping experience",
    url: "https://www.linkedin.com/posts/lakshminarayan-swaminathan-b294a114_myntra-taps-google-clouds-ai-to-elevate-activity-7333680454107119616-0qd4",
  },
];

/** `svg: "go"` uses the inline Go logo (no PNG available). */
export const SKILLS = [
  {
    label: "Languages",
    items: [
      { name: "C++", icon: "/icons/c++.png" },
      { name: "C", icon: "/icons/c.png" },
      { name: "Java", icon: "/icons/java.png" },
      { name: "JavaScript", icon: "/icons/js.png" },
      { name: "Go", svg: "go" },
    ],
  },
  {
    label: "Front end",
    items: [
      { name: "HTML", icon: "/icons/html.png" },
      { name: "CSS", icon: "/icons/css.png" },
      { name: "React", icon: "/icons/react.png" },
      { name: "Next.js", icon: "/icons/next.png" },
      { name: "Tailwind CSS", icon: "/icons/tailwind.png" },
    ],
  },
  {
    label: "Back end & databases",
    items: [
      { name: "Node.js", icon: "/icons/node.png" },
      { name: "MySQL", icon: "/icons/mysql.png" },
      { name: "MongoDB", icon: "/icons/mongo.png" },
      { name: "Prisma", icon: "/icons/prisma.png" },
    ],
  },
  {
    label: "Tools",
    items: [
      { name: "Git", icon: "/icons/git.png" },
      { name: "Postman", icon: "/icons/postman.png" },
    ],
  },
];

export const RESUME_HIGHLIGHTS = [
  "2+ years building web and mobile apps",
  "React Native, Go, Next.js, Node.js and MongoDB",
  "Software developer at Myntra. My work there was covered by The Hindu and Business Standard",
  "Comfortable with AI features, mobile widgets and internal tools",
];
