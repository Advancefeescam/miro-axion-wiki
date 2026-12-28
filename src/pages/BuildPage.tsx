import { M3eAccordion, M3eExpansionPanel } from "@m3e/react/expansion-panel";
import { M3eButton } from "@m3e/react/button";
import { M3eIcon } from "@m3e/react/icon";
import { RELEASE_CONFIG } from "../data/release";
import { CodeBlock } from "../components/CodeBlock";
import { CommandStep } from "../components/CommandStep";
import type { PageRoute } from "../components/TopNav";

interface BuildPageProps {
  onNavigate: (route: PageRoute) => void;
}

const HOST_SPECS = [
  { label: "WSL 2 RAM", value: "24 GB+", note: "Set in .wslconfig" },
  { label: "Swap", value: "32 GB+", note: "Avoids Soong OOM" },
  { label: "Filesystem", value: "Linux ext4", note: "Keep under ~/axion" },
  { label: "Compiler cache", value: "50 GB ccache", note: "Warm builds ~30 min" },
];

export function BuildPage({ onNavigate }: BuildPageProps) {
  const { faq, repositories } = RELEASE_CONFIG;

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
            <h1 className="wiki-title">Build from Source &amp; FAQ</h1>
            <p className="wiki-lead page-head-lead">
              Reproducible WSL 2 build pipeline via <code>{repositories.coreRepoName}</code>: 67
              ordered patches across 12 repositories, a 51-check tree validator, and direct WebUSB
              Fastboot packaging.
            </p>
          </div>
          <M3eButton variant="outlined" size="small" onClick={() => onNavigate("modules")}>
            <M3eIcon slot="icon" name="layers" />
            View 3-layer stack
          </M3eButton>
        </div>

        {/* Compact 4-tile host requirements strip */}
        <section className="page-section" aria-labelledby="host-reqs-heading">
          <h2 id="host-reqs-heading" className="wiki-h2">
            Recommended build host (Ubuntu on WSL 2)
          </h2>
          <div className="host-spec-strip">
            {HOST_SPECS.map((spec) => (
              <div key={spec.label} className="host-spec-tile">
                <span className="host-spec-tile__label">{spec.label}</span>
                <strong className="host-spec-tile__value">{spec.value}</strong>
                <span className="host-spec-tile__note">{spec.note}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Step-by-step copyable build pipeline */}
        <section className="page-section" aria-labelledby="pipeline-heading">
          <h2 id="pipeline-heading" className="wiki-h2">
            Build pipeline
          </h2>
          <p className="wiki-muted">
            Stock <code>OS3.0.302.0</code> camera and BitML NPU blobs sync via Git-LFS vendor
            mirrors defined in <code>manifest/miro.xml</code>. Never place the source tree under{" "}
            <code>/mnt/c/</code>.
          </p>

          <div className="cmd-step-list">
            <CommandStep
              index={1}
              title="Sync AxionOS lineage-23.2 with the miro local manifest"
              description="Initializes the Android 16 QPR2 tree with Git-LFS and syncs device, kernel, vendor, and companion repos."
              command={`mkdir -p ~/axion && cd ~/axion\nrepo init -u https://github.com/AxionAOSP/android.git -b lineage-23.2 --git-lfs\nmkdir -p .repo/local_manifests\ncp ~/miro-axion-16/manifest/miro.xml .repo/local_manifests/miro.xml\nrepo sync -c -j8 --force-sync --no-clone-bundle --no-tags`}
            />
            <CommandStep
              index={2}
              title="Apply 67 patches, fetch companion APKs, and validate tree"
              description="Applies the ordered patch series across 12 repos, fetches Vanadium & MiuiCamera APKs once, and expects 51/51 PASS."
              command={`~/miro-axion-16/patches/apply-patches.sh ~/axion\n~/axion/vendor/privacy/scripts/fetch-vanadium.sh\n~/axion/vendor/xiaomi/miuicamera/scripts/fetch-apk.sh\npython3 ~/miro-axion-16/tools/validate-miro-tree.py --root ~/axion --manifest ~/miro-axion-16/manifest/miro.xml`}
            />
            <CommandStep
              index={3}
              title="Generate private release signing keys (once)"
              description="Back up ~/.android-certs offline right away so future OTAs keep the same signature."
              command={`cd ~/axion && source build/envsetup.sh && gk -s`}
            />
            <CommandStep
              index={4}
              title="Compile signed user releases (Privacy & Vanilla)"
              description="Run Privacy first or Vanilla first; clean privacy-only outputs in out/ before switching flavors in-place."
              command={`# Privacy + MiuiCamera\n~/miro-axion-16/tools/build-axion-vanilla.sh ~/axion --variant user --jobs 16 --with-privacy --with-miuicamera\n\n# Vanilla + MiuiCamera\n~/miro-axion-16/tools/build-axion-vanilla.sh ~/axion --variant user --jobs 16 --with-miuicamera`}
            />
            <CommandStep
              index={5}
              title="Package WebUSB *-fastboot.zip directly from target_files"
              description="Generates a ready-to-flash Fastboot package (require board=miro + 15 partition images) in ~3 minutes without recompiling."
              command={`~/miro-axion-16/tools/build-fastboot-package.sh ~/axion PRIVACY ~/builds/axion-miro-user-privacy\n~/miro-axion-16/tools/build-fastboot-package.sh ~/axion VANILLA ~/builds/axion-miro-user-vanilla`}
            />
          </div>
        </section>

        {/* Self-hosted OTA JSON schema + FAQ side/stacked cleanly */}
        <section className="page-section" aria-labelledby="ota-schema-heading">
          <h2 id="ota-schema-heading" className="wiki-h2">
            Self-hosted OTA JSON schema
          </h2>
          <p className="wiki-muted">
            Host lightweight JSON feeds for <code>UpdaterOverlayMiro</code> (Vanilla) and{" "}
            <code>UpdaterOverlayMiroPrivacy</code> (Privacy) and point <code>url</code> at your
            direct ZIP download mirror:
          </p>

          <CodeBlock
            label="LineageOS / Axion Updater JSON"
            code={`{
  "response": [
    {
      "datetime": 1798496073,
      "filename": "axion-2.9-NOESIS-20261228-UNOFFICIAL-VANILLA-miro.zip",
      "id": "<sha256-of-ota-zip>",
      "romtype": "UNOFFICIAL",
      "size": 3931889871,
      "url": "https://downloads.sourceforge.net/project/axion-miro/vanilla/axion-2.9-NOESIS-20261228-UNOFFICIAL-VANILLA-miro.zip",
      "version": "2.9"
    }
  ]
}`}
            copyMessage="Copied OTA JSON schema"
          />
        </section>

        <section className="page-section" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="wiki-h2">
            FAQ, rollback &amp; diagnostics
          </h2>
          <M3eAccordion multi>
            {faq.map((item, idx) => (
              <M3eExpansionPanel key={item.id} id={`faq-${item.id}`} open={idx < 2}>
                <span slot="header">{item.question}</span>
                <div className="faq-body">
                  {item.paragraphs.map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                  {item.code && <CodeBlock label={item.code.label} code={item.code.content} />}
                </div>
              </M3eExpansionPanel>
            ))}
          </M3eAccordion>
        </section>
      </div>
    </div>
  );
}
