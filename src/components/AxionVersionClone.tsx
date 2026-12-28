import { useState } from "react";
import { M3eIcon } from "@m3e/react/icon";
import { RELEASE_CONFIG } from "../data/release";
import { AxionAtomMark, BrandIcon } from "./BrandMarks";

type CloneScreen = "updater" | "about";

interface AxionVersionCloneProps {
  onOpenChangelog?: () => void;
}

export function AxionVersionClone({ onOpenChangelog }: AxionVersionCloneProps) {
  const { rom, changelog } = RELEASE_CONFIG;
  const [screen, setScreen] = useState<CloneScreen>("updater");
  const [checking, setChecking] = useState(false);
  const [checkNote, setCheckNote] = useState<string | null>(null);
  const [whatsNewOpen, setWhatsNewOpen] = useState(false);

  const handleCheckUpdates = () => {
    if (checking) return;
    setChecking(true);
    setCheckNote(null);
    window.setTimeout(() => {
      setChecking(false);
      setCheckNote("Up-to-date · Latest release installed (Dec 25, 2026)");
    }, 850);
  };

  const latestItems = changelog[0]?.items.slice(0, 4) ?? [];

  return (
    <div className="axclone-wrap">
      <div className="axclone-switcher" role="tablist" aria-label="AxionOS screen preview">
        <button
          type="button"
          role="tab"
          aria-selected={screen === "updater"}
          className={`axclone-switch-btn ${screen === "updater" ? "axclone-switch-btn--active" : ""}`}
          onClick={() => setScreen("updater")}
        >
          System updates
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={screen === "about"}
          className={`axclone-switch-btn ${screen === "about" ? "axclone-switch-btn--active" : ""}`}
          onClick={() => setScreen("about")}
        >
          About phone
        </button>
      </div>

      {/* Pixel-faithful OLED Android screen clone */}
      <div className="axphone" aria-label={`AxionOS ${screen === "updater" ? "System updates" : "About phone"} screen`}>
        {/* Authentic Android 16 status bar */}
        <div className="axphone__status" aria-hidden="true">
          <span className="axphone__time">16:00</span>
          <span className="axphone__dot" />
          <div className="axphone__status-right">
            <span className="axphone__bars">
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className="axphone__batt">100</span>
          </div>
        </div>

        {screen === "updater" ? (
          <div className="axphone__body">
            {/* Top app bar */}
            <div className="axphone__appbar">
              <button
                type="button"
                className="axphone__circle-btn"
                aria-label="Switch to About phone view"
                title="Switch to About phone"
                onClick={() => setScreen("about")}
              >
                <M3eIcon name="arrow_back" />
              </button>
              <span className="axphone__appbar-title">System updates</span>
              <button
                type="button"
                className="axphone__icon-btn"
                aria-label="Toggle What's New"
                title="What's New"
                onClick={() => setWhatsNewOpen((v) => !v)}
              >
                <M3eIcon name="more_vert" />
              </button>
            </div>

            {/* M3E lavender scalloped badge + check */}
            <div className="axupd-hero">
              <div className="axupd-emblem" aria-hidden="true">
                <svg className="axupd-emblem__check-circle" viewBox="0 0 40 40">
                  <circle cx="20" cy="20" r="18" fill="#D5B8F6" />
                  <path
                    d="M12.5 20.5l5 5 10-10.5"
                    fill="none"
                    stroke="#110E17"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <svg className="axupd-emblem__clover" viewBox="0 0 80 80">
                  <path
                    d="M40 4 C51 4 53 16 62 21 C71 26 78 30 78 40 C78 50 69 52 62 59 C55 66 52 76 40 76 C28 76 26 65 18 59 C10 53 2 50 2 40 C2 30 11 27 18 20 C25 13 29 4 40 4 Z"
                    fill="#D5B8F6"
                  />
                </svg>
              </div>

              <div className="axupd-status">Up-to-date</div>
              <div className="axupd-version">AxionOS 2.9</div>
              <div className="axupd-device">POCO F7 Ultra · Community</div>

              <div className="axupd-maintainer-pill">
                <M3eIcon name="person" />
                <span>{rom.maintainer}</span>
              </div>

              <div className="axupd-gradient-bar" aria-hidden="true" />
            </div>

            {/* Grouped M3E version cards */}
            <div className="axupd-group">
              <div className="axupd-row axupd-row--top">
                <BrandIcon name="android" size={18} />
                <div className="axupd-row__text">
                  <strong>Android version</strong>
                  <span>16</span>
                </div>
              </div>
              <div className="axupd-row axupd-row--mid">
                <M3eIcon name="shield" />
                <div className="axupd-row__text">
                  <strong>Security patch</strong>
                  <span>2026-12-01</span>
                </div>
              </div>
              <div className="axupd-row axupd-row--bot">
                <M3eIcon name="calendar_today" />
                <div className="axupd-row__text">
                  <strong>Build date</strong>
                  <span>Dec 25, 2026</span>
                </div>
              </div>
            </div>

            {/* What's New pill */}
            <button
              type="button"
              className="axupd-whatsnew"
              aria-expanded={whatsNewOpen}
              onClick={() => setWhatsNewOpen((v) => !v)}
            >
              <M3eIcon name="article" />
              <span>What&apos;s New?</span>
              <M3eIcon
                name="keyboard_arrow_down"
                className={`axupd-whatsnew__chev ${whatsNewOpen ? "is-open" : ""}`}
              />
            </button>

            {whatsNewOpen && (
              <div className="axupd-sheet">
                <ul>
                  {latestItems.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                {onOpenChangelog && (
                  <button
                    type="button"
                    className="axupd-sheet__more"
                    onClick={onOpenChangelog}
                  >
                    Full changelog
                    <M3eIcon name="arrow_forward" />
                  </button>
                )}
              </div>
            )}

            {/* Check for updates button */}
            <button
              type="button"
              className={`axupd-check-btn ${checking ? "is-checking" : ""}`}
              onClick={handleCheckUpdates}
            >
              <M3eIcon name="refresh" className={checking ? "ax-spin" : ""} />
              <span>{checking ? "Checking for updates…" : "Check for updates"}</span>
            </button>

            {checkNote && (
              <div className="axupd-toast" role="status">
                {checkNote}
              </div>
            )}
          </div>
        ) : (
          /* Authentic clone of AxionOS Settings -> About device (05-about-specs.png) */
          <div className="axphone__body">
            <div className="axphone__appbar">
              <button
                type="button"
                className="axphone__circle-btn"
                aria-label="Back to System updates"
                title="Back to System updates"
                onClick={() => setScreen("updater")}
              >
                <M3eIcon name="arrow_back" />
              </button>
              <span className="axphone__appbar-title">Settings</span>
            </div>

            <div className="axabout-top">
              <div className="axabout-left-col">
                <div className="axabout-card axabout-card--os">
                  <span className="axabout-kicker">AXIONOS</span>
                  <strong className="axabout-ver">2.9</strong>
                  <span className="axabout-maint">{rom.maintainer}</span>
                </div>
                <div className="axabout-card axabout-card--name">
                  <strong>POCO F7 Ultra</strong>
                </div>
              </div>

              <div className="axabout-card axabout-card--preview">
                <div className="axabout-mini-phone">
                  <AxionAtomMark size={26} />
                </div>
              </div>
            </div>

            <div className="axabout-specs">
              <div className="axabout-spec-pair axabout-spec-pair--top">
                <div className="axabout-spec-cell">
                  <M3eIcon name="memory" />
                  <strong>Processor</strong>
                  <span>Snapdragon 8 Elite</span>
                </div>
                <div className="axabout-spec-cell">
                  <M3eIcon name="photo_camera" />
                  <strong>Camera</strong>
                  <span>Rear: 50MP + 50MP + 32MP</span>
                  <span>Front: 32MP</span>
                </div>
              </div>

              <div className="axabout-spec-pair axabout-spec-pair--mid">
                <div className="axabout-spec-cell">
                  <M3eIcon name="layers" />
                  <strong>RAM</strong>
                  <span>12GB / 16GB</span>
                </div>
                <div className="axabout-spec-cell">
                  <M3eIcon name="storage" />
                  <strong>Storage</strong>
                  <span>256GB / 512GB</span>
                </div>
              </div>

              <div className="axabout-spec-pair axabout-spec-pair--bot">
                <div className="axabout-spec-cell">
                  <M3eIcon name="battery_full" />
                  <strong>Battery</strong>
                  <span>5300 mAh</span>
                </div>
                <div className="axabout-spec-cell">
                  <M3eIcon name="mobile" />
                  <strong>Screen</strong>
                  <span>1440 x 3200</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Android gesture bar */}
        <div className="axphone__gesture" aria-hidden="true">
          <span />
        </div>
      </div>
    </div>
  );
}
