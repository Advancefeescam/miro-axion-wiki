import { useMemo, useState } from "react";
import { M3eButton } from "@m3e/react/button";
import { M3eIcon } from "@m3e/react/icon";
import { M3eSwitch } from "@m3e/react/switch";
import { RELEASE_CONFIG, type PrivacyToggleSpec } from "../data/release";
import { CodeBlock } from "../components/CodeBlock";
import { WikiAlert } from "../components/WikiAlert";
import type { PageRoute } from "../components/TopNav";

type PrivacyFlag = PrivacyToggleSpec["flag"];

interface ModulesPageProps {
  onNavigate: (route: PageRoute) => void;
}

const INITIAL_FLAGS: Record<PrivacyFlag, boolean> = {
  PRIVACY_VANADIUM_WEBVIEW: true,
  PRIVACY_SUPL_PROXY: true,
  PRIVACY_DEGOOGLE_ENDPOINTS: true,
  PRIVACY_DISABLE_TELEMETRY: true,
};

export function ModulesPage({ onNavigate }: ModulesPageProps) {
  const [flags, setFlags] = useState<Record<PrivacyFlag, boolean>>(INITIAL_FLAGS);
  const { repositories, privacyToggles, cameraComparison } = RELEASE_CONFIG;

  const toggleFlag = (flag: PrivacyFlag) => {
    setFlags((prev) => ({ ...prev, [flag]: !prev[flag] }));
  };

  const applyPreset = (preset: "privacy" | "gapps-safe") => {
    setFlags({
      PRIVACY_VANADIUM_WEBVIEW: preset === "privacy",
      PRIVACY_SUPL_PROXY: true,
      PRIVACY_DEGOOGLE_ENDPOINTS: true,
      PRIVACY_DISABLE_TELEMETRY: true,
    });
  };

  const generatedSnippet = useMemo(() => {
    const lines = ["# Build with opt-in vendor/privacy flags"];
    const allOn = Object.values(flags).every(Boolean);
    const noneOn = Object.values(flags).every((v) => !v);

    if (noneOn) {
      lines.push("# Omit --with-privacy to build the standard Vanilla + MiuiCamera flavor:");
      lines.push(
        "~/miro-axion-16/tools/build-axion-vanilla.sh ~/axion --variant user --jobs 16 --with-miuicamera",
      );
      return lines.join("\n");
    }

    if (!allOn) {
      (Object.keys(flags) as PrivacyFlag[]).forEach((flag) => {
        if (!flags[flag]) lines.push(`export ${flag}=false`);
      });
    } else {
      lines.push("# All 4 flags default to true when WITH_PRIVACY_OVERLAY=true");
    }
    lines.push(
      "~/miro-axion-16/tools/build-axion-vanilla.sh ~/axion --variant user --jobs 16 --with-privacy --with-miuicamera",
    );
    return lines.join("\n");
  }, [flags]);

  return (
    <div className="container">
      <div className="wiki-single-col">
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

        <h1 className="wiki-title">Build Architecture &amp; Privacy Options</h1>
        <div className="wiki-codename">
          Three build layers: core hardware bring-up, stock MiuiCamera, and optional privacy overlay
        </div>

        <p className="wiki-lead">
          The build is split into three separate layers that can be toggled at compile time. Both
          Vanilla and Privacy releases share the same core hardware bring-up and camera stack.
        </p>

        {/* Layer 1 */}
        <h2 className="wiki-h2">Layer 1: Core Device Bring-Up ({repositories.coreRepoName})</h2>
        <p>
          Maintained as 60 ordered patches on top of AxionOS <code>lineage-23.2</code> (Android 16
          QPR2) and stock HyperOS 3 (<code>OS3.0.302.0.WOMIDXM</code>) vendor blobs, checked before
          building by <code>validate-miro-tree.py</code>:
        </p>
        <ul className="wiki-list">
          <li>
            <strong>Kernel &amp; HALs:</strong> Stock-aligned Linux <code>6.6.118</code> GKI,{" "}
            <code>vendor_dlkm</code> depmod pipeline, Goodix Ultrasonic UDFPS, NXP SN220T NFC,
            AudioReach with calibrated volume steps, and QTI AIDL Vibrator.
          </li>
          <li>
            <strong>Power &amp; diagnostics:</strong> Charging Control wired to{" "}
            <code>/sys/class/xm_power/charger/smart_charge/smart_night</code>, Battery State of
            Health fallback in <code>healthd</code>, cleaned global NTP in <code>gps.conf</code>,
            and SM8750 thermal zone filtering in <code>AxDiagnostics</code>.
          </li>
          <li>
            <strong>Dual-channel OTA overlays:</strong> <code>UpdaterOverlayMiro</code> (Vanilla)
            and <code>UpdaterOverlayMiroPrivacy</code> (Privacy) keep the two update channels
            separate.
          </li>
        </ul>

        {/* Layer 2 */}
        <h2 className="wiki-h2">
          Layer 2: Stock MiuiCamera &amp; NPU Models ({repositories.miuiCameraRepoName})
        </h2>
        <p>
          Includes Xiaomi&apos;s MIVI v4.0 camera app alongside open-source Camera2 apps (Aperture,
          banking apps, QR scanners):
        </p>
        <ul className="wiki-list">
          <li>
            <strong>SM8750 Hexagon v79 NPU models:</strong> All 17 Qualcomm QNN libraries
            (matching stock <code>OS3.0.302.0</code>), 14 <code>qsn*.bin</code> files, and all 68{" "}
            <code>bm5a79v08s13n*.bin</code> BitML models symlinked into{" "}
            <code>/vendor/lib64/</code> where <code>libbitmlenginev2.so</code> loads them.
          </li>
          <li>
            <strong>Camera2 stability fix:</strong> Injects{" "}
            <code>com.xiaomi.sessionparams.clientName</code> into a local{" "}
            <code>halSessionParams</code> copy in <code>Camera3Device.cpp</code> and sets{" "}
            <code>persist.vendor.camera.sdk.third.jpegr.enable=1</code> so switching between
            Aperture and MiuiCamera does not crash <code>camera.provider</code>.
          </li>
          <li>
            <strong>MiuiCameraOverlay RRO:</strong> Supplies an adaptive icon (with monochrome
            themed layer) and suppresses the Chinese <code>IMiSysImpl</code> toast without exposing
            privileged vendor APIs.
          </li>
        </ul>

        <div
          className="wiki-table-wrap"
          tabIndex={0}
          role="region"
          aria-label="Camera comparison table"
        >
          <table className="wiki-table">
            <caption className="visually-hidden">MiuiCamera vs Aperture comparison</caption>
            <thead>
              <tr>
                <th scope="col">Aspect</th>
                <th scope="col">MiuiCamera (MIVI v4.0)</th>
                <th scope="col">LineageOS Aperture (Camera2)</th>
              </tr>
            </thead>
            <tbody>
              {cameraComparison.map((row) => (
                <tr key={row.aspect}>
                  <th scope="row">{row.aspect}</th>
                  <td className="wiki-table__muted">{row.miuiCamera}</td>
                  <td className="wiki-table__muted">{row.aperture}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Layer 3 */}
        <h2 className="wiki-h2">Layer 3: Optional Privacy Overlay ({repositories.privacyRepoName})</h2>
        <p>
          Enabled in the <strong>Privacy + MiuiCamera</strong> build (<code>--with-privacy</code>)
          and omitted in the Vanilla build to avoid WebView conflicts with MindTheGapps. Toggle the
          build flags below to preview the build command:
        </p>

        <div className="privacy-presets">
          <M3eButton
            id="privacy-preset-all"
            variant="tonal"
            size="extra-small"
            onClick={() => applyPreset("privacy")}
          >
            Full Privacy (Default)
          </M3eButton>
          <M3eButton
            id="privacy-preset-gapps"
            variant="outlined"
            size="extra-small"
            onClick={() => applyPreset("gapps-safe")}
          >
            GApps-safe (Disable Vanadium)
          </M3eButton>
        </div>

        <div className="privacy-rows">
          {privacyToggles.map((item) => {
            const enabled = flags[item.flag];
            return (
              <div key={item.flag} className="privacy-row">
                <div className="privacy-row__info">
                  <span className="privacy-row__flag">{item.flag}</span>
                  <div className="privacy-row__title">{item.title}</div>
                  <p className="privacy-row__desc">
                    {item.summary} {item.details}
                  </p>
                  <div className="privacy-row__pkgs">Packages: {item.packages.join(", ")}</div>
                </div>
                <M3eSwitch
                  id={`toggle-${item.flag}`}
                  checked={enabled}
                  aria-label={`Toggle ${item.flag}`}
                  onChange={() => toggleFlag(item.flag)}
                />
              </div>
            );
          })}
        </div>

        {flags.PRIVACY_VANADIUM_WEBVIEW && (
          <WikiAlert tone="note">
            Keep <code>PRIVACY_VANADIUM_WEBVIEW=true</code> for pure Vanilla privacy installs. If
            you plan to flash MindTheGapps, use the standard <strong>Vanilla + MiuiCamera</strong>{" "}
            release instead.
          </WikiAlert>
        )}

        <h3 className="wiki-h3">
          Build command ({Object.values(flags).filter(Boolean).length} / 4 privacy flags active)
        </h3>
        <CodeBlock
          label="AxionOS privacy build command"
          code={generatedSnippet}
          copyMessage="Copied build command"
        />
      </div>
    </div>
  );
}
