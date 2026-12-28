import { useEffect, useMemo, useRef, useState } from "react";
import { M3eIcon } from "@m3e/react/icon";
import { GUIDE_ARTICLES } from "../data/guides";
import { RELEASE_CONFIG } from "../data/release";
import type { PageRoute } from "./TopNav";

export interface SearchHit {
  id: string;
  title: string;
  subtitle: string;
  category: "Guide" | "Page" | "Hardware" | "Download" | "FAQ";
  icon: string;
  searchText: string;
  action: () => void;
}

interface WikiSearchProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: PageRoute) => void;
  onOpenGuide: (slug: string) => void;
}

export function WikiSearch({ open, onClose, onNavigate, onOpenGuide }: WikiSearchProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const index = useMemo<SearchHit[]>(() => {
    const items: SearchHit[] = [
      {
        id: "page-overview",
        title: "Overview & 3D POCO F7 Ultra Showcase",
        subtitle: "Interactive 3D showcase, highlights, and GSMArena hardware specifications",
        category: "Page",
        icon: "mobile",
        searchText: "overview home 3d poco f7 ultra miro specs display snapdragon camera",
        action: () => onNavigate("overview"),
      },
      {
        id: "page-install",
        title: "Install AxionOS v2.9 (WebUSB & Manual CLI)",
        subtitle: "Choose Vanilla + Google Apps, Privacy, or Pure Vanilla and flash from browser",
        category: "Page",
        icon: "usb",
        searchText:
          "install flash webusb browser fastboot sideload mindthegapps gapps vanilla privacy clean flash",
        action: () => onNavigate("install"),
      },
      {
        id: "page-guides",
        title: "Guides & Knowledge Base",
        subtitle: "Backup & migration, rooting, OTA updates, rollback to HyperOS 3, troubleshooting",
        category: "Page",
        icon: "menu_book",
        searchText: "guides articles tutorials backup neobackup root ota rollback troubleshooting",
        action: () => onNavigate("guides"),
      },
      {
        id: "page-modules",
        title: "Architecture & Privacy Modules",
        subtitle: "3-layer build stack, MiuiCamera vs Aperture, interactive vendor/privacy flags",
        category: "Page",
        icon: "layers",
        searchText:
          "modules architecture miuicamera aperture vanadium webview supl quad9 privacy flags npu bitml",
        action: () => onNavigate("modules"),
      },
      {
        id: "page-downloads",
        title: "Downloads, Current Version & Hardware Status",
        subtitle: "Signed Privacy & Vanilla Fastboot/OTA downloads, SHA-256 checksums, changelog",
        category: "Page",
        icon: "download",
        searchText:
          "downloads current version sha256 checksums fastboot zip ota zip hardware status changelog",
        action: () => onNavigate("downloads"),
      },
      {
        id: "page-build",
        title: "Build from Source (WSL 2) & FAQ",
        subtitle: "Sync lineage-23.2, apply 67 patches, 51-check validator, package fastboot zip",
        category: "Page",
        icon: "terminal",
        searchText: "build source wsl2 patches manifest repo sync ccache fastboot package ota json",
        action: () => onNavigate("build"),
      },
    ];

    for (const guide of GUIDE_ARTICLES) {
      items.push({
        id: `guide-${guide.slug}`,
        title: guide.title,
        subtitle: guide.summary,
        category: "Guide",
        icon: guide.icon,
        searchText: `${guide.title} ${guide.summary} ${guide.category} ${guide.keywords.join(" ")}`.toLowerCase(),
        action: () => {
          if (guide.directRoute) {
            onNavigate(guide.directRoute);
          } else {
            onOpenGuide(guide.slug);
          }
        },
      });
    }

    for (const dl of RELEASE_CONFIG.downloads) {
      items.push({
        id: `dl-${dl.id}`,
        title: dl.label,
        subtitle: `${dl.filename} · ${dl.size}`,
        category: "Download",
        icon: "download",
        searchText: `${dl.label} ${dl.filename} ${dl.summary} ${dl.flavor}`.toLowerCase(),
        action: () => onNavigate("downloads"),
      });
    }

    for (const hw of RELEASE_CONFIG.hardwareMatrix) {
      items.push({
        id: `hw-${hw.subsystem}`,
        title: hw.subsystem,
        subtitle: `${hw.status} · ${hw.notes}`,
        category: "Hardware",
        icon: "check_circle",
        searchText: `${hw.subsystem} ${hw.status} ${hw.implementation} ${hw.notes}`.toLowerCase(),
        action: () => onNavigate("downloads"),
      });
    }

    for (const faq of RELEASE_CONFIG.faq) {
      items.push({
        id: `faq-${faq.id}`,
        title: faq.question,
        subtitle: faq.paragraphs[0] ?? "",
        category: "FAQ",
        icon: "info",
        searchText: `${faq.question} ${faq.paragraphs.join(" ")}`.toLowerCase(),
        action: () => onNavigate("build"),
      });
    }

    return items;
  }, [onNavigate, onOpenGuide]);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return index.slice(0, 8);
    }
    const tokens = trimmed.split(/\s+/).filter(Boolean);
    return index
      .filter((item) => {
        const hay = `${item.title.toLowerCase()} ${item.subtitle.toLowerCase()} ${item.searchText}`;
        return tokens.every((tok) => hay.includes(tok));
      })
      .slice(0, 12);
  }, [index, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      setQuery("");
      window.requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Mandatory light-dismiss fallback for browsers without <dialog closedby="any"> support (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => onClose();
    dialog.addEventListener("close", handleClose);

    const handleBackdropClick = (event: MouseEvent) => {
      if ("closedBy" in HTMLDialogElement.prototype) return;
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) {
        dialog.close();
      }
    };
    dialog.addEventListener("click", handleBackdropClick);

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("click", handleBackdropClick);
    };
  }, [onClose]);

  const selectHit = (hit: SearchHit) => {
    dialogRef.current?.close();
    onClose();
    hit.action();
  };

  return (
    <dialog
      ref={dialogRef}
      id="wiki-search-dialog"
      className="search-dialog"
      aria-label="Search AxionOS miro Wiki"
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <div className="search-dialog__panel">
        <div className="search-dialog__head">
          <M3eIcon name="search" className="search-dialog__icon" />
          <input
            ref={inputRef}
            id="wiki-search-input"
            type="text"
            inputMode="search"
            autoComplete="off"
            spellCheck={false}
            className="search-dialog__input"
            placeholder="Search guides, NeoBackup, KernelSU, camera, downloads…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                dialogRef.current?.close();
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIndex((prev) =>
                  results.length ? (prev - 1 + results.length) % results.length : 0,
                );
              } else if (e.key === "Enter" && results[activeIndex]) {
                e.preventDefault();
                selectHit(results[activeIndex]);
              }
            }}
          />
          <button
            type="button"
            className="search-dialog__close"
            aria-label="Close search"
            onClick={() => dialogRef.current?.close()}
          >
            <M3eIcon name="close" />
          </button>
        </div>

        <div className="search-dialog__results" role="listbox" aria-label="Search results">
          {results.length === 0 ? (
            <div className="search-dialog__empty">
              No matches for <strong>&ldquo;{query}&rdquo;</strong>. Try searching for{" "}
              <code>backup</code>, <code>neobackup</code>, <code>kernelsu</code>,{" "}
              <code>camera</code>, or <code>ota</code>.
            </div>
          ) : (
            results.map((hit, idx) => (
              <button
                key={hit.id}
                type="button"
                role="option"
                aria-selected={idx === activeIndex}
                className={`search-hit ${idx === activeIndex ? "search-hit--active" : ""}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => selectHit(hit)}
              >
                <span className="search-hit__icon" aria-hidden="true">
                  <M3eIcon name={hit.icon} />
                </span>
                <span className="search-hit__text">
                  <strong>{hit.title}</strong>
                  <span>{hit.subtitle}</span>
                </span>
                <span className="search-hit__cat">{hit.category}</span>
              </button>
            ))
          )}
        </div>

        <div className="search-dialog__foot">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> navigate · <kbd>Enter</kbd> open · <kbd>Esc</kbd> close
          </span>
          <span>100% local search</span>
        </div>
      </div>
    </dialog>
  );
}
