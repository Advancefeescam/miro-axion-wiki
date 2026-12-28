import { useMemo, useState } from "react";
import { M3eButton } from "@m3e/react/button";
import { M3eFilterChip, M3eFilterChipSet } from "@m3e/react/chips";
import { M3eIcon } from "@m3e/react/icon";
import { RELEASE_CONFIG, type StatusLevel } from "../data/release";
import { AxionVersionClone } from "../components/AxionVersionClone";
import { PrivacyShieldMark, VanillaMark } from "../components/BrandMarks";
import type { PageRoute } from "../components/TopNav";
import { copyToClipboard } from "../utils/clipboard";

type StatusFilter = "All" | StatusLevel;
type ReleaseTab = "privacy" | "vanilla";

interface DownloadsPageProps {
  onNavigate: (route: PageRoute) => void;
  onOpenGuide?: (slug: string) => void;
}

const FLAVOR_FOLDERS: Record<
  ReleaseTab,
  { folderUrl: string; imagesUrl: string; label: string; note: string }
> = {
  privacy: {
    folderUrl: "https://drive.google.com/drive/folders/169vQPc3eOqH-LZ-Z9oShlKu5DUTU9APn",
    imagesUrl: "https://drive.google.com/drive/folders/1UkxYcZCuBeTfkE_K_oqq-WGJP77Nz0iM",
    label: "Privacy + MiuiCamera",
    note: "Vanadium WebView, GrapheneOS SUPL, Quad9 DNS, and non-Google captive portal and NTP endpoints. Do not flash GApps on this build.",
  },
  vanilla: {
    folderUrl: "https://drive.google.com/drive/folders/1EsAFYSY5pBWFP0r6cJf4uMGsDb2KMyW2",
    imagesUrl: "https://drive.google.com/drive/folders/1-PLchsiYrEdISOVM5ufgeX6-1ZweNIRy",
    label: "Vanilla + MiuiCamera",
    note: "Clean AOSP networking and WebView with stock proprietary MiuiCamera. No Google apps are preinstalled; MindTheGapps can be sideloaded separately. This build is not fully FOSS because MiuiCamera is proprietary.",
  },
};

function statusClassFor(status: StatusLevel): string {
  switch (status) {
    case "Verified":
      return "status-label status-label--verified";
    case "Known note":
      return "status-label status-label--quirk";
    case "Optional":
      return "status-label status-label--optin";
  }
}

export function DownloadsPage({ onNavigate, onOpenGuide }: DownloadsPageProps) {
  const [flavorTab, setFlavorTab] = useState<ReleaseTab>("privacy");
  const [filter, setFilter] = useState<StatusFilter>("All");
  const { rom, gapps, downloads, hardwareMatrix, knownQuirks, changelog } = RELEASE_CONFIG;

  const fastbootArtifact =
    downloads.find((d) => d.id === `axion-${flavorTab}-fastboot`) ?? downloads[0];
  const otaArtifact = downloads.find((d) => d.id === `axion-${flavorTab}`) ?? downloads[2];
  const flavorMeta = FLAVOR_FOLDERS[flavorTab];

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      All: hardwareMatrix.length,
      Verified: 0,
      "Known note": 0,
      Optional: 0,
    };
    for (const row of hardwareMatrix) {
      counts[row.status]++;
    }
    return counts;
  }, [hardwareMatrix]);

  const filteredRows = useMemo(() => {
    if (filter === "All") return hardwareMatrix;
    return hardwareMatrix.filter((row) => row.status === filter);
  }, [filter, hardwareMatrix]);

  const filterOptions: StatusFilter[] = ["All", "Verified", "Known note", "Optional"];

  return (
    <div className="container">
      <div className="wiki-wide-col">
        <a
          href="#/"
          className="back-link"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("overview");
          }}
        >
          <M3eIcon name="chevron_left" />
          Back to overview
        </a>

        <div className="downloads-hero-split">
          <div className="downloads-hero-split__main">
            <h1 className="wiki-title">Downloads &amp; Current Version</h1>
            <p className="wiki-lead page-head-lead">
              Signed <code>user</code> builds for POCO F7 Ultra (<code>miro</code>) · {rom.name} ·{" "}
              Released {rom.releaseDate}
            </p>

            <div className="downloads-hero-actions">
              <M3eButton
                id="downloads-open-webusb"
                variant="filled"
                size="small"
                onClick={() => onNavigate("install")}
              >
                <M3eIcon slot="icon" name="usb" />
                Install in browser
              </M3eButton>
              <M3eButton
                id="downloads-open-backup"
                variant="outlined"
                size="small"
                onClick={() =>
                  onOpenGuide ? onOpenGuide("backup-migration") : onNavigate("guides")
                }
              >
                <M3eIcon slot="icon" name="settings_backup_restore" />
                Backup guide
              </M3eButton>
            </div>

            {/* Flavor selector tabs */}
            <div className="install-mode-tabs" role="tablist" aria-label="Build flavor">
              <button
                id="dl-tab-privacy"
                type="button"
                role="tab"
                aria-selected={flavorTab === "privacy"}
                className="install-mode-tab"
                onClick={() => setFlavorTab("privacy")}
              >
                <PrivacyShieldMark />
                <span>Privacy + MiuiCamera</span>
              </button>
              <button
                id="dl-tab-vanilla"
                type="button"
                role="tab"
                aria-selected={flavorTab === "vanilla"}
                className="install-mode-tab"
                onClick={() => setFlavorTab("vanilla")}
              >
                <VanillaMark />
                <span>Vanilla + MiuiCamera</span>
              </button>
            </div>

            <p className="dl-flavor-note">{flavorMeta.note}</p>
          </div>

          <aside className="downloads-hero-split__phone" aria-label="Current version preview">
            <AxionVersionClone
              onOpenChangelog={() => {
                document
                  .getElementById("changelog-heading")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            />
          </aside>
        </div>

        {/* 2-column primary download grid for selected flavor */}
        <div className="dl-primary-grid">
          {/* Primary recommended card: WebUSB Fastboot package */}
          <article className="dl-card dl-card--featured">
            <div className="dl-card__head">
              <div className="dl-card__badges">
                <span className="dl-badge dl-badge--primary">Recommended · WebUSB</span>
                <span className="dl-size">{fastbootArtifact.size}</span>
              </div>
              <h2 className="dl-card__title">Fastboot Package</h2>
              <p className="dl-card__desc">
                Complete archive for the browser Web Installer containing boot images,{" "}
                <code>super_empty.img</code>, and all dynamic partitions. No terminal required.
              </p>
            </div>

            <div className="dl-meta-box">
              <div className="dl-meta-row">
                <span>File</span>
                <code translate="no">{fastbootArtifact.filename}</code>
              </div>
              <div className="dl-meta-row">
                <span>SHA-256</span>
                <code translate="no">{fastbootArtifact.sha256}</code>
              </div>
            </div>

            <div className="dl-card__actions">
              {fastbootArtifact.url && (
                <M3eButton
                  id={`dl-${fastbootArtifact.id}`}
                  variant="filled"
                  size="small"
                  href={fastbootArtifact.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <M3eIcon slot="icon" name="download" />
                  Download Fastboot ZIP
                </M3eButton>
              )}
              <M3eButton
                variant="text"
                size="small"
                onClick={() =>
                  copyToClipboard(
                    `${fastbootArtifact.sha256}  ${fastbootArtifact.filename}`,
                    `Copied SHA-256 for ${fastbootArtifact.filename}`,
                  )
                }
              >
                <M3eIcon slot="icon" name="content_copy" />
                Copy SHA-256
              </M3eButton>
            </div>
          </article>

          {/* Secondary card: Recovery OTA ZIP */}
          <article className="dl-card">
            <div className="dl-card__head">
              <div className="dl-card__badges">
                <span className="dl-badge">Recovery Sideload / OTA</span>
                <span className="dl-size">{otaArtifact.size}</span>
              </div>
              <h2 className="dl-card__title">OTA Sideload ZIP</h2>
              <p className="dl-card__desc">
                Standard Virtual A/B package for manual <code>adb sideload</code> in Axion
                Recovery. The built-in updater integration is present, but the public feed is currently empty. Install updates manually until a signed OTA entry is published.
              </p>
            </div>

            <div className="dl-meta-box">
              <div className="dl-meta-row">
                <span>File</span>
                <code translate="no">{otaArtifact.filename}</code>
              </div>
              <div className="dl-meta-row">
                <span>SHA-256</span>
                <code translate="no">{otaArtifact.sha256}</code>
              </div>
            </div>

            <div className="dl-card__actions">
              {otaArtifact.url && (
                <M3eButton
                  id={`dl-${otaArtifact.id}`}
                  variant="tonal"
                  size="small"
                  href={otaArtifact.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <M3eIcon slot="icon" name="download" />
                  Download OTA ZIP
                </M3eButton>
              )}
              <M3eButton
                variant="text"
                size="small"
                onClick={() =>
                  copyToClipboard(
                    `${otaArtifact.sha256}  ${otaArtifact.filename}`,
                    `Copied SHA-256 for ${otaArtifact.filename}`,
                  )
                }
              >
                <M3eIcon slot="icon" name="content_copy" />
                Copy SHA-256
              </M3eButton>
            </div>
          </article>
        </div>

        {/* Companion release links strip */}
        <div className="dl-companion-strip">
          <div className="download-req-row">
            <div className="download-req-row__info">
              <strong>
                {flavorMeta.label} · Standalone Fastboot Images &amp; <code>SHA256SUMS.txt</code>
              </strong>
              <span className="download-req-row__meta">
                <code>boot.img</code>, <code>init_boot.img</code>, <code>vendor_boot.img</code>,{" "}
                <code>dtbo.img</code>, <code>vbmeta*.img</code>, <code>recovery.img</code> (317 MB)
              </span>
            </div>
            <div className="dl-companion-actions">
              <M3eButton
                variant="outlined"
                size="small"
                href={flavorMeta.imagesUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <M3eIcon slot="icon" name="folder_open" />
                fastboot-images
              </M3eButton>
              <M3eButton
                variant="text"
                size="small"
                href={flavorMeta.folderUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <M3eIcon slot="icon" name="open_in_new" />
                Full folder
              </M3eButton>
            </div>
          </div>

          {flavorTab === "vanilla" && (
            <div className="download-req-row">
              <div className="download-req-row__info">
                <strong>Optional Google Apps · {gapps.recommendedPackage}</strong>
                <span className="download-req-row__meta">
                  Sideload in Recovery after switching slots for Play Store, RCS, and banking apps.
                  Preserved across OTAs via <code>addon.d</code>.
                </span>
              </div>
              <M3eButton
                variant="outlined"
                size="small"
                href={gapps.wikiUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <M3eIcon slot="icon" name="open_in_new" />
                LineageOS GApps Wiki
              </M3eButton>
            </div>
          )}
        </div>

        {/* Hardware status matrix inside a crisp framed container */}
        <section className="page-section" aria-labelledby="hw-status-heading">
          <div className="section-head-split">
            <div>
              <h2 id="hw-status-heading" className="wiki-h2">
                Hardware verification
              </h2>
              <p className="wiki-muted">
                Every item marked <strong>Verified</strong> has been tested live on a physical POCO
                F7 Ultra (<code>miro</code>) running a signed <code>user</code> build with SELinux
                Enforcing.
              </p>
            </div>
          </div>

          <div className="filter-bar">
            <M3eFilterChipSet aria-label="Filter hardware subsystems">
              {filterOptions.map((option) => (
                <M3eFilterChip
                  key={option}
                  selected={filter === option}
                  onClick={() => setFilter(option)}
                >
                  {option} ({statusCounts[option]})
                </M3eFilterChip>
              ))}
            </M3eFilterChipSet>
          </div>

          <div className="surface-frame status-desktop-table">
            <div
              className="wiki-table-wrap wiki-table-wrap--flush"
              tabIndex={0}
              role="region"
              aria-label="Verified hardware matrix"
            >
              <table className="wiki-table wiki-table--padded">
                <caption className="visually-hidden">
                  POCO F7 Ultra hardware verification status on AxionOS v2.9 NOESIS
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Subsystem</th>
                    <th scope="col">Status</th>
                    <th scope="col">Implementation</th>
                    <th scope="col">Live test notes</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row) => (
                    <tr key={row.subsystem}>
                      <th scope="row">{row.subsystem}</th>
                      <td>
                        <span className={statusClassFor(row.status)}>{row.status}</span>
                      </td>
                      <td className="wiki-table__muted">{row.implementation}</td>
                      <td className="wiki-table__muted">{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="status-mobile-list">
            {filteredRows.map((row) => (
              <div key={row.subsystem} className="status-mobile-row">
                <div className="status-mobile-row__head">
                  <span>{row.subsystem}</span>
                  <span className={statusClassFor(row.status)}>{row.status}</span>
                </div>
                <p className="status-mobile-row__detail">{row.implementation}</p>
                <p className="status-mobile-row__detail">
                  <strong>Verified:</strong> {row.notes}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Known notes */}
        <section className="page-section" aria-labelledby="known-notes-heading">
          <h2 id="known-notes-heading" className="wiki-h2">
            Known notes
          </h2>
          <div className="quirks-list quirks-list--three">
            {knownQuirks.map((q) => (
              <div key={q.title} className="quirk-item">
                <h3 className="quirk-item__title">{q.title}</h3>
                <p className="quirk-item__detail">{q.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Changelog */}
        <section className="page-section" aria-labelledby="changelog-heading">
          <h2 id="changelog-heading" className="wiki-h2">
            Changelog
          </h2>
          <div className="changelog-list">
            {changelog.map((entry) => (
              <article key={entry.version} className="changelog-card">
                <div className="changelog-card__head">
                  <h3 className="changelog-card__title">{entry.version}</h3>
                  <span className="dl-size">{entry.date}</span>
                </div>
                <p className="changelog-card__summary">{entry.summary}</p>
                <ul className="wiki-list changelog-card__items">
                  {entry.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
