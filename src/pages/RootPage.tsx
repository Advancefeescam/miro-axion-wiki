import { useState } from "react";
import { M3eButton } from "@m3e/react/button";
import { M3eIcon } from "@m3e/react/icon";
import { CommandStep } from "../components/CommandStep";
import { WikiAlert } from "../components/WikiAlert";
import type { PageRoute } from "../components/TopNav";

type RootMethod = "ksun" | "magisk";

interface RootPageProps {
  onNavigate: (route: PageRoute) => void;
}

const PRIVACY_IMAGES_URL =
  "https://drive.google.com/drive/folders/1UkxYcZCuBeTfkE_K_oqq-WGJP77Nz0iM";
const VANILLA_IMAGES_URL =
  "https://drive.google.com/drive/folders/1-PLchsiYrEdISOVM5ufgeX6-1ZweNIRy";

export function RootPage({ onNavigate }: RootPageProps) {
  const [method, setMethod] = useState<RootMethod>("ksun");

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
            <h1 className="wiki-title">Rooting Guide</h1>
            <p className="wiki-lead page-head-lead">
              Root AxionOS v2.9 NOESIS on POCO F7 Ultra (<code>miro</code>) using{" "}
              <strong>KernelSU-Next (LKM)</strong> or <strong>Magisk</strong>. Both methods patch{" "}
              <code>init_boot.img</code> and leave the stock Linux <code>6.6.118</code> GKI kernel
              and all hardware modules untouched.
            </p>
          </div>
          <M3eButton variant="outlined" size="small" onClick={() => onNavigate("downloads")}>
            <M3eIcon slot="icon" name="download" />
            Release files
          </M3eButton>
        </div>

        <WikiAlert tone="warning" prefix="Patch init_boot.img, never boot.img:">
          POCO F7 Ultra (<code>miro</code>) has a dedicated 8 MB <code>init_boot</code> ramdisk
          partition. Always download and patch <code>init_boot.img</code> from the{" "}
          <code>fastboot-images</code> folder matching your installed flavor (<strong>Privacy</strong>{" "}
          or <strong>Vanilla</strong>). Keep an unpatched copy on your PC as an instant unroot
          backup.
        </WikiAlert>

        {/* Quick comparison grid */}
        <section className="page-section" aria-labelledby="root-compare-heading">
          <h2 id="root-compare-heading" className="wiki-h2">
            Choosing a root method
          </h2>
          <div className="dl-primary-grid">
            <article
              className={`dl-card ${method === "ksun" ? "dl-card--featured" : ""}`}
            >
              <div className="dl-card__head">
                <div className="dl-card__badges">
                  <span className="dl-badge dl-badge--primary">Recommended · GKI LKM</span>
                  <span className="dl-size">android15-6.6</span>
                </div>
                <h3 className="dl-card__title">KernelSU-Next (LKM Mode)</h3>
                <p className="dl-card__desc">
                  Default-deny kernel allowlist: only apps you explicitly toggle on (such as
                  NeoBackup) even see root. Supports standard Magisk modules and loads cleanly as an
                  LKM from <code>init_boot.img</code> without replacing the kernel.
                </p>
              </div>
              <div className="dl-card__actions">
                <M3eButton
                  variant={method === "ksun" ? "filled" : "outlined"}
                  size="small"
                  onClick={() => setMethod("ksun")}
                >
                  Follow KernelSU-Next steps
                </M3eButton>
                <M3eButton
                  variant="text"
                  size="small"
                  href="https://github.com/KernelSU-Next/KernelSU-Next/releases/latest"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <M3eIcon slot="icon" name="open_in_new" />
                  GitHub Releases
                </M3eButton>
              </div>
            </article>

            <article
              className={`dl-card ${method === "magisk" ? "dl-card--featured" : ""}`}
            >
              <div className="dl-card__head">
                <div className="dl-card__badges">
                  <span className="dl-badge">Classic · Built-in Zygisk</span>
                  <span className="dl-size">v31+</span>
                </div>
                <h3 className="dl-card__title">Magisk</h3>
                <p className="dl-card__desc">
                  Familiar ramdisk root with built-in Zygisk and DenyList. Patches{" "}
                  <code>init_boot.img</code> cleanly and works out of the box with NeoBackup and the
                  full Magisk module ecosystem.
                </p>
              </div>
              <div className="dl-card__actions">
                <M3eButton
                  variant={method === "magisk" ? "filled" : "outlined"}
                  size="small"
                  onClick={() => setMethod("magisk")}
                >
                  Follow Magisk steps
                </M3eButton>
                <M3eButton
                  variant="text"
                  size="small"
                  href="https://github.com/topjohnwu/Magisk/releases/latest"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <M3eIcon slot="icon" name="open_in_new" />
                  GitHub Releases
                </M3eButton>
              </div>
            </article>
          </div>
        </section>

        {/* Method tabs & step-by-step instructions */}
        <section className="page-section" aria-labelledby="root-steps-heading">
          <h2 id="root-steps-heading" className="wiki-h2">
            Step-by-step installation
          </h2>

          <div className="install-mode-tabs" role="tablist" aria-label="Root method">
            <button
              id="root-tab-ksun"
              type="button"
              role="tab"
              aria-selected={method === "ksun"}
              className="install-mode-tab"
              onClick={() => setMethod("ksun")}
            >
              <M3eIcon name="verified_user" />
              <span>KernelSU-Next (Recommended)</span>
            </button>
            <button
              id="root-tab-magisk"
              type="button"
              role="tab"
              aria-selected={method === "magisk"}
              className="install-mode-tab"
              onClick={() => setMethod("magisk")}
            >
              <M3eIcon name="shield" />
              <span>Magisk</span>
            </button>
          </div>

          {/* Required files bar */}
          <div className="dl-companion-strip" style={{ marginBottom: 20 }}>
            <div className="download-req-row">
              <div className="download-req-row__info">
                <strong>1. Grab matching stock init_boot.img (8 MB)</strong>
                <span className="download-req-row__meta">
                  Download <code>init_boot.img</code> from the <code>fastboot-images</code> folder
                  matching the flavor you installed.
                </span>
              </div>
              <div className="dl-companion-actions">
                <M3eButton
                  variant="outlined"
                  size="small"
                  href={PRIVACY_IMAGES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <M3eIcon slot="icon" name="folder_open" />
                  Privacy init_boot
                </M3eButton>
                <M3eButton
                  variant="outlined"
                  size="small"
                  href={VANILLA_IMAGES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <M3eIcon slot="icon" name="folder_open" />
                  Vanilla init_boot
                </M3eButton>
              </div>
            </div>

            <div className="download-req-row">
              <div className="download-req-row__info">
                <strong>
                  2. Download{" "}
                  {method === "ksun" ? "KernelSU-Next Manager APK" : "Magisk Manager APK"}
                </strong>
                <span className="download-req-row__meta">
                  {method === "ksun"
                    ? "Grab the latest KernelSU_Next_*_release.apk (not debug) from the official repository."
                    : "Grab the latest Magisk-v*.apk release build (not app-debug.apk) from topjohnwu/Magisk."}
                </span>
              </div>
              <M3eButton
                variant="tonal"
                size="small"
                href={
                  method === "ksun"
                    ? "https://github.com/KernelSU-Next/KernelSU-Next/releases/latest"
                    : "https://github.com/topjohnwu/Magisk/releases/latest"
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                <M3eIcon slot="icon" name="download" />
                Download APK
              </M3eButton>
            </div>
          </div>

          {method === "ksun" ? (
            <div className="cmd-step-list">
              <CommandStep
                index={1}
                title="Copy init_boot.img to your phone and install KernelSU-Next"
                description="Or copy init_boot.img to Download/ over USB file transfer and install the APK directly on your phone."
                command={`adb push init_boot.img /sdcard/Download/init_boot.img\nadb install KernelSU_Next_*_release.apk`}
              />

              <div className="cmd-step">
                <div className="cmd-step__head">
                  <span className="cmd-step__badge" aria-hidden="true">
                    2
                  </span>
                  <div className="cmd-step__text">
                    <h3 className="cmd-step__title">Patch init_boot.img inside KernelSU-Next</h3>
                    <p className="cmd-step__desc">
                      Open <strong>KernelSU-Next</strong>, tap <strong>Install</strong>, and choose{" "}
                      <strong>Select a file</strong>. Leave all three{" "}
                      <strong>Advanced Options</strong> (<em>Always grant root to Shell</em>,{" "}
                      <em>Force enable adb on boot</em>, <em>Block kernel modules</em>) turned{" "}
                      <strong>OFF</strong>. Tap <strong>Next</strong> and select{" "}
                      <code>Download/init_boot.img</code>. KernelSU-Next automatically fetches the{" "}
                      <code>android15-6.6</code> LKM and writes{" "}
                      <code>kernelsu_next_patched_*.img</code> to <code>Download/</code>.
                    </p>
                  </div>
                </div>
              </div>

              <CommandStep
                index={3}
                title="Pull the patched image and flash ONLY init_boot"
                description="Flashes the 8 MB patched ramdisk without touching your kernel, system, or user data."
                command={`adb pull /sdcard/Download/kernelsu_next_patched_*.img .\nadb reboot bootloader\nfastboot flash init_boot kernelsu_next_patched_*.img\nfastboot reboot`}
              />

              <div className="cmd-step">
                <div className="cmd-step__head">
                  <span className="cmd-step__badge" aria-hidden="true">
                    4
                  </span>
                  <div className="cmd-step__text">
                    <h3 className="cmd-step__title">Verify Working (LKM) &amp; grant apps</h3>
                    <p className="cmd-step__desc">
                      Once booted, open <strong>KernelSU-Next</strong> and confirm it shows{" "}
                      <strong>Working (LKM)</strong>. Open the <strong>Superuser</strong> tab and
                      enable root only for the apps that need it (such as{" "}
                      <strong>NeoBackup</strong>). All other apps remain unaware of root by default.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="cmd-step-list">
              <CommandStep
                index={1}
                title="Copy init_boot.img to your phone and install Magisk"
                description="Or copy init_boot.img to Download/ over USB file transfer and install Magisk-v*.apk on your phone."
                command={`adb push init_boot.img /sdcard/Download/init_boot.img\nadb install Magisk-v*.apk`}
              />

              <div className="cmd-step">
                <div className="cmd-step__head">
                  <span className="cmd-step__badge" aria-hidden="true">
                    2
                  </span>
                  <div className="cmd-step__text">
                    <h3 className="cmd-step__title">Patch init_boot.img inside Magisk</h3>
                    <p className="cmd-step__desc">
                      Open <strong>Magisk</strong>, tap <strong>Install</strong> next to Magisk,
                      choose <strong>Select and Patch a File</strong>, and pick{" "}
                      <code>Download/init_boot.img</code>. Tap <strong>Let&apos;s Go</strong> to
                      generate <code>magisk_patched-*.img</code> in <code>Download/</code>.
                    </p>
                  </div>
                </div>
              </div>

              <CommandStep
                index={3}
                title="Pull the patched image and flash ONLY init_boot"
                description="Flashes the 8 MB patched ramdisk without touching your kernel, system, or user data."
                command={`adb pull /sdcard/Download/magisk_patched_*.img .\nadb reboot bootloader\nfastboot flash init_boot magisk_patched_*.img\nfastboot reboot`}
              />

              <div className="cmd-step">
                <div className="cmd-step__head">
                  <span className="cmd-step__badge" aria-hidden="true">
                    4
                  </span>
                  <div className="cmd-step__text">
                    <h3 className="cmd-step__title">Complete first-boot setup</h3>
                    <p className="cmd-step__desc">
                      Open <strong>Magisk</strong> after rebooting. If it prompts for{" "}
                      <em>Additional Setup</em>, allow it to reboot once. You can now grant root to{" "}
                      <strong>NeoBackup</strong> or enable Zygisk and DenyList in Magisk Settings.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* OTA Survival & Instant Unroot */}
        <section className="page-section" aria-labelledby="ota-unroot-heading">
          <h2 id="ota-unroot-heading" className="wiki-h2">
            Keeping root across OTA updates &amp; unrooting
          </h2>

          <div className="dl-primary-grid">
            <article className="dl-card">
              <div className="dl-card__head">
                <span className="dl-badge dl-badge--primary">No PC needed</span>
                <h3 className="dl-card__title">Surviving AxionOS OTAs</h3>
                <p className="dl-card__desc">
                  When a new AxionOS update finishes installing in{" "}
                  <strong>Settings &gt; System &gt; Updater</strong>,{" "}
                  <strong>do not reboot yet</strong>.
                </p>
              </div>
              <ol className="wiki-list" style={{ marginBottom: 0 }}>
                <li>
                  Open <strong>KernelSU-Next</strong> or <strong>Magisk</strong>.
                </li>
                <li>
                  Tap <strong>Install &gt; Install to Inactive Slot (After OTA)</strong>.
                </li>
                <li>
                  Wait for completion, then reboot from the root manager or Updater.
                </li>
              </ol>
            </article>

            <article className="dl-card">
              <div className="dl-card__head">
                <span className="dl-badge">Clean rollback</span>
                <h3 className="dl-card__title">Instant 1-command unroot</h3>
                <p className="dl-card__desc">
                  To remove root completely (or recover from a bad module), flash the unpatched
                  stock <code>init_boot.img</code> for your installed flavor:
                </p>
              </div>
              <div className="cmd-step__code">
                <pre className="cmd-step__pre">
                  <code>{`adb reboot bootloader\nfastboot flash init_boot init_boot.img\nfastboot reboot`}</code>
                </pre>
              </div>
            </article>
          </div>
        </section>
      </div>
    </div>
  );
}
