/** Upgrade previous stock copy while preserving independently edited homepage messaging. */
export const HOMEPAGE_MESSAGE = {
  eyebrow: "AI systems & education",
  headline: "AI built for real work.",
  subheadline: "We build custom AI tools that reduce repetitive work for businesses. Our students learn by building and launching their own AI applications.",
} as const;
const PREVIOUS = {
  eyebrow: ["Custom AI systems · Connected workflows · Practical learning", "A new treasury of human capability · Series 2026"],
  headline: ["Intelligence becomes capability."],
  subheadline: ["We build custom AI tools and connected workflows that help businesses reduce repetitive work—and teach people to use AI by building and deploying real projects.", "ZEN AI Co. builds agentic systems for organizations and landmark literacy programs for people—turning intelligence into useful, human-led capability."],
} as const;
export function homepageMessage<T extends {eyebrow:string;headline:string;subheadline:string}>(configured:T):T {
  const next={...configured};
  for(const key of ["eyebrow","headline","subheadline"] as const) if((PREVIOUS[key] as readonly string[]).includes(configured[key])) next[key]=HOMEPAGE_MESSAGE[key];
  return next;
}
export function homepageHeadlineLines(headline:string) {
  const words=headline.split(/\s+/), split=headline===HOMEPAGE_MESSAGE.headline?3:1;
  return [words.slice(0,split).join(" "),words.slice(split).join(" ")];
}
