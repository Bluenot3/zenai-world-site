let memorySession: string | null = null;
const SESSION_KEY = "zen_gateway_session";

export function browserPrivacySignalIsActive() {
  if (typeof window === "undefined") return true;
  return navigator.doNotTrack === "1" || navigator.doNotTrack === "yes" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

/** Restricted storage must never interrupt navigation or an account handoff. */
export function getZenBrowserSessionId(): string | null {
  if (typeof window === "undefined" || browserPrivacySignalIsActive() ||
      typeof crypto.randomUUID !== "function") return null;
  if (memorySession) return memorySession;
  try {
    const stored = window.sessionStorage.getItem(SESSION_KEY);
    if (stored && /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(stored)) memorySession = stored;
  } catch { /* Use a session held only in memory when storage is blocked. */ }
  if (!memorySession) {
    memorySession = crypto.randomUUID();
    try { window.sessionStorage.setItem(SESSION_KEY, memorySession); } catch { /* optional */ }
  }
  return memorySession;
}
