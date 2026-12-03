"use client";
import {useEffect,useState} from "react";
import type {ReadingChapter} from "./editorial";
import styles from "./zen-weekly.module.css";

export function ReadingGuide({chapters}:{chapters:ReadingChapter[]}){
 const [active,setActive]=useState("");const [scale,setScale]=useState(1);
 useEffect(()=>{
  let frame=0;
  const update=()=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;let current="";for(const chapter of chapters){const element=document.getElementById(chapter.id);if(element&&element.getBoundingClientRect().top<=window.innerHeight*.3)current=chapter.id;}setActive(current);});};
  update();window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",update);window.removeEventListener("resize",update);};
 },[chapters]);
 useEffect(()=>{const body=document.getElementById("weekly-reading-content");body?.style.setProperty("--weekly-reading-scale",String(scale));return()=>{body?.style.removeProperty("--weekly-reading-scale");};},[scale]);
 return <div className={styles.readingGuide}>
  <div className={styles.readingPreferences} aria-label="Reading preferences"><span>Text size</span><div><button type="button" aria-label="Decrease article text size" disabled={scale<=.9} onClick={()=>setScale(value=>Math.max(.9,Math.round((value-.1)*10)/10))}>A−</button><output aria-live="polite">{Math.round(scale*100)}%</output><button type="button" aria-label="Increase article text size" disabled={scale>=1.3} onClick={()=>setScale(value=>Math.min(1.3,Math.round((value+.1)*10)/10))}>A+</button></div></div>
  {chapters.length?<details className={styles.readingContents} open><summary>In this edition <span>{chapters.length.toString().padStart(2,"0")}</span></summary><nav aria-label="Article contents"><ol>{chapters.map((chapter,index)=><li key={chapter.id} data-level={chapter.level}><a href={`#${chapter.id}`} aria-current={active===chapter.id?"location":undefined}><small>{String(index+1).padStart(2,"0")}</small><span>{chapter.title}</span></a></li>)}</ol></nav></details>:null}
 </div>;
}
