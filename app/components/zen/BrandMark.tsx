import type { CSSProperties } from "react";

/** The supplied ZEN master artwork. Never substitute a typeset letter. */
export default function BrandMark({size=40,tone="ink",className,style,priority=false}:{size?:number;tone?:"ink"|"light"|"artwork";className?:string;style?:CSSProperties;priority?:boolean}) {
 const name=tone==="ink"?"zen-brand-logo-stencil":tone==="light"?"zen-brand-logo-white":"zen-mark";
 const widths=tone==="artwork"?[128,256,512,768,1024]:[96,192,256];
 const source=widths.find(width=>width>=size*2)??widths.at(-1)!;
 return <img data-zen-brand="official" className={className} src={`/media/${name}-${source}.webp`} srcSet={widths.map(width=>`/media/${name}-${width}.webp ${width}w`).join(", ")} sizes={`${size}px`} width={size} height={size} alt="" aria-hidden="true" loading={priority?"eager":"lazy"} decoding="async" fetchPriority={priority?"high":"auto"} style={{display:"block",width:size,height:size,maxWidth:"100%",objectFit:"contain",flexShrink:0,mixBlendMode:tone==="ink"?"multiply":tone==="light"?"screen":"normal",...style}}/>;
}
