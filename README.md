<p align="center">
  <img src="public/banner-noesis.webp" alt="AxionOS v2.9 NOESIS for POCO F7 Ultra (miro)" width="760" />
</p>

# AxionOS v2.9 NOESIS Wiki & WebUSB Installer (`miro`)

Documentation, interactive 3D hardware showcase, and browser-based WebUSB ROM installer for unofficial **AxionOS v2.9 NOESIS** (`lineage-23.2` / Android 16 QPR2) builds on the **Xiaomi POCO F7 Ultra / Redmi K80 Pro (`miro`, SM8750)**.

**Live site:** https://advancefeescam.github.io/miro-axion-wiki/  
**Browser WebUSB Installer:** https://advancefeescam.github.io/miro-axion-wiki/#/install

---

## Features

- **Browser WebUSB ROM Installer (`#/install`)**:
  - Dedicated 3-profile setup chooser (**Vanilla + Google Apps**, **Privacy**, **Vanilla (no GApps)**) with both a step-based **Web Installer** and a **Manual CLI** guide.
  - Streams multi-gigabyte raw partition images (including the 3.4 GB `odm.img`) directly from a local `*-fastboot.zip` via `@zip.js/zip.js` `WritableStream` into 128 MiB Android Sparse slices over `android-fastboot` without ever buffering the full image in browser RAM.
  - Verifies `product === miro` and `unlocked === yes` before writing, patches `vbmeta` / `vbmeta_system` AVB flags, handles the `bootloader` -> `fastbootd` transition, and persists per-partition checkpoints in `localStorage` for safe resume after interruptions.
  - Zero server uploads, zero external tracking, and clear fallback guidance for non-Chromium browsers.
  - The Vanilla flavor includes stock proprietary MiuiCamera; it is not a fully FOSS build. The built-in updater integration is present, but OTA feeds are currently empty, so updates must be installed manually until a signed OTA entry is published.
- **Interactive 3D POCO F7 Ultra Showcase (`#/`)**:
  - Scroll-choreographed Three.js device viewer displaying real screenshots captured directly from the live AxionOS v2.9 build on `miro`, with Obsidian Black and POCO Yellow finish swatches and `prefers-reduced-motion` support.
  - Complete hardware specifications table alongside verified ROM build details.
- **Guides, Backup & Rooting (`#/guides`, `#/root`)**:
  - Dedicated Backup & Migration guide covering both stock HyperOS / unrooted setups (MTP, LocalSend, SMS Import/Export, `.vcf`, 2FA vaults, Seedvault) and rooted custom-ROM migrations with **NeoBackup** + optional **RSAF/rclone**.
  - Interactive 5-step Rooting Guide for **KernelSU-Next (GKI LKM)** and **Magisk** with a built-in WebUSB `init_boot.img` flasher.
  - Guides for dual-channel OTA survival, rolling back to HyperOS 3, and troubleshooting / logcat capture.
- **Instant Local Search (`Ctrl+K` / `/`) & Current Version Clone (`#/downloads`)**:
  - 100% client-side search modal indexing all pages, guides, downloads, hardware rows, and FAQs.
  - Interactive AxionOS Android 16 **System updates** and **About phone** screen clone on the Downloads page alongside signed release files, SHA-256 checksums, hardware test status, and WSL 2 build instructions.
- **Strict Static Security**:
  - Enforced Content Security Policy (`default-src 'self'`), self-hosted Geist & JetBrains Mono fonts, locally bundled SVG brand marks and `@m3e/icons`, and `no-referrer` links.

---

## Tech Stack

- **UI & Design System:** React 19, TypeScript, Material 3 Expressive (`@m3e/react`, `@m3e/web`, `@m3e/icons`)
- **3D Viewer:** Three.js (`three`)
- **WebUSB Flashing:** `android-fastboot`, `@zip.js/zip.js` (single-threaded, CSP-safe), `canvas-confetti` (`useWorker: false`)
- **Build & Hosting:** Vite 8 + GitHub Actions -> GitHub Pages

---

## Local Development

```bash
npm install
npm run dev
```

Build and preview the production bundle:

```bash
npm run build
npm run preview
```

---

## Project Structure

```text
src/
  assets/
    icons/          # Locally bundled brand SVGs (Chrome, Edge, Helium, Chromium, GitHub, Android)
    screens/        # Real AxionOS v2.9 screenshots from miro (WebP)
  components/
    Poco3DViewer.tsx
    WebInstaller.tsx
    TopNav.tsx
    ...
  data/
    release.ts      # Release metadata, download links, SHA-256 digests, hardware matrix & specs
  pages/
    OverviewPage.tsx
    InstallPage.tsx
    ModulesPage.tsx
    DownloadsPage.tsx
    BuildPage.tsx
    AboutPage.tsx
  utils/
    webFastboot.ts  # Streaming ZIP -> sparse -> WebUSB Fastboot engine + localStorage checkpoints
```

---

## Related Links

- **ROM Upstream:** https://github.com/AxionAOSP/android
- **Kernel Source (GPL):** https://github.com/Advancefeescam/android_kernel_poco_f7_ultra/tree/bsp-miro-v-oss
- **Credits:** AxionOS team, LineageOS, GrapheneOS, sulthonuladib, MindTheGapps, and Quad9.
