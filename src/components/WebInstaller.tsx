import { useCallback, useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { M3eButton } from "@m3e/react/button";
import { M3eIcon } from "@m3e/react/icon";
import { BrandIcon, type BrandIconName } from "./BrandMarks";
import { CodeBlock } from "./CodeBlock";
import { WikiAlert } from "./WikiAlert";
import { RELEASE_CONFIG } from "../data/release";
import type { InstallFlavor } from "../pages/InstallPage";
import { copyToClipboard } from "../utils/clipboard";
import {
  MiroFastbootSession,
  clearFlashCheckpoint,
  createFlashCheckpoint,
  formatBytes,
  formatWebUsbError,
  inspectFastbootZip,
  isMatchingCheckpoint,
  isWebUsbSupported,
  loadFlashCheckpoint,
  type ConnectedDeviceInfo,
  type FlashCheckpoint,
  type FlashProgressEvent,
  type FlashStage,
  type InspectedFastbootZip,
} from "../utils/webFastboot";

interface WebInstallerProps {
  flavor: InstallFlavor;
  onSwitchToManual: () => void;
  onOpenRootGuide: () => void;
}

interface BrowserOption {
  name: string;
  icon: BrandIconName;
  url: string;
  badge?: string;
}

const STANDARD_BROWSERS: BrowserOption[] = [
  { name: "Google Chrome", icon: "chrome", url: "https://www.google.com/chrome/" },
  { name: "Microsoft Edge", icon: "edge", url: "https://www.microsoft.com/edge" },
];

const OPEN_PRIVACY_BROWSERS: BrowserOption[] = [
  { name: "Helium", icon: "helium", url: "https://helium.computer/", badge: "Open-source" },
  {
    name: "Chromium",
    icon: "chromium",
    url: "https://www.chromium.org/getting-involved/download-chromium/",
  },
];

const STAGE_ORDER: Array<{ id: FlashStage; label: string }> = [
  { id: "bootloader", label: "1. Bootloader" },
  { id: "rebooting-fastbootd", label: "2. fastbootd" },
  { id: "super", label: "3. Super" },
  { id: "wiping", label: "4. Wipe" },
];

const COMPLETION_MESSAGES = [
  "Fresh Android 16, zero bloatware. Enjoy the Snapdragon 8 Elite without the MIUI baggage.",
  "All partitions written cleanly. Not a single terminal window was harmed during this install.",
  "Clean slate installed. Future updates will show up in Settings > System > Updater.",
  "Your POCO F7 Ultra is ready. Go test that 50 MP telephoto and ultrasonic fingerprint.",
  "Flash complete. First boot takes about 30 seconds while Android sets up fresh keys.",
  "Welcome to AxionOS v2.9 NOESIS. Same hardware, much quieter software.",
];

const GAPPS_COMPLETION_MESSAGES = [
  "AxionOS v2.9 is flashed cleanly. One quick recovery sideload for MindTheGapps and you are all set.",
  "Base ROM written cleanly. Reboot to Recovery next to drop in MindTheGapps.",
  "All system partitions are in place. Head to Step 4 to sideload MindTheGapps before first boot.",
];

function fireCelebrationConfetti(): void {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const colors = ["#E8B08B", "#F0C649", "#63C78A", "#F4EDE6", "#A8C7FA"];
  const common = {
    useWorker: false,
    colors,
    disableForReducedMotion: true,
    zIndex: 1200,
  };

  void confetti({
    ...common,
    particleCount: 68,
    spread: 68,
    startVelocity: 38,
    origin: { x: 0.25, y: 0.62 },
  });
  void confetti({
    ...common,
    particleCount: 68,
    spread: 68,
    startVelocity: 38,
    origin: { x: 0.75, y: 0.62 },
  });
}

function stageRank(stage: FlashStage): number {
  switch (stage) {
    case "bootloader":
      return 0;
    case "rebooting-fastbootd":
    case "waiting-fastbootd":
      return 1;
    case "super":
      return 2;
    case "wiping":
      return 3;
    case "complete":
      return 4;
    default:
      return -1;
  }
}

export function WebInstaller({ flavor, onSwitchToManual, onOpenRootGuide }: WebInstallerProps) {
  const { device, gapps, downloads } = RELEASE_CONFIG;
  const webUsbAvailable = isWebUsbSupported();

  const isPrivacy = flavor === "privacy";
  const isGapps = flavor === "gapps";
  const fastbootArtifact =
    downloads.find((d) => d.id === (isPrivacy ? "axion-privacy-fastboot" : "axion-vanilla-fastboot")) ??
    downloads[0];

  const sessionRef = useRef<MiroFastbootSession | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [pkg, setPkg] = useState<InspectedFastbootZip | null>(null);
  const [inspecting, setInspecting] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const [deviceInfo, setDeviceInfo] = useState<ConnectedDeviceInfo | null>(null);
  const [connecting, setConnecting] = useState(false);

  const [wipeConfirmed, setWipeConfirmed] = useState(false);
  const [stage, setStage] = useState<FlashStage>("idle");
  const [progress, setProgress] = useState<FlashProgressEvent | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [logsOpen, setLogsOpen] = useState(false);
  const [rebootSent, setRebootSent] = useState<"system" | "recovery" | null>(null);
  const [wizardStep, setWizardStep] = useState<number>(1);
  const [completionNote, setCompletionNote] = useState<string>("");
  const [savedCheckpoint, setSavedCheckpoint] = useState<FlashCheckpoint | null>(() =>
    loadFlashCheckpoint(),
  );
  const celebratedRef = useRef(false);

  useEffect(() => {
    if (stage === "complete" && !celebratedRef.current) {
      celebratedRef.current = true;
      const pool = isGapps ? GAPPS_COMPLETION_MESSAGES : COMPLETION_MESSAGES;
      setCompletionNote(pool[Math.floor(Math.random() * pool.length)] ?? pool[0]);
      fireCelebrationConfetti();
    } else if (stage !== "complete") {
      celebratedRef.current = false;
    }
  }, [isGapps, stage]);

  useEffect(() => {
    return () => {
      if (pkg) {
        void pkg.reader.close();
      }
    };
  }, [pkg]);

  const appendLog = useCallback((line: string) => {
    const stamp = new Date().toLocaleTimeString("en-GB", { hour12: false });
    setLogs((prev) => [...prev.slice(-199), `[${stamp}] ${line}`]);
  }, []);

  const getSession = useCallback(() => {
    if (!sessionRef.current) {
      sessionRef.current = new MiroFastbootSession();
    }
    return sessionRef.current;
  }, []);

  const handleSelectedFile = useCallback(
    async (file: File | null) => {
      if (!file) return;
      setErrorMsg(null);
      setInspecting(true);
      try {
        if (pkg) {
          await pkg.reader.close();
        }
        appendLog(`Inspecting ${file.name} (${formatBytes(file.size)})...`);
        const inspected = await inspectFastbootZip(file);
        setPkg(inspected);
        appendLog(
          `Found ${inspected.bootloaderEntries.length} bootloader images, ${inspected.dynamicEntries.length} super images${inspected.superEmptyEntry ? ", super_empty.img" : ""}.`,
        );
        if (inspected.missingCritical.length > 0) {
          appendLog(`Validation failed: missing ${inspected.missingCritical.join(", ")}`);
        }
      } catch (err) {
        const message = formatWebUsbError(err);
        setErrorMsg(`Could not read ZIP archive: ${message}`);
        appendLog(`ZIP error: ${message}`);
      } finally {
        setInspecting(false);
      }
    },
    [appendLog, pkg],
  );

  const handleConnect = useCallback(async () => {
    setErrorMsg(null);
    setConnecting(true);
    try {
      const info = await getSession().connectAndVerify(appendLog);
      setDeviceInfo(info);
    } catch (err) {
      const message = formatWebUsbError(err);
      setErrorMsg(message);
      appendLog(`Connection error: ${message}`);
    } finally {
      setConnecting(false);
    }
  }, [appendLog, getSession]);

  const handleProgress = useCallback((ev: FlashProgressEvent) => {
    setStage(ev.stage);
    setProgress(ev);
  }, []);

  const matchingCheckpoint = isMatchingCheckpoint(savedCheckpoint, deviceInfo, pkg)
    ? savedCheckpoint
    : null;

  const canResumeFastbootdCheckpoint = Boolean(
    matchingCheckpoint &&
      deviceInfo?.isUserspace &&
      matchingCheckpoint.superWiped &&
      matchingCheckpoint.dynamicDone.length > 0,
  );

  const canResumeBootloaderCheckpoint = Boolean(
    matchingCheckpoint &&
      deviceInfo &&
      !deviceInfo.isUserspace &&
      matchingCheckpoint.bootloaderDone.length > 0,
  );

  const nextCheckpointPartition = (() => {
    if (!matchingCheckpoint || !pkg) return null;
    if (deviceInfo?.isUserspace && matchingCheckpoint.superWiped) {
      const done = new Set(matchingCheckpoint.dynamicDone);
      return pkg.dynamicEntries.find((e) => !done.has(e.partition))?.partition ?? "wipe";
    }
    if (deviceInfo && !deviceInfo.isUserspace && matchingCheckpoint.bootloaderDone.length > 0) {
      const done = new Set(matchingCheckpoint.bootloaderDone);
      return pkg.bootloaderEntries.find((e) => !done.has(e.partition))?.partition ?? "fastbootd";
    }
    return null;
  })();

  const handleStartFlash = useCallback(
    async (useCheckpoint: boolean) => {
      if (!pkg || !deviceInfo || pkg.missingCritical.length > 0 || !wipeConfirmed) return;
      setErrorMsg(null);
      setRebootSent(null);

      let activeCp: FlashCheckpoint;
      if (useCheckpoint && matchingCheckpoint) {
        activeCp = {
          ...matchingCheckpoint,
          bootloaderDone: [...matchingCheckpoint.bootloaderDone],
          dynamicDone: [...matchingCheckpoint.dynamicDone],
        };
      } else {
        clearFlashCheckpoint();
        activeCp = createFlashCheckpoint(deviceInfo, pkg);
        setSavedCheckpoint(null);
      }

      const cpCallbacks = {
        checkpoint: activeCp,
        onCheckpoint: (updated: FlashCheckpoint) => setSavedCheckpoint(updated),
      };

      try {
        const session = getSession();
        if (deviceInfo.isUserspace) {
          setStage("super");
          appendLog(
            useCheckpoint && activeCp.superWiped && activeCp.dynamicDone.length > 0
              ? `Resuming Phase 2 in fastbootd from checkpoint (${activeCp.dynamicDone.length} super partitions already done)...`
              : "Device is already in fastbootd. Running Phase 2 (super partitions + wipe)...",
          );
          await session.runFastbootdPhase(pkg, handleProgress, appendLog, cpCallbacks);
          setSavedCheckpoint(null);
          setStage("complete");
          return;
        }

        setStage("bootloader");
        const autoReconnected = await session.runBootloaderPhase(
          pkg,
          handleProgress,
          appendLog,
          cpCallbacks,
        );
        if (autoReconnected) {
          await session.runFastbootdPhase(pkg, handleProgress, appendLog, cpCallbacks);
          setSavedCheckpoint(null);
          setStage("complete");
        } else {
          setStage("waiting-fastbootd");
        }
      } catch (err) {
        const message = formatWebUsbError(err);
        setStage("error");
        setErrorMsg(message);
        appendLog(`Flash error: ${message}`);
      }
    },
    [appendLog, deviceInfo, getSession, handleProgress, matchingCheckpoint, pkg, wipeConfirmed],
  );

  const handleReconnectFastbootd = useCallback(async () => {
    if (!pkg) return;
    setErrorMsg(null);
    setConnecting(true);
    try {
      const session = getSession();
      const info = await session.reconnectManual(appendLog);
      setDeviceInfo(info);
      if (!info.isUserspace) {
        throw new Error(
          "Connected device is still in bootloader mode. Wait for the fastbootd screen on your phone, then click Reconnect in fastbootd again.",
        );
      }
      const latestCp = loadFlashCheckpoint();
      const activeCp = isMatchingCheckpoint(latestCp, info, pkg)
        ? latestCp
        : createFlashCheckpoint(info, pkg);
      setStage("super");
      await session.runFastbootdPhase(pkg, handleProgress, appendLog, {
        checkpoint: activeCp,
        onCheckpoint: (updated) => setSavedCheckpoint(updated),
      });
      setSavedCheckpoint(null);
      setStage("complete");
    } catch (err) {
      const message = formatWebUsbError(err);
      setErrorMsg(message);
      appendLog(`fastbootd reconnect error: ${message}`);
    } finally {
      setConnecting(false);
    }
  }, [appendLog, getSession, handleProgress, pkg]);

  const handleRebootSystem = useCallback(async () => {
    setErrorMsg(null);
    try {
      await getSession().rebootToSystem(appendLog);
      setRebootSent("system");
    } catch (err) {
      setErrorMsg(formatWebUsbError(err));
    }
  }, [appendLog, getSession]);

  const handleRebootRecovery = useCallback(async () => {
    setErrorMsg(null);
    try {
      await getSession().rebootToRecovery(appendLog);
      setRebootSent("recovery");
    } catch (err) {
      setErrorMsg(formatWebUsbError(err));
    }
  }, [appendLog, getSession]);

  const isBusy =
    stage === "bootloader" ||
    stage === "rebooting-fastbootd" ||
    stage === "super" ||
    stage === "wiping";

  const pkgReady = Boolean(pkg) && pkg?.missingCritical.length === 0;
  const deviceReady = Boolean(deviceInfo);

  const canFlash =
    pkgReady &&
    deviceReady &&
    wipeConfirmed &&
    !isBusy &&
    stage !== "waiting-fastbootd";

  const webSteps = isGapps
    ? [
        { num: 1, label: "Load package", done: pkgReady },
        { num: 2, label: "Connect device", done: deviceReady },
        { num: 3, label: "Flash AxionOS", done: stage === "complete" },
        { num: 4, label: "Sideload GApps", done: rebootSent === "recovery" },
      ]
    : [
        { num: 1, label: "Load package", done: pkgReady },
        { num: 2, label: "Connect device", done: deviceReady },
        { num: 3, label: "Flash & reboot", done: stage === "complete" },
      ];

  const safeWizardStep = Math.min(Math.max(1, wizardStep), webSteps.length);
  const wizardPct = Math.round((safeWizardStep / webSteps.length) * 100);
  const lockedToFlashStep = isBusy || stage === "waiting-fastbootd";

  const goToWebStep = (next: number) => {
    if (lockedToFlashStep && next !== 3) return;
    setWizardStep(Math.min(Math.max(1, next), webSteps.length));
  };

  // Non-Chromium / unsupported browser screen
  if (!webUsbAvailable) {
    return (
      <div className="webusb-shell" id="webusb-unsupported-view">
        <div className="webusb-unsupported-card">
          <div className="webusb-unsupported-card__head">
            <span className="webusb-status-pill webusb-status-pill--warn">
              <M3eIcon name="warning" />
              WebUSB unavailable
            </span>
            <h2 className="webusb-card__title">This browser does not support WebUSB</h2>
            <p className="webusb-card__lead">
              The browser installer requires WebUSB to communicate with Fastboot over USB. Open this
              page in a desktop Chromium browser below, or switch to Manual CLI.
            </p>
          </div>

          <div className="browser-groups">
            <div className="browser-group">
              <h3 className="browser-group__label">Standard</h3>
              <div className="browser-grid">
                {STANDARD_BROWSERS.map((b) => (
                  <a
                    key={b.name}
                    href={b.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="browser-btn"
                  >
                    <BrandIcon name={b.icon} size={22} />
                    <span className="browser-btn__name">{b.name}</span>
                    <M3eIcon name="open_in_new" className="browser-btn__ext" />
                  </a>
                ))}
              </div>
            </div>

            <div className="browser-group">
              <h3 className="browser-group__label">Open-source &amp; privacy</h3>
              <div className="browser-grid">
                {OPEN_PRIVACY_BROWSERS.map((b) => (
                  <a
                    key={b.name}
                    href={b.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="browser-btn"
                  >
                    <BrandIcon name={b.icon} size={22} />
                    <span className="browser-btn__name">
                      {b.name}
                      {b.badge && <span className="browser-btn__badge">{b.badge}</span>}
                    </span>
                    <M3eIcon name="open_in_new" className="browser-btn__ext" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="webusb-unsupported-card__foot">
            <M3eButton variant="outlined" size="small" onClick={onSwitchToManual}>
              <M3eIcon slot="icon" name="terminal" />
              Use Manual CLI guide instead
            </M3eButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="webusb-shell" id="webusb-ready-view">
      <div className="webusb-top-bar">
        <span className="webusb-status-pill webusb-status-pill--ready">
          <M3eIcon name="usb" />
          WebUSB ready
        </span>
        <span className="webusb-top-bar__note">
          Streams locally from your <code>*-fastboot.zip</code> without uploading anything.
        </span>
      </div>

      {/* Stepper navigation matching Manual CLI (wraps cleanly, zero horizontal scrollbar) */}
      <div>
        <div className="cli-step-strip" role="navigation" aria-label="Web Installer steps">
          {webSteps.map((s) => {
            const isActive = safeWizardStep === s.num;
            return (
              <button
                key={s.num}
                id={`webusb-nav-step-${s.num}`}
                type="button"
                className={`cli-step-pill ${isActive ? "cli-step-pill--active" : ""} ${
                  s.done && !isActive ? "cli-step-pill--done" : ""
                }`}
                aria-current={isActive ? "step" : undefined}
                disabled={lockedToFlashStep && s.num !== 3}
                onClick={() => goToWebStep(s.num)}
              >
                <span className="cli-step-pill__num">
                  {s.done ? <M3eIcon name="check" /> : s.num}
                </span>
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={safeWizardStep}
          aria-valuemin={1}
          aria-valuemax={webSteps.length}
          aria-label={`Step ${safeWizardStep} of ${webSteps.length}`}
        >
          <div className="progress-track__fill" style={{ width: `${wizardPct}%` }} />
        </div>
      </div>

      {errorMsg && (
        <div className="webusb-error-banner" role="alert">
          <M3eIcon name="error" />
          <div>
            <strong>Action failed</strong>
            <p>{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Hidden file input stays mounted across steps so state is preserved */}
      <input
        ref={fileInputRef}
        id="fastboot-zip-input"
        type="file"
        accept=".zip,application/zip"
        className="visually-hidden"
        onChange={(e) => void handleSelectedFile(e.target.files?.[0] ?? null)}
      />

      {/* Step 1: Download & select local fastboot package */}
      {safeWizardStep === 1 && (
        <section className="webusb-step-card" aria-labelledby="wu-step-1">
          <div className="webusb-step-card__head">
            <span className="webusb-step-num">1</span>
            <div>
              <h2 id="wu-step-1" className="webusb-step-title">
                Download &amp; select Fastboot package
              </h2>
              <p className="webusb-step-desc">
                Download the {isPrivacy ? "Privacy" : "Vanilla"} Fastboot package below
                {isGapps ? " along with MindTheGapps" : ""}, then load the{" "}
                <code>*-fastboot.zip</code> from disk. Files stream directly in chunks without
                loading the full archive into RAM.
              </p>
            </div>
          </div>

          <WikiAlert tone="warning" prefix="Prerequisites:">
            Your {device.name} (<code>{device.codename}</code>) must have an unlocked bootloader and
            stock HyperOS 3 (<code>{device.firmwareFullId}</code>) installed. Clean flashing erases
            all data on internal storage.
          </WikiAlert>

          {/* Direct download rows matched to selected profile */}
          <div className="download-req-list">
            <div className="download-req-row">
              <div className="download-req-row__info">
                <strong translate="no">
                  {isPrivacy
                    ? "Privacy + MiuiCamera Fastboot Package"
                    : "Vanilla + MiuiCamera Fastboot Package"}
                </strong>
                <span className="download-req-row__meta">
                  <code translate="no">{fastbootArtifact.filename}</code> · {fastbootArtifact.size}
                </span>
              </div>
              {fastbootArtifact.url ? (
                <M3eButton
                  id="webusb-dl-fastboot"
                  variant="tonal"
                  size="small"
                  href={fastbootArtifact.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <M3eIcon slot="icon" name="download" />
                  Download ZIP
                </M3eButton>
              ) : (
                <M3eButton id="webusb-dl-fastboot" variant="outlined" size="small" disabled>
                  <M3eIcon slot="icon" name="download" />
                  Upload pending
                </M3eButton>
              )}
            </div>

            {isGapps && (
              <div className="download-req-row">
                <div className="download-req-row__info">
                  <strong>MindTheGapps (Android 16 ARM64)</strong>
                  <span className="download-req-row__meta">
                    <code translate="no">{gapps.recommendedPackage}</code> · Sideloaded in Recovery
                    right after flashing
                  </span>
                </div>
                <M3eButton
                  id="webusb-dl-gapps"
                  variant="outlined"
                  size="small"
                  href={gapps.wikiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <M3eIcon slot="icon" name="open_in_new" />
                  Download GApps
                </M3eButton>
              </div>
            )}
          </div>

          <div
            className={`webusb-dropzone ${dragOver ? "webusb-dropzone--active" : ""} ${
              pkg ? "webusb-dropzone--loaded" : ""
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const dropped = e.dataTransfer.files?.[0] ?? null;
              void handleSelectedFile(dropped);
            }}
          >
            <M3eIcon name={pkg ? "folder_zip" : "upload_file"} className="webusb-dropzone__icon" />
            <div className="webusb-dropzone__text">
              {inspecting ? (
                <strong>Inspecting archive…</strong>
              ) : pkg ? (
                <>
                  <strong translate="no">{pkg.fileName}</strong>
                  <span>
                    {formatBytes(pkg.fileSizeBytes)} · Board:{" "}
                    <code translate="no">{pkg.targetBoard ?? "unspecified"}</code>
                  </span>
                </>
              ) : (
                <>
                  <strong>Drop your downloaded *-fastboot.zip here</strong>
                  <span>or choose the file locally from disk</span>
                </>
              )}
            </div>
            <M3eButton
              id="select-fastboot-zip-btn"
              variant={pkg ? "outlined" : "tonal"}
              size="small"
              disabled={isBusy}
              onClick={() => fileInputRef.current?.click()}
            >
              {pkg ? "Change file" : "Choose ZIP"}
            </M3eButton>
          </div>

          {pkg && (
            <div className="webusb-pkg-summary">
              {pkg.missingCritical.length > 0 ? (
                <div className="webusb-validation webusb-validation--fail" role="alert">
                  <M3eIcon name="error" />
                  <div>
                    <strong>Incompatible or incomplete archive</strong>
                    <p>
                      Missing or mismatched: <code>{pkg.missingCritical.join(", ")}</code>. Make
                      sure you selected a <code>*-fastboot.zip</code> package, not a recovery OTA
                      zip.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="webusb-validation webusb-validation--ok">
                  <M3eIcon name="check_circle" />
                  <span>
                    Verified <code>miro</code> Fastboot package ready ({pkg.bootloaderEntries.length}{" "}
                    bootloader images, {pkg.dynamicEntries.length} dynamic partitions
                    {pkg.superEmptyEntry ? ", super layout" : ""}).
                  </span>
                </div>
              )}

              {pkg.warnings.map((w) => (
                <p key={w} className="webusb-warning-line">
                  {w}
                </p>
              ))}

              <div className="partition-pill-groups">
                {pkg.bootloaderEntries.length > 0 && (
                  <div className="partition-pill-group">
                    <span className="partition-pill-group__label">Bootloader</span>
                    <div className="partition-pills">
                      {pkg.bootloaderEntries.map((item) => (
                        <span key={item.partition} className="partition-pill" translate="no">
                          {item.partition}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {pkg.dynamicEntries.length > 0 && (
                  <div className="partition-pill-group">
                    <span className="partition-pill-group__label">Super (fastbootd)</span>
                    <div className="partition-pills">
                      {pkg.superEmptyEntry && (
                        <span className="partition-pill" translate="no">
                          super_empty
                        </span>
                      )}
                      {pkg.dynamicEntries.map((item) => (
                        <span key={item.partition} className="partition-pill" translate="no">
                          {item.partition}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="wizard-pager">
            <div />
            <div>
              <M3eButton
                id="webusb-next-2"
                variant={pkgReady ? "filled" : "outlined"}
                size="small"
                onClick={() => goToWebStep(2)}
              >
                Next: Connect device
                <M3eIcon slot="trailing-icon" name="arrow_forward" />
              </M3eButton>
            </div>
          </div>
        </section>
      )}

      {/* Step 2: Connect device via WebUSB */}
      {safeWizardStep === 2 && (
        <section className="webusb-step-card" aria-labelledby="wu-step-2">
          <div className="webusb-step-card__head">
            <span className="webusb-step-num">2</span>
            <div>
              <h2 id="wu-step-2" className="webusb-step-title">
                Connect POCO F7 Ultra in Fastboot
              </h2>
              <p className="webusb-step-desc">
                Hold <kbd>Volume Down</kbd> + <kbd>Power</kbd> until the Fastboot screen appears,
                plug in a data USB cable, and verify the device before flashing.
              </p>
            </div>
          </div>

          <div className="webusb-connect-row">
            <M3eButton
              id="webusb-connect-btn"
              variant={deviceInfo ? "outlined" : "filled"}
              size="small"
              disabled={connecting || isBusy}
              onClick={() => void handleConnect()}
            >
              <M3eIcon slot="icon" name="usb" />
              {connecting ? "Connecting…" : deviceInfo ? "Reconnect device" : "Connect device"}
            </M3eButton>

            {deviceInfo && (
              <div className="webusb-device-badge" role="status">
                <M3eIcon name="verified_user" />
                <span>
                  <strong translate="no">{deviceInfo.product}</strong> · unlocked:{" "}
                  <code translate="no">{deviceInfo.unlocked}</code> · slot{" "}
                  <code translate="no">{deviceInfo.currentSlot}</code> ·{" "}
                  {deviceInfo.isUserspace ? "fastbootd" : "bootloader"}
                </span>
              </div>
            )}
          </div>

          {/* Windows & USB troubleshooting right where users need it */}
          <details className="webusb-help-details">
            <summary className="webusb-console-summary">
              <M3eIcon name="info" />
              <span>Windows USB driver &amp; connection help</span>
              <M3eIcon name="keyboard_arrow_down" className="webusb-console-chev" />
            </summary>
            <div className="webusb-help-body">
              <ul className="wiki-list">
                <li>
                  <strong>Close conflicting tools:</strong> Exit any running <code>adb</code>,{" "}
                  <code>fastboot</code>, or MiFlash process before clicking Connect, or WebUSB will
                  report <em>Unable to claim interface</em>.
                </li>
                <li>
                  <strong>Windows driver:</strong> If the device does not appear in the browser
                  picker or returns <em>AccessDenied</em>, install the Google USB Driver via Windows
                  Update (Optional Updates) or bind <strong>WinUSB</strong> to{" "}
                  <code>Android Bootloader Interface</code> using Zadig.
                </li>
                <li>
                  <strong>Linux udev rules:</strong> Ensure your user is in the <code>plugdev</code>{" "}
                  group with standard Android fastboot udev rules installed.
                </li>
                <li>
                  <strong>Cable &amp; port:</strong> Plug directly into a motherboard USB-A or USB-C
                  data port and avoid passive hubs.
                </li>
              </ul>
            </div>
          </details>

          <div className="wizard-pager">
            <div>
              <M3eButton
                id="webusb-prev-1"
                variant="text"
                size="small"
                onClick={() => goToWebStep(1)}
              >
                <M3eIcon slot="icon" name="arrow_back" />
                Previous
              </M3eButton>
            </div>
            <div>
              <M3eButton
                id="webusb-next-3"
                variant={deviceReady ? "filled" : "outlined"}
                size="small"
                onClick={() => goToWebStep(3)}
              >
                Next: Flash AxionOS
                <M3eIcon slot="trailing-icon" name="arrow_forward" />
              </M3eButton>
            </div>
          </div>
        </section>
      )}

      {/* Step 3: Clean flash & live progress (switches cleanly into Finished screen when complete) */}
      {safeWizardStep === 3 && (
        <section className="webusb-step-card" aria-labelledby="wu-step-3">
          {stage === "complete" ? (
            <div className="webusb-finished-hero">
              <div className="webusb-finished-icon" aria-hidden="true">
                <M3eIcon name="check_circle" />
              </div>

              <div className="webusb-finished-copy">
                <span className="webusb-status-pill webusb-status-pill--ready">
                  <M3eIcon name="verified" />
                  {isPrivacy
                    ? "Privacy installed"
                    : isGapps
                      ? "Base ROM installed"
                      : "Pure Vanilla installed"}
                </span>
                <h2 id="wu-step-3" className="webusb-finished-title">
                  {isGapps ? "AxionOS v2.9 ready for MindTheGapps" : "AxionOS v2.9 is installed"}
                </h2>
                <p className="webusb-finished-note">
                  {completionNote || COMPLETION_MESSAGES[0]}
                </p>
              </div>

              <div className="webusb-complete-actions">
                {isGapps ? (
                  <>
                    <M3eButton
                      id="reboot-recovery-gapps-btn"
                      variant="filled"
                      size="medium"
                      onClick={() => {
                        void handleRebootRecovery();
                        goToWebStep(4);
                      }}
                    >
                      <M3eIcon slot="icon" name="apps" />
                      Reboot to Recovery for MindTheGapps
                    </M3eButton>
                    <M3eButton
                      id="reboot-system-btn"
                      variant="outlined"
                      size="medium"
                      onClick={() => void handleRebootSystem()}
                    >
                      <M3eIcon slot="icon" name="restart_alt" />
                      Reboot to AxionOS without GApps
                    </M3eButton>
                  </>
                ) : (
                  <M3eButton
                    id="reboot-system-btn"
                    variant="filled"
                    size="medium"
                    onClick={() => void handleRebootSystem()}
                  >
                    <M3eIcon slot="icon" name="restart_alt" />
                    Reboot to AxionOS
                  </M3eButton>
                )}
              </div>

              {rebootSent === "system" && (
                <WikiAlert tone="tip" prefix="Rebooting:">
                  Reboot command sent. First boot takes around 20 to 40 seconds while Android
                  creates fresh encryption keys. You can unplug the USB cable once the boot
                  animation starts.
                </WikiAlert>
              )}

              {rebootSent === "recovery" && isGapps && (
                <WikiAlert tone="note" prefix="Rebooting to Recovery:">
                  Your phone is entering Axion Recovery. Continue to Step 4 below to sideload
                  MindTheGapps.
                </WikiAlert>
              )}

              <div className="webusb-root-callout">
                <p className="webusb-root-callout__text">
                  Want root for NeoBackup or modules? KernelSU-Next (LKM) and Magisk both patch{" "}
                  <code>init_boot.img</code> cleanly without touching your kernel.
                </p>
                <M3eButton
                  id="finished-open-root-btn"
                  variant="tonal"
                  size="small"
                  onClick={onOpenRootGuide}
                >
                  <M3eIcon slot="icon" name="verified_user" />
                  Rooting Guide
                  <M3eIcon slot="trailing-icon" name="arrow_forward" />
                </M3eButton>
              </div>
            </div>
          ) : (
            <>
              <div className="webusb-step-card__head">
                <span className="webusb-step-num">3</span>
                <div>
                  <h2 id="wu-step-3" className="webusb-step-title">
                    Flash AxionOS v2.9
                  </h2>
                  <p className="webusb-step-desc">
                    Flashes bootloader images (with verity disabled on vbmeta), reboots into{" "}
                    <code>fastbootd</code> to update <code>super</code>, then erases{" "}
                    <code>userdata</code> and <code>metadata</code>.
                  </p>
                </div>
              </div>

              {/* Compact armed readiness summary */}
              <div className="webusb-armed-grid">
                <div className={`webusb-armed-item ${pkgReady ? "webusb-armed-item--ok" : ""}`}>
                  <div className="webusb-armed-item__left">
                    <M3eIcon name={pkgReady ? "check_circle" : "folder_zip"} />
                    <div className="webusb-armed-item__text">
                      <strong translate="no">{pkg ? pkg.fileName : "No package loaded"}</strong>
                      <span>
                        {pkgReady && pkg
                          ? `${formatBytes(pkg.fileSizeBytes)} · ${pkg.bootloaderEntries.length + pkg.dynamicEntries.length} images`
                          : "Load *-fastboot.zip in Step 1"}
                      </span>
                    </div>
                  </div>
                  {!pkgReady && !lockedToFlashStep && (
                    <M3eButton variant="text" size="extra-small" onClick={() => goToWebStep(1)}>
                      Load
                    </M3eButton>
                  )}
                </div>

                <div className={`webusb-armed-item ${deviceReady ? "webusb-armed-item--ok" : ""}`}>
                  <div className="webusb-armed-item__left">
                    <M3eIcon name={deviceReady ? "verified_user" : "usb"} />
                    <div className="webusb-armed-item__text">
                      <strong translate="no">
                        {deviceInfo
                          ? `${deviceInfo.product} (${deviceInfo.serialno})`
                          : "No device connected"}
                      </strong>
                      <span>
                        {deviceInfo
                          ? `unlocked: ${deviceInfo.unlocked} · slot ${deviceInfo.currentSlot} · ${deviceInfo.isUserspace ? "fastbootd" : "bootloader"}`
                          : "Connect in Step 2"}
                      </span>
                    </div>
                  </div>
                  {!deviceReady && !lockedToFlashStep && (
                    <M3eButton variant="text" size="extra-small" onClick={() => goToWebStep(2)}>
                      Connect
                    </M3eButton>
                  )}
                </div>
              </div>

              <label className="webusb-confirm-check">
                <input
                  id="confirm-wipe-checkbox"
                  type="checkbox"
                  checked={wipeConfirmed}
                  disabled={isBusy}
                  onChange={(e) => setWipeConfirmed(e.target.checked)}
                />
                <span>
                  I have backed up my files and understand that clean flashing erases{" "}
                  <code>userdata</code> and <code>metadata</code>.
                </span>
              </label>

              {(canResumeFastbootdCheckpoint || canResumeBootloaderCheckpoint) &&
                matchingCheckpoint &&
                !isBusy && (
                  <WikiAlert tone="note" prefix="Saved checkpoint detected:">
                    {canResumeFastbootdCheckpoint ? (
                      <>
                        Device <code>{matchingCheckpoint.serialno}</code> already completed{" "}
                        <strong>{matchingCheckpoint.dynamicDone.length}</strong> super partition(s)
                        (<code>{matchingCheckpoint.dynamicDone.join(", ")}</code>) for this package.
                        You can safely resume at <code>{nextCheckpointPartition}</code> or start
                        Phase 2 clean.
                      </>
                    ) : (
                      <>
                        Device <code>{matchingCheckpoint.serialno}</code> already completed{" "}
                        <strong>{matchingCheckpoint.bootloaderDone.length}</strong> bootloader
                        partition(s) for this package. You can resume at{" "}
                        <code>{nextCheckpointPartition}</code> or restart clean.
                      </>
                    )}
                  </WikiAlert>
                )}

              <div className="webusb-flash-actions">
                {stage === "waiting-fastbootd" ? (
                  <M3eButton
                    id="reconnect-fastbootd-btn"
                    variant="filled"
                    size="medium"
                    disabled={connecting}
                    onClick={() => void handleReconnectFastbootd()}
                  >
                    <M3eIcon slot="icon" name="usb" />
                    {connecting ? "Connecting…" : "Reconnect in fastbootd"}
                  </M3eButton>
                ) : canResumeFastbootdCheckpoint || canResumeBootloaderCheckpoint ? (
                  <>
                    <M3eButton
                      id="resume-checkpoint-btn"
                      variant="filled"
                      size="medium"
                      disabled={!canFlash}
                      onClick={() => void handleStartFlash(true)}
                    >
                      <M3eIcon slot="icon" name="bolt" />
                      {isBusy
                        ? "Flashing…"
                        : `Resume from ${nextCheckpointPartition ?? "checkpoint"}`}
                    </M3eButton>
                    <M3eButton
                      id="restart-clean-flash-btn"
                      variant="outlined"
                      size="medium"
                      disabled={!canFlash}
                      onClick={() => void handleStartFlash(false)}
                    >
                      <M3eIcon slot="icon" name="restart_alt" />
                      {deviceInfo?.isUserspace ? "Restart Phase 2 clean" : "Restart clean"}
                    </M3eButton>
                  </>
                ) : (
                  <M3eButton
                    id="start-flash-btn"
                    variant="filled"
                    size="medium"
                    disabled={!canFlash}
                    onClick={() => void handleStartFlash(false)}
                  >
                    <M3eIcon slot="icon" name="bolt" />
                    {isBusy
                      ? "Flashing…"
                      : deviceInfo?.isUserspace
                        ? "Resume Phase 2 in fastbootd"
                        : "Install AxionOS v2.9"}
                  </M3eButton>
                )}
              </div>

              {stage !== "idle" && (
                <div className="webusb-progress-panel" aria-live="polite">
                  <div className="webusb-stage-pills">
                    {STAGE_ORDER.map((item, idx) => {
                      const rank = stageRank(stage);
                      const stateClass =
                        rank > idx
                          ? "stage-pill--done"
                          : rank === idx
                            ? "stage-pill--active"
                            : "";
                      return (
                        <span key={item.id} className={`stage-pill ${stateClass}`}>
                          {item.label}
                        </span>
                      );
                    })}
                  </div>

                  {progress && (
                    <div className="webusb-bars">
                      <div className="webusb-bar-meta">
                        <span>{progress.message}</span>
                        <span className="mono">{Math.round(progress.overallProgress * 100)}%</span>
                      </div>
                      <div
                        className="progress-track"
                        role="progressbar"
                        aria-valuenow={Math.round(progress.overallProgress * 100)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <div
                          className="progress-track__fill"
                          style={{ width: `${Math.round(progress.overallProgress * 100)}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {stage === "waiting-fastbootd" && (
                    <WikiAlert tone="important" prefix="Next step:">
                      Wait until the phone displays the <strong>fastbootd</strong> screen, then
                      click <strong>Reconnect in fastbootd</strong> above to continue writing the
                      system partitions.
                    </WikiAlert>
                  )}
                </div>
              )}
            </>
          )}

          {/* Collapsible live console log */}
          <details
            className="webusb-console-details"
            open={logsOpen}
            onToggle={(e) => setLogsOpen((e.currentTarget as HTMLDetailsElement).open)}
          >
            <summary className="webusb-console-summary">
              <M3eIcon name="terminal" />
              <span>Live console log ({logs.length})</span>
              <M3eIcon name="keyboard_arrow_down" className="webusb-console-chev" />
            </summary>

            <div className="webusb-console-body">
              <div className="webusb-console-toolbar">
                <M3eButton
                  variant="text"
                  size="extra-small"
                  disabled={logs.length === 0}
                  onClick={() => copyToClipboard(logs.join("\n"), "Copied installer log")}
                >
                  <M3eIcon slot="icon" name="content_copy" />
                  Copy log
                </M3eButton>
              </div>
              <pre className="webusb-console-pre">
                {logs.length > 0 ? logs.join("\n") : "Waiting for package or device connection..."}
              </pre>
            </div>
          </details>

          <div className="wizard-pager">
            <div>
              {!lockedToFlashStep && stage !== "complete" && (
                <M3eButton
                  id="webusb-prev-2"
                  variant="text"
                  size="small"
                  onClick={() => goToWebStep(2)}
                >
                  <M3eIcon slot="icon" name="arrow_back" />
                  Previous
                </M3eButton>
              )}
            </div>
            <div>
              {isGapps && (
                <M3eButton
                  id="webusb-next-4"
                  variant={stage === "complete" ? "filled" : "outlined"}
                  size="small"
                  disabled={lockedToFlashStep}
                  onClick={() => goToWebStep(4)}
                >
                  Next: Sideload GApps
                  <M3eIcon slot="trailing-icon" name="arrow_forward" />
                </M3eButton>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Step 4 (Vanilla + Google Apps only): Guided MindTheGapps sideload */}
      {isGapps && safeWizardStep === 4 && (
        <section className="webusb-step-card" aria-labelledby="wu-step-4">
          <div className="webusb-step-card__head">
            <span className="webusb-step-num">4</span>
            <div>
              <h2 id="wu-step-4" className="webusb-step-title">
                Sideload MindTheGapps in Recovery
              </h2>
              <p className="webusb-step-desc">
                MindTheGapps installs minimal Google Play Services, Play Store, and RCS on top of
                Vanilla AxionOS before first boot. Because Recovery uses ADB sideload rather than
                Fastboot, run one command from your computer.
              </p>
            </div>
          </div>

          <div className="download-req-list">
            <div className="download-req-row">
              <div className="download-req-row__info">
                <strong>MindTheGapps (Recommended baseline · Android 16 ARM64)</strong>
                <span className="download-req-row__meta">
                  <code translate="no">{gapps.recommendedPackage}</code> · Minimal Play Store &amp;
                  RCS without replacing Pulse Launcher
                </span>
              </div>
              <M3eButton
                id="webusb-step4-dl-gapps"
                variant="tonal"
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
                <strong>NikGapps (Optional · Core / Basic / Omni / Stock / Full)</strong>
                <span className="download-req-row__meta">
                  Want the full Google suite including Android Auto? Use{" "}
                  <strong>NikGapps Full</strong> (note: Stock/Full replaces some AOSP/Axion apps
                  such as the launcher unless tuned with <code>nikgapps.config</code>).
                </span>
              </div>
              <M3eButton
                id="webusb-step4-dl-nikgapps"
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
          </div>

          {stage === "complete" && rebootSent !== "recovery" && (
            <div className="webusb-flash-actions">
              <M3eButton
                id="step4-reboot-recovery-btn"
                variant="filled"
                size="small"
                onClick={() => void handleRebootRecovery()}
              >
                <M3eIcon slot="icon" name="restart_alt" />
                Reboot phone to Recovery now
              </M3eButton>
            </div>
          )}

          <ol className="wiki-list">
            <li>
              <strong>Enter ADB sideload mode on your phone:</strong> In Axion Recovery, use{" "}
              <kbd>Volume Down</kbd> and <kbd>Power</kbd> to select{" "}
              <strong>Apply update &gt; Apply from ADB</strong>.
            </li>
            <li>
              <strong>Open a terminal</strong> in the folder containing your downloaded{" "}
              <code>{gapps.filenamePattern}</code> (tip: you can type <code>adb -d sideload </code>{" "}
              and drag the ZIP file straight into the terminal window).
            </li>
            <li>
              <strong>Run the sideload command below.</strong> When Recovery shows the expected
              unsigned-package warning for third-party GApps, highlight <strong>Yes</strong> and
              press <kbd>Power</kbd>.
            </li>
            <li>
              <strong>Reboot to Android:</strong> Return to the main Recovery menu and select{" "}
              <strong>Reboot system now</strong>.
            </li>
          </ol>

          <CodeBlock
            label="Sideload MindTheGapps"
            code={`adb -d sideload ${gapps.filenamePattern}`}
            copyMessage="Copied MindTheGapps sideload command"
          />

          <WikiAlert tone="tip" prefix="OTA survival:">
            MindTheGapps includes an <code>addon.d</code> survival script. Future AxionOS OTA
            updates installed via <strong>Settings &gt; System &gt; Updater</strong> keep Google
            apps intact automatically.
          </WikiAlert>

          <div className="wizard-pager">
            <div>
              <M3eButton
                id="webusb-prev-3"
                variant="text"
                size="small"
                onClick={() => goToWebStep(3)}
              >
                <M3eIcon slot="icon" name="arrow_back" />
                Previous
              </M3eButton>
            </div>
            <div />
          </div>
        </section>
      )}
    </div>
  );
}
