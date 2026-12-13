"use client";

import {
  ArrowSquareOut,
  Check,
  Copy,
  ShieldCheck,
  Wallet,
} from "@phosphor-icons/react";
import Image from "./site-image";
import { useMemo, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import styles from "./sovereign-contribution.module.css";

export const SOLANA_CONTRIBUTION_ADDRESS =
  "79XKtWP7EkLeNqAwKn7jUfkDfNbdXaM1Yn7YQikiQkcf";

const SOLANA_EXPLORER_URL =
  `https://explorer.solana.com/address/${SOLANA_CONTRIBUTION_ADDRESS}`;
const PRESET_AMOUNTS = ["0.1", "0.25", "1"] as const;

function buildSolanaPayUrl(amount: string) {
  const fields = [
    amount ? `amount=${encodeURIComponent(amount)}` : "",
    `label=${encodeURIComponent("ZEN AI Co.")}`,
    `message=${encodeURIComponent("Voluntary contribution to support ZEN AI Co.")}`,
  ].filter(Boolean);

  return `solana:${SOLANA_CONTRIBUTION_ADDRESS}?${fields.join("&")}`;
}

function normalizeAmount(value: string) {
  const normalized = value.replace(",", ".").replace(/[^\d.]/g, "");
  const [whole = "", ...fractionParts] = normalized.split(".");
  const fraction = fractionParts.join("").slice(0, 9);
  const limitedWhole = whole.slice(0, 9);

  if (!normalized.includes(".")) return limitedWhole;
  return `${limitedWhole}.${fraction}`;
}

export default function SovereignContribution() {
  const [amount, setAmount] = useState("0.25");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "manual">(
    "idle",
  );
  const addressCodeRef = useRef<HTMLElement>(null);
  const amountIsValid =
    amount === "" ||
    (/^(?:0|[1-9]\d*)(?:\.\d{0,9})?$/.test(amount) && Number(amount) > 0);
  const requestAmount = amountIsValid ? amount : "";
  const solanaPayUrl = useMemo(
    () => buildSolanaPayUrl(requestAmount),
    [requestAmount],
  );

  const copyAddress = async () => {
    let didCopy = false;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(SOLANA_CONTRIBUTION_ADDRESS);
        didCopy = true;
      }
    } catch {
      didCopy = false;
    }

    if (!didCopy) {
      try {
        const field = document.createElement("textarea");
        field.value = SOLANA_CONTRIBUTION_ADDRESS;
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        didCopy = document.execCommand?.("copy") ?? false;
        field.remove();
      } catch {
        didCopy = false;
      }
    }

    if (!didCopy && addressCodeRef.current) {
      const range = document.createRange();
      range.selectNodeContents(addressCodeRef.current);
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(range);
    }

    setCopyState(didCopy ? "copied" : "manual");
    window.setTimeout(() => setCopyState("idle"), 2600);
  };

  return (
    <section
      id="contribute" data-motion-scope
      className={styles.section}
      aria-labelledby="contribution-title"
    >
      <div className={styles.frame} aria-hidden="true">
        <span>01</span>
        <span>SOL</span>
        <span><Image src="/zen-brand-logo-stencil.png" alt="" width={26} height={26} sizes="26px" /></span>
        <span>MAINNET</span>
      </div>

      <header className={styles.register} data-reveal data-motion-scope>
        <span>ZEN AI Co. / public contribution instrument</span>
        <strong>Solana mainnet · active</strong>
        <span>No. Z–SOL–0001</span>
      </header>

      <div className={styles.intro} data-reveal data-motion-scope>
        <span className={styles.eyebrow}>Voluntary support · direct on-chain</span>
        <h2 id="contribution-title">
          Fund what the future
          <em>should be able to build.</em>
        </h2>
        <p>
          Support ZEN&apos;s independent work across practical AI literacy,
          sovereign infrastructure, public evidence, and systems that turn
          intelligence into human capability.
        </p>
      </div>

      <div className={styles.instrument}>
        <div className={styles.purpose} data-reveal data-motion-scope>
          <div className={styles.principle}>
            <span>Contribution principle</span>
            <strong>Capital becomes capability when the work stays real.</strong>
            <p>
              ZEN builds in public, teaches through creation, and keeps the
              proof connected to what people can actually make, deploy, and
              carry forward.
            </p>
          </div>

          <div className={styles.useRegister} aria-label="Areas supported by contributions">
            {[
              ["01", "Practical literacy", "Build-first learning and public resources"],
              ["02", "Sovereign systems", "Independent infrastructure and Arsenal"],
              ["03", "Visible proof", "Field work, archives, and verifiable outcomes"],
            ].map(([number, title, detail]) => (
              <div key={number}>
                <span>{number}</span>
                <strong>{title}</strong>
                <small>{detail}</small>
              </div>
            ))}
          </div>

          <div className={styles.integrityNote}>
            <ShieldCheck size={24} weight="duotone" aria-hidden="true" />
            <div>
              <strong>One published address. Fully visible.</strong>
              <span>
                Confirm the entire address here and on the Solana Explorer
                before authorizing any transfer.
              </span>
            </div>
          </div>
        </div>

        <div className={styles.vaultWrap} data-reveal data-motion-scope>
          <div className={styles.medallion} aria-hidden="true" />
          <div className={styles.crest} aria-hidden="true">
            <Image
              src="/partners/sovereign-crest.png"
              alt=""
              width={1672}
              height={941}
              priority={false}
              unoptimized
            />
            <span className={styles.crestCore}>
              <Image
                src="/zen-mark.png"
                alt=""
                width={100}
                height={100}
                unoptimized
              />
            </span>
          </div>

          <section className={styles.vaultCard} aria-label="Solana contribution controls">
            <div className={styles.cardKicker}>
              <span>Sovereign contribution instrument</span>
              <b>01</b>
            </div>

            <div className={styles.networkPlate}>
              <span className={styles.networkIcon} aria-hidden="true">SOL</span>
              <div>
                <small>Active network</small>
                <strong>Solana Mainnet</strong>
              </div>
              <span className={styles.activeStatus}>
                <i aria-hidden="true" /> Active
              </span>
            </div>

            <div className={styles.amountBlock}>
              <label htmlFor="sol-contribution-amount">Contribution amount</label>
              <div className={styles.amountInput}>
                <input
                  id="sol-contribution-amount"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  spellCheck={false}
                  value={amount}
                  onChange={(event) => setAmount(normalizeAmount(event.target.value))}
                  aria-describedby="sol-contribution-guidance"
                  aria-invalid={!amountIsValid}
                />
                <span>SOL</span>
              </div>
              <div className={styles.presetAmounts} aria-label="Contribution amount presets">
                {PRESET_AMOUNTS.map((preset) => (
                  <button
                    type="button"
                    className={amount === preset ? styles.selected : ""}
                    key={preset}
                    onClick={() => setAmount(preset)}
                  >
                    {preset} SOL
                  </button>
                ))}
                <button
                  type="button"
                  className={amount === "" ? styles.selected : ""}
                  onClick={() => setAmount("")}
                >
                  Choose in wallet
                </button>
              </div>
              <p id="sol-contribution-guidance" className={styles.amountGuidance}>
                {amount
                  ? "The wallet request will display this SOL amount before you approve it."
                  : "Your wallet will ask you to enter the SOL amount."}
              </p>
            </div>

            <div className={styles.transferGrid}>
              <div className={styles.qrPlate}>
                <QRCodeSVG
                  value={solanaPayUrl}
                  size={214}
                  level="H"
                  bgColor="#f8f4e8"
                  fgColor="#073f43"
                  marginSize={2}
                  imageSettings={{
                    src: "/brand-artwork/zen-mark-256.webp",
                    width: 40,
                    height: 40,
                    excavate: true,
                  }}
                  title="Solana Pay contribution code for ZEN AI Co."
                />
                <span>Scan with a Solana Pay compatible wallet</span>
              </div>

              <div className={styles.transferControls}>
                <div className={styles.addressPlate}>
                  <span>Official recipient address</span>
                  <code ref={addressCodeRef}>{SOLANA_CONTRIBUTION_ADDRESS}</code>
                </div>
                <button
                  type="button"
                  className={styles.copyButton}
                  onClick={copyAddress}
                >
                  {copyState === "copied" ? (
                    <Check size={18} weight="bold" aria-hidden="true" />
                  ) : (
                    <Copy size={18} weight="bold" aria-hidden="true" />
                  )}
                  {copyState === "copied"
                    ? "Address copied"
                    : copyState === "manual"
                      ? "Address selected"
                      : "Copy full address"}
                </button>
                <a className={styles.walletButton} href={solanaPayUrl}>
                  <Wallet size={19} weight="duotone" aria-hidden="true" />
                  Open Solana wallet
                </a>
                <a
                  className={styles.explorerLink}
                  href={SOLANA_EXPLORER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Verify on Solana Explorer
                  <ArrowSquareOut size={17} weight="bold" aria-hidden="true" />
                </a>
                <span className={styles.copyStatus} aria-live="polite">
                  {copyState === "copied"
                    ? "The complete Solana address is copied."
                    : copyState === "manual"
                      ? "Copy access is blocked here. The full address is selected for manual copying."
                      : ""}
                </span>
              </div>
            </div>

            <div className={styles.safetyNotice}>
              <ShieldCheck size={20} weight="duotone" aria-hidden="true" />
              <p>
                <strong>Send SOL on Solana mainnet only.</strong> Blockchain
                transfers are irreversible. A contribution does not purchase
                services, equity, tokens, credentials, program access, or
                tax-deductible status unless separately documented in writing.
              </p>
            </div>
          </section>
        </div>
      </div>

      <footer className={styles.footer}>
        <span>Address format verified · 32-byte Solana public key</span>
        <strong>Additional networks will appear only after verification</strong>
        <span>ZEN AI Co. · Series MMXXVI</span>
      </footer>
    </section>
  );
}
