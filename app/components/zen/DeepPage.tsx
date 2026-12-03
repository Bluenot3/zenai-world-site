import BrandMark from "./BrandMark";
import type { ReactNode } from "react";
import Link from "next/link";
import ExploreZEN from "./ExploreZEN";
import chapterCss from "./deep-pages.css?inline";
const styles = {"actionBand": "zen-deep-actionBand", "body": "zen-deep-body", "brand": "zen-deep-brand", "button": "zen-deep-button", "card": "zen-deep-card", "cards": "zen-deep-cards", "contents": "zen-deep-contents", "context": "zen-deep-context", "contextHead": "zen-deep-contextHead", "contextItems": "zen-deep-contextItems", "contextLinks": "zen-deep-contextLinks", "dark": "zen-deep-dark", "document": "zen-deep-document", "eyebrow": "zen-deep-eyebrow", "faq": "zen-deep-faq", "footer": "zen-deep-footer", "hero": "zen-deep-hero", "heroArt": "zen-deep-heroArt", "lede": "zen-deep-lede", "longCard": "zen-deep-longCard", "longCards": "zen-deep-longCards", "navAction": "zen-deep-navAction", "navigation": "zen-deep-navigation", "note": "zen-deep-note", "number": "zen-deep-number", "page": "zen-deep-page", "photo": "zen-deep-photo", "pillar": "zen-deep-pillar", "pillars": "zen-deep-pillars", "quote": "zen-deep-quote", "register": "zen-deep-register", "section": "zen-deep-section", "table": "zen-deep-table", "tableWrap": "zen-deep-tableWrap", "textLink": "zen-deep-textLink", "timeline": "zen-deep-timeline", "topbar": "zen-deep-topbar", "twoColumns": "zen-deep-twoColumns"} as const;

export function DeepStyles(){return <style href="zen-deep-chapters" precedence="zen-deep-chapters">{chapterCss}</style>;}

export function DeepPage({eyebrow,title,lede,art,children,sections=[]}:{eyebrow:string;title:ReactNode;lede:string;art:ReactNode;children:ReactNode;sections?:{id:string;label:string}[]}) {
 return <main id="zen-main-content" tabIndex={-1} className={styles.page}><DeepStyles/>
  <header className={styles.topbar}><Link className={styles.brand} href="/"><BrandMark size={36} tone="light"/><span>ZEN AI Co.<small>HUMAN AGENCY / INTELLIGENT SYSTEMS</small></span></Link><nav aria-label="ZEN chapter navigation"><Link href="/about-zen">About ZEN</Link><Link href="/zen-ecosystem">Ecosystem</Link><Link href="/programs">Programs</Link><a className={styles.navAction} href="https://arsenal.world">Enter Arsenal ↗</a></nav></header>
  <div className={styles.register}><Link href="/">ZEN AI Co.</Link><span>/ {eyebrow}</span><span>COMPANY FIELD GUIDE</span></div>
  <header className={styles.hero}><div><p className={styles.eyebrow}>{eyebrow}</p><h1>{title}</h1><p className={styles.lede}>{lede}</p></div><div className={styles.heroArt}>{art}</div></header>
  {sections.length?<nav className={styles.contents} aria-label="On this page"><span>In this chapter</span>{sections.map((item,i)=><a key={item.id} href={`#${item.id}`}><small>{String(i+1).padStart(2,"0")}</small>{item.label}</a>)}</nav>:null}
  <div className={styles.body}>{children}</div><DeepNavigation dark/>
  <footer className={styles.footer}><Link href="/">ZEN AI Co.</Link><span>Learn. Build. Deploy. Prove.</span><nav aria-label="ZEN policies"><Link href="/contact">Contact</Link><Link href="/privacy-policy">Privacy</Link><Link href="/accessibility-statement">Accessibility</Link></nav></footer>
 </main>;
}
export function DeepSection({id,eyebrow,title,children}:{id:string;eyebrow:string;title:ReactNode;children:ReactNode}) {return <section className={styles.section} id={id}><header><p className={styles.eyebrow}>{eyebrow}</p><h2>{title}</h2></header>{children}</section>;}
export function DeepNavigation({dark=false}:{dark?:boolean}) {return <ExploreZEN/>;}
export {styles as deepStyles};
