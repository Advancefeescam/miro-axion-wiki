import { useMemo, useState } from "react";
import { M3eButton } from "@m3e/react/button";
import { M3eFilterChip, M3eFilterChipSet } from "@m3e/react/chips";
import { M3eIcon } from "@m3e/react/icon";
import { RELEASE_CONFIG, type StatusLevel } from "../data/release";
import { WikiAlert } from "../components/WikiAlert";
import type { PageRoute } from "../components/TopNav";
import { copyToClipboard } from "../utils/clipboard";

type StatusFilter = "All" | StatusLevel;

interface DownloadsPageProps {
  onNavigate: (route: PageRoute) => void;
}

function statusClassFor(status: StatusLevel): string {
  switch (status) {
    case "Verified":
      return "status-label status-label--verified";
    case "Known note":
      return "status-label status-label--quirk";
    case "Optional":
      return "status-label status-label--optin";
  }
}

export function DownloadsPage({ onNavigate }: DownloadsPageProps) {
  const [filter, setFilter] = useState<StatusFilter>("All");
  const { rom, downloads, hardwareMatrix, knownQuirks, changelog } = RELEASE_CONFIG;

  const filteredRows = useMemo(() => {
    if (filter === "All") return hardwareMatrix;
    return hardwareMatrix.filter((row) => row.status === filter);
  }, [filter, hardwareMatrix]);

  const filterOptions: StatusFilter[] = ["All", "Verified", "Known note", "Optional"];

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

        <h1 className="wiki-title">Downloads &amp; Hardware Status</h1>
        <div className="wiki-codename">
          {rom.name} · POCO F7 Ultra (<code>miro</code>) · {rom.otaHost}
        </div>

        <WikiAlert tone="note" prefix="Two build flavors:">
          Use <strong>Privacy + MiuiCamera</strong> if you want Vanadium WebView and non-Google
          network defaults without Google apps. Use <strong>Vanilla + MiuiCamera</strong> for
          default AOSP settings or if you plan to sideload MindTheGapps. Both flavors receive
          updates through Settings &gt; System &gt; Updater on separate channels.
        </WikiAlert>

        <h2 className="wiki-h2">Release files</h2>
        <div className="artifact-cards">
          {downloads.map((artifact) => (
            <div key={artifact.id} className="artifact-card">
              <div className="artifact-card__head">
                <div>
                  <h3 className="artifact-card__title">{artifact.label}</h3>
                  <p className="artifact-card__summary">{artifact.summary}</p>
                </div>
                <span className="artifact-card__size">{artifact.size}</span>
              </div>

              <div className="artifact-card__meta">
                <div>
                  <span className="artifact-card__label">File</span>
                  <code className="artifact-card__val">{artifact.filename}</code>
                </div>
                <div>
                  <span className="artifact-card__label">SHA-256</span>
                  <code className="artifact-card__val">{artifact.sha256}</code>
                </div>
                {artifact.otaChannelUrl && (
                  <div>
                    <span className="artifact-card__label">OTA JSON</span>
                    <code className="artifact-card__val">{artifact.otaChannelUrl}</code>
                  </div>
                )}
              </div>

              <div className="artifact-actions">
                {artifact.url && (
                  <M3eButton
                    id={`dl-${artifact.id}`}
                    variant={artifact.flavor === "privacy" ? "filled" : "outlined"}
                    size="small"
                    href={artifact.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <M3eIcon slot="icon" name="download" />
                    Download
                  </M3eButton>
                )}
                <M3eButton
                  variant="text"
                  size="small"
                  onClick={() =>
                    copyToClipboard(
                      `${artifact.sha256}  ${artifact.filename}`,
                      `Copied SHA-256 for ${artifact.filename}`,
                    )
                  }
                >
                  <M3eIcon slot="icon" name="content_copy" />
                  Copy SHA-256
                </M3eButton>
              </div>
            </div>
          ))}
        </div>

        <h2 className="wiki-h2">Hardware status</h2>
        <p className="wiki-muted">
          Items marked <strong>Verified</strong> have been tested on a physical POCO F7 Ultra (
          <code>miro</code>) with SELinux Enforcing.
        </p>

        <div className="filter-bar">
          <M3eFilterChipSet aria-label="Filter hardware subsystems">
            {filterOptions.map((option) => (
              <M3eFilterChip
                key={option}
                selected={filter === option}
                onClick={() => setFilter(option)}
              >
                {option}
              </M3eFilterChip>
            ))}
          </M3eFilterChipSet>
        </div>

        <div
          className="wiki-table-wrap status-desktop-table"
          tabIndex={0}
          role="region"
          aria-label="Verified hardware matrix"
        >
          <table className="wiki-table">
            <caption className="visually-hidden">
              POCO F7 Ultra hardware verification status on AxionOS v2.9 NOESIS
            </caption>
            <thead>
              <tr>
                <th scope="col">Subsystem</th>
                <th scope="col">Status</th>
                <th scope="col">Implementation</th>
                <th scope="col">Live test notes</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row) => (
                <tr key={row.subsystem}>
                  <th scope="row">{row.subsystem}</th>
                  <td>
                    <span className={statusClassFor(row.status)}>{row.status}</span>
                  </td>
                  <td className="wiki-table__muted">{row.implementation}</td>
                  <td className="wiki-table__muted">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="status-mobile-list">
          {filteredRows.map((row) => (
            <div key={row.subsystem} className="status-mobile-row">
              <div className="status-mobile-row__head">
                <span>{row.subsystem}</span>
                <span className={statusClassFor(row.status)}>{row.status}</span>
              </div>
              <p className="status-mobile-row__detail">{row.implementation}</p>
              <p className="status-mobile-row__detail">
                <strong>Verified:</strong> {row.notes}
              </p>
            </div>
          ))}
        </div>

        <h2 className="wiki-h2">Known notes</h2>
        <div className="quirks-list">
          {knownQuirks.map((q) => (
            <div key={q.title} className="quirk-item">
              <h3 className="quirk-item__title">{q.title}</h3>
              <p className="quirk-item__detail">{q.detail}</p>
            </div>
          ))}
        </div>

        <h2 className="wiki-h2">Changelog</h2>
        {changelog.map((entry) => (
          <div key={entry.version}>
            <h3 className="wiki-h3">
              {entry.version} <span className="wiki-muted">({entry.date})</span>
            </h3>
            <p className="wiki-muted">{entry.summary}</p>
            <ul className="wiki-list">
              {entry.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
