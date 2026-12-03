import type { Metadata } from "next";
import Link from "next/link";
import { getChatGPTUser, chatGPTSignInPath } from "../../chatgpt-auth";
import ReviewRegister from "./review-register";
import styles from "../compute.module.css";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Compute Intelligence · Private request register",robots:{index:false,follow:false}};
export default async function ComputeInquiries(){const user=await getChatGPTUser();return <main id="zen-main-content" tabIndex={-1} className={styles.owner}><Link href="/compute-intelligence">← Compute Intelligence</Link><h1>Private request register.</h1><p>Receipt records for follow-up and an approved Arsenal handoff. This register does not approve partnerships, pricing, or an engagement.</p>{user?<p>Signed in as {user.displayName}. Owner authorization is checked separately.</p>:<a href={chatGPTSignInPath("/compute-intelligence/inquiries")} target="_top">Sign in with ChatGPT →</a>}{user?<ReviewRegister/>:<p className={styles.ownerNotice}>Sign in to request owner access. Private records are available only to explicitly authorized ZEN operators.</p>}</main>;}
