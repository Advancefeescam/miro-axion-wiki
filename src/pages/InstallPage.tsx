import { useState } from "react";
import { M3eButton } from "@m3e/react/button";
import { M3eIcon } from "@m3e/react/icon";
import { RELEASE_CONFIG } from "../data/release";
import { GAppsMark, PrivacyShieldMark, VanillaMark } from "../components/BrandMarks";
import { CommandStep } from "../components/CommandStep";
import { WebInstaller } from "../components/WebInstaller";
import { WikiAlert } from "../components/WikiAlert";
import type { PageRoute } from "../components/TopNav";

export type InstallFlavor = "gapps" | "privacy" | "vanilla";
type InstallMode = "web" | "cli";
type HashOs = "unix" | "windows";

interface InstallPageProps {
  flavor: InstallFlavor | null;
  step: number;
  onSelectFlavor: (flavor: InstallFlavor) => void;
  onResetFlavor: () => void;
  onStepChange: (step: number) => void;
  onNavigate: (route: PageRoute) => void;
}

interface ProfileOption {
  id: InstallFlavor;
  title: string;
  tag: string;
  desc: string;
  icon: "gapps" | "privacy" | "vanilla";
}

const PROFILES: ProfileOption[] = [
  {
    id: "gapps",
    title: "Vanilla + Google Apps",
    tag: "MindTheGapps",
    desc: "Clean AxionOS with MiuiCamera, plus MindTheGapps for Play Store, RCS, and banking apps.",
    icon: "gapps",
  },
  {
    id: "privacy",
    title: "Privacy",
    tag: "De-Googled",
    desc: "De-Googled build with Vanadium WebView, GrapheneOS SUPL, Quad9 DNS, and telemetry stripped.",
    icon: "privacy",
  },
  {
    id: "vanilla",
    title: "Vanilla (no GApps)",
    tag: "No GApps",
    desc: "Clean AxionOS with stock proprietary MiuiCamera and no Google apps preinstalled.",
    icon: "vanilla",
  },
];

function ProfileIcon({ kind }: { kind: ProfileOption["icon"] }) {
  switch (kind) {
    case "gapps":
      return <GAppsMark />;
    case "privacy":
      return <PrivacyShieldMark />;
    case "vanilla":
      return <VanillaMark />;
  }
}

export function InstallPage({
  flavor,
  step,
  onSelectFlavor,
  onResetFlavor,
  onStepChange,
  onNavigate,
}: InstallPageProps) {
  const [mode, setMode] = useState<InstallMode>("web");
  const [hashOs, setHashOs] = useState<HashOs>("windows");
  const { rom, device, gapps, downloads } = RELEASE_CONFIG;

  // Dedicated Page 1 (#/install): clean 3-profile chooser with zero clutter underneath
  if (!flavor) {
    return (
      <div className="container">
        <div className="install-chooser-wrap">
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

          <h1 className="wiki-title">Choose your setup</h1>
          <p className="wiki-lead">
            Pick which {rom.name} flavor you want on your {device.name} (
            <code>{device.codename}</code>). On the next page you can install via the browser Web
            Installer or follow the Manual CLI guide. All setups require stock HyperOS 3 (
            <code>{device.firmwareFullId}</code>) firmware before first install.
          </p>

          <div className="edition-grid edition-grid--three">
            {PROFILES.map((profile) => (
              <button
                key={profile.id}
                id={`choose-${profile.id}`}
                type="button"
                className="edition-card"
                onClick={() => {
                  setMode("web");
                  onSelectFlavor(profile.id);
                }}
              >
                <div className="edition-card__head">
                  <ProfileIcon kind={profile.icon} />
                  <span className="edition-card__tag">{profile.tag}</span>
                </div>
                <h2 className="edition-card__title">{profile.title}</h2>
                <p className="edition-card__desc">{profile.desc}</p>
                <span className="edition-card__cta">
                  Continue
                  <M3eIcon name="arrow_forward" />
                </span>
              </button>
            ))}
          </div>

          <section className="install-prereq-strip" aria-label="Before you start">
            <h2 className="install-prereq-strip__title">Before you start</h2>
            <div className="install-prereq-grid">
              <div className="install-prereq-item">
                <strong>HyperOS 3 baseline required</strong>
                <p>
                  Make sure your device runs stock HyperOS 3 (<code>{device.firmwareFullId}</code>)
                  with an unlocked bootloader before your first clean flash.
                </p>
              </div>
              <div className="install-prereq-item">
                <strong>Clean flash wipes internal storage</strong>
                <p>
                  Back up photos, 2FA vaults, and chats first. See the{" "}
                  <a
                    href="#/guides/backup-migration"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate("guides");
                    }}
                  >
                    Backup &amp; Migration Guide
                  </a>{" "}
                  for stock HyperOS and rooted NeoBackup flows.
                </p>
              </div>
              <div className="install-prereq-item">
                <strong>Chromium browser for WebUSB</strong>
                <p>
                  Browser flashing streams partitions locally over USB in Chrome, Edge, Helium, or
                  Chromium. Prefer a terminal? Manual CLI steps are included on the next screen.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  // Dedicated Page 2 (#/install/<flavor>): clean Web Installer / Manual CLI view for the chosen setup
  const activeProfile = PROFILES.find((p) => p.id === flavor) ?? PROFILES[0];
  const isPrivacy = flavor === "privacy";
  const isGapps = flavor === "gapps";

  const otaArtifact =
    downloads.find((d) => d.id === (isPrivacy ? "axion-privacy" : "axion-vanilla")) ??
    downloads[0];
  const bootImagesArtifact =
    downloads.find((d) => d.id === "boot-images") ?? downloads[downloads.length - 1];
  const flavorBootImagesUrl = isPrivacy
    ? "https://sourceforge.net/projects/axion-miro/files/privacy/fastboot-images/"
    : "https://sourceforge.net/projects/axion-miro/files/vanilla/fastboot-images/";
  const otaUrl = isPrivacy ? rom.otaPrivacyUrl : rom.otaVanillaUrl;

  const cliSteps = isGapps
    ? [
        "Download files",
        "Requirements & backup",
        "Verify SHA-256",
        "Flash boot & recovery",
        "Sideload AxionOS",
        "Sideload MindTheGapps",
        "Format data & boot",
      ]
    : [
        "Download files",
        "Requirements & backup",
        "Verify SHA-256",
        "Flash boot & recovery",
        "Sideload AxionOS",
        "Format data & boot",
      ];

  const safeStep = Math.min(Math.max(1, step), cliSteps.length);
  const progressPct = Math.round((safeStep / cliSteps.length) * 100);
  const nextTitle = safeStep < cliSteps.length ? cliSteps[safeStep] : null;
  const finalStepNum = isGapps ? 7 : 6;

  const goToCliStep = (next: number) => {
    onStepChange(next);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  };

  return (
    <div className="container">
      <div className="install-chooser-wrap">
        <div className="install-profile-topbar">
          <button
            id="change-setup-btn"
            type="button"
            className="text-nav-btn"
            onClick={onResetFlavor}
          >
            <M3eIcon name="chevron_left" />
            Change setup
          </button>

          <span className="install-profile-pill">
            <ProfileIcon kind={activeProfile.icon} />
            <span>{activeProfile.title}</span>
          </span>
        </div>

        <h1 className="wiki-title">Install {activeProfile.title}</h1>
        <p className="wiki-lead">{activeProfile.desc}</p>

        {/* Choose install method: Web Installer vs Manual CLI */}
        <div className="install-mode-tabs" role="tablist" aria-label="Installation method">
          <button
            id="tab-web-installer"
            type="button"
            role="tab"
            aria-selected={mode === "web"}
            className="install-mode-tab"
            onClick={() => setMode("web")}
          >
            <M3eIcon name="usb" />
            <span>Web Installer</span>
          </button>
          <button
            id="tab-manual-cli"
            type="button"
            role="tab"
            aria-selected={mode === "cli"}
            className="install-mode-tab"
            onClick={() => {
              setMode("cli");
              onStepChange(1);
            }}
          >
            <M3eIcon name="terminal" />
            <span>Manual CLI</span>
          </button>
        </div>

        {/* Panel 1: Web Installer */}
        <div role="tabpanel" aria-labelledby="tab-web-installer" hidden={mode !== "web"}>
          <WebInstaller
            flavor={flavor}
            onSwitchToManual={() => {
              setMode("cli");
              onStepChange(1);
            }}
            onOpenRootGuide={() => onNavigate("root")}
          />
        </div>

        {/* Panel 2: Manual CLI */}
        <div role="tabpanel" aria-labelledby="tab-manual-cli" hidden={mode !== "cli"}>
          <div className="install-reader">
            <div className="cli-step-strip" role="navigation" aria-label="CLI installation steps">
              {cliSteps.map((label, idx) => {
                const num = idx + 1;
                return (
                  <button
                    key={label}
                    type="button"
                    className={`cli-step-pill ${safeStep === num ? "cli-step-pill--active" : ""}`}
                    aria-current={safeStep === num ? "step" : undefined}
                    onClick={() => goToCliStep(num)}
                  >
                    <span className="cli-step-pill__num">{num}</span>
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={safeStep}
              aria-valuemin={1}
              aria-valuemax={cliSteps.length}
              aria-label={`Step ${safeStep} of ${cliSteps.length}`}
            >
              <div className="progress-track__fill" style={{ width: `${progressPct}%` }} />
            </div>

            {safeStep === 1 && (
              <article className="install-step-body">
                <h2 className="install-step-title">1. Download required files</h2>
                <p>
                  Download the files for <strong>{activeProfile.title}</strong> into one folder on
                  your computer before booting into Fastboot:
                </p>

                <div className="download-req-list">
                  <div className="download-req-row">
                    <div className="download-req-row__info">
                      <strong translate="no">
                        {isPrivacy
                          ? "AxionOS v2.9 Privacy + MiuiCamera (OTA ZIP)"
                          : "AxionOS v2.9 Vanilla + MiuiCamera (OTA ZIP)"}
                      </strong>
                      <span className="download-req-row__meta">
                        <code translate="no">{otaArtifact.filename}</code> · {otaArtifact.size}
                      </span>
                    </div>
                    {otaArtifact.url ? (
                      <M3eButton
                        id="cli-dl-rom"
                        variant="tonal"
                        size="small"
                        href={otaArtifact.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <M3eIcon slot="icon" name="download" />
                        Download ZIP
                      </M3eButton>
                    ) : (
                      <M3eButton id="cli-dl-rom" variant="outlined" size="small" disabled>
                        <M3eIcon slot="icon" name="download" />
                        Upload pending
                      </M3eButton>
                    )}
                  </div>

                  <div className="download-req-row">
                    <div className="download-req-row__info">
                      <strong>Fastboot Boot &amp; Recovery Images</strong>
                      <span className="download-req-row__meta">
                        <code translate="no">{bootImagesArtifact.filename}</code> ·{" "}
                        {bootImagesArtifact.size}
                      </span>
                    </div>
                    {flavorBootImagesUrl ? (
                      <M3eButton
                        id="cli-dl-images"
                        variant="outlined"
                        size="small"
                        href={flavorBootImagesUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <M3eIcon slot="icon" name="download" />
                        Download images
                      </M3eButton>
                    ) : (
                      <M3eButton id="cli-dl-images" variant="outlined" size="small" disabled>
                        <M3eIcon slot="icon" name="download" />
                        Upload pending
                      </M3eButton>
                    )}
                  </div>

                  {isGapps && (
                    <>
                      <div className="download-req-row">
                        <div className="download-req-row__info">
                          <strong>MindTheGapps (Recommended baseline · Android 16 ARM64)</strong>
                          <span className="download-req-row__meta">
                            <code translate="no">{gapps.recommendedPackage}</code> · Minimal,
                            LineageOS-tested; keeps Pulse Launcher and AxionOS apps intact
                          </span>
                        </div>
                        <M3eButton
                          id="cli-dl-gapps"
                          variant="outlined"
                          size="small"
                          href={gapps.wikiUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <M3eIcon slot="icon" name="open_in_new" />
                          MindTheGapps
                        </M3eButton>
                      </div>

                      <div className="download-req-row">
                        <div className="download-req-row__info">
                          <strong>NikGapps (Alternative · Core / Basic / Omni / Stock / Full)</strong>
                          <span className="download-req-row__meta">
                            Want more Google apps out of the box? Pick <strong>NikGapps Full</strong>{" "}
                            (includes Android Auto, Chrome, Gmail, Maps, Photos). Note: Stock &amp;
                            Full replace some AOSP/Axion apps (such as the launcher) unless
                            customized via <code>nikgapps.config</code>.
                          </span>
                        </div>
                        <M3eButton
                          id="cli-dl-nikgapps"
                          variant="outlined"
                          size="small"
                          href={gapps.nikgappsReleasesUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <M3eIcon slot="icon" name="open_in_new" />
                          NikGapps A16
                        </M3eButton>
                      </div>
                    </>
                  )}
                </div>
              </article>
            )}

            {safeStep === 2 && (
              <article className="install-step-body">
                <h2 className="install-step-title">2. Requirements &amp; backup</h2>
                <ol className="wiki-list">
                  <li>
                    Install current Android <code>platform-tools</code> (<code>adb</code> and{" "}
                    <code>fastboot</code> r35+) and use a reliable USB data cable.
                  </li>
                  <li>Confirm your bootloader is unlocked and USB debugging is enabled.</li>
                  <li>
                    Verify your device is a <strong>{device.name}</strong> or{" "}
                    <strong>{device.relatedModel}</strong> (<code>{device.codename}</code>).
                  </li>
                  <li>
                    Back up photos, authenticator keys, and local files. Remove Google or Mi
                    accounts before wiping so Factory Reset Protection does not trigger on first
                    boot.
                  </li>
                </ol>

                <WikiAlert tone="warning">
                  Your device must be on stock HyperOS 3 (<code>{device.firmwareFullId}</code> or
                  matching regional HyperOS 3 baseline). Do not mix Android 15 HyperOS 2 firmware
                  with this Android 16 QPR2 build.
                </WikiAlert>
              </article>
            )}

            {safeStep === 3 && (
              <article className="install-step-body">
                <h2 className="install-step-title">3. Verify downloads (SHA-256)</h2>
                <p>
                  Compare each file against the <code>SHA256SUMS</code> file on the{" "}
                  <a
                    href="#/downloads"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate("downloads");
                    }}
                  >
                    Downloads page
                  </a>
                  .
                </p>

                <div className="inline-tabs" role="tablist" aria-label="Host operating system">
                  <button
                    id="hash-os-windows"
                    type="button"
                    role="tab"
                    aria-selected={hashOs === "windows"}
                    className={`inline-tab ${hashOs === "windows" ? "inline-tab--active" : ""}`}
                    onClick={() => setHashOs("windows")}
                  >
                    Windows PowerShell
                  </button>
                  <button
                    id="hash-os-unix"
                    type="button"
                    role="tab"
                    aria-selected={hashOs === "unix"}
                    className={`inline-tab ${hashOs === "unix" ? "inline-tab--active" : ""}`}
                    onClick={() => setHashOs("unix")}
                  >
                    Linux / macOS
                  </button>
                </div>

                <div className="cmd-step-list">
                  <CommandStep
                    index={1}
                    title="Verify AxionOS v2.9 ZIP"
                    description="Checks the recovery sideload archive."
                    command={
                      hashOs === "unix"
                        ? `sha256sum ${otaArtifact.filename}`
                        : `Get-FileHash -Algorithm SHA256 ${otaArtifact.filename}`
                    }
                  />
                  <CommandStep
                    index={2}
                    title="Verify boot & recovery images"
                    description="Checks the fastboot partition images before flashing."
                    command={
                      hashOs === "unix"
                        ? "sha256sum boot.img init_boot.img vendor_boot.img dtbo.img vbmeta.img vbmeta_system.img recovery.img"
                        : "Get-FileHash -Algorithm SHA256 boot.img, init_boot.img, vendor_boot.img, dtbo.img, vbmeta.img, vbmeta_system.img, recovery.img"
                    }
                  />
                  {isGapps && (
                    <CommandStep
                      index={3}
                      title="Verify MindTheGapps package"
                      description="Checks the ARM64 Android 16 GApps archive."
                      command={
                        hashOs === "unix"
                          ? `sha256sum ${gapps.filenamePattern}`
                          : `Get-FileHash -Algorithm SHA256 ${gapps.filenamePattern}`
                      }
                    />
                  )}
                </div>
              </article>
            )}

            {safeStep === 4 && (
              <article className="install-step-body">
                <h2 className="install-step-title">4. Flash boot &amp; recovery images</h2>
                <p>
                  Boot into Fastboot (hold <kbd>Volume Down</kbd> + <kbd>Power</kbd> or run{" "}
                  <code>adb reboot bootloader</code>) and flash the partition images:
                </p>

                <div className="cmd-step-list">
                  <CommandStep
                    index={1}
                    title="Confirm Fastboot connection"
                    description="Verify your device serial appears before flashing."
                    command="fastboot devices"
                  />
                  <CommandStep
                    index={2}
                    title="Flash boot, init_boot, vendor_boot, dtbo & recovery"
                    description="Installs the Linux 6.6.118 GKI kernel, ramdisks, device tree overlay, and Axion Recovery."
                    command="fastboot flash boot boot.img; fastboot flash init_boot init_boot.img; fastboot flash vendor_boot vendor_boot.img; fastboot flash dtbo dtbo.img; fastboot flash recovery recovery.img"
                  />
                  <CommandStep
                    index={3}
                    title="Flash vbmeta & vbmeta_system"
                    description="miro uses vbmeta and vbmeta_system partitions (there is no vbmeta_vendor partition)."
                    command="fastboot --disable-verity --disable-verification flash vbmeta vbmeta.img; fastboot --disable-verity --disable-verification flash vbmeta_system vbmeta_system.img"
                  />
                  <CommandStep
                    index={4}
                    title="Reboot to Axion Recovery"
                    description="Boots into Axion Recovery to sideload the ROM."
                    command="fastboot reboot recovery"
                  />
                </div>

                <WikiAlert tone="note">
                  In Axion Recovery, navigate with the physical <kbd>Volume Up</kbd>,{" "}
                  <kbd>Volume Down</kbd>, and <kbd>Power</kbd> keys.
                </WikiAlert>
              </article>
            )}

            {safeStep === 5 && (
              <article className="install-step-body">
                <h2 className="install-step-title">5. Sideload AxionOS v2.9</h2>
                <p>
                  In Axion Recovery, go to <strong>Apply update &gt; Apply from ADB</strong>, then
                  run:
                </p>

                <div className="cmd-step-list">
                  <CommandStep
                    index={1}
                    title="Sideload ROM package"
                    description="Writes the Virtual A/B payload to the inactive slot."
                    command={`adb -d sideload ${otaArtifact.filename}`}
                  />
                </div>

                <WikiAlert tone="tip">
                  <code>adb</code> normally stops at <code>47%</code> and prints{" "}
                  <code>Total xfer: 1.00x</code> when an A/B sideload finishes. Watch the phone
                  screen for confirmation.
                </WikiAlert>
              </article>
            )}

            {isGapps && safeStep === 6 && (
              <article className="install-step-body">
                <h2 className="install-step-title">6. Sideload {gapps.recommendedPackage}</h2>

                <WikiAlert tone="warning" id="ab-slot-warning">
                  <strong>Mandatory A/B slot switch:</strong> Before sideloading MindTheGapps,
                  select <strong>Advanced &gt; Reboot to Recovery</strong> so the newly flashed slot
                  becomes active. Do not sideload GApps onto the old slot.
                </WikiAlert>

                <ol className="wiki-list">
                  <li>
                    In recovery, select <strong>Advanced &gt; Reboot to Recovery</strong> and wait
                    for recovery to restart on the new slot.
                  </li>
                  <li>
                    Select <strong>Apply update &gt; Apply from ADB</strong> and sideload{" "}
                    <code>{gapps.filenamePattern}</code>.
                  </li>
                  <li>
                    Accept the expected signature verification prompt with <strong>Yes</strong>.
                  </li>
                </ol>

                <div className="cmd-step-list">
                  <CommandStep
                    index={1}
                    title="Sideload MindTheGapps"
                    description="Installs minimal Android 16 ARM64 Google Play Services with addon.d OTA survival."
                    command={`adb -d sideload ${gapps.filenamePattern}`}
                  />
                </div>
              </article>
            )}

            {safeStep === finalStepNum && (
              <article className="install-step-body">
                <h2 className="install-step-title">{finalStepNum}. Format data, reboot &amp; OTA</h2>
                <ol className="wiki-list">
                  <li>
                    Return to the main recovery menu and select{" "}
                    <strong>Factory reset &gt; Format data/factory reset</strong>.
                  </li>
                  <li>Confirm the format so Android 16 creates fresh encryption keys.</li>
                  <li>
                    Select <strong>Reboot system now</strong>. First boot takes around 20 to 40
                    seconds.
                  </li>
                </ol>

                {!isGapps && (
                  <>
                    <p>Optional open-source app sources for Vanilla Android 16:</p>
                    <div
                      className="wiki-table-wrap"
                      tabIndex={0}
                      role="region"
                      aria-label="Open-source app sources"
                    >
                      <table className="wiki-table">
                        <caption className="visually-hidden">Open-source app sources</caption>
                        <thead>
                          <tr>
                            <th scope="col">App</th>
                            <th scope="col">Purpose</th>
                          </tr>
                        </thead>
                        <tbody>
                          {gapps.alternatives.map((app) => (
                            <tr key={app.name}>
                              <td>
                                <a href={app.url} target="_blank" rel="noopener noreferrer">
                                  {app.name}
                                </a>
                              </td>
                              <td className="wiki-table__muted">{app.role}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}

                <WikiAlert tone="tip" prefix="Built-in OTA:">
                  Future updates install through <strong>Settings &gt; System &gt; Updater</strong>{" "}
                  ({otaUrl}) without wiping data. Do not relock the bootloader while running an
                  unofficial build.
                </WikiAlert>
              </article>
            )}

            <div className="wizard-pager">
              <div>
                {safeStep > 1 && (
                  <M3eButton
                    id="wizard-prev-btn"
                    variant="text"
                    size="small"
                    onClick={() => goToCliStep(safeStep - 1)}
                  >
                    <M3eIcon slot="icon" name="arrow_back" />
                    Previous
                  </M3eButton>
                )}
              </div>

              <div>
                {nextTitle ? (
                  <M3eButton
                    id="wizard-next-btn"
                    variant="filled"
                    size="small"
                    onClick={() => goToCliStep(safeStep + 1)}
                  >
                    Next: {nextTitle}
                    <M3eIcon slot="trailing-icon" name="arrow_forward" />
                  </M3eButton>
                ) : (
                  <div className="dl-companion-actions">
                    <M3eButton
                      id="wizard-root-btn"
                      variant="outlined"
                      size="small"
                      onClick={() => onNavigate("root")}
                    >
                      <M3eIcon slot="icon" name="verified_user" />
                      Rooting Guide
                    </M3eButton>
                    <M3eButton
                      id="wizard-finish-btn"
                      variant="filled"
                      size="small"
                      onClick={() => onNavigate("overview")}
                    >
                      Back to overview
                    </M3eButton>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
