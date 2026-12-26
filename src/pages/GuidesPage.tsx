import { useMemo, useState } from "react";
import { M3eButton } from "@m3e/react/button";
import { M3eFilterChip, M3eFilterChipSet } from "@m3e/react/chips";
import { M3eIcon } from "@m3e/react/icon";
import { GUIDE_ARTICLES, type GuideArticle, type GuideCategory } from "../data/guides";
import { BrandIcon } from "../components/BrandMarks";
import { CodeBlock } from "../components/CodeBlock";
import { WikiAlert } from "../components/WikiAlert";
import type { PageRoute } from "../components/TopNav";
import { copyToClipboard } from "../utils/clipboard";

type CategoryFilter = "All" | GuideCategory;
type BackupTrack = "unrooted" | "rooted";

interface GuidesPageProps {
  slug: string | null;
  onOpenGuide: (slug: string | null) => void;
  onNavigate: (route: PageRoute) => void;
  onOpenSearch: () => void;
}

function BackupMigrationArticle({
  onBack,
  onNavigate,
}: {
  onBack: () => void;
  onNavigate: (route: PageRoute) => void;
}) {
  const [track, setTrack] = useState<BackupTrack>("unrooted");

  return (
    <div className="container">
      <div className="wiki-wide-col">
        <button type="button" className="text-nav-btn" onClick={onBack}>
          <M3eIcon name="chevron_left" />
          All guides
        </button>

        <div className="page-head-row" style={{ marginTop: 8 }}>
          <div>
            <div className="guide-meta-pills">
              <span className="dl-badge dl-badge--primary">Backup &amp; Migration</span>
              <span className="dl-size">6 min read</span>
            </div>
            <h1 className="wiki-title">Backup &amp; Migration Guide</h1>
            <p className="wiki-lead page-head-lead">
              Clean flashing AxionOS v2.9 erases <code>/data</code> (all apps, app data, photos,
              SMS, and 2FA keys). Choose your starting setup below to back up properly before
              flashing.
            </p>
          </div>
          <M3eButton variant="outlined" size="small" onClick={() => onNavigate("install")}>
            <M3eIcon slot="icon" name="usb" />
            Install Guide
          </M3eButton>
        </div>

        {/* Unrooted (Stock HyperOS / non-root custom ROM) vs Rooted (Custom ROM -> AxionOS) */}
        <div className="install-mode-tabs" role="tablist" aria-label="Backup track">
          <button
            id="backup-tab-unrooted"
            type="button"
            role="tab"
            aria-selected={track === "unrooted"}
            className="install-mode-tab"
            onClick={() => setTrack("unrooted")}
          >
            <M3eIcon name="mobile" />
            <span>From Stock HyperOS / Unrooted</span>
          </button>
          <button
            id="backup-tab-rooted"
            type="button"
            role="tab"
            aria-selected={track === "rooted"}
            className="install-mode-tab"
            onClick={() => setTrack("rooted")}
          >
            <M3eIcon name="verified_user" />
            <span>Rooted Migration (NeoBackup)</span>
          </button>
        </div>

        {track === "unrooted" ? (
          <div className="guide-article-body">
            <WikiAlert tone="warning" prefix="Before wiping:">
              Remove your Google and Mi accounts in Settings before clean flashing so Factory Reset
              Protection (FRP) does not lock you out on first boot. Never rely on{" "}
              <code>adb backup</code>. It has been deprecated since Android 12 and silently skips
              most modern apps.
            </WikiAlert>

            <section className="page-section">
              <h2 className="wiki-h2">1. Photos, downloads &amp; local files</h2>
              <p className="wiki-muted">
                Copy <code>DCIM/</code>, <code>Pictures/</code>, <code>Documents/</code>, and{" "}
                <code>Download/</code> off the phone before formatting data.
              </p>
              <div className="dl-primary-grid">
                <article className="dl-card">
                  <div className="dl-card__head">
                    <span className="dl-badge">Wired · Fastest for large media</span>
                    <h3 className="dl-card__title">USB File Transfer (MTP)</h3>
                    <p className="dl-card__desc">
                      Plug in your USB cable, swipe down the notification shade, tap{" "}
                      <strong>Charging this device via USB</strong>, and select{" "}
                      <strong>File Transfer</strong> to copy folders straight to your PC.
                    </p>
                  </div>
                </article>

                <article className="dl-card">
                  <div className="dl-card__head">
                    <span className="dl-badge dl-badge--primary">Wireless · Local Wi-Fi</span>
                    <h3 className="dl-card__title localsend-title">
                      <BrandIcon name="localsend" size={20} />
                      <span>LocalSend</span>
                    </h3>
                    <p className="dl-card__desc">
                      Open-source cross-platform file transfer over your local Wi-Fi network. Great
                      for sending folders, APKs, and backups between phone and PC without USB
                      cables.
                    </p>
                  </div>
                  <div className="dl-card__actions">
                    <M3eButton
                      variant="outlined"
                      size="small"
                      href="https://localsend.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <M3eIcon slot="icon" name="open_in_new" />
                      localsend.org
                    </M3eButton>
                  </div>
                </article>
              </div>
            </section>

            <section className="page-section">
              <h2 className="wiki-h2">2. Messages, contacts, 2FA &amp; chat apps</h2>
              <div className="surface-frame">
                <div className="wiki-table-wrap wiki-table-wrap--flush" tabIndex={0} role="region">
                  <table className="wiki-table wiki-table--padded">
                    <thead>
                      <tr>
                        <th scope="col">Data type</th>
                        <th scope="col">Recommended tool / method</th>
                        <th scope="col">Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <th scope="row">2FA / Authenticators</th>
                        <td>Aegis, Ente Auth, or 2FAS encrypted export</td>
                        <td className="wiki-table__muted">
                          Export your encrypted vault file off the phone before wiping. Never rely
                          on app auto-backup for 2FA seeds.
                        </td>
                      </tr>
                      <tr>
                        <th scope="row">SMS &amp; call logs</th>
                        <td>
                          <a
                            href="https://github.com/tmo1/sms-ie"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            SMS Import / Export (F-Droid)
                          </a>
                        </td>
                        <td className="wiki-table__muted">
                          Open-source local JSON/ZIP export. Copy the export file to your PC and
                          import it again on AxionOS.
                        </td>
                      </tr>
                      <tr>
                        <th scope="row">Contacts &amp; calendar</th>
                        <td>Contacts &gt; Export to .vcf (or DAVx5 / Nextcloud)</td>
                        <td className="wiki-table__muted">
                          Works offline without Google Sync and imports directly into the stock
                          AxionOS Contacts app.
                        </td>
                      </tr>
                      <tr>
                        <th scope="row">Signal &amp; WhatsApp</th>
                        <td>Built-in local encrypted chat backup</td>
                        <td className="wiki-table__muted">
                          Signal: Settings &gt; Chats &gt; Chat backups (save the 30-digit
                          passphrase!). WhatsApp: copy{" "}
                          <code>Android/media/com.whatsapp/</code> or use cloud backup.
                        </td>
                      </tr>
                      <tr>
                        <th scope="row">Banking apps</th>
                        <td>Re-activate fresh after install</td>
                        <td className="wiki-table__muted">
                          Banking tokens are bound to hardware keystore keys and cannot be
                          transferred across wipes. Keep your bank recovery codes handy.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            <section className="page-section">
              <h2 className="wiki-h2">3. Moving from another unrooted custom ROM (Seedvault)</h2>
              <p className="wiki-muted">
                LineageOS-based ROMs (including AxionOS) include <strong>Seedvault</strong> under{" "}
                <strong>Settings &gt; System &gt; Backup</strong>. You can back up eligible app
                data, SMS, and system settings locally to a USB drive, Nextcloud, or WebDAV/RSAF
                storage and restore during setup.
              </p>
              <WikiAlert tone="note" prefix="Unrooted limitation:">
                Android&apos;s non-root backup API respects each app&apos;s{" "}
                <code>allowBackup=&quot;false&quot;</code> flag. Apps that opt out (many messaging,
                banking, and authenticator apps) are skipped by Seedvault. If you want true 1:1
                user-app + data backups between custom ROMs, switch to the{" "}
                <strong>Rooted Migration (NeoBackup)</strong> tab above.
              </WikiAlert>
            </section>
          </div>
        ) : (
          <div className="guide-article-body">
            <WikiAlert tone="tip" prefix="Best method for Custom ROM -> Custom ROM:">
              With root (<strong>KernelSU-Next LKM</strong> or <strong>Magisk</strong>),{" "}
              <strong>NeoBackup</strong> backs up every user app&apos;s APK, private{" "}
              <code>/data/data</code>, external data, and permissions locally, even apps that block
              non-root backups.
            </WikiAlert>

            <section className="page-section">
              <h2 className="wiki-h2">Recommended tools</h2>
              <div className="dl-primary-grid">
                <article className="dl-card dl-card--featured">
                  <div className="dl-card__head">
                    <span className="dl-badge dl-badge--primary">Recommended · Open-source</span>
                    <h3 className="dl-card__title">NeoBackup</h3>
                    <p className="dl-card__desc">
                      Active, open-source root backup manager with zstd compression, batch backup &amp;
                      restore, and full KernelSU-Next &amp; Magisk compatibility.
                    </p>
                  </div>
                  <div className="dl-card__actions">
                    <M3eButton
                      variant="filled"
                      size="small"
                      href="https://github.com/NeoApplications/Neo-Backup/releases/latest"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <M3eIcon slot="icon" name="download" />
                      NeoBackup Releases
                    </M3eButton>
                  </div>
                </article>

                <article className="dl-card">
                  <div className="dl-card__head">
                    <span className="dl-badge">Optional cloud / crypt mount</span>
                    <h3 className="dl-card__title">RSAF + rclone (Encrypted Cloud)</h3>
                    <p className="dl-card__desc">
                      Pair NeoBackup with <strong>RSAF</strong> to mount an encrypted{" "}
                      <code>rclone crypt</code> remote directly in Android&apos;s Storage Access
                      Framework, or simply copy <code>/sdcard/NeoBackup</code> to your PC.
                    </p>
                  </div>
                  <div className="dl-card__actions">
                    <M3eButton
                      variant="outlined"
                      size="small"
                      href="https://github.com/chenxiaolong/RSAF/releases/latest"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <M3eIcon slot="icon" name="open_in_new" />
                      RSAF GitHub
                    </M3eButton>
                    <M3eButton variant="text" size="small" onClick={() => onNavigate("root")}>
                      <M3eIcon slot="icon" name="verified_user" />
                      Rooting Guide
                    </M3eButton>
                  </div>
                </article>
              </div>
            </section>

            <section className="page-section">
              <h2 className="wiki-h2">Step-by-step NeoBackup migration</h2>
              <ol className="wiki-list">
                <li>
                  <strong>Grant root to NeoBackup</strong> on your current ROM (in KernelSU-Next
                  enable it under <strong>Superuser</strong>; in Magisk accept the root prompt).
                </li>
                <li>
                  <strong>Choose a backup folder</strong> (for example{" "}
                  <code>/sdcard/NeoBackup</code> or an RSAF-mounted folder) and select{" "}
                  <strong>User apps only</strong> (APK + Data + External Data).
                </li>
                <li>
                  <strong>Copy the backup folder off the phone</strong> to your PC via USB File
                  Transfer, LocalSend, or <code>adb pull</code> before clean flashing AxionOS v2.9.
                </li>
                <li>
                  <strong>Clean flash AxionOS v2.9</strong> (via the{" "}
                  <a
                    href="#/install"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate("install");
                    }}
                  >
                    WebUSB Installer
                  </a>
                  ), complete first boot, then follow the{" "}
                  <a
                    href="#/root"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate("root");
                    }}
                  >
                    Rooting Guide
                  </a>{" "}
                  to install KernelSU-Next (LKM) or Magisk.
                </li>
                <li>
                  <strong>Install NeoBackup on AxionOS</strong>, grant root, copy your backup folder
                  back to <code>/sdcard/NeoBackup</code>, and batch-restore your{" "}
                  <strong>User apps</strong>.
                </li>
              </ol>

              <WikiAlert tone="warning" prefix="Never restore System apps across ROMs:">
                Do <strong>not</strong> back up or restore system apps, Settings storage, or
                Qualcomm/Xiaomi vendor packages when moving from HyperOS or another custom ROM to
                AxionOS v2.9. Restoring mismatched system databases causes crashes and bootloops.
                Stick strictly to <strong>User apps</strong>.
              </WikiAlert>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

function StandardGuideArticle({
  article,
  onBack,
}: {
  article: GuideArticle;
  onBack: () => void;
}) {
  return (
    <div className="container">
      <div className="wiki-wide-col">
        <button type="button" className="text-nav-btn" onClick={onBack}>
          <M3eIcon name="chevron_left" />
          All guides
        </button>

        <div className="guide-meta-pills" style={{ marginTop: 8 }}>
          <span className="dl-badge dl-badge--primary">{article.category}</span>
          <span className="dl-size">{article.readTime}</span>
          <span className="dl-size">{article.audience}</span>
        </div>

        <h1 className="wiki-title">{article.title}</h1>
        <p className="wiki-lead">{article.summary}</p>

        {article.downloadCard && (
          <article className="dl-card dl-card--featured" style={{ marginTop: 18 }}>
            <div className="dl-card__head">
              <div className="dl-card__badges">
                <span className="dl-badge dl-badge--primary">{article.downloadCard.badge}</span>
                <span className="dl-size">{article.downloadCard.size}</span>
              </div>
              <h2 className="dl-card__title">{article.downloadCard.title}</h2>
              <p className="dl-card__desc">{article.downloadCard.description}</p>
            </div>

            <div className="dl-meta-box">
              <div className="dl-meta-row">
                <span>File</span>
                <code translate="no">{article.downloadCard.filename}</code>
              </div>
              <div className="dl-meta-row">
                <span>SHA-256</span>
                <code translate="no">{article.downloadCard.sha256}</code>
              </div>
            </div>

            <div className="dl-card__actions">
              <M3eButton
                id="guide-dl-primary"
                variant="filled"
                size="small"
                href={article.downloadCard.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <M3eIcon slot="icon" name="download" />
                Download APK
              </M3eButton>
              <M3eButton
                variant="outlined"
                size="small"
                href={article.downloadCard.releaseUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <M3eIcon slot="icon" name="open_in_new" />
                GitHub Release
              </M3eButton>
              <M3eButton
                variant="text"
                size="small"
                onClick={() =>
                  copyToClipboard(
                    `${article.downloadCard!.sha256}  ${article.downloadCard!.filename}`,
                    `Copied SHA-256 for ${article.downloadCard!.filename}`,
                  )
                }
              >
                <M3eIcon slot="icon" name="content_copy" />
                Copy SHA-256
              </M3eButton>
              <M3eButton
                variant="text"
                size="small"
                href={article.downloadCard.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <M3eIcon slot="icon" name="code" />
                Build script
              </M3eButton>
            </div>
          </article>
        )}

        <div className="guide-article-body">
          {article.sections?.map((sec) => (
            <section key={sec.heading} className="page-section">
              <h2 className="wiki-h2">{sec.heading}</h2>
              {sec.paragraphs?.map((p) => (
                <p key={p} className="wiki-muted">
                  {p}
                </p>
              ))}
              {sec.bullets && (
                <ul className="wiki-list">
                  {sec.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              {sec.command && (
                <CodeBlock label={sec.command.label} code={sec.command.code} />
              )}
              {sec.alert && (
                <WikiAlert tone={sec.alert.tone} prefix={sec.alert.prefix}>
                  {sec.alert.text}
                </WikiAlert>
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

export function GuidesPage({ slug, onOpenGuide, onNavigate, onOpenSearch }: GuidesPageProps) {
  const [category, setCategory] = useState<CategoryFilter>("All");

  const filtered = useMemo(() => {
    if (category === "All") return GUIDE_ARTICLES;
    return GUIDE_ARTICLES.filter((a) => a.category === category);
  }, [category]);

  if (slug) {
    const found = GUIDE_ARTICLES.find((a) => a.slug === slug);
    if (found?.isBackupGuide) {
      return (
        <BackupMigrationArticle
          onBack={() => onOpenGuide(null)}
          onNavigate={onNavigate}
        />
      );
    }
    if (found) {
      return <StandardGuideArticle article={found} onBack={() => onOpenGuide(null)} />;
    }
  }

  const categories: CategoryFilter[] = [
    "All",
    "Backup & Migration",
    "Root & Security",
    "Apps & Extras",
    "Updates & Recovery",
  ];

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

        <div className="page-head-row">
          <div>
            <h1 className="wiki-title">Guides &amp; Knowledge Base</h1>
            <p className="wiki-lead page-head-lead">
              Practical guides for backing up before flashing, rooting with KernelSU-Next or Magisk,
              managing dual-channel OTAs, rolling back to HyperOS 3, and capturing logs.
            </p>
          </div>
          <M3eButton variant="tonal" size="small" onClick={onOpenSearch}>
            <M3eIcon slot="icon" name="search" />
            Search wiki (Ctrl K)
          </M3eButton>
        </div>

        <div className="filter-bar" style={{ marginTop: 18 }}>
          <M3eFilterChipSet aria-label="Filter guide categories">
            {categories.map((cat) => (
              <M3eFilterChip
                key={cat}
                selected={category === cat}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </M3eFilterChip>
            ))}
          </M3eFilterChipSet>
        </div>

        <div className="guides-grid">
          {filtered.map((article) => (
            <button
              key={article.slug}
              id={`guide-card-${article.slug}`}
              type="button"
              className="guide-card"
              onClick={() => {
                if (article.directRoute) {
                  onNavigate(article.directRoute);
                } else {
                  onOpenGuide(article.slug);
                }
              }}
            >
              <div className="guide-card__top">
                <span className="choice-icon-badge" aria-hidden="true">
                  <M3eIcon name={article.icon} />
                </span>
                <span className="dl-badge">{article.category}</span>
              </div>

              <h2 className="guide-card__title">{article.title}</h2>
              <p className="guide-card__desc">{article.summary}</p>

              <div className="guide-card__foot">
                <span className="dl-size">{article.readTime}</span>
                <span className="edition-card__cta">
                  Read guide
                  <M3eIcon name="arrow_forward" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
