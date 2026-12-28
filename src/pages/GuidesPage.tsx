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
      <div className="wiki-single-col">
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
              Clean flashing AxionOS v2.9 erases <code>/data</code> (apps, app data, photos, SMS,
              and 2FA keys). Pick your current setup below before wiping.
            </p>
          </div>
          <M3eButton variant="outlined" size="small" onClick={() => onNavigate("install")}>
            <M3eIcon slot="icon" name="usb" />
            Install Guide
          </M3eButton>
        </div>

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
              Protection (FRP) does not lock you out on first boot. Do not rely on{" "}
              <code>adb backup</code> — it has been deprecated since Android 12 and silently skips
              most modern apps.
            </WikiAlert>

            <section className="page-section">
              <h2 className="wiki-h2">1. Photos, downloads &amp; local files</h2>
              <p className="wiki-muted">
                Copy <code>DCIM/</code>, <code>Pictures/</code>, <code>Documents/</code>, and{" "}
                <code>Download/</code> off the phone before formatting data.
              </p>

              <div className="editorial-list-strip">
                <div className="editorial-list-row">
                  <div className="editorial-list-row__info">
                    <strong>USB File Transfer (MTP) — Fastest for large media</strong>
                    <span className="editorial-list-row__meta">
                      Plug in your USB cable, swipe down the notification shade, tap{" "}
                      <strong>Charging this device via USB</strong>, and switch to{" "}
                      <strong>File Transfer</strong> to copy folders straight to your PC.
                    </span>
                  </div>
                </div>

                <div className="editorial-list-row">
                  <div className="editorial-list-row__info">
                    <strong className="localsend-title">
                      <BrandIcon name="localsend" size={18} />
                      <span>LocalSend — Wireless over local Wi-Fi</span>
                    </strong>
                    <span className="editorial-list-row__meta">
                      Open-source cross-platform file transfer over your local Wi-Fi network. Ideal
                      for moving APKs, folders, and backups between phone and PC without cables.
                    </span>
                  </div>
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
              </div>
            </section>

            <section className="page-section">
              <h2 className="wiki-h2">2. Messages, contacts, 2FA &amp; chat apps</h2>
              <div className="editorial-list-strip">
                <div className="editorial-list-row">
                  <div className="editorial-list-row__info">
                    <strong>2FA &amp; Authenticators — Aegis, Ente Auth, or 2FAS export</strong>
                    <span className="editorial-list-row__meta">
                      Export your encrypted vault file off the phone before wiping. Never rely on
                      cloud auto-backup for TOTP seeds.
                    </span>
                  </div>
                </div>
                <div className="editorial-list-row">
                  <div className="editorial-list-row__info">
                    <strong>
                      SMS &amp; call logs —{" "}
                      <a
                        href="https://github.com/tmo1/sms-ie"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        SMS Import / Export (F-Droid)
                      </a>
                    </strong>
                    <span className="editorial-list-row__meta">
                      Open-source local JSON/ZIP export. Copy the export file to your PC and import
                      it again on AxionOS.
                    </span>
                  </div>
                </div>
                <div className="editorial-list-row">
                  <div className="editorial-list-row__info">
                    <strong>Contacts &amp; calendar — Export to .vcf or DAVx5</strong>
                    <span className="editorial-list-row__meta">
                      Works offline without Google Sync and imports directly into stock AxionOS
                      Contacts.
                    </span>
                  </div>
                </div>
                <div className="editorial-list-row">
                  <div className="editorial-list-row__info">
                    <strong>Signal &amp; WhatsApp — Built-in encrypted local chat backup</strong>
                    <span className="editorial-list-row__meta">
                      Signal: Settings &gt; Chats &gt; Chat backups (save the 30-digit passphrase).
                      WhatsApp: copy <code>Android/media/com.whatsapp/</code> or use cloud backup.
                    </span>
                  </div>
                </div>
                <div className="editorial-list-row">
                  <div className="editorial-list-row__info">
                    <strong>Banking apps — Re-activate fresh after install</strong>
                    <span className="editorial-list-row__meta">
                      Banking tokens bind to hardware keystore keys and cannot survive a wipe. Keep
                      your bank recovery codes ready.
                    </span>
                  </div>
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
                banking, and authenticator apps) are skipped by Seedvault. For true 1:1 user-app
                backups between custom ROMs, switch to the{" "}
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
              <div className="editorial-list-strip">
                <div className="editorial-list-row">
                  <div className="editorial-list-row__info">
                    <strong>NeoBackup — Recommended open-source root backup manager</strong>
                    <span className="editorial-list-row__meta">
                      Fast zstd compression, batch backup and restore, and full KernelSU-Next and
                      Magisk support.
                    </span>
                  </div>
                  <M3eButton
                    variant="filled"
                    size="small"
                    href="https://github.com/NeoApplications/Neo-Backup/releases/latest"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <M3eIcon slot="icon" name="download" />
                    NeoBackup
                  </M3eButton>
                </div>

                <div className="editorial-list-row">
                  <div className="editorial-list-row__info">
                    <strong>RSAF + rclone — Optional encrypted cloud mount</strong>
                    <span className="editorial-list-row__meta">
                      Mount an encrypted <code>rclone crypt</code> remote inside Android&apos;s
                      Storage Access Framework for NeoBackup, or copy{" "}
                      <code>/sdcard/NeoBackup</code> to your PC.
                    </span>
                  </div>
                  <div className="dl-companion-actions">
                    <M3eButton
                      variant="outlined"
                      size="small"
                      href="https://github.com/chenxiaolong/RSAF/releases/latest"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <M3eIcon slot="icon" name="open_in_new" />
                      RSAF
                    </M3eButton>
                    <M3eButton variant="text" size="small" onClick={() => onNavigate("root")}>
                      <M3eIcon slot="icon" name="verified_user" />
                      Root Guide
                    </M3eButton>
                  </div>
                </div>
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
                AxionOS v2.9. Stick strictly to <strong>User apps</strong>.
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
  const [copied, setCopied] = useState(false);

  return (
    <div className="container">
      <div className="wiki-single-col">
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

            <div className="dl-meta-flat">
              <div className="dl-meta-line">
                <span className="dl-meta-line__key">File</span>
                <span className="dl-meta-line__val mono" translate="no">
                  {article.downloadCard.filename}
                </span>
              </div>
              <div className="dl-meta-line dl-meta-line--sha">
                <span className="dl-meta-line__key">SHA-256</span>
                <span className="dl-meta-line__val dl-meta-line__hash mono" translate="no">
                  {article.downloadCard.sha256}
                </span>
                <button
                  type="button"
                  className="sha-copy-btn"
                  aria-label="Copy APK SHA-256"
                  onClick={() => {
                    void copyToClipboard(
                      `${article.downloadCard!.sha256}  ${article.downloadCard!.filename}`,
                      `Copied SHA-256 for ${article.downloadCard!.filename}`,
                    );
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 1800);
                  }}
                >
                  <M3eIcon name={copied ? "check" : "content_copy"} />
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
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

export function GuidesPage({ slug, onOpenGuide, onNavigate }: GuidesPageProps) {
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

        <h1 className="wiki-title">Guides &amp; Knowledge Base</h1>
        <p className="wiki-lead page-head-lead">
          Step-by-step guides for backing up before flashing, rooting with KernelSU-Next or Magisk,
          managing dual-channel OTAs, rolling back to HyperOS 3, and capturing logs.
        </p>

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

        {/* Flat editorial article list (zero card-grid bloat) */}
        <div className="editorial-guide-list">
          {filtered.map((article) => (
            <button
              key={article.slug}
              id={`guide-card-${article.slug}`}
              type="button"
              className="editorial-guide-row"
              onClick={() => {
                if (article.directRoute) {
                  onNavigate(article.directRoute);
                } else {
                  onOpenGuide(article.slug);
                }
              }}
            >
              <span className="editorial-guide-row__icon" aria-hidden="true">
                <M3eIcon name={article.icon} />
              </span>

              <span className="editorial-guide-row__body">
                <span className="editorial-guide-row__meta">
                  <span className="editorial-guide-row__cat">{article.category}</span>
                  <span className="dl-size">{article.readTime}</span>
                </span>
                <strong className="editorial-guide-row__title">{article.title}</strong>
                <span className="editorial-guide-row__desc">{article.summary}</span>
              </span>

              <M3eIcon name="chevron_right" className="editorial-guide-row__arrow" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
