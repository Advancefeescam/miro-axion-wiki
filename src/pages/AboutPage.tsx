import { M3eIcon } from "@m3e/react/icon";
import { RELEASE_CONFIG } from "../data/release";
import type { PageRoute } from "../components/TopNav";

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const { repositories, credits, rom, device } = RELEASE_CONFIG;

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

        <h1 className="wiki-title">About &amp; Credits</h1>
        <div className="wiki-codename">
          {rom.name} for {device.fullName} (<code>{device.codename}</code>) · Maintainer:{" "}
          {rom.maintainer}
        </div>

        <p className="wiki-lead">
          Unofficial community build of AxionOS v2.9 NOESIS (Android 16 QPR2 /{" "}
          <code>lineage-23.2</code>) for the Xiaomi POCO F7 Ultra and Redmi K80 Pro. Not affiliated
          with Xiaomi, POCO, Google, AxionOS, or LineageOS.
        </p>

        <h2 className="wiki-h2">Upstream credits</h2>
        <div
          className="wiki-table-wrap"
          tabIndex={0}
          role="region"
          aria-label="Upstream project credits"
        >
          <table className="wiki-table">
            <caption className="visually-hidden">Upstream project credits</caption>
            <thead>
              <tr>
                <th scope="col">Project / Author</th>
                <th scope="col">Contribution</th>
              </tr>
            </thead>
            <tbody>
              {credits.map((item) => (
                <tr key={item.name}>
                  <th scope="row">
                    {item.url ? (
                      <a href={item.url} target="_blank" rel="noopener noreferrer">
                        {item.name}
                      </a>
                    ) : (
                      item.name
                    )}
                  </th>
                  <td className="wiki-table__muted">{item.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="wiki-h2">Project repositories</h2>
        <div className="status-desktop-table">
          <div
            className="wiki-table-wrap"
            tabIndex={0}
            role="region"
            aria-label="Project repositories"
          >
            <table className="wiki-table">
              <caption className="visually-hidden">Project repositories</caption>
              <thead>
                <tr>
                  <th scope="col">Repository</th>
                  <th scope="col">Scope</th>
                  <th scope="col">Access</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">
                    <a href={repositories.wikiRepoUrl} target="_blank" rel="noopener noreferrer">
                      {repositories.wikiRepoName}
                    </a>
                  </th>
                  <td className="wiki-table__muted">Static documentation &amp; 3D showcase wiki</td>
                  <td className="wiki-table__muted">Public</td>
                </tr>
                <tr>
                  <th scope="row">
                    <code>{repositories.coreRepoName}</code>
                  </th>
                  <td className="wiki-table__muted">
                    67 modular patches, local manifest, 51-check validator &amp; WSL 2 build scripts
                  </td>
                  <td className="wiki-table__muted">Private</td>
                </tr>
                <tr>
                  <th scope="row">
                    <code>{repositories.privacyRepoName}</code>
                  </th>
                  <td className="wiki-table__muted">
                    Opt-in modular privacy overlay (Vanadium, GrapheneOS SUPL, Quad9)
                  </td>
                  <td className="wiki-table__muted">Private</td>
                </tr>
                <tr>
                  <th scope="row">
                    <code>{repositories.miuiCameraRepoName}</code>
                  </th>
                  <td className="wiki-table__muted">
                    MiuiCamera MIVI v4.0 + HyperOS 3 Adaptive Icon RRO overlay
                  </td>
                  <td className="wiki-table__muted">Private</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="status-mobile-list">
          <div className="status-mobile-row">
            <div className="status-mobile-row__head">
              <a href={repositories.wikiRepoUrl} target="_blank" rel="noopener noreferrer">
                {repositories.wikiRepoName}
              </a>
              <span className="status-label status-label--verified">Public</span>
            </div>
            <p className="status-mobile-row__detail">Static documentation &amp; 3D showcase wiki</p>
          </div>
          <div className="status-mobile-row">
            <div className="status-mobile-row__head">
              <code>{repositories.coreRepoName}</code>
              <span className="status-label status-label--optin">Private</span>
            </div>
            <p className="status-mobile-row__detail">
              67 modular patches, local manifest, 51-check validator &amp; WSL 2 build scripts
            </p>
          </div>
          <div className="status-mobile-row">
            <div className="status-mobile-row__head">
              <code>{repositories.privacyRepoName}</code>
              <span className="status-label status-label--optin">Private</span>
            </div>
            <p className="status-mobile-row__detail">
              Opt-in modular privacy overlay (Vanadium, GrapheneOS SUPL, Quad9)
            </p>
          </div>
          <div className="status-mobile-row">
            <div className="status-mobile-row__head">
              <code>{repositories.miuiCameraRepoName}</code>
              <span className="status-label status-label--optin">Private</span>
            </div>
            <p className="status-mobile-row__detail">
              MiuiCamera MIVI v4.0 + HyperOS 3 Adaptive Icon RRO overlay
            </p>
          </div>
        </div>

        <h2 className="wiki-h2">Privacy of this website</h2>
        <p className="wiki-muted">
          This wiki is 100% static with a strict Content Security Policy, <code>no-referrer</code>,
          zero analytics, zero cookies, and zero external font or script requests. Theme preferences
          stay strictly in your browser&apos;s <code>localStorage</code>.
        </p>
      </div>
    </div>
  );
}
