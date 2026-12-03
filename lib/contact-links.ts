export const ZEN_CONTACT_EMAIL = "huxley@zenai.biz";

export const CONTACT_TOPICS = {
  general: { title: "Talk with ZEN", subject: "ZEN AI Co. inquiry", detail: "Tell us what you would like to build, learn, or explore." },
  "homeschool-ai-kit": { title: "Homeschool AI Kit inquiry", subject: "Homeschool AI Kit availability inquiry", detail: "The Homeschool AI Kit is in development. Ask about availability and the learning needs of your household; enrollment and delivery dates are not confirmed here." },
  "train-the-trainer": { title: "Train-the-Trainer inquiry", subject: "Train-the-Trainer availability inquiry", detail: "Train-the-Trainer is in development. Share your audience and facilitation goals so ZEN can discuss fit and timing before any commitment." },
  institutional: { title: "Plan an institutional program", subject: "Institutional program scoping inquiry", detail: "Share your audience, cohort size, goals, and timing. Delivery, support, pricing, and availability are confirmed with ZEN before an agreement." },
  business: { title: "Discuss a business solution", subject: "Business solution scoping inquiry", detail: "Tell us about the workflow, systems, and outcome you have in mind. ZEN will need to confirm scope, integrations, delivery, and support before a project is agreed." },
  partners: { title: "Partnership inquiry", subject: "ZEN partnership inquiry", detail: "Ask about a business introduction or affiliate application. Applications are reviewed; participation, commissions, and payments require approved written terms." },
  support: { title: "Get help from ZEN", subject: "ZEN access or website support", detail: "Tell us which page or program you need help with and what happened. Do not include passwords, payment details, or private access keys." },
} as const;

export function contactTopic(value: unknown) {
  return typeof value === "string" && Object.hasOwn(CONTACT_TOPICS, value)
    ? CONTACT_TOPICS[value as keyof typeof CONTACT_TOPICS]
    : CONTACT_TOPICS.general;
}

export function contactEmailUrl(subject: string) {
  return `mailto:${ZEN_CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}
