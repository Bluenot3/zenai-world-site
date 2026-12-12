import { buildArsenalLoginUrl } from "./program-access-links";

export const categories = ["All solutions", "AI & automation", "Arsenal", "Advisory & support", "Training"] as const;
export type Category = (typeof categories)[number];
export interface Service {
  slug: string;
  name: string;
  category: Exclude<Category, "All solutions">;
  summary: string;
  inquiry: string;
  keywords: string;
  resource?: { label: string; href: string };
}

export const services: Service[] = [
  {
    slug: "workflow-automation", name: "Workflow Automation", category: "AI & automation",
    summary: "Route approvals and catch exceptions before work stalls.",
    inquiry: "Which request gets stuck, how often does it arrive and who can approve it?",
    keywords: "forms onboarding recruiting PDF intake reminders processes Microsoft Power Automate",
    resource: { label: "See Arsenal workflows", href: "https://arsenal.world/ai-workflow-automation" },
  },
  {
    slug: "ai-agents", name: "Custom AI Agents", category: "AI & automation",
    summary: "Build an Arsenal agent that works from your rules and files.",
    inquiry: "What should your agent deliver, which sources may it use and when must it stop?",
    keywords: "chatbot assistant customer support email service human review",
    resource: { label: "Build in Arsenal", href: buildArsenalLoginUrl("/agents/new", "owned", "business_agent_builder") },
  },
  {
    slug: "custom-apps", name: "Custom Applications", category: "AI & automation",
    summary: "Turn field observations into quotes, orders or client records.",
    inquiry: "What does your team capture in the field and what should the office receive?",
    keywords: "website web development mobile visual intelligence software scanning forward movers",
  },
  {
    slug: "integrations", name: "Systems Integration", category: "AI & automation",
    summary: "Connect checkout, customer records and reporting.",
    inquiry: "Which two systems disagree and which record should connect them?",
    keywords: "api connectors CRM Shopify payments checkout ecommerce Microsoft 365 SharePoint stripe pop-up pastries",
  },
  {
    slug: "knowledge", name: "Knowledge Assistants", category: "AI & automation",
    summary: "Get answers with the exact policy passage attached.",
    inquiry: "Which question comes up most often and where does the approved answer live?",
    keywords: "RAG documents PDF handbook search SOP retrieval knowledge base chatbot",
    resource: { label: "Open Arsenal files", href: buildArsenalLoginUrl("/files", "owned", "knowledge_files") },
  },
  {
    slug: "reporting", name: "Dashboards & Reports", category: "AI & automation",
    summary: "Trace a missed target to the records behind it.",
    inquiry: "Which decision should the report change and what records should add up to the total?",
    keywords: "analytics data KPI metrics reporting business intelligence charts visualization",
  },
  {
    slug: "arsenal", name: "Arsenal", category: "Arsenal",
    summary: "Give an agent instructions, files and tools in one workspace.",
    inquiry: "What would you like to build in Arsenal and who will use the output?",
    keywords: "platform marketplace builder deployment workflows",
    resource: { label: "Explore Arsenal", href: "https://arsenal.world" },
  },
  {
    slug: "business-spaces", name: "Business Spaces", category: "Arsenal",
    summary: "Organize a team’s files, agents and open work in Arsenal.",
    inquiry: "Which team needs a space and what gets lost between shifts?",
    keywords: "workspace operations shifts dashboard collaboration",
    resource: { label: "Create a Business Space", href: buildArsenalLoginUrl("/business-spaces/new", "owned", "business_space_intake") },
  },
  {
    slug: "sovereign", name: "Sovereign Local AI", category: "Arsenal",
    summary: "Test on-device AI against the laptops your team owns.",
    inquiry: "Which devices and browsers do you use, and what needs to stay local?",
    keywords: "sovereign hardware local mode privacy browser offline model WebGPU",
    resource: { label: "Explore Arsenal", href: "https://arsenal.world" },
  },
  {
    slug: "blueprint", name: "Custom Value Blueprint", category: "Advisory & support",
    summary: "Estimate the hours a pilot could return to your team.",
    inquiry: "Which recurring task takes the most staff time, how often and how long each time?",
    keywords: "AI strategy planning discovery consulting assessment roadmap audit ROI",
  },
  {
    slug: "compute", name: "Compute Intelligence", category: "Advisory & support",
    summary: "Compare AI costs per result your reviewers accept.",
    inquiry: "Which workload do you want to compare and what makes a result acceptable?",
    keywords: "cloud GPU infrastructure cost optimization recovery utilization diagnostics",
    resource: { label: "Explore Compute Intelligence", href: "/compute-intelligence" },
  },
  {
    slug: "white-label", name: "White-Label Systems", category: "AI & automation",
    summary: "Offer a client portal or workflow under your brand.",
    inquiry: "What do clients need to do under your brand, and what should stay visible only to your team?",
    keywords: "custom branding portals licensing reseller client deployments",
  },
  {
    slug: "literacy", name: "AI & Web3 Literacy", category: "Training",
    summary: "Sponsor hands-on AI projects for youth or adults.",
    inquiry: "Who will participate, what devices are available and what should learners be able to demonstrate?",
    keywords: "education schools youth learning blockchain certificates credentials programs workforce",
    resource: { label: "Compare programs", href: "/programs" },
  },
  {
    slug: "training", name: "Team Training", category: "Training",
    summary: "Practice a real job and leave with a review checklist.",
    inquiry: "Which roles will attend and what costly mistake do you want them to catch?",
    keywords: "custom workshop executive sessions staff workforce train the trainer education adoption",
    resource: { label: "Institutional programs", href: "/programs#institutional" },
  },
  {
    slug: "managed-support", name: "Managed Support", category: "Advisory & support",
    summary: "Keep integrations and workflows working as tools change.",
    inquiry: "Which workflow is critical and how would your team know if it stopped working?",
    keywords: "monitoring iteration retainer maintenance optimization service operations",
  },
];

export function findService(slug: string | undefined) {
  return services.find(service => service.slug === slug);
}

export function filterServices(category: Category, query: string) {
  const words = query.trim().toLowerCase().split(/\s+/);
  return services.filter(service => {
    if (category !== "All solutions" && service.category !== category) return false;
    const haystack = [service.name, service.summary, service.keywords, service.slug].join(" ").toLowerCase();
    return words.every(word => haystack.includes(word));
  });
}
