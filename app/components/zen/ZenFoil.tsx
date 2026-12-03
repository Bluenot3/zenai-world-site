"use client";
import { createElement, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { observeVisibility } from "../../../lib/browser-lifecycle";
export type FoilScene = "seal"|"globe"|"usmap"|"banner"|"certificate"|"metric"|"network"|"engrave"|"stage"|"vault"|"field";
export type ZenFoilProps = { scene:FoilScene|(string & {}); moduleUrl?:string; ariaLabel:string; fallback:ReactNode; className?:string; style?:CSSProperties; seed?:number|string; } & Record<string,unknown>;
const loads = new Map<string,Promise<unknown>>();
function loadRenderer(url:string) {
  let pending=loads.get(url);
  if (!pending) {
    pending=import(/* webpackIgnore: true */ /* @vite-ignore */ url).catch(error=>{loads.delete(url);throw error;});
    loads.set(url,pending);
  }
  return pending;
}
export function ZenFoil({scene,moduleUrl="/vendor/zen-foil/zen-foil.js",ariaLabel,fallback,className,style,seed=11,...params}:ZenFoilProps) {
  const element=useRef<HTMLElement|null>(null),owned=useRef(new Set<string>());
  useEffect(()=>{
    let active=true;
    const node=element.current;
    const load=()=>loadRenderer(moduleUrl).then(()=>{if(active)node?.removeAttribute("data-load-error");})
      .catch(()=>{if(active)node?.setAttribute("data-load-error","module");});
    if(!node||typeof IntersectionObserver==="undefined") {
      void load();
      return ()=>{active=false;};
    }
    const disconnect=observeVisibility(node,visible=>{
      if(visible)void load();
    },{rootMargin:"320px"},true);
    return ()=>{active=false;disconnect();};
  },[moduleUrl]);
  useEffect(()=>{
    const node=element.current;if(!node)return;
    const next=new Map<string,string>([["scene",scene],["seed",String(seed)]]);
    for(const [name,value] of Object.entries(params)) {
      if(!/^[a-z][a-z0-9-]*$/.test(name)||name.startsWith("on")||["ref","children","dangerouslySetInnerHTML","data-live","data-static"].includes(name))continue;
      if(["string","number","boolean"].includes(typeof value))next.set(name,String(value));
    }
    for(const name of owned.current)if(!next.has(name))node.removeAttribute(name);
    for(const [name,value] of next)if(node.getAttribute(name)!==value)node.setAttribute(name,value);
    owned.current=new Set(next.keys());
  });
  return createElement("zen-foil",{ref:element,scene,seed:String(seed),className,style,"aria-label":ariaLabel},
    createElement("span",{"data-zf-fallback":"",className:"zf-fallback"},fallback));
}
