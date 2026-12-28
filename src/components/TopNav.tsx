import { useEffect, useState } from "react";
import { M3eDivider } from "@m3e/react/divider";
import { M3eIcon } from "@m3e/react/icon";
import { M3eIconButton } from "@m3e/react/icon-button";
import { M3eMenu, M3eMenuItem, M3eMenuTrigger } from "@m3e/react/menu";
import { MONET_PRESETS, type AppearanceMode, type MonetPreset } from "../data/release";
import { AxionAtomMark } from "./BrandMarks";

export type PageRoute =
  | "overview"
  | "install"
  | "guides"
  | "root"
  | "modules"
  | "downloads"
  | "build"
  | "about";

interface TopNavProps {
  route: PageRoute;
  onNavigate: (route: PageRoute) => void;
  onOpenSearch: () => void;
  mode: AppearanceMode;
  onModeChange: (mode: AppearanceMode) => void;
  monet: MonetPreset;
  onMonetChange: (preset: MonetPreset) => void;
}

const NAV_ITEMS: Array<{ route: PageRoute; href: string; label: string }> = [
  { route: "overview", href: "#/", label: "Overview" },
  { route: "install", href: "#/install", label: "Install" },
  { route: "guides", href: "#/guides", label: "Guides" },
  { route: "modules", href: "#/modules", label: "Modules" },
  { route: "downloads", href: "#/downloads", label: "Downloads" },
  { route: "build", href: "#/build", label: "Build" },
];

const APPEARANCE_MODES: Array<{ id: AppearanceMode; label: string; icon: string }> = [
  { id: "dark", label: "Obsidian Dark", icon: "dark_mode" },
  { id: "light", label: "Warm Light", icon: "light_mode" },
  { id: "oled", label: "OLED Black", icon: "contrast" },
];

export function TopNav({
  route,
  onNavigate,
  onOpenSearch,
  mode,
  onModeChange,
  monet,
  onMonetChange,
}: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [route]);

  const currentModeIcon =
    mode === "light" ? "light_mode" : mode === "oled" ? "contrast" : "dark_mode";

  return (
    <header className="wiki-navbar">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <div className="container wiki-navbar__inner">
        <div className="wiki-navbar__left">
          <a
            href="#/"
            className="wiki-brand"
            id="nav-brand-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("overview");
              setMobileOpen(false);
            }}
          >
            <AxionAtomMark size={22} />
            <span className="wiki-brand__title">AxionOS</span>
            <span className="wiki-brand__codename">miro</span>
          </a>

          <nav className="wiki-nav" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const isActive =
                route === item.route || (item.route === "guides" && route === "root");
              return (
                <a
                  key={item.route}
                  href={item.href}
                  id={`nav-${item.route}`}
                  className={`wiki-nav__link ${isActive ? "wiki-nav__link--active" : ""}`}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.route);
                  }}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="wiki-navbar__controls">
          <button
            id="nav-search-trigger"
            type="button"
            className="nav-search-btn"
            aria-label="Search wiki (Ctrl+K)"
            onClick={onOpenSearch}
          >
            <M3eIcon name="search" />
            <span className="nav-search-btn__label">Search</span>
            <kbd className="nav-search-btn__kbd">Ctrl K</kbd>
          </button>
          <M3eIconButton
            id="appearance-menu-trigger"
            variant="standard"
            size="small"
            aria-label={`Appearance (${mode}, ${monet.label})`}
            title="Theme & accent"
          >
            <M3eMenuTrigger htmlFor="appearance-menu">
              <M3eIcon name={currentModeIcon} />
            </M3eMenuTrigger>
          </M3eIconButton>

          <M3eMenu id="appearance-menu" positionX="before" positionY="below">
            {APPEARANCE_MODES.map((item) => (
              <M3eMenuItem
                key={item.id}
                id={`theme-mode-${item.id}`}
                onClick={() => onModeChange(item.id)}
              >
                <span className="monet-menu-row">
                  <M3eIcon name={item.icon} />
                  <span>{item.label}</span>
                  {mode === item.id && <M3eIcon className="monet-check" name="check" />}
                </span>
              </M3eMenuItem>
            ))}
            <M3eDivider />
            {MONET_PRESETS.map((preset) => (
              <M3eMenuItem
                key={preset.id}
                id={`monet-option-${preset.id}`}
                onClick={() => onMonetChange(preset)}
              >
                <span className="monet-menu-row">
                  <span
                    className="monet-dot"
                    style={{ backgroundColor: preset.color }}
                    aria-hidden="true"
                  />
                  <span>{preset.label}</span>
                  {monet.id === preset.id && <M3eIcon className="monet-check" name="check" />}
                </span>
              </M3eMenuItem>
            ))}
          </M3eMenu>

          <div className="mobile-menu-wrap">
            <M3eIconButton
              id="mobile-nav-toggle"
              variant="standard"
              size="small"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
            >
              <M3eIcon name={mobileOpen ? "close" : "menu"} />
            </M3eIconButton>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer" role="region" aria-label="Mobile navigation">
          <div className="mobile-drawer__links">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.route}
                href={item.href}
                className={`mobile-drawer__link ${
                  route === item.route ? "mobile-drawer__link--active" : ""
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.route);
                  setMobileOpen(false);
                }}
              >
                {item.label}
              </a>
            ))}
            <a
              href="#/root"
              className={`mobile-drawer__link ${
                route === "root" ? "mobile-drawer__link--active" : ""
              }`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate("root");
                setMobileOpen(false);
              }}
            >
              Rooting Guide
            </a>
            <a
              href="#/about"
              className={`mobile-drawer__link ${
                route === "about" ? "mobile-drawer__link--active" : ""
              }`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate("about");
                setMobileOpen(false);
              }}
            >
              About &amp; Credits
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
