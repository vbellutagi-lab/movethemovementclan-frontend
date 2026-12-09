"use client";

import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

/* Meta (Facebook/Instagram) Pixel with an opt-out cookie bar.
   Matches the privacy policy (sections 2, 4 and 5):
   - The pixel runs by default, including while the visitor hasn't chosen yet.
   - Decline stops it, deletes Meta's cookies, and keeps it off on later visits.
   - NOTE: under India's DPDP Act, ignoring the bar is not consent. Before its
     consent rules take effect (~mid-2027), switch back to loading only after
     Accept: change `consent !== "denied"` to `consent === "granted"` in
     `allowed()` and reword the policy.
   - The choice is remembered on the device; "Cookie settings" in the footer
     reopens the bar so it can be changed at any time.
   - Automatic event detection is off: Meta only gets the events we send
     (PageView, Lead, Contact), never names, phone numbers, emails or messages.
   - Loads on production deploys only, so dev and Vercel previews don't pollute
     the ad data. The bar itself shows everywhere so it can be checked locally. */

const PIXEL_ID = "1147897391182257";
const ENABLED = process.env.NEXT_PUBLIC_VERCEL_ENV === "production";
const STORAGE_KEY = "mv-cookie-consent";
const OPEN_EVENT = "mv:cookie-settings";

type Consent = "granted" | "denied";

type Fbq = (...args: unknown[]) => void;
declare global {
  interface Window {
    fbq?: Fbq;
  }
}

function readConsent(): Consent | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

// Tracking is allowed unless the visitor has declined.
function allowed(consent: Consent | null) {
  return consent !== "denied";
}

function fbq(...args: unknown[]) {
  if (!ENABLED || typeof window === "undefined") return;
  if (!allowed(readConsent())) return;
  window.fbq?.(...args);
}

/** Lead: someone started an enquiry (tapped the button that opens WhatsApp/email). `source` is a label, never personal data. */
export function trackLead(source: string) {
  fbq("track", "Lead", { content_name: source });
}

/** Contact: someone tapped a WhatsApp or phone link. */
export function trackContact(method: "whatsapp" | "call") {
  fbq("track", "Contact", { content_name: method });
}

/** Footer link that reopens the cookie bar. */
export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
    >
      Cookie settings
    </button>
  );
}

// Remove Meta's first-party cookies after a Decline.
function clearMetaCookies() {
  const host = location.hostname.replace(/^www\./, "");
  for (const name of ["_fbp", "_fbc"]) {
    for (const domain of ["", `; domain=.${host}`]) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
    }
  }
}

export function MetaPixel() {
  const pathname = usePathname();
  const [consent, setConsent] = useState<Consent | null>(null);
  // Don't load anything until the saved choice has been read, so a past Decline is honoured.
  const [ready, setReady] = useState(false);
  const [barOpen, setBarOpen] = useState(false);
  const lastPath = useRef<string | null>(null);

  // Read the saved choice after mount (localStorage isn't available on the server).
  useEffect(() => {
    const saved = readConsent();
    setConsent(saved);
    setReady(true);
    setBarOpen(saved === null);
    const open = () => setBarOpen(true);
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  // The init snippet sends the first PageView; send one per later client-side navigation.
  useEffect(() => {
    if (lastPath.current !== null && lastPath.current !== pathname) fbq("track", "PageView");
    lastPath.current = pathname;
  }, [pathname]);

  const choose = useCallback((value: Consent) => {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* private mode: the choice lasts for this visit only */
    }
    setConsent(value);
    setBarOpen(false);
    if (value === "denied") {
      // If the pixel was already running this visit, stop it and drop its cookies.
      window.fbq?.("consent", "revoke");
      clearMetaCookies();
    } else {
      window.fbq?.("consent", "grant");
    }
  }, []);

  return (
    <>
      {ENABLED && ready && allowed(consent) ? (
        <>
          <Script id="meta-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('set','autoConfig',false,'${PIXEL_ID}');
fbq('init','${PIXEL_ID}');fbq('track','PageView');`}
          </Script>
        </>
      ) : null}

      {barOpen ? (
        <div className="mvCookieBar" role="region" aria-label="Cookie notice">
          <p>
            We use cookies to measure our ads.{" "}
            <Link href="/privacy-policy">Privacy policy</Link>
          </p>
          <div className="actions">
            <button type="button" className="mvBtn secondary" onClick={() => choose("denied")}>
              Decline
            </button>
            <button type="button" className="mvBtn primary" onClick={() => choose("granted")}>
              Accept
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
