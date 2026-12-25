// ABOUTME: Single source of truth for site profile, experience, projects, media, and static pages.
// ABOUTME: Kept free of Vite asset imports so both React components and Node build scripts can import it.

export const SITE_URL = "https://www.samratjha.com";
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOCIAL_IMAGE = `${SITE_URL}/personalLogo.png`;
export const CONTENT_SIGNAL = "ai-train=yes, search=yes, ai-input=yes";

export function buildDiscoveryLinkHeader(markdownHref, { includeFeeds = true } = {}) {
  const links = ['</llms.txt>; rel="describedby"; type="text/markdown"'];
  if (markdownHref) {
    links.push(`<${markdownHref}>; rel="alternate"; type="text/markdown"`);
  }
  links.push('</sitemap.xml>; rel="sitemap"; type="application/xml"');
  if (includeFeeds) {
    links.push('</rss.xml>; rel="alternate"; type="application/rss+xml"');
    links.push('</feed.json>; rel="alternate"; type="application/feed+json"');
  }
  return links.join(", ");
}

export const BLOG_META = {
  title: "Blog | Samrat Jha",
  feedTitle: "Samrat Jha | Blog",
  url: `${SITE_URL}/blog/`,
  description:
    "Technical blog posts on AI, infrastructure, web development, and software engineering by Samrat Jha.",
};

export const PROFILE = {
  name: "Samrat Jha",
  siteName: "Samrat Jha Portfolio",
  title: "Samrat Jha | AI Engineer & Infrastructure Architect",
  jobTitle: "Senior AI Engineer",
  tagline: "I help teams build AI systems that work beyond the demo.",
  bio: [
    "I am a Senior AI Engineer at NVIDIA. I build the systems that make AI practical across the company: fast, economical, and dependable at scale.",
    "Before NVIDIA, I spent four years at AWS Outposts building hybrid cloud infrastructure for low-latency, mission-critical workloads. I designed globally deployed distributed systems where reliability, privacy, and operational discipline were essential. I now apply that foundation to model routers, evaluation platforms, ambient agents, and software factories.",
  ],
  employer: {
    name: "NVIDIA",
    url: "https://www.nvidia.com/",
    sameAs: "https://en.wikipedia.org/wiki/Nvidia",
  },
  summary:
    "Senior AI Engineer at NVIDIA with 7+ years architecting large-scale distributed systems at AWS, NVIDIA, and Appian. Builds long-horizon AI agents, cloud infrastructure, and developer tools, and advises businesses on practical AI automation.",
  description:
    "AI engineer at NVIDIA, 7+ years architecting large-scale distributed systems at AWS. Portfolio, technical blog, and infrastructure projects.",
  ogDescription:
    "AI engineer at NVIDIA, backed by 7+ years architecting large-scale distributed systems at AWS. Explore my portfolio and technical blog.",
  twitterDescription:
    "AI engineer at NVIDIA, backed by 7+ years architecting large-scale systems at AWS. Portfolio & technical blog.",
  keywords: [
    "Samrat Jha",
    "AI Engineer",
    "AWS",
    "Generative AI",
    "Machine Learning",
    "Infrastructure Architect",
    "Distributed Systems",
    "Cloud Architecture",
    "Large-Scale Systems",
    "Portfolio",
  ],
  email: "contact@samratjha.com",
  github: "https://github.com/samratjha96",
  linkedin: "https://www.linkedin.com/in/samratjha96/",
  bookingUrl: "https://cal.com/samrat-jha-akdwhz",
  sameAs: ["https://github.com/samratjha96", "https://www.linkedin.com/in/samratjha96/"],
  knowsAbout: [
    "Artificial Intelligence",
    "AI Agents",
    "Generative AI",
    "Machine Learning",
    "Distributed Systems",
    "Cloud Architecture",
    "AWS",
    "NVIDIA",
    "Large-Scale Infrastructure",
    "Python",
    "Rust",
    "Golang",
    "TypeScript",
    "CUDA",
  ],
  image: SOCIAL_IMAGE,
  imageWidth: 512,
  imageHeight: 512,
};

export const navLinks = [
  { id: "about", title: "About" },
  { id: "work", title: "Work" },
  { id: "media", title: "Media" },
  { id: "contact", title: "Contact" },
  { id: "blog", title: "Blog", isExternal: true, path: "/blog/" },
  { id: "ai", title: "AI Consulting", isExternal: true, path: "/ai/", isFullPage: true },
];

export const serviceData = [
  { title: "AI Engineer", iconKey: "web" },
  { title: "Infrastructure Architect", iconKey: "backend" },
  { title: "Distributed Systems", iconKey: "mobile" },
  { title: "Content Creator", iconKey: "creator" },
];

export const technologyData = [
  { name: "Git", iconKey: "git" },
  { name: "AWS", iconKey: "cloud" },
  { name: "Docker", iconKey: "docker" },
  { name: "Kotlin", iconKey: "kotlin" },
  { name: "Java", iconKey: "java" },
  { name: "Rust", iconKey: "rust" },
  { name: "Golang", iconKey: "golang" },
  { name: "Python", iconKey: "python" },
  { name: "JavaScript", iconKey: "javascript" },
  { name: "TypeScript", iconKey: "typescript" },
  { name: "React JS", iconKey: "reactjs" },
  { name: "Tailwind CSS", iconKey: "tailwind" },
  { name: "Node JS", iconKey: "nodejs" },
  { name: "Three JS", iconKey: "threejs" },
];

export const experienceData = [
  {
    title: "Senior AI Engineer",
    company_name: "NVIDIA",
    iconKey: "nvidia",
    iconBg: "#FFFFFF",
    date: "December 2025 - Current",
    points: [
      "Building long-horizon agents and shipping them across the NVIDIA ecosystem",
      "Evaluating models and the harnesses that run them",
      "Researching personal superintelligence in enterprise environments",
    ],
  },
  {
    title: "Software Engineer @ AWS Region Expansion",
    company_name: "AWS",
    iconKey: "aws",
    iconBg: "#383E56",
    date: "September 2024 - December 2025",
    points: [
      "Built enterprise-grade ETL pipelines to ingest millions of multi-modal documents for RAG workloads",
      "Deployed multi-agent systems to production for planning region builds and forecasting cost/timelines",
      "Launched AI chatbots answering thousands of questions weekly with feedback loop systems for self-improvement",
    ],
  },
  {
    title: "Software Engineer @ AWS Outposts",
    company_name: "AWS",
    iconKey: "aws",
    iconBg: "#383E56",
    date: "March 2022 - September 2024",
    points: [
      "Built next generation of edge computing infrastructure to deliver the ultimate hybrid cloud experience",
      "Focused on building event driven, low latency distributed systems using AWS ECS, Lambda, DynamoDB, EventBridge, Kotlin, Typescript and Rust",
      "Led, designed and delivered numerous large features and projects spanning multiple teams and organizations",
    ],
  },
  {
    title: "Senior Software Engineer",
    company_name: "Appian",
    iconKey: "appian",
    iconBg: "#383E56",
    date: "March 2021 - Jan 2022",
    points: [
      "Led the integration with newly acquired company from Spain by being the first engineer to work directly in the Spain team",
      "Collaborated across Spain and USA teams to develop sustainable engineering practices to ensure long term success",
      "Implemented core features to make Robotic Process Automation (RPA) a native capability of the Appian platform",
      "Won company wide award for excellent technical innovation in delivering the first successful integration with an acquired company for Appian",
    ],
  },
  {
    title: "Software Engineer",
    company_name: "Appian",
    iconKey: "appian",
    iconBg: "#383E56",
    date: "Aug 2018 - March 2021",
    points: [
      "Developed and delivered a full stack integration with Twilio in Appian's Intelligent Contact Center platform allowing cloud native telephony capabilities",
      "Designed, implemented and presented a templatized end to end delivery pipeline of Appian applications to customers. Used to this day to ship thousands of applications on Appian",
      "Empowered a 100+ engineer organization to be self-sufficient with AWS by solely managing a fleet of AWS accounts for the organization",
      "Developed and shipped an open source project, Terraform provider for Twilio, to be used by Appian and external companies",
    ],
  },
  {
    title: "Software Engineer Intern",
    company_name: "Boeing",
    iconKey: "boeing",
    iconBg: "#E6DEDD",
    date: "June 2018 - August 2018",
    points: [
      "Part of the first cohort of software engineers for Boeing's Avionics department",
      "Developed high performance flight simulation engine based on real time flight data",
      "Won best hackathon project for building the first ever big data visualization platform for Boeing's internal test flights",
    ],
  },
];

export const videos = [
  {
    name: "Mock Interview Prep",
    description:
      "Mock Software Engineering interview for the interview prep site [InterviewPen](https://www.interviewpen.com). Watch to see how to navigate and succeed in a FAANG interview",
    tags: [
      { name: "react", color: "blue-text-gradient" },
      { name: "mongodb", color: "green-text-gradient" },
      { name: "tailwind", color: "pink-text-gradient" },
    ],
    embedId: "bmqZ5AhNr3g",
  },
  {
    name: "Podcast Interview",
    description:
      "Podcast appearance on [Back2BackSWE channel](https://www.youtube.com/@BackToBackSWE) (300K+ subscribers) where I give career guidance to software engineers about navigating the job hunt, how to interview and how to ultimately find the right fit",
    embedId: "y2y_ni8WLy0",
  },
  {
    name: "Commencement Speech",
    description:
      "Commencement speech for my college graduation where I talk about my childhood, my immigration to the US, my struggles and all my achievements since",
    embedId: "xxNa51UFGGI",
    startSeconds: 2627,
  },
];

export function getVideoUrl(video) {
  const base = `https://www.youtube.com/watch?v=${video.embedId}`;
  return video.startSeconds ? `${base}&t=${video.startSeconds}` : base;
}

export const projectData = [
  {
    name: "Terrabrief",
    description:
      "Agentic intelligence for the physical world. Ask about anything from census data to wildfires to flood risk. Built for agencies, militaries and real estate developers making data-driven decisions in the AI age.",
    imageKey: "terrabrief",
    demo_link: "https://terrabrief.vasukiworks.com",
  },
  {
    name: "Today's Tech",
    description:
      "Personal dashboard aggregating market data, GitHub trending repos, Hacker News, and tech news in a sleek terminal-inspired interface",
    imageKey: "dashboard",
    source_code_link: "https://github.com/samratjha96/today",
    demo_link: "https://today.bootloop.cc/",
  },
  {
    name: "NetWorth Tracker",
    description:
      "Personal finance application to track net worth. Built with React, TypeScript, Tailwind CSS and shadcn-ui",
    imageKey: "argos",
    source_code_link: "https://github.com/samratjha96/networth",
    demo_link: "https://argos.bootloop.cc/",
  },
  {
    name: "Situation Search",
    description:
      "Natural-language search over football match video. Type what you want to see and jump straight to the moment. Built for analysts.",
    imageKey: "situsearch",
    source_code_link: "https://github.com/samratjha96/situation-search",
    demo_link: "https://situsearch.bootloop.cc",
  },
  {
    name: "PatentAgility",
    description:
      "A tool that helps patent attorneys find supporting evidence for legal claims. Combines dense sentence embeddings, BM25, and cross-encoder reranking for search, transformer-based NLP to catch claim drafting defects, and auto-generates visual diagrams of how a claim's legal language breaks down.",
    imageKey: "patentagility",
    source_code_link:
      "https://github.com/samratjha96/NLP-Based-Patent-Specification-And-Claim-Analysis",
    demo_link: "https://patentagility.vasukiworks.com",
  },
  {
    name: "Wordduel",
    description:
      "A two-player word game for phones. Both players swipe words on the same 4x4 boards over three timed rounds, each on their own time, and the scorecard shows who won as soon as both finish. Runs on Cloudflare Workers with a Durable Object.",
    imageKey: "wordduel",
    source_code_link: "https://github.com/samratjha96/wordduel",
    demo_link: "https://wordduel.vasukiworks.com",
  },
  {
    name: "Bird Radio",
    description:
      "A retro-styled nature sound tuner that streams bird songs from around the world. Features real-time spectrogram visualization and region-based browsing",
    imageKey: "birdRadio",
    source_code_link: "https://github.com/samratjha96/BirdRadio",
    demo_link: "https://birdradio.vasukiworks.com",
  },
  {
    name: "Which Card",
    description:
      "Find the best credit card for every purchase. Search by merchant or category, compare rewards, and maximize your cashback with smart category disambiguation",
    imageKey: "whichCard",
    source_code_link: "https://github.com/samratjha96/which-card",
    demo_link: "https://whichcard.vasukiworks.com",
  },
  {
    name: "Space Selfie",
    description:
      "Discover when the ISS flew over your special moments. Built with TypeScript, Cloudflare Workers, Hono, and satellite.js for orbital calculations",
    imageKey: "spaceSelfie",
    source_code_link: "https://github.com/samratjha96/space-selfie",
    demo_link: "https://space-selfie.zasamrat.workers.dev",
  },
  {
    name: "SAAS Landing Page",
    description:
      "Sleek white label SAAS landing page. Complete with engaging copy, animations and eye-catching design. This landing page can be reskinned for any client or project",
    imageKey: "saasLandingPage",
    source_code_link: "https://github.com/samratjha96/sample-saas-landing-page",
    demo_link: "https://sample-saas-landing-page.vercel.app/",
  },
  {
    name: "Parallax Image Gallery",
    description:
      "Sleek parallax animation showing off a collection of photos. Add a subtle but highly creative touch to your blog without cluttering the content with pictures",
    imageKey: "parallaxPhotoGallery",
    source_code_link: "https://github.com/samratjha96/parallax-image-gallery",
    demo_link: "https://parallax-image-gallery-beta.vercel.app/",
  },
];

export const AI_CONSULTING = {
  path: "/ai/",
  title: "AI Consulting for Small & Mid-Size Businesses",
  headline: "The AI Clarity Sprint",
  summary:
    "4-week AI consulting engagement for small and mid-size businesses: workflow audit, first automation deployed in Week 1, tool blueprint, 90-day roadmap, and 30 days of Slack launch support. Guarantee: one automation live in your systems in Week 1 or you don't pay. No affiliate kickbacks.",
  bookingUrl: PROFILE.bookingUrl,
  weeks: [
    {
      week: "Week 1",
      title: "Audit + First Deploy",
      description:
        "2-hour deep dive into your operations, then deploy your first working automation before the week is out.",
    },
    {
      week: "Week 2",
      title: "Tool Blueprint",
      description:
        "Cut redundant subscriptions and get a personalized tool stack with honest cost analysis and no affiliate kickbacks.",
    },
    {
      week: "Week 3",
      title: "90-Day Roadmap",
      description:
        "Prioritized implementation plan ordering quick wins before larger transformations.",
    },
    {
      week: "Week 4+",
      title: "Launch Support",
      description: "Implementation kickoff plus 30 days of Slack support.",
    },
  ],
  guarantee:
    "By the end of Week 1, at least one working automation is deployed and running in your systems with accuracy checks built in, or you pay nothing.",
  faqs: [
    {
      question: "What is included in the AI Clarity Sprint?",
      answer:
        "The 4-week engagement covers a 2-hour operations audit and your first deployed automation in Week 1, a tool blueprint in Week 2, a prioritized 90-day implementation roadmap in Week 3, and implementation kickoff plus 30 days of Slack support in Week 4+.",
    },
    {
      question: "What is the Week 1 guarantee?",
      answer:
        "At least one working automation is deployed and running in your systems with accuracy checks built in by the end of Week 1, or you pay nothing.",
    },
    {
      question: "Do you take affiliate kickbacks for recommending AI tools?",
      answer:
        "No. Tool recommendations are independent and based on real cost analysis for your operations, with no affiliate kickbacks.",
    },
  ],
};

export const LEARN_WORKSHOPS = {
  path: "/learn/",
  title: "Learn AI Without the Hype",
  headline: "Free Hands-On AI Workshops (Arlington, VA)",
  summary:
    "Free in-person hands-on AI crash course in Arlington, VA for non-technical professionals and small business owners. No sponsored tools, no jargon, and nothing to sell.",
  location: "Arlington, VA",
  takeaways: [
    "Reclaim your time: leave with at least one manual task automated on your own device during the session.",
    "The full picture: map practical AI tools beyond ChatGPT for writing, organizing, researching, and scheduling.",
    "Confidence to move forward: leave with concrete examples you can share with your team or manager.",
  ],
  audience: [
    "People curious about AI who want to see where it fits in daily life",
    "Professionals looking to cut repetitive work",
    "Small business owners and solo operators managing clients, schedules, or finances",
    "Teams starting to adopt AI",
  ],
  faqs: [
    {
      question: "Do I need a technical background to attend the AI workshops?",
      answer:
        "No. The workshops are designed for non-technical professionals, small business owners, and anyone curious about applying AI to everyday work.",
    },
    {
      question: "How much do the workshops cost and where are they held?",
      answer:
        "The workshops are free and held in Arlington, VA, with no sponsored tools and nothing sold during the session.",
    },
    {
      question: "What will I walk away with after a session?",
      answer:
        "You leave with at least one manual task automated on your own device during the session, a practical map of AI tools beyond ChatGPT, and concrete examples for your work.",
    },
  ],
};

function buildFaqSchema(faqs) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer,
      },
    })),
  };
}

export function buildAiSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: AI_CONSULTING.headline,
        serviceType: AI_CONSULTING.title,
        url: `${SITE_URL}${AI_CONSULTING.path}`,
        description: AI_CONSULTING.summary,
        provider: {
          "@type": "Person",
          "@id": PERSON_ID,
          name: PROFILE.name,
          url: `${SITE_URL}/`,
        },
      },
      buildFaqSchema(AI_CONSULTING.faqs),
    ],
  };
}

export function buildLearnSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Course",
        name: LEARN_WORKSHOPS.title,
        url: `${SITE_URL}${LEARN_WORKSHOPS.path}`,
        description: LEARN_WORKSHOPS.summary,
        isAccessibleForFree: true,
        provider: {
          "@type": "Person",
          "@id": PERSON_ID,
          name: PROFILE.name,
          url: `${SITE_URL}/`,
        },
      },
      buildFaqSchema(LEARN_WORKSHOPS.faqs),
    ],
  };
}

export function buildHomeSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: PROFILE.name,
        url: `${SITE_URL}/`,
        image: PROFILE.image,
        jobTitle: PROFILE.jobTitle,
        email: `mailto:${PROFILE.email}`,
        worksFor: {
          "@type": "Organization",
          name: PROFILE.employer.name,
          url: PROFILE.employer.url,
          sameAs: PROFILE.employer.sameAs,
        },
        description: PROFILE.summary,
        sameAs: PROFILE.sameAs,
        knowsAbout: PROFILE.knowsAbout,
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: PROFILE.siteName,
        url: `${SITE_URL}/`,
        description: PROFILE.description,
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/#projects`,
        name: "Projects by Samrat Jha",
        numberOfItems: projectData.length,
        itemListElement: projectData.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "SoftwareApplication",
            name: project.name,
            description: project.description,
            url: project.demo_link || project.source_code_link,
            ...(project.source_code_link ? { codeRepository: project.source_code_link } : {}),
            author: { "@id": PERSON_ID },
          },
        })),
      },
    ],
  };
}
