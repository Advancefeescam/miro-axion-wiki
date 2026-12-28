import { useState } from "react";
import { M3eButton } from "@m3e/react/button";
import { M3eIcon } from "@m3e/react/icon";
import { BrandIcon } from "../components/BrandMarks";
import { CommandStep } from "../components/CommandStep";
import { WebInitBootFlasher } from "../components/WebInitBootFlasher";
import { WikiAlert } from "../components/WikiAlert";
import type { PageRoute } from "../components/TopNav";

type RootMethod = "ksun" | "magisk";
type FlashMode = "web" | "cli";

interface RootPageProps {
  onNavigate: (route: PageRoute) => void;
}

interface MethodOption {
  id: RootMethod;
  title: string;
  tag: string;
  icon: string;
  desc: string;
  releaseUrl: string;
  apkHint: string;
  patchedPattern: string;
}

const METHODS: MethodOption[] = [
  {
    id: "ksun",
    title: "KernelSU-Next",
    tag: "Recommended · GKI LKM",
    icon: "verified_user",
    desc: "Default-deny kernel allowlist: only apps you toggle on (like NeoBackup) even see root. Supports standard Magisk modules and loads from init_boot.img without replacing the stock 6.6.118 kernel.",
    releaseUrl: "https://github.com/KernelSU-Next/KernelSU-Next/releases/latest",
    apkHint: "KernelSU_Next_*_release.apk (not debug)",
    patchedPattern: "kernelsu_next_patched_*.img",
  },
  {
    id: "magisk",
    title: "Magisk",
    tag: "Classic · Built-in Zygisk",
    icon: "shield",
    desc: "Familiar ramdisk root with built-in Zygisk and DenyList. Patches init_boot.img cleanly and works out of the box with NeoBackup and the Magisk module ecosystem.",
    releaseUrl: "https://github.com/topjohnwu/Magisk/releases/latest",
    apkHint: "Magisk-v*.apk release build (not app-debug.apk)",
    patchedPattern: "magisk_patched-*.img",
  },
];

const STEPS = [
  "Download files",
  "Transfer & patch",
  "Flash & reboot",
  "Verify & grant apps",
  "OTA & unroot",
];

const PRIVACY_IMAGES_URL =
  "https://sourceforge.net/projects/axion-miro/files/privacy/fastboot-images/";
const VANILLA_IMAGES_URL =
  "https://sourceforge.net/projects/axion-miro/files/vanilla/fastboot-images/";

export function RootPage({ onNavigate }: RootPageProps) {
  const [method, setMethod] = useState<RootMethod | null>(null);
  const [mode, setMode] = useState<FlashMode>("web");
  const [step, setStep] = useState<number>(1);

  const selectMethod = (next: RootMethod) => {
    setMethod(next);
    setMode("web");
    setStep(1);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  };

  const resetMethod = () => {
    setMethod(null);
    setStep(1);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  };

  const goToStep = (next: number) => {
    setStep(Math.min(Math.max(1, next), STEPS.length));
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  };

  // Stage 1: Clean 2-card method chooser (matches InstallPage chooser)
  if (!method) {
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

          <h1 className="wiki-title">Choose your root method</h1>
          <p className="wiki-lead">
            Both methods patch the 8 MB <code>init_boot.img</code> partition on POCO F7 Ultra (
            <code>miro</code>) and leave the stock Linux <code>6.6.118-android15-8</code> GKI
            kernel, camera, fingerprint, and Wi-Fi modules untouched. On the next page you can flash
            directly in your browser via WebUSB or use Manual CLI.
          </p>

          <div className="edition-grid">
            {METHODS.map((item) => (
              <button
                key={item.id}
                id={`choose-root-${item.id}`}
                type="button"
                className="edition-card"
                onClick={() => selectMethod(item.id)}
              >
                <div className="edition-card__head">
                  <span className="choice-icon-badge" aria-hidden="true">
                    <M3eIcon name={item.icon} />
                  </span>
                  <span className="edition-card__tag">{item.tag}</span>
                </div>
                <h2 className="edition-card__title">{item.title}</h2>
                <p className="edition-card__desc">{item.desc}</p>
                <span className="edition-card__cta">
                  Continue
                  <M3eIcon name="arrow_forward" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Stage 2: Web Flasher / Manual CLI tabs + 5-step wizard
  const active = METHODS.find((m) => m.id === method) ?? METHODS[0];
  const isKsun = method === "ksun";
  const progressPct = Math.round((step / STEPS.length) * 100);
  const nextTitle = step < STEPS.length ? STEPS[step] : null;

  return (
    <div className="container">
      <div className="install-chooser-wrap">
        <div className="install-profile-topbar">
          <button
            id="change-root-method-btn"
            type="button"
            className="text-nav-btn"
            onClick={resetMethod}
          >
            <M3eIcon name="chevron_left" />
            Change method
          </button>

          <span className="install-profile-pill">
            <span className="choice-icon-badge" aria-hidden="true">
              <M3eIcon name={active.icon} />
            </span>
            <span>{active.title}</span>
          </span>
        </div>

        <h1 className="wiki-title">Root with {active.title}</h1>
        <p className="wiki-lead">{active.desc}</p>

        {/* Choose flash method: Web Flasher vs Manual CLI (mirrors InstallPage) */}
        <div className="install-mode-tabs" role="tablist" aria-label="Flashing method">
          <button
            id="root-tab-web"
            type="button"
            role="tab"
            aria-selected={mode === "web"}
            className="install-mode-tab"
            onClick={() => setMode("web")}
          >
            <M3eIcon name="usb" />
            <span>Web Flasher</span>
          </button>
          <button
            id="root-tab-cli"
            type="button"
            role="tab"
            aria-selected={mode === "cli"}
            className="install-mode-tab"
            onClick={() => setMode("cli")}
          >
            <M3eIcon name="terminal" />
            <span>Manual CLI</span>
          </button>
        </div>

        <div className="install-reader">
          <div className="cli-step-strip" role="navigation" aria-label="Rooting steps">
            {STEPS.map((label, idx) => {
              const num = idx + 1;
              return (
                <button
                  key={label}
                  id={`root-step-${num}`}
                  type="button"
                  className={`cli-step-pill ${step === num ? "cli-step-pill--active" : ""}`}
                  aria-current={step === num ? "step" : undefined}
                  onClick={() => goToStep(num)}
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
            aria-valuenow={step}
            aria-valuemin={1}
            aria-valuemax={STEPS.length}
            aria-label={`Step ${step} of ${STEPS.length}`}
          >
            <div className="progress-track__fill" style={{ width: `${progressPct}%` }} />
          </div>

          {/* Step 1: Download files */}
          {step === 1 && (
            <article className="install-step-body">
              <h2 className="install-step-title">1. Download required files</h2>
              <p>
                Grab the matching stock <code>init_boot.img</code> for your installed AxionOS flavor
                and the official <strong>{active.title}</strong> Manager APK:
              </p>

              <WikiAlert tone="warning" prefix="Patch init_boot.img, never boot.img:">
                POCO F7 Ultra (<code>miro</code>) uses a dedicated 8 MB <code>init_boot</code>{" "}
                partition for the ramdisk. Keep an unpatched copy of <code>init_boot.img</code> on
                your PC as an instant unroot backup.
              </WikiAlert>

              <div className="download-req-list">
                <div className="download-req-row">
                  <div className="download-req-row__info">
                    <strong>Stock init_boot.img (8 MB)</strong>
                    <span className="download-req-row__meta">
                      Download <code>init_boot.img</code> from the <code>fastboot-images</code>{" "}
                      folder matching your installed flavor.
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
                    <strong>{active.title} Manager APK</strong>
                    <span className="download-req-row__meta">
                      Download <code>{active.apkHint}</code> from GitHub Releases.
                    </span>
                  </div>
                  <M3eButton
                    variant="tonal"
                    size="small"
                    href={active.releaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <M3eIcon slot="icon" name="download" />
                    Download APK
                  </M3eButton>
                </div>
              </div>
            </article>
          )}

          {/* Step 2: Transfer & patch init_boot.img */}
          {step === 2 && (
            <article className="install-step-body">
              <h2 className="install-step-title">2. Transfer &amp; patch init_boot.img</h2>

              {mode === "web" ? (
                <>
                  <p>
                    Copy <code>init_boot.img</code> and the {active.title} APK onto your phone,
                    patch <code>init_boot.img</code> in the app, then copy{" "}
                    <code>{active.patchedPattern}</code> back to your PC.
                  </p>

                  <WikiAlert tone="tip" prefix="USB File Transfer tip:">
                    When you plug in your USB cable, swipe down the notification shade, tap{" "}
                    <strong>Charging this device via USB</strong>, and switch to{" "}
                    <strong>File Transfer</strong> so your phone&apos;s <code>Download/</code>{" "}
                    folder shows up on your computer.
                  </WikiAlert>

                  <div className="download-req-list" style={{ marginBottom: 18 }}>
                    <div className="download-req-row">
                      <div className="download-req-row__info">
                        <strong className="localsend-title">
                          <BrandIcon name="localsend" size={18} />
                          <span>Wireless option: LocalSend</span>
                        </strong>
                        <span className="download-req-row__meta">
                          Transferring files between your PC and phone often? LocalSend sends{" "}
                          <code>init_boot.img</code> and patched images over local Wi-Fi without
                          changing USB modes or cables.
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
                </>
              ) : (
                <div className="cmd-step-list">
                  <CommandStep
                    index={1}
                    title={`Push init_boot.img and install ${active.title}`}
                    description="Places init_boot.img into Download/ and installs the manager app over ADB."
                    command={
                      isKsun
                        ? "adb push init_boot.img /sdcard/Download/init_boot.img\nadb install KernelSU_Next_*_release.apk"
                        : "adb push init_boot.img /sdcard/Download/init_boot.img\nadb install Magisk-v*.apk"
                    }
                  />
                </div>
              )}

              <h3 className="wiki-h3">Patching inside {active.title}</h3>
              {isKsun ? (
                <ol className="wiki-list">
                  <li>
                    Install and open <strong>KernelSU-Next</strong>, then tap{" "}
                    <strong>Install</strong>.
                  </li>
                  <li>
                    Select <strong>Select a file</strong>. Leave all three{" "}
                    <strong>Advanced Options</strong> (<em>Always grant root to Shell</em>,{" "}
                    <em>Force enable adb on boot</em>, <em>Block kernel modules</em>) turned{" "}
                    <strong>OFF</strong>.
                  </li>
                  <li>
                    Tap <strong>Next</strong> and choose <code>Download/init_boot.img</code>.
                  </li>
                  <li>
                    Wait until it finishes. KernelSU-Next automatically fetches the{" "}
                    <code>android15-6.6</code> LKM and writes{" "}
                    <code>kernelsu_next_patched_*.img</code> into <code>Download/</code>.
                  </li>
                  {mode === "web" && (
                    <li>
                      Copy <code>kernelsu_next_patched_*.img</code> back to your PC via USB File
                      Transfer or LocalSend.
                    </li>
                  )}
                </ol>
              ) : (
                <ol className="wiki-list">
                  <li>
                    Install and open <strong>Magisk</strong>, then tap <strong>Install</strong> next
                    to Magisk.
                  </li>
                  <li>
                    Select <strong>Select and Patch a File</strong> and pick{" "}
                    <code>Download/init_boot.img</code>.
                  </li>
                  <li>
                    Tap <strong>Let&apos;s Go</strong> and wait until it writes{" "}
                    <code>magisk_patched-*.img</code> into <code>Download/</code>.
                  </li>
                  {mode === "web" && (
                    <li>
                      Copy <code>magisk_patched-*.img</code> back to your PC via USB File Transfer
                      or LocalSend.
                    </li>
                  )}
                </ol>
              )}
            </article>
          )}

          {/* Step 3: Flash & reboot (WebUSB Flasher OR Manual CLI) */}
          {step === 3 && (
            <article className="install-step-body">
              <h2 className="install-step-title">
                3. Flash patched init_boot &amp; reboot
              </h2>

              {mode === "web" ? (
                <>
                  <p>
                    Drop your 8 MB <code>{active.patchedPattern}</code> below, connect your POCO F7
                    Ultra in Fastboot mode (<kbd>Volume Down</kbd> + <kbd>Power</kbd>), and click{" "}
                    <strong>Flash init_boot</strong>. The browser checks the{" "}
                    <code>ANDROID!</code> header, 8 MB size, and <code>miro</code> product ID before
                    writing.
                  </p>
                  <WebInitBootFlasher
                    methodTitle={active.title}
                    patchedPattern={active.patchedPattern}
                    onSwitchToManual={() => setMode("cli")}
                  />
                </>
              ) : (
                <>
                  <p>
                    Pull the patched 8 MB image back to your PC, reboot into Fastboot, and flash{" "}
                    <strong>only</strong> the <code>init_boot</code> partition:
                  </p>

                  <div className="cmd-step-list">
                    <CommandStep
                      index={1}
                      title="Pull the patched image to your PC"
                      description="Copies the patched 8 MB ramdisk from Download/ to your current folder."
                      command={
                        isKsun
                          ? "adb pull /sdcard/Download/kernelsu_next_patched_*.img ."
                          : "adb pull /sdcard/Download/magisk_patched_*.img ."
                      }
                    />
                    <CommandStep
                      index={2}
                      title="Reboot to Fastboot and flash init_boot"
                      description="Leaves your kernel, system, and user data completely untouched."
                      command={
                        isKsun
                          ? "adb reboot bootloader\nfastboot flash init_boot kernelsu_next_patched_*.img\nfastboot reboot"
                          : "adb reboot bootloader\nfastboot flash init_boot magisk_patched_*.img\nfastboot reboot"
                      }
                    />
                  </div>
                </>
              )}

              <WikiAlert tone="tip">
                You can safely delete the temporary <code>init_boot.img</code> and patched{" "}
                <code>.img</code> files from your phone&apos;s <code>Download/</code> folder after
                booting.
              </WikiAlert>
            </article>
          )}

          {/* Step 4: Verify & grant apps */}
          {step === 4 && (
            <article className="install-step-body">
              <h2 className="install-step-title">4. Verify root &amp; grant apps</h2>

              {isKsun ? (
                <>
                  <ol className="wiki-list">
                    <li>
                      Open <strong>KernelSU-Next</strong> and confirm the status card displays{" "}
                      <strong>Working (LKM)</strong>.
                    </li>
                    <li>
                      Open the <strong>Superuser</strong> tab and toggle on root only for the apps
                      that need it (for example, <strong>NeoBackup</strong>).
                    </li>
                    <li>
                      Every other app stays isolated by default and sees no root binaries or
                      prompts.
                    </li>
                  </ol>
                  <WikiAlert tone="note">
                    Standard Magisk modules install directly under the <strong>Modules</strong> tab.
                    If you ever need Zygisk modules (such as LSPosed), install a single Zygisk
                    provider module like <em>ReZygisk</em> or <em>ZygiskNext</em>.
                  </WikiAlert>
                </>
              ) : (
                <ol className="wiki-list">
                  <li>
                    Open <strong>Magisk</strong> after rebooting. If it prompts for{" "}
                    <em>Additional Setup</em>, tap <strong>OK</strong> and let it reboot once.
                  </li>
                  <li>
                    Open <strong>NeoBackup</strong> (or your root app) and grant the Superuser
                    prompt.
                  </li>
                  <li>
                    Optional: enable <strong>Zygisk</strong> and configure the{" "}
                    <strong>DenyList</strong> in Magisk Settings for banking or strict apps.
                  </li>
                </ol>
              )}
            </article>
          )}

          {/* Step 5: OTA survival & instant unroot */}
          {step === 5 && (
            <article className="install-step-body">
              <h2 className="install-step-title">5. Keeping root on OTAs &amp; unrooting</h2>

              <h3 className="wiki-h3">Surviving AxionOS OTA updates (no PC needed)</h3>
              <ol className="wiki-list">
                <li>
                  Install the OTA normally via <strong>Settings &gt; System &gt; Updater</strong>.
                </li>
                <li>
                  When Updater finishes installing and asks to reboot,{" "}
                  <strong>do not reboot yet</strong>.
                </li>
                <li>
                  Open <strong>{active.title}</strong> &gt; <strong>Install</strong> &gt;{" "}
                  <strong>Install to Inactive Slot (After OTA)</strong>.
                </li>
                <li>
                  Once completed, reboot. Root will remain active on the new A/B slot automatically.
                </li>
              </ol>

              <h3 className="wiki-h3">Instant unroot</h3>
              <p>
                To remove root cleanly (or recover from a misbehaving module), flash your unpatched
                stock <code>init_boot.img</code> for your installed flavor:
              </p>

              {mode === "web" ? (
                <div className="download-req-list">
                  <div className="download-req-row">
                    <div className="download-req-row__info">
                      <strong>Unroot right in your browser</strong>
                      <span className="download-req-row__meta">
                        Jump to Step 3 and drop your unpatched stock <code>init_boot.img</code> into
                        the Web Flasher to restore stock ramdisk without wiping data.
                      </span>
                    </div>
                    <M3eButton variant="tonal" size="small" onClick={() => goToStep(3)}>
                      <M3eIcon slot="icon" name="usb" />
                      Open Step 3 Flasher
                    </M3eButton>
                  </div>
                </div>
              ) : (
                <div className="cmd-step-list">
                  <CommandStep
                    index={1}
                    title="Restore stock unpatched init_boot.img"
                    description="Returns the ramdisk to stock AxionOS v2.9 without wiping data."
                    command={"adb reboot bootloader\nfastboot flash init_boot init_boot.img\nfastboot reboot"}
                  />
                </div>
              )}
            </article>
          )}

          <div className="wizard-pager">
            <div>
              {step > 1 && (
                <M3eButton
                  id="root-prev-btn"
                  variant="text"
                  size="small"
                  onClick={() => goToStep(step - 1)}
                >
                  <M3eIcon slot="icon" name="arrow_back" />
                  Previous
                </M3eButton>
              )}
            </div>

            <div>
              {nextTitle ? (
                <M3eButton
                  id="root-next-btn"
                  variant="filled"
                  size="small"
                  onClick={() => goToStep(step + 1)}
                >
                  Next: {nextTitle}
                  <M3eIcon slot="trailing-icon" name="arrow_forward" />
                </M3eButton>
              ) : (
                <M3eButton
                  id="root-finish-btn"
                  variant="filled"
                  size="small"
                  onClick={() => onNavigate("overview")}
                >
                  Back to overview
                </M3eButton>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
