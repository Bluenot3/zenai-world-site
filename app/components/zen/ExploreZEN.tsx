import Link from "next/link";
import BrandMark from "./BrandMark";
import css from "./explore-zen.css?inline";
const paths=[
 ["01","The company","Origins, selected delivery, and the people behind the work.","/about-zen"],
 ["02","The ecosystem","See how learning, business systems, Arsenal, and public knowledge connect.","/zen-ecosystem"],
 ["03","Learning pathways","Find the right program for a learner, a team, or an institution.","/programs"],
 ["04","U.S. access atlas","Explore youth broadband access and schools across all 50 states and DC.","/pioneer-outcomes/data#why"],
] as const;
export default function ExploreZEN(){return <section className="zen-explore" aria-label="Explore the ZEN ecosystem"><style href="zen-explore-directory" precedence="zen-explore-directory">{css}</style><div className="zen-explore-identity"><div className="zen-explore-register"><BrandMark tone="light" size={34}/><span>ZEN AI CO.<small>HUMAN AGENCY / APPLIED INTELLIGENCE</small></span></div><h2>Knowledge.<br/>{" "}Capability.<br/>{" "}<em>A world of possibility.</em></h2><p>Explore the company, the systems, and the work that brings the mission into practice.</p><a href="https://arsenal.world">Continue into Arsenal <span aria-hidden="true">↗</span></a></div><nav>{paths.map(([number,title,copy,href])=><Link prefetch={false} href={href} key={href}><small>{number} / ZEN AI CO.</small><strong>{title}<span aria-hidden="true">↗</span></strong><p>{copy}</p></Link>)}</nav><footer><span>LEARN · BUILD · DEPLOY · PROVE</span><a href="/business-solutions">Business Solutions</a><Link prefetch={false} href="/zen-weekly">Read ZEN Weekly ↗</Link><Link prefetch={false} href="/contact">Start a conversation ↗</Link></footer></section>;}
