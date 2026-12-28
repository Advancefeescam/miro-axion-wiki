import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { M3eButton } from "@m3e/react/button";
import { M3eIcon } from "@m3e/react/icon";
import { RELEASE_CONFIG } from "../data/release";
import {
  Poco3DViewer,
  SCREEN_SOURCES,
  type DevicePose,
  type FinishPreset,
} from "../components/Poco3DViewer";
import type { PageRoute } from "../components/TopNav";

interface OverviewPageProps {
  onNavigate: (route: PageRoute) => void;
}

interface StoryChapter {
  id: string;
  label: string;
  heading: string;
  body: string;
  facts: string[];
  pose: DevicePose;
  mobileImage?: string;
  mobileAlt?: string;
}

const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: "lockscreen",
    label: "Security and fingerprint",
    heading: "Ultrasonic fingerprint and Enforcing SELinux.",
    body: "The Goodix under-display ultrasonic sensor, hardware-backed lockscreen PIN, and Enforcing SELinux work out of the box after a clean flash on HyperOS 3 firmware.",
    facts: ["Goodix ultrasonic UDFPS", "SELinux Enforcing", "Private release-keys"],
    pose: { screen: "lockscreen", yaw: -0.08, pitch: 0.02, distance: 0.365 },
    mobileImage: SCREEN_SOURCES.lockscreen.src,
    mobileAlt: "AxionOS v2.9 lockscreen with ultrasonic fingerprint ring on POCO F7 Ultra",
  },
  {
    id: "vanilla",
    label: "Vanilla and Privacy flavors",
    heading: "No preinstalled Google apps or Xiaomi bloat.",
    body: "Only core system apps ship preinstalled. Choose Privacy for Vanadium WebView, GrapheneOS SUPL, Quad9 DNS, and blocked DSU endpoints, or Vanilla if you plan to sideload MindTheGapps or NikGapps.",
    facts: ["No preinstalled GApps", "Vanilla or Privacy channel", "MindTheGapps & NikGapps ready"],
    pose: { screen: "drawer", yaw: 0.2, pitch: -0.02, distance: 0.356 },
    mobileImage: SCREEN_SOURCES.drawer.src,
    mobileAlt: "AxionOS v2.9 app drawer on POCO F7 Ultra",
  },
  {
    id: "display",
    label: "Display and radios",
    heading: "60, 90, and 120 Hz AMOLED with calibrated brightness.",
    body: "Native Minimum and Peak refresh rate pickers let the 6.67-inch 2K panel idle at 60 Hz and scale to 120 Hz while scrolling, paired with smooth auto-brightness, stereo speakers, Wi-Fi 7, NFC, IR blaster, and VoLTE.",
    facts: ["60 / 90 / 120 Hz controls", "Adaptive Brightness learning", "Wi-Fi 7, NFC, IR & VoLTE"],
    pose: { screen: "quicksettings", yaw: -0.18, pitch: 0.025, distance: 0.356 },
    mobileImage: SCREEN_SOURCES.quicksettings.src,
    mobileAlt: "AxionOS v2.9 Quick Settings panel on POCO F7 Ultra",
  },
  {
    id: "camera",
    label: "Camera stack",
    heading: "Stock MiuiCamera alongside open-source Camera2.",
    body: "Stock HyperOS 3 MiuiCamera runs with all 68 Hexagon v79 BitML NPU models for 4K60, 8K24, Pro, Portrait, and all three rear lenses. Aperture and third-party Camera2 apps switch cleanly without provider crashes or stuck CPU load.",
    facts: ["50 + 50 + 32 MP rear, 32 MP front", "4K60 & 8K24 video", "MiuiCamera + Camera2"],
    pose: { screen: "home", yaw: Math.PI + 0.16, pitch: 0.03, distance: 0.35 },
  },
  {
    id: "longevity",
    label: "Battery and updates",
    heading: "Charge limit, battery health, and dual-channel OTA.",
    body: "Charging Control caps charge levels on the 5300 mAh battery, Device Diagnostics reports accurate battery health and cycles, and updates stream directly from SourceForge mirrors in System updates.",
    facts: ["5300 mAh + charge limit", "Battery health & cycle count", "SourceForge OTA updates"],
    pose: { screen: "about", yaw: 0.04, pitch: 0.0, distance: 0.36 },
    mobileImage: SCREEN_SOURCES.about.src,
    mobileAlt: "AxionOS v2.9 device overview showing POCO F7 Ultra and Snapdragon 8 Elite",
  },
];

const DOC_LINKS: Array<{
  route: PageRoute;
  href: string;
  title: string;
  summary: string;
}> = [
  {
    route: "install",
    href: "#/install",
    title: "WebUSB & CLI Installation",
    summary: "Flash Privacy, Vanilla, or Vanilla with GApps directly from Chrome or Edge, or follow the manual terminal steps.",
  },
  {
    route: "guides",
    href: "#/guides",
    title: "Backup, Rooting & Recovery Guides",
    summary: "Unrooted & NeoBackup migrations, KernelSU-Next / Magisk WebUSB root flasher, OTA survival, and HyperOS rollback.",
  },
  {
    route: "downloads",
    href: "#/downloads",
    title: "Downloads, Checksums & Hardware Status",
    summary: "Signed Fastboot and OTA packages on SourceForge + Google Drive mirrors, SHA-256 hashes, and live hardware test notes.",
  },
  {
    route: "modules",
    href: "#/modules",
    title: "Architecture & Privacy Modules",
    summary: "How the core SM8750 bring-up, stock MiuiCamera runtime, and modular vendor/privacy layer fit together.",
  },
  {
    route: "build",
    href: "#/build",
    title: "Build from Source (WSL 2) & FAQ",
    summary: "Sync lineage-23.2, apply all 67 patches across 12 repositories, run the 51-check validator, and package Fastboot ZIPs.",
  },
];

export function OverviewPage({ onNavigate }: OverviewPageProps) {
  const { rom, device } = RELEASE_CONFIG;

  const [activeIndex, setActiveIndex] = useState(0);
  const [finish, setFinish] = useState<FinishPreset>("black");

  const chapterRefs = useRef<Array<HTMLElement | null>>([]);
  const scrollTRef = useRef(0);

  const poses = useMemo(() => STORY_CHAPTERS.map((c) => c.pose), []);

  useEffect(() => {
    let rafId = 0;

    const computeScrollT = () => {
      rafId = 0;
      const els = chapterRefs.current;
      const centers: number[] = [];
      for (let i = 0; i < STORY_CHAPTERS.length; i++) {
        const el = els[i];
        if (!el) return;
        const rect = el.getBoundingClientRect();
        centers.push(rect.top + rect.height * 0.5);
      }

      const vpCenter = window.innerHeight * 0.5;
      let t = 0;

      if (vpCenter <= centers[0]) {
        t = 0;
      } else if (vpCenter >= centers[centers.length - 1]) {
        t = centers.length - 1;
      } else {
        for (let i = 0; i < centers.length - 1; i++) {
          const c0 = centers[i];
          const c1 = centers[i + 1];
          if (vpCenter >= c0 && vpCenter <= c1) {
            const span = Math.max(1, c1 - c0);
            t = i + (vpCenter - c0) / span;
            break;
          }
        }
      }

      scrollTRef.current = t;
      const nearest = Math.max(0, Math.min(STORY_CHAPTERS.length - 1, Math.round(t)));
      setActiveIndex((prev) => (prev === nearest ? prev : nearest));
    };

    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(computeScrollT);
      }
    };

    computeScrollT();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const jumpToChapter = useCallback((idx: number) => {
    setActiveIndex(idx);
    const target = chapterRefs.current[idx];
    if (target) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    }
  }, []);

  const activeChapter = STORY_CHAPTERS[activeIndex] ?? STORY_CHAPTERS[0];

  const leftSpecCategories = device.specCategories.slice(0, 2);
  const rightSpecCategories = device.specCategories.slice(2, 4);

  return (
    <div className="overview-root">
      {/* Compact Editorial Opening */}
      <section className="ax-opening" aria-labelledby="hero-heading">
        <div className="container ax-opening__inner">
          <h1 id="hero-heading" className="ax-opening__title" translate="no">
            AxionOS 2.9 NOESIS
          </h1>

          <p className="ax-opening__lead">
            Unofficial Android 16 QPR2 build for Xiaomi POCO F7 Ultra and Redmi K80 Pro (
            <code translate="no">{device.codename}</code>) on{" "}
            <span translate="no">{device.firmwareBaseline}</span> firmware, with stock MiuiCamera,
            dual-channel OTA updates, and a browser WebUSB installer.
          </p>

          <div className="ax-opening__actions">
            <M3eButton
              id="hero-install-btn"
              variant="filled"
              size="medium"
              href="#/install"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("install");
              }}
            >
              <M3eIcon slot="icon" name="usb" />
              Install in browser
            </M3eButton>
            <M3eButton
              id="hero-downloads-btn"
              variant="outlined"
              size="medium"
              href="#/downloads"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("downloads");
              }}
            >
              <M3eIcon slot="icon" name="download" />
              Downloads &amp; status
            </M3eButton>
          </div>

          <dl className="ax-opening__facts" aria-label="Latest release summary">
            <div>
              <dt>Release</dt>
              <dd>{rom.releaseDate}</dd>
            </div>
            <div>
              <dt>Base</dt>
              <dd translate="no">Android 16 QPR2</dd>
            </div>
            <div>
              <dt>Kernel</dt>
              <dd translate="no">Linux 6.6.118 GKI</dd>
            </div>
            <div>
              <dt>Security</dt>
              <dd>SELinux Enforcing</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Scroll-Driven 3D POCO F7 Ultra Showcase */}
      <section className="ax-story" aria-label="POCO F7 Ultra showcase">
        <div className="container ax-story__grid">
          <div className="ax-story__chapters">
            {STORY_CHAPTERS.map((chapter, idx) => {
              const isActive = activeIndex === idx;
              return (
                <article
                  key={chapter.id}
                  id={`chapter-${chapter.id}`}
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  className={`ax-chapter ${isActive ? "ax-chapter--active" : ""}`}
                >
                  <h2 className="ax-chapter__heading">{chapter.heading}</h2>
                  <p className="ax-chapter__body">{chapter.body}</p>
                  <ul className="ax-chapter__facts" aria-label={`${chapter.label} highlights`}>
                    {chapter.facts.map((fact) => (
                      <li key={fact}>{fact}</li>
                    ))}
                  </ul>

                  {chapter.mobileImage && (
                    <figure className="ax-chapter__mobile-shot">
                      <img
                        src={chapter.mobileImage}
                        alt={chapter.mobileAlt ?? chapter.heading}
                        width={720}
                        height={1600}
                        loading={idx === 0 ? "eager" : "lazy"}
                      />
                    </figure>
                  )}
                </article>
              );
            })}
          </div>

          <div className="ax-story__stage-col">
            <div className="ax-stage-sticky">
              <div className="ax-stage-canvas-wrap">
                <Poco3DViewer
                  poses={poses}
                  activeIndex={activeIndex}
                  finish={finish}
                  scrollTRef={scrollTRef}
                  ariaLabel={`POCO F7 Ultra 3D hardware model displaying ${activeChapter.label}`}
                />
              </div>

              <div className="ax-stage-meta">
                <div className="ax-finish-swatches" role="group" aria-label="POCO F7 Ultra finish">
                  <button
                    id="finish-black"
                    type="button"
                    className={`ax-swatch ${finish === "black" ? "ax-swatch--active" : ""}`}
                    aria-label="Obsidian Black finish"
                    aria-pressed={finish === "black"}
                    title="Obsidian Black"
                    onClick={() => setFinish("black")}
                  >
                    <span className="ax-swatch__dot" style={{ backgroundColor: "#23252a" }} />
                  </button>
                  <button
                    id="finish-yellow"
                    type="button"
                    className={`ax-swatch ${finish === "yellow" ? "ax-swatch--active" : ""}`}
                    aria-label="POCO Yellow finish"
                    aria-pressed={finish === "yellow"}
                    title="POCO Yellow"
                    onClick={() => setFinish("yellow")}
                  >
                    <span className="ax-swatch__dot" style={{ backgroundColor: "#e2b21c" }} />
                  </button>
                </div>

                <nav className="ax-chapter-rail" aria-label="Showcase chapters">
                  {STORY_CHAPTERS.map((chapter, idx) => (
                    <button
                      key={chapter.id}
                      type="button"
                      className={`ax-rail-dot ${activeIndex === idx ? "ax-rail-dot--active" : ""}`}
                      aria-label={`Jump to ${chapter.label}`}
                      aria-current={activeIndex === idx ? "step" : undefined}
                      onClick={() => jumpToChapter(idx)}
                    />
                  ))}
                </nav>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Flat Editorial Documentation Index & Flavor Comparison */}
      <section className="overview-main-section">
        <div className="container">
          <div className="overview-docs-grid">
            <div className="overview-prose">
              <h2 className="wiki-h2">Documentation</h2>
              <nav className="editorial-index" aria-label="Documentation sections">
                {DOC_LINKS.map((item) => (
                  <a
                    key={item.route}
                    href={item.href}
                    className="editorial-index__row"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.route);
                    }}
                  >
                    <span className="editorial-index__copy">
                      <strong className="editorial-index__title">{item.title}</strong>
                      <span className="editorial-index__desc">{item.summary}</span>
                    </span>
                    <M3eIcon name="chevron_right" className="editorial-index__arrow" />
                  </a>
                ))}
              </nav>
            </div>

            <div className="overview-prose">
              <h2 className="wiki-h2">Two isolated build flavors</h2>
              <p className="wiki-muted">
                Both flavors share the exact same kernel, SELinux policy, ultrasonic fingerprint
                stack, and stock MiuiCamera. Each ships its own Updater channel so builds never
                cross-flash.
              </p>

              <div className="flavor-compare-list">
                <div className="flavor-compare-item">
                  <div className="flavor-compare-item__head">
                    <strong>Privacy + MiuiCamera</strong>
                    <span className="dl-size">De-Googled</span>
                  </div>
                  <p>
                    Includes Vanadium WebView, GrapheneOS SUPL proxy, Quad9 fallback DNS, non-Google
                    captive portal and NTP, blocked DSU Loader, and telemetry stripped. Do not flash
                    GApps on this build.
                  </p>
                </div>

                <div className="flavor-compare-item">
                  <div className="flavor-compare-item__head">
                    <strong>Vanilla + MiuiCamera</strong>
                    <span className="dl-size">FOSS or GApps</span>
                  </div>
                  <p>
                    Standard AOSP WebView and networking defaults with zero preinstalled Google
                    apps. Use as-is for pure FOSS, or sideload MindTheGapps or NikGapps (Android 16
                    ARM64) for Play Store, RCS, and Android Auto.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Balanced Specifications Section (Horizontal ROM Bar + 2x2 Hardware Grid — Zero Void) */}
          <div className="specs-section" id="specifications">
            <div className="specs-section__head">
              <h2 className="wiki-h2">Device &amp; ROM specifications</h2>
              <p className="wiki-muted">
                Verified hardware specifications for the{" "}
                <span translate="no">{device.fullName}</span> (
                <code translate="no">{device.codename}</code>) paired with this{" "}
                <span translate="no">{rom.name}</span> release.
              </p>
            </div>

            {/* Full-width ROM & Build Summary Bar */}
            <div className="rom-spec-bar" aria-label="ROM and build metadata">
              {device.romSpecs.map((row) => (
                <div key={row.label} className="rom-spec-cell">
                  <span className="rom-spec-cell__label">{row.label}</span>
                  <strong className="rom-spec-cell__val">{row.value}</strong>
                </div>
              ))}
            </div>

            {/* Balanced 2-Column Hardware Specification Grid */}
            <div className="specs-balanced-grid">
              <div className="specs-column">
                {leftSpecCategories.map((category) => (
                  <SpecCategoryTable key={category.title} category={category} />
                ))}
              </div>
              <div className="specs-column">
                {rightSpecCategories.map((category) => (
                  <SpecCategoryTable key={category.title} category={category} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function SpecCategoryTable({
  category,
}: {
  category: { title: string; rows: Array<{ label: string; value: string }> };
}) {
  return (
    <section className="spec-group" aria-label={category.title}>
      <h3 className="spec-group__title">{category.title}</h3>
      <dl className="spec-dl">
        {category.rows.map((row) => (
          <div key={`${category.title}-${row.label}`} className="spec-dl__row">
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
