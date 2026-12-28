<p align="center">
  <img src="public/banner-noesis.webp" alt="AxionOS v2.9 NOESIS for POCO F7 Ultra (miro)" width="760" />
</p>

# AxionOS v2.9 NOESIS Wiki (`miro`)

Static documentation site, 3D device showcase, and browser WebUSB installer for unofficial **AxionOS v2.9 NOESIS** (`lineage-23.2` / Android 16 QPR2) builds on the **Xiaomi POCO F7 Ultra / Redmi K80 Pro (`miro`, SM8750)**.

- **Live site:** https://advancefeescam.github.io/miro-axion-wiki/
- **WebUSB Installer:** https://advancefeescam.github.io/miro-axion-wiki/#/install

## What is on the site

- **Install (`#/install`)**: Choose between Vanilla + Google Apps, Privacy, or Vanilla (no GApps). Includes both a browser WebUSB installer (streams `*-fastboot.zip` locally in 128 MiB chunks without uploading files) and manual CLI steps. Vanilla ships stock proprietary MiuiCamera, so it is not a fully FOSS build.
- **3D Showcase & Specs (`#/`)**: Three.js POCO F7 Ultra viewer with real screenshots from `miro`, Obsidian Black and POCO Yellow finishes, and a full hardware spec table.
- **Guides (`#/guides`, `#/root`)**: Backup and migration (unrooted + NeoBackup), rooting with KernelSU-Next or Magisk (with a browser WebUSB `init_boot.img` flasher), Google Markup (zero-permission repack), update channel notes, HyperOS 3 rollback, and logcat capture.
- **Downloads & Current Version (`#/downloads`)**: Release downloads with SHA-256 digests, hardware test table, changelog, and an interactive preview of the AxionOS System updates and About phone screens.
- **Local Search (`Ctrl+K` / `/`)**: Client-side search across all pages, guides, downloads, hardware entries, and FAQs.

## Stack & local build

Built with React 19, TypeScript, `@m3e/web`, Three.js, `android-fastboot`, `@zip.js/zip.js`, and Vite 8. Deployed to GitHub Pages with a strict `default-src 'self'` CSP and self-hosted fonts/icons.

```bash
npm install
npm run dev      # local dev server
npm run build    # production build -> dist/
```

## Links

- **ROM Upstream:** https://github.com/AxionAOSP/android
- **Kernel Source (GPL):** https://github.com/Advancefeescam/android_kernel_poco_f7_ultra/tree/bsp-miro-v-oss
- **Credits:** AxionOS team, LineageOS, GrapheneOS, MindTheGapps, and Quad9.

## License

Copyright (c) 2026 Advancefeescam. **All rights reserved.** See [`LICENSE`](LICENSE) and [`NOTICE.md`](NOTICE.md).
