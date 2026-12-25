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
    label: "Security & Fingerprint",
    heading: "Ultrasonic fingerprint and Enforcing SELinux.",
    body: "The under-display ultrasonic fingerprint reader, lockscreen PIN, and Enforcing SELinux work out of the box after a clean flash on HyperOS 3 firmware.",
    facts: ["Ultrasonic fingerprint", "SELinux Enforcing", "Signed user build"],
    pose: { screen: "lockscreen", yaw: -0.08, pitch: 0.02, distance: 0.365 },
    mobileImage: SCREEN_SOURCES.lockscreen.src,
    mobileAlt: "AxionOS v2.9 lockscreen with ultrasonic fingerprint ring on POCO F7 Ultra",
  },
  {
    id: "vanilla",
    label: "Vanilla Android",
    heading: "No preinstalled Google apps or Xiaomi bloat.",
    body: "Only core system apps are preinstalled. Pick the Privacy build for Vanadium WebView and non-Google network defaults, or the Vanilla build if you want to sideload MindTheGapps.",
    facts: ["No Google apps included", "Vanilla or Privacy flavor", "Optional MindTheGapps"],
    pose: { screen: "drawer", yaw: 0.2, pitch: -0.02, distance: 0.356 },
    mobileImage: SCREEN_SOURCES.drawer.src,
    mobileAlt: "AxionOS v2.9 app drawer on POCO F7 Ultra",
  },
  {
    id: "display",
    label: "Display & Connectivity",
    heading: "120 Hz AMOLED, stereo audio, and full radio support.",
    body: "The 6.67-inch 2K 120 Hz screen, auto-brightness, stereo speakers, volume steps, and vibration all work properly alongside Wi-Fi 7, Bluetooth audio, NFC, IR blaster, and VoLTE.",
    facts: ['6.67" 2K 120 Hz AMOLED', "Stereo audio & haptics", "Wi-Fi 7, NFC, IR & VoLTE"],
    pose: { screen: "quicksettings", yaw: -0.18, pitch: 0.025, distance: 0.356 },
    mobileImage: SCREEN_SOURCES.quicksettings.src,
    mobileAlt: "AxionOS v2.9 Quick Settings panel on POCO F7 Ultra",
  },
  {
    id: "camera",
    label: "Cameras",
    heading: "Stock MiuiCamera alongside Camera2.",
    body: "Stock MiuiCamera is included for 4K60 and 8K24 video, Pro mode, Portrait, Panorama, and all three rear lenses plus the 32 MP front camera. Camera2 apps like Aperture and banking QR scanners work alongside it.",
    facts: ["50 + 50 + 32 MP rear, 32 MP front", "4K60 & 8K24 video", "MiuiCamera + Camera2"],
    pose: { screen: "home", yaw: Math.PI + 0.16, pitch: 0.03, distance: 0.35 },
  },
  {
    id: "longevity",
    label: "Battery & Updates",
    heading: "Charging limit, battery health, and OTA updates.",
    body: "Charging Control lets you cap charging on the 5300 mAh battery, Device Diagnostics reads battery health and cycle count, and updates install through Settings > System > Updater.",
    facts: ["5300 mAh battery", "Charging limit & health", "Built-in OTA updates"],
    pose: { screen: "about", yaw: 0.04, pitch: 0.0, distance: 0.36 },
    mobileImage: SCREEN_SOURCES.about.src,
    mobileAlt: "AxionOS v2.9 device overview showing POCO F7 Ultra and Snapdragon 8 Elite",
  },
];

export function OverviewPage({ onNavigate }: OverviewPageProps) {
  const { rom, device } = RELEASE_CONFIG;

  const [activeIndex, setActiveIndex] = useState(0);
  const [finish, setFinish] = useState<FinishPreset>("black");

  const chapterRefs = useRef<Array<HTMLElement | null>>([]);
  const scrollTRef = useRef(0);

  const poses = useMemo(() => STORY_CHAPTERS.map((c) => c.pose), []);

  // Continuous pixel-accurate scroll progress across the 5 POCO F7 Ultra chapters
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

  return (
    <div className="overview-root">
      {/* Opening */}
      <section className="ax-opening" aria-labelledby="hero-heading">
        <div className="container ax-opening__inner">
          <p className="ax-opening__meta">
            <span translate="no">{device.fullName}</span> (<code translate="no">{device.codename}</code>) · {rom.androidVersion}
          </p>

          <h1 id="hero-heading" className="ax-opening__title" translate="no">
            AxionOS <span>2.9</span>
          </h1>

          <p className="ax-opening__lead">
            Unofficial <span translate="no">AxionOS v2.9 NOESIS</span> build for the{" "}
            <span translate="no">{device.name}</span> on{" "}
            <span translate="no">{device.firmwareBaseline}</span> firmware. Ships Vanilla without
            Google apps, with stock MiuiCamera included and an optional Privacy build.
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
              Install guide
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
                  <p className="ax-chapter__label">{chapter.label}</p>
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

      {/* Documentation Links & Complete Categorized Specifications */}
      <section className="overview-main-section">
        <div className="container">
          <div className="overview-docs-grid">
            <div className="overview-prose">
              <h2 className="wiki-h2">Documentation</h2>
              <ul className="wiki-list">
                <li>
                  <a
                    href="#/install"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate("install");
                    }}
                  >
                    <strong>Installation guide</strong>
                  </a>
                  : clean flash steps for Privacy, Vanilla, or Vanilla with MindTheGapps.
                </li>
                <li>
                  <a
                    href="#/guides"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate("guides");
                    }}
                  >
                    <strong>Guides, backup &amp; rooting</strong>
                  </a>
                  : unrooted &amp; NeoBackup migration, KernelSU-Next / Magisk rooting, OTA survival, and HyperOS rollback.
                </li>
                <li>
                  <a
                    href="#/modules"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate("modules");
                    }}
                  >
                    <strong>Architecture &amp; privacy options</strong>
                  </a>
                  : how the core ROM, MiuiCamera, and optional privacy overlay fit together.
                </li>
                <li>
                  <a
                    href="#/downloads"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate("downloads");
                    }}
                  >
                    <strong>Downloads &amp; hardware status</strong>
                  </a>
                  : signed release files, SHA-256 checksums, hardware test status, and release notes.
                </li>
                <li>
                  <a
                    href="#/build"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate("build");
                    }}
                  >
                    <strong>Build from source &amp; FAQ</strong>
                  </a>
                  : WSL 2 build instructions, patch setup, and returning to stock HyperOS 3.
                </li>
              </ul>
            </div>

            <div className="overview-prose">
              <h2 className="wiki-h2">Build flavors</h2>
              <p>
                Both builds share the same kernel, SELinux policy, ultrasonic fingerprint stack, and
                camera apps. Choose the one that fits how you use Android:
              </p>
              <ul className="wiki-list">
                <li>
                  <strong>Privacy + MiuiCamera:</strong> includes Vanadium WebView, GrapheneOS SUPL
                  proxy, Quad9 DNS, and disables ROM analytics and Google connectivity checks.
                </li>
                <li>
                  <strong>Vanilla + MiuiCamera:</strong> uses standard AOSP WebView and network
                  settings. Use this build if you plan to sideload MindTheGapps.
                </li>
              </ul>
            </div>
          </div>

          <div className="specs-section" id="specifications">
            <div className="specs-section__head">
              <h2 className="wiki-h2">Device &amp; ROM specifications</h2>
              <p className="wiki-muted">
                Hardware specifications for the{" "}
                <span translate="no">{device.fullName}</span> (<code translate="no">{device.codename}</code>)
                paired with this <span translate="no">{rom.name}</span> build.
              </p>
            </div>

            <div className="specs-layout">
              <div className="specs-card specs-card--hardware">
                <div className="specs-card__header">
                  <h3 className="specs-card__title">Hardware Specifications</h3>
                  <span className="specs-card__sub" translate="no">
                    Xiaomi POCO F7 Ultra (miro)
                  </span>
                </div>

                <table className="specs-table">
                  <caption className="visually-hidden">
                    Xiaomi POCO F7 Ultra hardware specifications
                  </caption>
                  <tbody>
                    {device.specCategories.map((category) => (
                      <SpecCategoryBlock key={category.title} category={category} />
                    ))}
                  </tbody>
                </table>
              </div>

              <aside className="specs-card specs-card--rom" aria-label="ROM and build information">
                <div className="specs-card__header">
                  <h3 className="specs-card__title">ROM &amp; Build Info</h3>
                  <span className="specs-card__sub" translate="no">
                    {rom.branch}
                  </span>
                </div>

                <table className="specs-table specs-table--compact">
                  <caption className="visually-hidden">AxionOS v2.9 NOESIS build details</caption>
                  <tbody>
                    {device.romSpecs.map((row) => (
                      <tr key={row.label}>
                        <th scope="row">{row.label}</th>
                        <td>{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </aside>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function SpecCategoryBlock({
  category,
}: {
  category: { title: string; rows: Array<{ label: string; value: string }> };
}) {
  return (
    <>
      <tr className="specs-table__group">
        <th colSpan={2} scope="colgroup">
          {category.title}
        </th>
      </tr>
      {category.rows.map((row) => (
        <tr key={`${category.title}-${row.label}`}>
          <th scope="row">{row.label}</th>
          <td>{row.value}</td>
        </tr>
      ))}
    </>
  );
}
