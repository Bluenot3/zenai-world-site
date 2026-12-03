"use client";
import {useEffect,useState} from "react";
import BrandMark from "../components/zen/BrandMark";
import styles from "./zen-weekly.module.css";
export function IssueCover({src,alt,visual=false}:{src:string|null;alt:string;visual?:boolean}){const [failed,setFailed]=useState(false);useEffect(()=>setFailed(false),[src]);return <span className={styles.issueCover} data-kind={visual?"visual":"cover"}>{src&&!failed?<img src={src} alt={alt} loading="lazy" decoding="async" onError={()=>setFailed(true)}/>:<span className={styles.coverFallback}><BrandMark size={52}/><strong>ZEN WEEKLY</strong><small>{src?"Image unavailable": "Text edition"}</small></span>}</span>;}
