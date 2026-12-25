import { M3eAccordion, M3eExpansionPanel } from "@m3e/react/expansion-panel";
import { M3eIcon } from "@m3e/react/icon";
import { RELEASE_CONFIG } from "../data/release";
import { CodeBlock } from "../components/CodeBlock";
import { WikiAlert } from "../components/WikiAlert";
import type { PageRoute } from "../components/TopNav";

interface BuildPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function BuildPage({ onNavigate }: BuildPageProps) {
  const { faq, repositories } = RELEASE_CONFIG;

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

        <h1 className="wiki-title">Build from Source &amp; FAQ</h1>
        <div className="wiki-codename">
          WSL 2 build setup via <code>{repositories.coreRepoName}</code> (60 patches, 51-check tree
          validator)
        </div>

        <WikiAlert tone="note" prefix="Host requirements:">
          Keep the AxionOS <code>lineage-23.2</code> source tree inside native Linux ext4 (
          <code>~/axion</code>), not on <code>/mnt/c/</code>. Recommended WSL 2{" "}
          <code>.wslconfig</code>: 24 GB RAM, 32 GB swap, 16 processors, and a 50 GB{" "}
          <code>ccache</code>.
        </WikiAlert>

        <h2 className="wiki-h2">Build workflow</h2>
        <p className="wiki-muted">
          Source, config, overlay, and SELinux changes are stored as 60 ordered{" "}
          <code>git format-patch</code> commits across 12 repositories in{" "}
          <code>{repositories.coreRepoName}</code>. Stock <code>OS3.0.302.0</code> camera and
          BitML NPU blobs are tracked in Git-LFS vendor mirrors on branch{" "}
          <code>lineage-23.2-axion-miro</code>.
        </p>

        <CodeBlock
          label="Sync, patch, validate, and build AxionOS v2.9"
          code={`# 1. Initialize AxionOS lineage-23.2 with the miro local manifest
mkdir -p ~/axion && cd ~/axion
repo init -u https://github.com/AxionAOSP/android.git -b lineage-23.2 --git-lfs
mkdir -p .repo/local_manifests
cp ~/miro-axion-16/manifest/miro.xml .repo/local_manifests/miro.xml
repo sync -c -j8 --force-sync --no-clone-bundle --no-tags

# 2. Apply all 60 modular patches and run the 51-check validator
~/miro-axion-16/patches/apply-patches.sh ~/axion
python3 ~/miro-axion-16/tools/validate-miro-tree.py \\
  --root ~/axion --manifest ~/miro-axion-16/manifest/miro.xml

# 3. Generate private release signing keys once (back up ~/.android-certs offline!)
source build/envsetup.sh && gk -s

# 4. Build both final user releases
~/miro-axion-16/tools/build-axion-vanilla.sh ~/axion --variant user --jobs 16 --with-privacy --with-miuicamera
~/miro-axion-16/tools/build-axion-vanilla.sh ~/axion --variant user --jobs 16 --with-miuicamera`}
          copyMessage="Copied WSL 2 build workflow"
        />

        <h2 className="wiki-h2">LineageOS Updater OTA JSON schema</h2>
        <p className="wiki-muted">
          If you self-host your own builds, point <code>UpdaterOverlayMiro</code> or{" "}
          <code>UpdaterOverlayMiroPrivacy</code> at your static HTTPS endpoint serving this JSON
          format:
        </p>

        <CodeBlock
          label="OTA JSON schema"
          code={`{
  "response": [
    {
      "datetime": 1766680000,
      "filename": "axion-2.9-NOESIS-20261225-UNOFFICIAL-VANILLA-miro.zip",
      "id": "<sha256-of-zip>",
      "romtype": "UNOFFICIAL",
      "size": 3950000000,
      "url": "https://ota.example.com/builds/axion-2.9-NOESIS-20261225-UNOFFICIAL-VANILLA-miro.zip",
      "version": "2.9"
    }
  ]
}`}
          copyMessage="Copied OTA JSON schema"
        />

        <h2 className="wiki-h2">FAQ, rollback &amp; diagnostics</h2>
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
      </div>
    </div>
  );
}
