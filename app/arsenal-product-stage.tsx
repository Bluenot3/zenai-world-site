import Image from "./site-image";
import ArsenalShowcase from "./arsenal-showcase";
import type { ManagedZenPublicMedia } from "./managed-component-renderer";
import styles from "./arsenal-product-stage.module.css";

const CAPABILITIES = [
  "Agent",
  "Knowledge",
  "Skills",
  "Tools",
  "Automations",
  "Channels",
  "Business Space",
  "Output",
  "Proof",
  "Monetization",
] as const;

const SYSTEM_BANDS = [
  ["01", "Intelligence", "Agent", "Knowledge"],
  ["02", "Capability", "Skills", "Tools"],
  ["03", "Orchestration", "Automations", "Channels"],
  ["04", "Operations", "Business Space", "Output"],
  ["05", "Economics", "Proof", "Monetization"],
] as const;

const LENS_PARTS = [
  { name: "Knowledge", detail: "Your sources", position: "knowledge", artifact: "knowledge-v2" },
  { name: "Tools", detail: "Actions & services", position: "tools", glyph: "tools" },
  { name: "Automations", detail: "Repeatable work", position: "automations", artifact: "automation-v2" },
  { name: "Channels", detail: "Where you work", position: "channels", glyph: "channels" },
  { name: "Output", detail: "Useful deliverables", position: "output", artifact: "result" },
  { name: "Proof", detail: "Evidence & records", position: "proof", artifact: "credential-v2" },
] as const;

function ArsenalSystemLens() {
  return (
    <figure className={styles.systemLens} aria-labelledby="arsenal-lens-caption">
      <div className={styles.lensRegister}>
        <span>ZEN / Intelligent operations</span>
        <span className={styles.lensRegisterMark} aria-hidden="true">✦</span>
      </div>
      <div className={styles.lensPlane}>
        <svg className={styles.lensConnections} viewBox="0 0 640 430" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="arsenal-lens-connection" x1="0" y1="0" x2="1" y2="0">
              <stop stopColor="#44b4a5" />
              <stop offset=".52" stopColor="#9c8cc3" />
              <stop offset="1" stopColor="#c29757" />
            </linearGradient>
          </defs>
          {[
            "M192 73 C226 73 225 150 266 167",
            "M192 215 H240",
            "M192 357 C226 357 225 280 266 263",
            "M374 167 C414 150 414 73 448 73",
            "M400 215 H448",
            "M374 263 C414 280 414 357 448 357",
          ].map((path, index) => (
            <g key={path}>
              <path d={path} className={styles.lensTrace} stroke="url(#arsenal-lens-connection)" />
              <path d={path} className={styles.lensSignal} style={{ animationDelay: `${index * -1.4}s` }} />
            </g>
          ))}
        </svg>
        <div className={styles.lensCore}>
          <img
            className={styles.lensWreath}
            src="/media/holiday/evergreen-wreath-256.webp"
            srcSet="/media/holiday/evergreen-wreath-256.webp 256w, /media/holiday/evergreen-wreath-480.webp 480w, /media/holiday/evergreen-wreath-640.webp 640w"
            sizes="(max-width: 620px) 198px, (max-width: 980px) min(40vw, 310px), min(19vw, 282px)"
            width={256}
            height={256}
            alt=""
            loading="lazy"
            decoding="async"
          />
          <span className={styles.lensBrand}>
            <Image src="/zen-mark.png" alt="" width={128} height={128} sizes="(max-width: 760px) 64px, 88px" fetchPriority="low" />
          </span>
          <strong>Arsenal Agent</strong>
          <small>Context into action</small>
        </div>
        <ul className={styles.lensNodes} aria-label="Parts connected to an Arsenal agent">
          {LENS_PARTS.map((part) => (
            <li className={`${styles.lensNode} ${styles[`node_${part.position}`]}`} key={part.name}>
              <span className={styles.lensIcon} aria-hidden="true">
                {"artifact" in part ? (
                  // These small cutouts reuse the treasury conveyor's optimized artwork.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`/media/zen-workflow-${part.artifact}-128.webp`} srcSet={`/media/zen-workflow-${part.artifact}-128.webp 128w, /media/zen-workflow-${part.artifact}.webp 256w`} sizes="(max-width: 620px) 32px, 45px" width={48} height={48} alt="" loading="lazy" decoding="async" fetchPriority="low" />
                ) : (
                  <svg className={styles.lensGlyph} viewBox="0 0 48 48" fill="none">
                    {part.glyph === "tools" ? <>
                      <path d="m24 6 13 7v14l-13 7-13-7V13L24 6Z" /><path d="m11 13 13 8 13-8M24 21v13M16 38l8 4 8-4" />
                      <circle cx="24" cy="21" r="3" />
                    </> : <>
                      <path d="M24 24 11 10M24 24l13-14M24 24v15" />
                      <rect x="5" y="4" width="12" height="12" rx="4" /><rect x="31" y="4" width="12" height="12" rx="4" />
                      <rect x="18" y="33" width="12" height="11" rx="4" /><circle cx="24" cy="24" r="5" />
                    </>}
                  </svg>
                )}
              </span>
              <span><strong>{part.name}</strong><small>{part.detail}</small></span>
            </li>
          ))}
        </ul>
      </div>
      <figcaption id="arsenal-lens-caption" className={styles.lensCaption}>
        <strong>One connected working environment.</strong>
        <span>Conceptual operating model</span>
      </figcaption>
    </figure>
  );
}

export default function ArsenalProductStage({
  media,
  buildHref,
  campaign,
}: {
  media?: ManagedZenPublicMedia;
  buildHref: string;
  campaign?: string | null;
}) {
  return (
    <section id="arsenal" className={styles.stage} aria-labelledby="arsenal-product-title">
      <div className={styles.instrumentFrame} aria-hidden="true" />
      <div className={styles.intro} data-reveal data-motion-scope>
        <header className={styles.heading}>
          <span>Arsenal / Intelligent Operations Platform</span>
          <h2 id="arsenal-product-title">
            Bring your knowledge together.
            <strong>Turn it into useful work.</strong>
          </h2>
          <p>
            Arsenal is ZEN’s environment for building AI agents and connecting knowledge,
            tools, and workflows. Explore how the parts fit together, then choose
            a starting point for your own work.
          </p>
          <div className={styles.introPrinciples}>
            <span>Bring your knowledge</span>
            <span>Connect your tools</span>
            <span>Keep the result</span>
          </div>
        </header>
        <ArsenalSystemLens />
      </div>

      <ArsenalShowcase buildHref={buildHref} campaign={campaign} />

      <details className={styles.operatingDisclosure}><summary>Inside the Arsenal operating model <span aria-hidden="true">+</span></summary>
      <div className={styles.system} data-motion-scope>
        <div className={styles.capabilityRail} aria-label="Arsenal capability path">
          {CAPABILITIES.map((capability, index) => (
            <span key={capability}>
              <i>{String(index + 1).padStart(2, "0")}</i>
              {capability}
            </span>
          ))}
        </div>

        <div className={styles.operatingFlow} aria-label="Arsenal operating flow">
          {SYSTEM_BANDS.map(([code, label, left, right]) => (
            <div className={styles.flowStage} key={code}>
              <span>{code}</span>
              <div>
                <small>{label}</small>
                <strong>{left}</strong>
                <i aria-hidden="true" />
                <strong>{right}</strong>
              </div>
            </div>
          ))}
          <div className={styles.flowSignal} aria-hidden="true">
            <span />
          </div>
        </div>
        <div className={styles.evidenceShell}>
          <div className={styles.evidenceRegister}>
            <span>{media ? "Real interface evidence" : "Founding evidence"}</span>
            <span>{media ? "Approved public media" : "Founding credential + operating cutaway"}</span>
          </div>
          {media ? (
            <figure className={styles.screenshot}>
              {/* The server supplies this object only through the approved public-media reader. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={media.publicUrl} alt={media.altText} loading="lazy" />
              <figcaption>
                <span>{media.title || "Arsenal product view"}</span>
                <small>Actual Arsenal interface · no simulated telemetry</small>
              </figcaption>
            </figure>
          ) : (
            <div
              className={styles.heritageSystem}
              aria-label="ZEN founding credential connected to the Arsenal operating system"
            >
              <figure className={styles.credentialArtifact}>
                <div className={styles.credentialRegister}>
                  <span>Founding credential</span>
                  <span>United States · MMXXIII</span>
                </div>
                <div className={styles.credentialImage}>
                  <Image
                    src="/national-first.png"
                    alt="ZEN AI Co. — The first youth AI literacy program in United States history"
                    width={1672}
                    height={941}
                    sizes="(max-width: 980px) 92vw, 52vw"
                    unoptimized
                  />
                  <div className={styles.credentialSheen} aria-hidden="true" />
                  <div className={styles.credentialCorners} aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                </div>
                <figcaption>
                  <span>AI Pioneer · national capability record</span>
                  <strong>Proof before platform.</strong>
                </figcaption>
              </figure>

              <div className={styles.cutaway}>
                <header className={styles.cutawayHead}>
                  <span>Arsenal / operating system cutaway</span>
                  <strong>Capability, assembled.</strong>
                  <p>
                    The founding literacy mission continues as an operating
                    system for real agents, business work, proof, and economic
                    output.
                  </p>
                </header>

                <figure className={styles.engineVisual}>
                  <div className={styles.engineMachine}>
                    <Image
                      src="/arsenal-capability-engine-v2.png"
                      alt="Conceptual Arsenal capability engine, rendered in layered glass, machined metal, and optical interconnects"
                      width={1448}
                      height={1086}
                      sizes="(max-width: 980px) 92vw, 38vw"
                      unoptimized
                    />
                    <span className={styles.engineMark} aria-hidden="true">
                      <Image
                        src="/zen-mark.png"
                        alt=""
                        width={1254}
                        height={1254}
                        sizes="5rem"
                        unoptimized
                      />
                    </span>
                  </div>
                  <figcaption>
                    <span>Conceptual architecture · no simulated interface</span>
                    <strong>Arsenal capability engine</strong>
                  </figcaption>
                </figure>


                <div className={styles.systemNameplate}>
                  <span>ZEN AI CO. / BUSINESS EXECUTION SYSTEM</span>
                  <strong>ARSENAL</strong>
                  <small>Intelligence → capability → verified value</small>
                </div>
              </div>

              <div className={styles.transferLine} aria-hidden="true">
                <span>01</span>
                <i />
                <strong>LEARN → BUILD → OPERATE → PROVE</strong>
                <i />
                <span>05</span>
              </div>
            </div>
          )}
        </div>

      </div>

      </details>

      <footer className={styles.actions} data-reveal data-motion-scope>
        <a
          className={styles.primary}
          href={buildHref}
          data-zen-destination-key="ARSENAL_BUILD"
          data-zen-cta="arsenal-product-stage-primary"
          data-zen-campaign={campaign ?? undefined}
        >
          Build with Arsenal <span aria-hidden="true">→</span>
        </a>
        <a className={styles.secondary} href="#solutions">
          See the operating model <span aria-hidden="true">↓</span>
        </a>
        <p>
          {media
            ? "Real interface only · no simulated telemetry"
            : "Founding evidence · conceptual architecture clearly labeled"}
        </p>
      </footer>
    </section>
  );
}
