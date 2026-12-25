import { M3eIcon } from "@m3e/react/icon";
import chromeIconUrl from "../assets/icons/chrome.svg";
import edgeIconUrl from "../assets/icons/edge.svg";
import heliumIconUrl from "../assets/icons/helium.svg";
import chromiumIconUrl from "../assets/icons/chromium.svg";
import githubIconUrl from "../assets/icons/github.svg";
import androidIconUrl from "../assets/icons/android.svg";
import localsendIconUrl from "../assets/icons/localsend.svg";

export type BrandIconName =
  | "chrome"
  | "edge"
  | "helium"
  | "chromium"
  | "github"
  | "android"
  | "localsend";

const MONOCHROME_BRANDS: Partial<Record<BrandIconName, string>> = {
  chrome: chromeIconUrl,
  edge: edgeIconUrl,
  github: githubIconUrl,
  android: androidIconUrl,
  localsend: localsendIconUrl,
};

const COLOR_BRANDS: Partial<Record<BrandIconName, string>> = {
  helium: heliumIconUrl,
  chromium: chromiumIconUrl,
};

/**
 * Renders a locally bundled brand SVG from src/assets/icons/.
 * Monochrome icons use CSS mask-image + currentColor so they adapt cleanly across Dark, Light, and OLED themes.
 * Multi-color brand marks (Helium, Chromium) render directly as local <img> assets with zero external requests.
 */
export function BrandIcon({ name, size = 20 }: { name: BrandIconName; size?: number }) {
  const colorUrl = COLOR_BRANDS[name];
  if (colorUrl) {
    return (
      <img
        src={colorUrl}
        alt=""
        aria-hidden="true"
        width={size}
        height={size}
        className="brand-icon brand-icon--color"
      />
    );
  }

  const maskUrl = MONOCHROME_BRANDS[name];
  return (
    <span
      aria-hidden="true"
      className="brand-icon brand-icon--mono"
      style={{
        width: size,
        height: size,
        WebkitMaskImage: `url("${maskUrl}")`,
        maskImage: `url("${maskUrl}")`,
      }}
    />
  );
}

/** AxionOS geometric atom brand mark */
export function AxionAtomMark({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="axion-mark"
    >
      <g stroke="currentColor" strokeWidth="3.6" strokeLinecap="round">
        <ellipse cx="32" cy="32" rx="22" ry="10.5" transform="rotate(42 32 32)" />
        <ellipse cx="32" cy="32" rx="22" ry="10.5" transform="rotate(-42 32 32)" />
      </g>
      <circle cx="45" cy="19" r="3.4" fill="currentColor" />
      <circle cx="19" cy="45" r="3.4" fill="currentColor" />
    </svg>
  );
}

/** Flavor badges powered strictly by @m3e/icons */
export function PrivacyShieldMark() {
  return (
    <span className="choice-icon-badge" aria-hidden="true">
      <M3eIcon name="shield" />
    </span>
  );
}

export function VanillaMark() {
  return (
    <span className="choice-icon-badge" aria-hidden="true">
      <M3eIcon name="layers" />
    </span>
  );
}

export function GAppsMark() {
  return (
    <span className="choice-icon-badge" aria-hidden="true">
      <M3eIcon name="apps" />
    </span>
  );
}
