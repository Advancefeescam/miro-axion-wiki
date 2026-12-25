import { useCallback, useRef, useState } from "react";
import { M3eButton } from "@m3e/react/button";
import { M3eIcon } from "@m3e/react/icon";
import { BrandIcon, type BrandIconName } from "./BrandMarks";
import { WikiAlert } from "./WikiAlert";
import { copyToClipboard } from "../utils/clipboard";
import {
  MiroFastbootSession,
  formatBytes,
  formatWebUsbError,
  isWebUsbSupported,
  validateInitBootImage,
  type ConnectedDeviceInfo,
  type InitBootValidation,
} from "../utils/webFastboot";

interface WebInitBootFlasherProps {
  methodTitle: string;
  patchedPattern: string;
  onSwitchToManual: () => void;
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

export function WebInitBootFlasher({
  methodTitle,
  patchedPattern,
  onSwitchToManual,
}: WebInitBootFlasherProps) {
  const webUsbAvailable = isWebUsbSupported();
  const sessionRef = useRef<MiroFastbootSession | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validation, setValidation] = useState<InitBootValidation | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const [deviceInfo, setDeviceInfo] = useState<ConnectedDeviceInfo | null>(null);
  const [connecting, setConnecting] = useState(false);

  const [flashing, setFlashing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [rebootSent, setRebootSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [logsOpen, setLogsOpen] = useState(false);

  const appendLog = useCallback((line: string) => {
    const stamp = new Date().toLocaleTimeString("en-GB", { hour12: false });
    setLogs((prev) => [...prev.slice(-99), `[${stamp}] ${line}`]);
  }, []);

  const getSession = useCallback(() => {
    if (!sessionRef.current) {
      sessionRef.current = new MiroFastbootSession();
    }
    return sessionRef.current;
  }, []);

  const handleFile = useCallback(
    async (file: File | null) => {
      if (!file) return;
      setErrorMsg(null);
      setDone(false);
      setRebootSent(false);
      setProgress(0);
      setSelectedFile(file);

      appendLog(`Inspecting ${file.name} (${formatBytes(file.size)})...`);
      const res = await validateInitBootImage(file);
      setValidation(res);
      if (res.valid) {
        appendLog("Verified 8.00 MB Android init_boot image (ANDROID! header OK).");
      } else {
        appendLog(`Validation failed: ${res.error}`);
      }
    },
    [appendLog],
  );

  const handleConnect = useCallback(async () => {
    setErrorMsg(null);
    setConnecting(true);
    try {
      const info = await getSession().connectAndVerify(appendLog);
      setDeviceInfo(info);
    } catch (err) {
      const msg = formatWebUsbError(err);
      setErrorMsg(msg);
      appendLog(`Connection error: ${msg}`);
    } finally {
      setConnecting(false);
    }
  }, [appendLog, getSession]);

  const handleFlash = useCallback(async () => {
    if (!selectedFile || !validation?.valid || !deviceInfo) return;
    setErrorMsg(null);
    setFlashing(true);
    setProgress(0);
    setDone(false);
    setRebootSent(false);

    try {
      await getSession().flashInitBootImage(selectedFile, (p) => setProgress(p), appendLog);
      setProgress(1);
      setDone(true);
    } catch (err) {
      const msg = formatWebUsbError(err);
      setErrorMsg(msg);
      appendLog(`Flash error: ${msg}`);
    } finally {
      setFlashing(false);
    }
  }, [appendLog, deviceInfo, getSession, selectedFile, validation]);

  const handleReboot = useCallback(async () => {
    setErrorMsg(null);
    try {
      await getSession().rebootToSystem(appendLog);
      setRebootSent(true);
    } catch (err) {
      setErrorMsg(formatWebUsbError(err));
    }
  }, [appendLog, getSession]);

  if (!webUsbAvailable) {
    return (
      <div className="webusb-unsupported-card">
        <div className="webusb-unsupported-card__head">
          <span className="webusb-status-pill webusb-status-pill--warn">
            <M3eIcon name="warning" />
            WebUSB unavailable
          </span>
          <h3 className="webusb-card__title">This browser does not support WebUSB</h3>
          <p className="webusb-card__lead">
            Open this page in a desktop Chromium browser below to flash <code>init_boot.img</code>{" "}
            from your browser, or switch to the Manual CLI tab.
          </p>
        </div>

        <div className="browser-groups">
          <div className="browser-group">
            <h4 className="browser-group__label">Standard</h4>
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
            <h4 className="browser-group__label">Open-source &amp; privacy</h4>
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
            Switch to Manual CLI
          </M3eButton>
        </div>
      </div>
    );
  }

  const canFlash = Boolean(validation?.valid) && Boolean(deviceInfo) && !flashing;

  return (
    <div className="webusb-shell">
      <div className="webusb-top-bar">
        <span className="webusb-status-pill webusb-status-pill--ready">
          <M3eIcon name="usb" />
          WebUSB ready
        </span>
        <span className="webusb-top-bar__note">
          Flashes only the 8 MB <code>init_boot</code> partition locally over USB. Zero data wiped.
        </span>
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

      <input
        ref={fileInputRef}
        id="init-boot-img-input"
        type="file"
        accept=".img,application/octet-stream"
        className="visually-hidden"
        onChange={(e) => void handleFile(e.target.files?.[0] ?? null)}
      />

      <div className="webusb-step-card">
        {/* 1. Select patched (or stock) init_boot.img */}
        <div
          className={`webusb-dropzone ${dragOver ? "webusb-dropzone--active" : ""} ${
            selectedFile ? "webusb-dropzone--loaded" : ""
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            void handleFile(e.dataTransfer.files?.[0] ?? null);
          }}
        >
          <M3eIcon
            name={selectedFile ? "memory" : "upload_file"}
            className="webusb-dropzone__icon"
          />
          <div className="webusb-dropzone__text">
            {selectedFile ? (
              <>
                <strong translate="no">{selectedFile.name}</strong>
                <span>{formatBytes(selectedFile.size)}</span>
              </>
            ) : (
              <>
                <strong>
                  Drop <code>{patchedPattern}</code> here
                </strong>
                <span>
                  or select the patched 8 MB {methodTitle} image (or stock <code>init_boot.img</code>{" "}
                  to unroot)
                </span>
              </>
            )}
          </div>
          <M3eButton
            id="select-init-boot-btn"
            variant={selectedFile ? "outlined" : "tonal"}
            size="small"
            disabled={flashing}
            onClick={() => fileInputRef.current?.click()}
          >
            {selectedFile ? "Change file" : "Choose .img"}
          </M3eButton>
        </div>

        {validation &&
          (validation.valid ? (
            <div className="webusb-validation webusb-validation--ok">
              <M3eIcon name="check_circle" />
              <span>
                Verified 8.00 MB Android <code>init_boot</code> image (<code>ANDROID!</code> header
                valid). Safe to flash.
              </span>
            </div>
          ) : (
            <div className="webusb-validation webusb-validation--fail" role="alert">
              <M3eIcon name="error" />
              <div>
                <strong>Invalid image for init_boot</strong>
                <p>{validation.error}</p>
              </div>
            </div>
          ))}

        {/* 2. Connect phone in Fastboot */}
        <div className="webusb-connect-row">
          <M3eButton
            id="root-webusb-connect-btn"
            variant={deviceInfo ? "outlined" : "filled"}
            size="small"
            disabled={connecting || flashing}
            onClick={() => void handleConnect()}
          >
            <M3eIcon slot="icon" name="usb" />
            {connecting ? "Connecting…" : deviceInfo ? "Reconnect device" : "Connect in Fastboot"}
          </M3eButton>

          {deviceInfo ? (
            <div className="webusb-device-badge" role="status">
              <M3eIcon name="verified_user" />
              <span>
                <strong translate="no">{deviceInfo.product}</strong> · unlocked:{" "}
                <code translate="no">{deviceInfo.unlocked}</code> · slot{" "}
                <code translate="no">{deviceInfo.currentSlot}</code> ·{" "}
                {deviceInfo.isUserspace ? "fastbootd" : "bootloader"}
              </span>
            </div>
          ) : (
            <span className="webusb-top-bar__note">
              Hold <kbd>Volume Down</kbd> + <kbd>Power</kbd> while powering on to enter Fastboot.
            </span>
          )}
        </div>

        {/* 3. Flash & Reboot */}
        {!done ? (
          <div className="webusb-flash-actions">
            <M3eButton
              id="flash-init-boot-btn"
              variant="filled"
              size="medium"
              disabled={!canFlash}
              onClick={() => void handleFlash()}
            >
              <M3eIcon slot="icon" name="bolt" />
              {flashing ? "Flashing init_boot…" : "Flash init_boot"}
            </M3eButton>
          </div>
        ) : (
          <div className="webusb-complete-box">
            <div className="webusb-validation webusb-validation--ok">
              <M3eIcon name="check_circle" />
              <strong>
                <code>init_boot</code> flashed cleanly! Reboot your POCO F7 Ultra into AxionOS:
              </strong>
            </div>

            <div className="webusb-complete-actions">
              <M3eButton
                id="root-reboot-system-btn"
                variant="filled"
                size="medium"
                onClick={() => void handleReboot()}
              >
                <M3eIcon slot="icon" name="restart_alt" />
                Reboot to AxionOS
              </M3eButton>
            </div>

            {rebootSent && (
              <WikiAlert tone="tip" prefix="Rebooting:">
                Reboot command sent. Once Android starts, continue to Step 4 to verify{" "}
                {methodTitle} and grant apps like NeoBackup.
              </WikiAlert>
            )}
          </div>
        )}

        {flashing && (
          <div className="webusb-bars">
            <div className="webusb-bar-meta">
              <span>Writing init_boot…</span>
              <span className="mono">{Math.round(progress * 100)}%</span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={Math.round(progress * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="progress-track__fill"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Collapsible log */}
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
                onClick={() => copyToClipboard(logs.join("\n"), "Copied flasher log")}
              >
                <M3eIcon slot="icon" name="content_copy" />
                Copy log
              </M3eButton>
            </div>
            <pre className="webusb-console-pre">
              {logs.length > 0 ? logs.join("\n") : "Waiting for init_boot.img or Fastboot device..."}
            </pre>
          </div>
        </details>
      </div>
    </div>
  );
}
