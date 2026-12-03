import Link from "next/link";
import {useId} from "react";
import BrandMark from "./BrandMark";
import recordCss from "./company-record.css?inline";

const systems=[
 {number:"01",title:"Organizational automation",category:"WORKFLOW IMPLEMENTATION",copy:"Recruiting and background-check workflows implemented with Microsoft 365, Power Automate, and SharePoint.",steps:["Recruiting","Review & checks","Operational handoff"]},
 {number:"02",title:"Forward Movers",category:"APPLIED VISUAL INTELLIGENCE",copy:"A moving-company quoting application built around room scanning and visual input, connecting a physical space with a practical estimating workflow.",steps:["Room scanning","Visual input","Quoting workflow"]},
 {number:"03",title:"Pop-Up Pastries & Treats",category:"FUNDRAISER SYSTEMS",copy:"Fundraiser links, Stripe checkout, and administrative dashboards built and test-validated as one connected operating flow.",steps:["Fundraiser links","Stripe checkout","Admin dashboards"]},
] as const;

export default function CompanyRecord(){
 const heading=`zen-delivery-${useId().replace(/:/g,"")}`;
 return <section className="zen-record" aria-labelledby={heading}>
  <style href="zen-company-record" precedence="zen-company-record">{recordCss}</style>
  <div className="zen-record-register"><span>ZEN AI CO. / SELECTED DELIVERY</span><span>LEARNING · SYSTEMS · PUBLIC KNOWLEDGE</span></div>
  <header className="zen-record-intro"><div><p className="zen-record-eyebrow">THE WORK BEHIND THE MISSION</p><h2 id={heading}>Practical intelligence.<br/><em>Demonstrated in the real world.</em></h2><p>From young people building and deploying AI applications to organizations modernizing the way work gets done, ZEN connects understanding with execution.</p></div><div className="zen-record-signature" aria-hidden="true"><BrandMark tone="artwork" size={216}/><span>ZEN AI CO.</span><small>HUMAN AGENCY. APPLIED INTELLIGENCE.</small></div></header>
  <div className="zen-record-learning"><div><p className="zen-record-eyebrow">LITERACY & ADVANCEMENT</p><h3>Learning that produces working applications.</h3><p>Across three annual AI Pioneer cycles, learners ages 11–18 built and publicly deployed generative AI applications during recorded instruction. The youth program was replicated in South Africa, with participants as young as 12.</p><Link href="/legacy-dossier">Examine the program record <span aria-hidden="true">↗</span></Link></div><dl><div><dt>Three</dt><dd>Annual AI Pioneer cycles</dd></div><div><dt>11–18</dt><dd>Ages in the recorded program</dd></div><div><dt>South Africa</dt><dd>International program replication</dd></div></dl></div>
  <div className="zen-record-systems"><header><p className="zen-record-eyebrow">SMART BUSINESS SOLUTIONS</p><h3>Systems designed around actual operations.</h3></header>{systems.map(item=><article key={item.number}><div className="zen-record-index">{item.number}<span>{item.category}</span></div><div><h4>{item.title}</h4><p>{item.copy}</p><ol aria-label={`${item.title} workflow`}>{item.steps.map((step,i)=><li key={step}><small>{String(i+1).padStart(2,"0")}</small>{step}</li>)}</ol></div></article>)}</div>
  <div className="zen-record-relationships"><header><p className="zen-record-eyebrow">SELECTED CLIENTS & COLLABORATORS</p><h3>Business clients. Community collaborators.</h3></header><dl><div><dt>Boys & Girls Clubs<br/>of Greater Washington</dt><dd>Youth-development collaboration supporting practical AI literacy.</dd></div><div><dt>Thinkrr.ai</dt><dd>Smart Business Solutions client.</dd></div><div><dt>Inspect Canada</dt><dd>Smart Business Solutions client.</dd></div></dl></div>
  <footer><div><span>2026 / DOCUMENTED RECOGNITION</span><p>Founder Alex Leschik received a certificate recognizing his contribution to the 2026 Presidential AI Challenge.</p></div><a href="/recognition/alexander-leschik-presidential-ai-challenge-2026.pdf" target="_blank" rel="noopener noreferrer">Read the original document ↗</a><Link href="/contact?topic=business">Discuss a business system ↗</Link></footer>
 </section>;
}
