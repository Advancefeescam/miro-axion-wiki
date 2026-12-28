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

  const activeCount = Object.values(flags).filter(Boolean).length;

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
            <h1 className="wiki-title">Architecture &amp; Modules</h1>
            <p className="wiki-lead page-head-lead">
              The build is composed from three separate layers. Vanilla and Privacy share the exact
              same hardware bring-up and stock camera stack; only the top privacy layer changes.
            </p>
          </div>
          <M3eButton
            variant="outlined"
            size="small"
            onClick={() => onNavigate("build")}
          >
            <M3eIcon slot="icon" name="terminal" />
            Build guide
          </M3eButton>
        </div>

        {/* Visual 3-layer stack diagram (top overlay -> camera -> core hardware base) */}
        <section className="page-section" aria-labelledby="stack-heading">
          <h2 id="stack-heading" className="wiki-h2">
            Three-layer stack
          </h2>

          <div className="layer-stack">
            <article className="layer-plate layer-plate--optin">
              <div className="layer-plate__rail">
                <span className="layer-plate__idx">Layer 3</span>
                <span className="layer-plate__mode">Opt-in · Privacy flavor</span>
              </div>
              <div className="layer-plate__content">
                <div className="layer-plate__head">
                  <h3 className="layer-plate__title">Privacy Overlay</h3>
                  <code className="layer-plate__repo" translate="no">
                    {repositories.privacyRepoName}
                  </code>
                </div>
                <p className="layer-plate__desc">
                  Enabled with <code>--with-privacy</code> and omitted in the Vanilla release so
                  MindTheGapps users avoid WebView conflicts.
                </p>
                <div className="layer-tags">
                  <span className="layer-tag">Vanadium WebView</span>
                  <span className="layer-tag">supl.grapheneos.org:7275</span>
                  <span className="layer-tag">Quad9 9.9.9.9 DNS</span>
                  <span className="layer-tag">GrapheneOS captive portal &amp; NTP</span>
                </div>
              </div>
            </article>

            <article className="layer-plate">
              <div className="layer-plate__rail">
                <span className="layer-plate__idx">Layer 2</span>
                <span className="layer-plate__mode">Included in both flavors</span>
              </div>
              <div className="layer-plate__content">
                <div className="layer-plate__head">
                  <h3 className="layer-plate__title">Stock MiuiCamera &amp; Hexagon v79 NPU</h3>
                  <code className="layer-plate__repo" translate="no">
                    {repositories.miuiCameraRepoName}
                  </code>
                </div>
                <p className="layer-plate__desc">
                  HyperOS 3 MIVI v4.0 camera runtime aligned with stock <code>OS3.0.302.0</code>{" "}
                  libraries, 17 QNN libs, 14 <code>qsn*.bin</code> files, and all 68{" "}
                  <code>bm5a79v08s13n*.bin</code> BitML NPU models, plus the{" "}
                  <code>Camera3Device.cpp</code> <code>halSessionParams</code> stability fix and{" "}
                  <code>MiuiCameraOverlay</code> adaptive icon RRO.
                </p>
                <div className="layer-tags">
                  <span className="layer-tag">4K60 &amp; 8K24</span>
                  <span className="layer-tag">68 BitML NPU models</span>
                  <span className="layer-tag">Camera2 / Aperture coexistence</span>
                  <span className="layer-tag">6 telemetry components disabled</span>
                </div>
              </div>
            </article>

            <article className="layer-plate layer-plate--base">
              <div className="layer-plate__rail">
                <span className="layer-plate__idx">Layer 1</span>
                <span className="layer-plate__mode">Shared hardware base</span>
              </div>
              <div className="layer-plate__content">
                <div className="layer-plate__head">
                  <h3 className="layer-plate__title">Core Device Bring-Up</h3>
                  <code className="layer-plate__repo" translate="no">
                    {repositories.coreRepoName}
                  </code>
                </div>
                <p className="layer-plate__desc">
                  67 ordered patches across 12 repositories on top of AxionOS{" "}
                  <code>lineage-23.2</code> (Android 16 QPR2), checked by a 51-check pre-build
                  validator. Covers Linux <code>6.6.118</code> GKI, <code>vendor_dlkm</code>{" "}
                  depmod, Goodix ultrasonic UDFPS, NXP SN220T NFC, AudioReach volume curves,{" "}
                  <code>xm_power</code> Charging Control, Battery SOH in <code>healthd</code>,
                  calibrated AxDiagnostics thermal filtering, and isolated OTA overlays.
                </p>
                <div className="layer-tags">
                  <span className="layer-tag">Linux 6.6.118 GKI</span>
                  <span className="layer-tag">Goodix Ultrasonic UDFPS</span>
                  <span className="layer-tag">xm_power Charge Limit</span>
                  <span className="layer-tag">Dual-channel OTA</span>
                  <span className="layer-tag">SELinux Enforcing</span>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Camera side-by-side table inside clean surface frame */}
        <section className="page-section" aria-labelledby="camera-compare-heading">
          <h2 id="camera-compare-heading" className="wiki-h2">
            MiuiCamera &amp; Aperture side by side
          </h2>
          <p className="wiki-muted">
            Both apps ship preinstalled so you have full Xiaomi hardware modes alongside an
            open-source Camera2 app for QR codes and quick shots.
          </p>

          <div className="status-desktop-table">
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
          </div>

          <div className="status-mobile-list">
            {cameraComparison.map((row) => (
              <div key={row.aspect} className="status-mobile-row">
                <div className="status-mobile-row__head">
                  <span>{row.aspect}</span>
                </div>
                <p className="status-mobile-row__detail">
                  <strong>MiuiCamera:</strong> {row.miuiCamera}
                </p>
                <p className="status-mobile-row__detail">
                  <strong>Aperture:</strong> {row.aperture}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Privacy Flag Builder (2-column desktop split) */}
        <section className="page-section" aria-labelledby="privacy-config-heading">
          <div className="section-head-split">
            <div>
              <h2 id="privacy-config-heading" className="wiki-h2">
                Privacy overlay flags
              </h2>
              <p className="wiki-muted">
                Every component in <code>vendor/privacy</code> can be switched independently at
                build time. Toggle the flags below to generate the matching build command.
              </p>
            </div>
            <div className="privacy-presets">
              <M3eButton
                id="privacy-preset-all"
                variant={activeCount === 4 ? "tonal" : "outlined"}
                size="extra-small"
                onClick={() => applyPreset("privacy")}
              >
                Full Privacy (4/4)
              </M3eButton>
              <M3eButton
                id="privacy-preset-gapps"
                variant={!flags.PRIVACY_VANADIUM_WEBVIEW && activeCount === 3 ? "tonal" : "outlined"}
                size="extra-small"
                onClick={() => applyPreset("gapps-safe")}
              >
                GApps-safe (No Vanadium)
              </M3eButton>
            </div>
          </div>

          <div className="privacy-builder-grid">
            <div className="surface-frame privacy-rows-frame">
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
                      <div className="privacy-row__pkgs">
                        Packages: {item.packages.join(", ")}
                      </div>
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

            <aside className="privacy-preview-sticky" aria-label="Generated build command">
              <div className="privacy-preview-card">
                <div className="privacy-preview-card__head">
                  <strong>Generated build command</strong>
                  <span className="dl-size">{activeCount} / 4 active</span>
                </div>

                <div className="privacy-compat-row">
                  <span
                    className={`status-label ${
                      flags.PRIVACY_VANADIUM_WEBVIEW
                        ? "status-label--optin"
                        : "status-label--verified"
                    }`}
                  >
                    {flags.PRIVACY_VANADIUM_WEBVIEW
                      ? "Pure Vanilla / De-Googled"
                      : "MindTheGapps compatible"}
                  </span>
                </div>

                <CodeBlock
                  label="AxionOS privacy build command"
                  code={generatedSnippet}
                  copyMessage="Copied build command"
                />

                {flags.PRIVACY_VANADIUM_WEBVIEW && (
                  <WikiAlert tone="note">
                    Keep <code>PRIVACY_VANADIUM_WEBVIEW=true</code> for pure de-Googled installs.
                    Use the standard <strong>Vanilla + MiuiCamera</strong> flavor if you want
                    MindTheGapps.
                  </WikiAlert>
                )}
              </div>
            </aside>
          </div>
        </section>
      </div>
    </div>
  );
}
