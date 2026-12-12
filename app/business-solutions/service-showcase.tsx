"use client";
import { useEffect, useRef, useState } from "react";
import type { Service } from "../../lib/business-services";
import { agentBrief, showcases, capacityEstimate, type Showcase } from "./showcases";

// Highlights are positioned in the engraved plate's own coordinate system.
const highlights: Record<string, [number,number][]> = {
  "workflow-automation": [[50,42],[74,40],[55,81]],
  "ai-agents": [[58,35],[54,70],[29,28]],
  "custom-apps": [[28,63],[57,74],[76,69]],
  integrations: [[39,24],[71,53],[56,70]],
  knowledge: [[48,50],[29,42],[73,51]],
  reporting: [[22,69],[57,47],[88,15]],
  arsenal: [[52,39],[80,53],[48,67]],
  "business-spaces": [[49,29],[77,53],[52,73]],
  sovereign: [[51,44],[22,55],[64,71]],
  blueprint: [[48,20],[48,57],[28,74]],
  compute: [[32,20],[38,44],[65,66]],
  "white-label": [[49,18],[52,40],[43,72]],
  literacy: [[46,27],[64,46],[35,62]],
  training: [[37,33],[54,64],[27,75]],
  "managed-support": [[36,21],[52,60],[72,46]],
};

function Plate({ slug }: { slug: string }) {
  return <div className="zv-plate" aria-hidden="true">
    <div className="zv-etching">
      <img src={"/media/business/plate-" + slug + ".webp"} width="621" height="621" alt="" fetchPriority="high" />
      <svg viewBox="0 0 100 100">
        <defs>
          <radialGradient id="zv-flare">
            <stop stopColor="#fff" />
            <stop offset=".2" stopColor="#ffdb7a" stopOpacity=".9"/>
            <stop offset="1" stopColor="#ffc143" stopOpacity="0"/>
          </radialGradient>
        </defs>
        {highlights[slug].map(([x,y],i) => <g key={i} transform={'translate('+x+' '+y+')'}>
          <g className="zv-glint" style={{ animationDelay: (i * 1.23 + .45) + 's' }}>
            <circle r="9" fill="url(#zv-flare)" />
            <path d="M-11 0 -0.47 -.35 0 -6 .47 -.35 11 0 .47 .35 0 6 -.47 .35Z" fill="#fffde2"/>
          </g>
        </g>)}
        {Array.from({length:24},(_,i) => <circle className="zv-dust" key={i} cx={(i*37)%99} cy={28+(i*29)%69} r={.12+.08*(i%3)}
          fill="#ffedaf" style={{animationDelay:(i%11)*.32+'s'}} />)}
      </svg>
    </div>
    <div className="zv-light" />
  </div>;
}

function Walkthrough({ story }: {story: Showcase}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = panel.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.intersectionRatio >= .75)) {
        setPlaying(true);
        observer.disconnect();
      }
    }, { threshold: .75 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (index === 2) setPlaying(false);
      else setIndex(index + 1);
    }, 7200);
    return () => clearTimeout(timer);
  }, [playing,index]);
  return <section className="zv-demo" aria-label="Sample walkthrough" ref={panel}>
    <div className="zv-cap">
      <span>Sample walkthrough</span>
      <button type="button" aria-label={playing ? "Pause walkthrough" : index === 2 ? "Replay walkthrough" : "Play walkthrough"}
        onClick={() => { if (!playing && index === 2) setIndex(0); setPlaying(!playing); }}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
          {playing ? <path d="M4 2h3v12H4zm5 0h3v12H9z"/> : index === 2 ?
          <path d="M3 6a5.5 5.5 0 1 1 .1 5M3 1.8V6h4" fill="none" stroke="currentColor" strokeWidth="1.6"/> : <path d="M4 1.5 14 8 4 14.5z"/>}
        </svg>
      </button>
    </div>
    <div className="zv-stages" role="group" aria-label="Choose a stage">
      {story.steps.map(([label],i) => <button key={label} type="button" aria-pressed={i === index}
        onClick={() => { setPlaying(false); setIndex(i); }}>
        {label}
        {i === index && <span key={String(playing)} className={playing ? "zv-timed" : ""}/>}
      </button>)}
    </div>
    <div className="zv-readout" aria-live={playing ? "off" : "polite"} aria-atomic="true">
      {story.steps.map(([,title,body],i) => <div key={title} aria-hidden={i !== index}>
        <h3>{title}</h3>
        <p>{body}</p>
      </div>)}
    </div>
  </section>;
}

type Inputs = [string,string,string];

function Capacity({ values, update }: {values: Inputs; update: (next: Inputs) => void}) {
  const estimate = capacityEstimate(values);
  return <fieldset className="zv-calc">
    <legend className="zen-biz-kicker">Try your own numbers</legend>
    <div>
      {["Tasks per month","Minutes now","New minutes incl. review"].map((label,i) =>
        <label key={label}>{label}
          <input type="number" min="0" step={i ? "any" : "1"} inputMode={i ? "decimal" : "numeric"}
            value={values[i]} onChange={e=>{
              const next: Inputs = [...values];
              next[i] = e.target.value;
              update(next);
            }}/>
        </label>)}
    </div>
    <output aria-live="polite">{estimate ?? "Enter a whole task count and nonnegative minutes."}</output>
  </fieldset>;
}

function Brief({ service, inputs }: {service: Service; inputs?: Inputs}) {
  const [state,setState] = useState<"ready"|"copied"|"manual">("ready");
  const field = useRef<HTMLTextAreaElement>(null);
  const brief = agentBrief(service, inputs);
  useEffect(() => {
    if (state === "manual") { field.current?.focus(); field.current?.select(); }
    if (state !== "copied") return;
    const timer = setTimeout(() => setState("ready"),4500);
    return () => clearTimeout(timer);
  },[state]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(brief);
      setState("copied");
    } catch {
      setState("manual");
      field.current?.select();
    }
  }
  return <div className="zv-brief">
    <button type="button" aria-label="Copy agent prompt" onClick={copy} data-zen-cta={"prompt-"+service.slug}>
      <svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.55" aria-hidden="true">
        {state === "copied" ? <path d="M3 10l5 5L18 4"/> : <><rect x="7" y="6" width="10.5" height="12" rx="2"/><path d="M4.5 14H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2"/></>}
      </svg>
      <span aria-live="polite">{state === "copied" ? "Copied to clipboard" : "Copy agent prompt"}</span>
    </button>
    {state === "manual" && <label>Copy the selected prompt into your AI assistant.
      <textarea ref={field} readOnly rows={5} value={brief} onFocus={event=>event.target.select()} />
    </label>}
  </div>;
}

export function ServiceShowcase({service}: {service: Service}) {
  const story = showcases[service.slug];
  const [values, setValues] = useState<Inputs>(["300","12","7"]);
  const calculator = service.slug === "blueprint";
  const inquire = <a className={service.resource ? "zen-biz-more" : "zen-biz-cta"}
    href={"/contact?topic=business&service=" + service.slug} data-zen-destination-key="BUSINESS_TRANSFORM"
    data-zen-cta={"inquire-" + service.slug}>{story.action}</a>;
  return <article className="zv-card">
    <Plate slug={service.slug} />
    <div className="zv-copy">
      <div className="zv-mint">
        <img className="zen-biz-emblem" width="56" height="56" alt="" src={"/media/business/" + service.slug + ".webp"}/>
        <span className="zen-biz-kicker">{service.category}</span>
      </div>
      <h2 id="service-heading">{service.name}</h2>
      <h3>{story.headline}</h3>
      <p>{story.body}</p>
      {calculator ? <Capacity values={values} update={setValues}/> : <div className="zv-proof">
        <h4 className="zen-biz-kicker">{story.proofLabel}</h4>
        <p>{story.proof}</p>
      </div>}
    </div>
    <div className="zv-links">
      <div className="zv-actions">
        {service.resource && <a className="zen-biz-cta" href={service.resource.href}
          data-zen-destination-key={service.slug === "ai-agents" ? "ARSENAL_BUILD" : "BUSINESS_TRANSFORM"}
          data-zen-cta={"explore-" + service.slug}>{service.resource.label}</a>}
        {inquire}
        {!service.resource && <Brief key={calculator ? values.join("/") : service.slug} service={service} inputs={calculator ? values : undefined}/>}
      </div>
      {service.resource && <Brief service={service}/>}
    </div>
    <Walkthrough story={story}/>
  </article>;
}
