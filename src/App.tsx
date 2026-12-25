import { useCallback, useEffect, useState } from "react";
import type { M3eThemeElement } from "@m3e/web/theme";
import {
  MONET_PRESETS,
  RELEASE_CONFIG,
  type AppearanceMode,
  type MonetPreset,
} from "./data/release";
import { TopNav, type PageRoute } from "./components/TopNav";
import { BrandIcon } from "./components/BrandMarks";
import { WikiSearch } from "./components/WikiSearch";
import { OverviewPage } from "./pages/OverviewPage";
import { InstallPage, type InstallFlavor } from "./pages/InstallPage";
import { GuidesPage } from "./pages/GuidesPage";
import { RootPage } from "./pages/RootPage";
import { ModulesPage } from "./pages/ModulesPage";
import { DownloadsPage } from "./pages/DownloadsPage";
import { BuildPage } from "./pages/BuildPage";
import { AboutPage } from "./pages/AboutPage";

const STORAGE_MODE_KEY = "miro-axion29-appearance";
const STORAGE_MONET_KEY = "miro-axion29-monet";

const ROUTE_TITLES: Record<PageRoute, string> = {
  overview: "AxionOS v2.9 NOESIS for POCO F7 Ultra (miro)",
  install: "Install Guide | AxionOS v2.9 NOESIS (miro)",
  guides: "Guides & Backup | AxionOS v2.9 NOESIS (miro)",
  root: "Rooting Guide (KernelSU-Next & Magisk) | AxionOS v2.9 (miro)",
  modules: "Architecture & Privacy | AxionOS v2.9 (miro)",
  downloads: "Downloads & Status | AxionOS v2.9 (miro)",
  build: "Build from Source & FAQ | AxionOS v2.9 (miro)",
  about: "About & Credits | AxionOS v2.9 (miro)",
};

interface ParsedLocation {
  route: PageRoute;
  flavor: InstallFlavor | null;
  step: number;
  guideSlug: string | null;
}

function parseHashLocation(): ParsedLocation {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const [segment, sub, third] = raw.split("/");
  if (segment === "install") {
    if (sub === "privacy" || sub === "vanilla" || sub === "gapps") {
      const parsedStep = Number.parseInt(third ?? "1", 10);
      const step =
        Number.isFinite(parsedStep) && parsedStep >= 1 && parsedStep <= 7 ? parsedStep : 1;
      return { route: "install", flavor: sub, step, guideSlug: null };
    }
    return { route: "install", flavor: null, step: 1, guideSlug: null };
  }
  if (segment === "guides") {
    return { route: "guides", flavor: null, step: 1, guideSlug: sub || null };
  }
  if (segment === "build" || segment === "faq") {
    return { route: "build", flavor: null, step: 1, guideSlug: null };
  }
  if (segment === "modules" || segment === "downloads" || segment === "about" || segment === "root") {
    return { route: segment, flavor: null, step: 1, guideSlug: null };
  }
  return { route: "overview", flavor: null, step: 1, guideSlug: null };
}

function readInitialMode(): AppearanceMode {
  try {
    const saved = window.localStorage.getItem(STORAGE_MODE_KEY);
    if (saved === "light" || saved === "dark" || saved === "oled") {
      return saved;
    }
  } catch {
    // Ignore storage access issues
  }
  return "dark";
}

function readInitialMonet(): MonetPreset {
  try {
    const savedId = window.localStorage.getItem(STORAGE_MONET_KEY);
    const found = MONET_PRESETS.find((p) => p.id === savedId);
    if (found) return found;
  } catch {
    // Ignore storage access issues
  }
  return MONET_PRESETS[0];
}

export function App() {
  const [loc, setLoc] = useState<ParsedLocation>(parseHashLocation);
  const [mode, setMode] = useState<AppearanceMode>(readInitialMode);
  const [monet, setMonet] = useState<MonetPreset>(readInitialMonet);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onHashChange = () => setLoc(parseHashLocation());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
        return;
      }
      if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const target = event.target as HTMLElement | null;
        const tag = target?.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          target?.isContentEditable
        ) {
          return;
        }
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    document.title = ROUTE_TITLES[loc.route];
    const scrollTopNow = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };
    scrollTopNow();
    const raf = window.requestAnimationFrame(scrollTopNow);
    return () => window.cancelAnimationFrame(raf);
  }, [loc.route, loc.flavor, loc.guideSlug]);

  useEffect(() => {
    const themeEl = document.getElementById("app-theme") as M3eThemeElement | null;
    if (themeEl) {
      themeEl.scheme = mode === "light" ? "light" : "dark";
      themeEl.color = monet.color;
      themeEl.variant = monet.variant;
      themeEl.motion = "standard";
    }
    document.documentElement.dataset.themeMode = mode;
    try {
      window.localStorage.setItem(STORAGE_MODE_KEY, mode);
      window.localStorage.setItem(STORAGE_MONET_KEY, monet.id);
    } catch {
      // Ignore storage errors
    }
  }, [mode, monet]);

  const setHash = useCallback((hash: string) => {
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
  }, []);

  const navigate = useCallback(
    (route: PageRoute) => {
      const nextHash = route === "overview" ? "#/" : `#/${route}`;
      setHash(nextHash);
      setLoc({ route, flavor: null, step: 1, guideSlug: null });
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    },
    [setHash],
  );

  const openGuide = useCallback(
    (slug: string | null) => {
      const nextHash = slug ? `#/guides/${slug}` : "#/guides";
      setHash(nextHash);
      setLoc({ route: "guides", flavor: null, step: 1, guideSlug: slug });
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    },
    [setHash],
  );

  const selectFlavor = useCallback(
    (flavor: InstallFlavor) => {
      setHash(`#/install/${flavor}/1`);
      setLoc({ route: "install", flavor, step: 1, guideSlug: null });
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    },
    [setHash],
  );

  const resetFlavor = useCallback(() => {
    setHash("#/install");
    setLoc({ route: "install", flavor: null, step: 1, guideSlug: null });
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [setHash]);

  const handleInstallStep = useCallback(
    (step: number) => {
      const activeFlavor = loc.flavor ?? "privacy";
      setHash(`#/install/${activeFlavor}/${step}`);
      setLoc({ route: "install", flavor: activeFlavor, step, guideSlug: null });
    },
    [loc.flavor, setHash],
  );

  const { repositories, rom } = RELEASE_CONFIG;

  return (
    <div className="page-wrapper">
      <TopNav
        route={loc.route}
        onNavigate={navigate}
        onOpenSearch={() => setSearchOpen(true)}
        mode={mode}
        onModeChange={setMode}
        monet={monet}
        onMonetChange={setMonet}
      />

      <WikiSearch
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
        onOpenGuide={(slug) => openGuide(slug)}
      />

      <main id="main-content">
        {loc.route === "overview" ? (
          <OverviewPage onNavigate={navigate} />
        ) : (
          <div className="subpage-pad">
            {loc.route === "install" && (
              <InstallPage
                flavor={loc.flavor}
                step={loc.step}
                onSelectFlavor={selectFlavor}
                onResetFlavor={resetFlavor}
                onStepChange={handleInstallStep}
                onNavigate={navigate}
              />
            )}
            {loc.route === "guides" && (
              <GuidesPage
                slug={loc.guideSlug}
                onOpenGuide={openGuide}
                onNavigate={navigate}
                onOpenSearch={() => setSearchOpen(true)}
              />
            )}
            {loc.route === "root" && <RootPage onNavigate={navigate} />}
            {loc.route === "modules" && <ModulesPage onNavigate={navigate} />}
            {loc.route === "downloads" && (
              <DownloadsPage
                onNavigate={navigate}
                onOpenGuide={(slug) => openGuide(slug)}
              />
            )}
            {loc.route === "build" && <BuildPage onNavigate={navigate} />}
            {loc.route === "about" && <AboutPage onNavigate={navigate} />}
          </div>
        )}
      </main>

      <footer className="wiki-footer">
        <div className="container wiki-footer__bar">
          <span className="wiki-footer__brand">
            <BrandIcon name="android" size={16} />
            <span>
              {rom.name} for POCO F7 Ultra (<code>miro</code>) · Maintainer: {rom.maintainer}
            </span>
          </span>
          <nav className="wiki-footer__nav" aria-label="Footer links">
            <a
              href="#/about"
              id="footer-about-link"
              onClick={(e) => {
                e.preventDefault();
                navigate("about");
              }}
            >
              About &amp; Credits
            </a>
            <a href={repositories.axionUpstreamUrl} target="_blank" rel="noopener noreferrer">
              AxionOS
            </a>
            <a
              href={repositories.wikiRepoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="wiki-footer__icon-link"
            >
              <BrandIcon name="github" size={15} />
              <span>GitHub</span>
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

export default App;
