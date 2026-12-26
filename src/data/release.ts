import type { ThemeVariant } from "@m3e/web/theme";

export type AppearanceMode = "dark" | "light" | "oled";

export type StatusLevel = "Verified" | "Known note" | "Optional";

export interface MonetPreset {
  id: string;
  label: string;
  color: string;
  variant: ThemeVariant;
}

export interface DownloadArtifact {
  id: string;
  flavor: "privacy" | "vanilla" | "images";
  label: string;
  summary: string;
  filename: string;
  size: string;
  sha256: string;
  url: string | null;
  otaChannelUrl?: string;
}

export interface PrivacyToggleSpec {
  flag:
    | "PRIVACY_VANADIUM_WEBVIEW"
    | "PRIVACY_SUPL_PROXY"
    | "PRIVACY_DEGOOGLE_ENDPOINTS"
    | "PRIVACY_DISABLE_TELEMETRY";
  title: string;
  summary: string;
  details: string;
  packages: string[];
}

export interface HardwareStatusItem {
  subsystem: string;
  status: StatusLevel;
  implementation: string;
  notes: string;
}

export interface FaqItem {
  id: string;
  question: string;
  paragraphs: string[];
  code?: {
    label: string;
    content: string;
  };
}

export interface ChangelogEntry {
  version: string;
  date: string;
  summary: string;
  items: string[];
}

export interface SpecRow {
  label: string;
  value: string;
}

export interface SpecCategory {
  title: string;
  rows: SpecRow[];
}

export interface ReleaseConfig {
  rom: {
    name: string;
    shortName: string;
    codename: string;
    version: string;
    androidVersion: string;
    branch: string;
    buildType: string;
    signing: string;
    maintainer: string;
    securityPatch: string;
    releaseDate: string;
    otaHost: string;
    otaVanillaUrl: string;
    otaPrivacyUrl: string;
  };
  device: {
    name: string;
    fullName: string;
    relatedModel: string;
    codename: string;
    soc: string;
    platform: string;
    architecture: string;
    partitionScheme: string;
    firmwareBaseline: string;
    firmwareFullId: string;
    kernel: string;
    display: string;
    battery: string;
    selinux: string;
    specCategories: SpecCategory[];
    romSpecs: SpecRow[];
  };
  gapps: {
    recommendedPackage: string;
    filenamePattern: string;
    wikiUrl: string;
    alternatives: Array<{
      name: string;
      role: string;
      url: string;
    }>;
  };
  downloads: DownloadArtifact[];
  repositories: {
    wikiRepoName: string;
    wikiRepoUrl: string;
    coreRepoName: string;
    privacyRepoName: string;
    miuiCameraRepoName: string;
    axionUpstreamUrl: string;
  };
  privacyToggles: PrivacyToggleSpec[];
  cameraComparison: Array<{
    aspect: string;
    miuiCamera: string;
    aperture: string;
  }>;
  hardwareMatrix: HardwareStatusItem[];
  knownQuirks: Array<{
    title: string;
    detail: string;
  }>;
  changelog: ChangelogEntry[];
  faq: FaqItem[];
  credits: Array<{
    name: string;
    role: string;
    url?: string;
  }>;
}

export const MONET_PRESETS: MonetPreset[] = [
  { id: "axion-champagne", label: "Axion Champagne", color: "#E8B08B", variant: "tonal-spot" },
  { id: "poco-yellow", label: "POCO Yellow", color: "#D4A115", variant: "tonal-spot" },
  { id: "glacier-teal", label: "Glacier Teal", color: "#2A9D8F", variant: "tonal-spot" },
  { id: "slate-blue", label: "Slate Blue", color: "#5C85B8", variant: "tonal-spot" },
  { id: "monochrome", label: "Monochrome", color: "#8C8782", variant: "monochrome" },
];

export const RELEASE_CONFIG: ReleaseConfig = {
  rom: {
    name: "AxionOS v2.9 NOESIS",
    shortName: "AxionOS v2.9",
    codename: "NOESIS",
    version: "2.9 NOESIS (Android 16 QPR2)",
    androidVersion: "Android 16 QPR2 (lineage-23.2)",
    branch: "lineage-23.2",
    buildType: "Unofficial, user build, Vanilla (no GApps)",
    signing: "Private release-keys",
    maintainer: "Advancefeescam",
    securityPatch: "2026-12-01 (BP4A.251205.006)",
    releaseDate: "2026-12-25",
    otaHost: "Built-in Updater integration; OTA feeds are currently empty",
    otaVanillaUrl: "Not active yet — install updates manually until a signed Vanilla OTA is published.",
    otaPrivacyUrl: "Not active yet — install updates manually until a signed Privacy OTA is published.",
  },
  device: {
    name: "POCO F7 Ultra",
    fullName: "Xiaomi POCO F7 Ultra",
    relatedModel: "Redmi K80 Pro",
    codename: "miro",
    soc: "Qualcomm Snapdragon 8 Elite (3 nm)",
    platform: "SM8750 (sun)",
    architecture: "arm64-v8a",
    partitionScheme: "Virtual A/B with dedicated recovery partition",
    firmwareBaseline: "HyperOS 3 (OS3.0.302.0)",
    firmwareFullId: "OS3.0.302.0.WOMIDXM",
    kernel: "Linux 6.6.118 GKI",
    display: '6.67" 1440 x 3200 AMOLED, 120 Hz',
    battery: "5300 mAh, 120W wired, 50W wireless",
    selinux: "Enforcing",
    specCategories: [
      {
        title: "Body & Display",
        rows: [
          { label: "Dimensions", value: "160.3 × 75.0 × 8.4 mm" },
          { label: "Weight", value: "212 g" },
          { label: "Build", value: "POCO Shield Glass front, glass back, aluminum frame" },
          { label: "Ingress protection", value: "IP68 dust and water resistant (up to 2.5 m for 30 min)" },
          { label: "Panel", value: '6.67" AMOLED, 1440 × 3200 (~526 ppi), 120 Hz, 68B colors' },
          { label: "HDR & brightness", value: "Dolby Vision, HDR10+, 1800 nits (HBM), 3200 nits (peak)" },
        ],
      },
      {
        title: "Platform & Memory",
        rows: [
          { label: "Chipset", value: "Qualcomm Snapdragon 8 Elite (3 nm)" },
          {
            label: "CPU",
            value: "Octa-core (2× 4.32 GHz Oryon V2 Phoenix L + 6× 3.53 GHz Oryon V2 Phoenix M)",
          },
          { label: "GPU", value: "Adreno 830 (paired with VisionBoost D7 display chip)" },
          { label: "Configurations", value: "12 GB / 256 GB or 16 GB / 512 GB" },
          { label: "Memory & storage", value: "LPDDR5X RAM, UFS 4.1 storage (no microSD slot)" },
        ],
      },
      {
        title: "Cameras",
        rows: [
          { label: "Main (wide)", value: "50 MP, f/1.6, 24 mm, multi-directional PDAF, OIS" },
          {
            label: "Telephoto",
            value: "50 MP, f/2.0, 60 mm, 2.5× optical zoom, floating focus, OIS",
          },
          { label: "Ultrawide", value: "32 MP, f/2.2, 15 mm, 120° field of view" },
          { label: "Front camera", value: "32 MP, f/2.0, 24 mm" },
          { label: "Video recording", value: "Rear: 8K@24fps, 4K@24/30/60fps · Front: 1080p@30/60fps" },
        ],
      },
      {
        title: "Battery & Connectivity",
        rows: [
          { label: "Battery", value: "5300 mAh Li-Po (non-removable)" },
          { label: "Charging", value: "120W wired HyperCharge, 50W wireless HyperCharge" },
          { label: "Cellular & SIM", value: "5G / LTE / HSPA / GSM · Dual Nano-SIM" },
          { label: "Wi-Fi", value: "Wi-Fi 7 (802.11 a/b/g/n/ac/6e/7), dual-band, Wi-Fi Direct" },
          { label: "Bluetooth", value: "Bluetooth 6.0 (A2DP, LE, aptX HD, aptX Adaptive, aptX Lossless, LHDC 5)" },
          { label: "Positioning", value: "GPS, GLONASS, BDS, GALILEO, NavIC" },
          { label: "Ports & radio", value: "NFC, IR blaster, USB Type-C 2.0 (OTG)" },
          { label: "Audio & biometrics", value: "Stereo speakers (Hi-Res Audio, Dolby Atmos) · Ultrasonic under-display fingerprint" },
        ],
      },
    ],
    romSpecs: [
      { label: "ROM", value: "AxionOS v2.9 NOESIS (Unofficial)" },
      { label: "Android base", value: "Android 16 QPR2 (lineage-23.2)" },
      { label: "Device / model", value: "POCO F7 Ultra / Redmi K80 Pro (miro)" },
      { label: "Required firmware", value: "HyperOS 3 (OS3.0.302.0)" },
      { label: "Kernel", value: "Linux 6.6.118 GKI" },
      { label: "Build type", value: "User build, Vanilla (no GApps), private release-keys" },
      { label: "SELinux", value: "Enforcing" },
      { label: "Camera apps", value: "Stock MiuiCamera + LineageOS Aperture (Camera2)" },
      { label: "Updates", value: "Manual ZIP updates; built-in OTA feeds are not yet populated" },
      { label: "Maintainer", value: "Advancefeescam" },
    ],
  },
  gapps: {
    recommendedPackage: "MindTheGapps-16.0.0-arm64",
    filenamePattern: "MindTheGapps-16.0.0-arm64-*.zip",
    wikiUrl: "https://wiki.lineageos.org/gapps/",
    alternatives: [
      {
        name: "F-Droid",
        role: "Free and open-source Android app repository",
        url: "https://f-droid.org/",
      },
      {
        name: "Obtainium",
        role: "Installs and updates APKs directly from developer release pages",
        url: "https://github.com/ImranR98/Obtainium",
      },
      {
        name: "Aurora Store",
        role: "Anonymous Google Play client for downloading Play Store apps",
        url: "https://auroraoss.com/",
      },
      {
        name: "microG",
        role: "Open-source replacement for Google Play Services APIs",
        url: "https://microg.org/",
      },
    ],
  },
  downloads: [
    {
      id: "axion-privacy-fastboot",
      flavor: "privacy",
      label: "AxionOS v2.9 NOESIS (Privacy + MiuiCamera · Fastboot Package)",
      summary:
        "Complete WebUSB / fastboot package containing android-info.txt, boot and recovery images, super_empty.img, and all dynamic partitions. Use directly with the Web Installer.",
      filename: "axion-2.9-NOESIS-20261225-UNOFFICIAL-PRIVACY-miro-fastboot.zip",
      size: "4.31 GB",
      sha256: "7721f29a8fac2cf480b9716b685f5f2ed5af14091d4c694e748f29a131291107",
      url: "https://drive.google.com/uc?export=download&id=1bOntqdmnaiOPUhC1QX0H9GDJBifvCnBG",
    },
    {
      id: "axion-vanilla-fastboot",
      flavor: "vanilla",
      label: "AxionOS v2.9 NOESIS (Vanilla + MiuiCamera · Fastboot Package)",
      summary:
        "Complete WebUSB / fastboot package with standard AOSP WebView and network defaults. Use directly with the Web Installer (MindTheGapps can be sideloaded right after).",
      filename: "axion-2.9-NOESIS-20261225-UNOFFICIAL-VANILLA-miro-fastboot.zip",
      size: "4.36 GB",
      sha256: "09b6c1706296dccc97788b66e19bcdec3c569a5a58ed8bf6d4f9a3e6d6ff9011",
      url: "https://drive.google.com/uc?export=download&id=10Y5lKIK9YJRxXHG7XQ1_FJzuycm1HXTH",
    },
    {
      id: "axion-privacy",
      flavor: "privacy",
      label: "AxionOS v2.9 NOESIS (Privacy + MiuiCamera · Recovery OTA ZIP)",
      summary:
        "Recovery sideload / OTA archive with stock MiuiCamera, Vanadium WebView, GrapheneOS SUPL proxy, Quad9 DNS, and non-Google captive portal and NTP defaults.",
      filename: "axion-2.9-NOESIS-20261225-UNOFFICIAL-PRIVACY-miro.zip",
      size: "3.63 GB",
      sha256: "0f1ef1bb4163bc90cea73d0f33c7715b9488b21e003953be88863d2aadb05abf",
      url: "https://drive.google.com/uc?export=download&id=1B_BInBv2yESYgja3Izr-IICxWoMNqjK_",
    },
    {
      id: "axion-vanilla",
      flavor: "vanilla",
      label: "AxionOS v2.9 NOESIS (Vanilla + MiuiCamera · Recovery OTA ZIP)",
      summary:
        "Recovery sideload / OTA archive with stock MiuiCamera and standard AOSP network and WebView defaults. Ideal base for sideloading MindTheGapps.",
      filename: "axion-2.9-NOESIS-20261225-UNOFFICIAL-VANILLA-miro.zip",
      size: "3.66 GB",
      sha256: "e69761b68b4435f9d5c5752d2ea079998319907b72a15cff0831850da5b1d2e5",
      url: "https://drive.google.com/uc?export=download&id=1wFgL3BDu5apCyge0iEJXuKPbWyCHGlf4",
    },
    {
      id: "boot-images",
      flavor: "images",
      label: "Fastboot Boot & Recovery Images (Manual CLI)",
      summary:
        "Standalone boot.img, init_boot.img, vendor_boot.img, dtbo.img, vbmeta.img, vbmeta_system.img, and recovery.img for manual CLI installation (Privacy and Vanilla folders).",
      filename: "boot.img, init_boot.img, vendor_boot.img, dtbo.img, vbmeta*.img, recovery.img",
      size: "317 MB per flavor",
      sha256: "Included in SHA256SUMS.txt",
      url: "https://drive.google.com/drive/folders/17kcV1y_x4wxtAmSvRvf-bQL8eUaQrd65",
    },
  ],
  repositories: {
    wikiRepoName: "Advancefeescam/miro-axion-wiki",
    wikiRepoUrl: "https://github.com/Advancefeescam/miro-axion-wiki",
    coreRepoName: "Advancefeescam/miro-axion-16",
    privacyRepoName: "Advancefeescam/android-vendor-privacy",
    miuiCameraRepoName: "Advancefeescam/miro-vendor-xiaomi-miuicamera",
    axionUpstreamUrl: "https://www.axionos.org/",
  },
  privacyToggles: [
    {
      flag: "PRIVACY_VANADIUM_WEBVIEW",
      title: "Vanadium WebView",
      summary:
        "Replaces stock AOSP WebView with standalone GrapheneOS Vanadium WebView (app.vanadium.webview) and VanadiumConfig.",
      details:
        "Pins config_webview_packages.xml to GrapheneOS's X.509 signing certificate via PrivacyWebViewOverlay. Keep this disabled if you intend to bundle MindTheGapps.",
      packages: ["VanadiumWebView", "VanadiumConfig", "PrivacyWebViewOverlay"],
    },
    {
      flag: "PRIVACY_SUPL_PROXY",
      title: "A-GPS SUPL proxy & GNSS config",
      summary:
        "Installs /vendor/etc/gps_debug.conf to route A-GPS SUPL through supl.grapheneos.org:7275 and keeps NFW_PROXY_APPS empty.",
      details:
        "Pairs with the cleaned /vendor/etc/gps.conf using pool.ntp.org with legacy MIUI NFW entries removed.",
      packages: ["gps_debug.conf"],
    },
    {
      flag: "PRIVACY_DEGOOGLE_ENDPOINTS",
      title: "Non-Google AOSP network defaults",
      summary:
        "Moves captive portal checks, NTP servers, and fallback DNS off Google servers.",
      details:
        "Uses connectivitycheck.grapheneos.network for captive portal checks, time.grapheneos.org and pool.ntp.org for NTP, and Quad9 (9.9.9.9) as fallback DNS.",
      packages: [
        "PrivacyFrameworkOverlay",
        "PrivacyNetworkStackOverlay",
        "PrivacyNetworkStackExtOverlay",
      ],
    },
    {
      flag: "PRIVACY_DISABLE_TELEMETRY",
      title: "ROM telemetry override",
      summary:
        "Disables optional ROM analytics via sysconfig/lineage-component-overrides-privacy.xml.",
      details:
        "Leaves hardware daemons untouched while stopping background ROM statistics uploads.",
      packages: ["lineage-component-overrides-privacy.xml"],
    },
  ],
  cameraComparison: [
    {
      aspect: "Role in build",
      miuiCamera: "Primary Xiaomi MIVI v4.0 camera app",
      aperture: "Preinstalled open-source Camera2 app for basic capture and QR scanning",
    },
    {
      aspect: "Video & modes",
      miuiCamera: "4K60, 8K24, Pro, Portrait, Panorama, Long Exposure, triple rear lenses and 32 MP front",
      aperture: "Photo, video, QR scanning, and third-party Camera2/CameraX compatibility",
    },
    {
      aspect: "NPU & stability",
      miuiCamera: "Stock OS3.0.302.0 camera libs, 17 QNN libs, and all 68 SM8750 v79 BitML models",
      aperture: "Local halSessionParams clientName fix and jpegr enabled so switching between apps does not crash camera.provider",
    },
    {
      aspect: "Packaging",
      miuiCamera: "Adaptive icon via MiuiCameraOverlay RRO, Chinese IMiSysImpl toast suppressed, 6 telemetry components disabled",
      aperture: "Open-source LineageOS codebase",
    },
  ],
  hardwareMatrix: [
    {
      subsystem: "Boot, SELinux & Lockscreen",
      status: "Verified",
      implementation: "Linux 6.6.118 GKI, vendor_dlkm depmod pipeline, private release-keys, SELinux Enforcing.",
      notes: "Cold boot, PIN setup, and lockscreen verified on device.",
    },
    {
      subsystem: "Ultrasonic Fingerprint",
      status: "Verified",
      implementation: "Goodix Ultrasonic HAL (fingerprint.goodix_us.default.so), mi_fp.ko, calibrated sensor position.",
      notes: "Enrollment and unlock tested on physical POCO F7 Ultra.",
    },
    {
      subsystem: "Stock MiuiCamera",
      status: "Verified",
      implementation: "Stock OS3.0.302.0 camera libs, 17 QNN libs, 68 BitML NPU models, MiuiCameraOverlay RRO.",
      notes: "4K60, 8K24, Pro, Portrait, Panorama, Long Exposure, front camera, and flash verified.",
    },
    {
      subsystem: "Camera2 / CameraX (Aperture & 3rd-party apps)",
      status: "Verified",
      implementation: "Local halSessionParams clientName injection and persist.vendor.camera.sdk.third.jpegr.enable=1.",
      notes: "Aperture and third-party camera apps switch cleanly with MiuiCamera without provider crashes.",
    },
    {
      subsystem: "Display, 120 Hz & HBM",
      status: "Verified",
      implementation: "QTI Composer3, stock miro brightness curves, HBM enabled, FrameMaster ODM libraries.",
      notes: "120 Hz refresh rate, auto-brightness, and cutout alignment verified.",
    },
    {
      subsystem: "Audio & Vibration",
      status: "Verified",
      implementation: "AudioReach with V6 shim, calibrated ODM volume curve, QTI AIDL Vibrator.",
      notes: "Stereo speakers, hardware volume keys, Bluetooth audio, and haptics verified.",
    },
    {
      subsystem: "Charging Control & Battery Health",
      status: "Verified",
      implementation: "Lineage IChargingControl wired to xm_power; BatteryMonitor SOH fallback in healthd.",
      notes: "USB-PD charging, charge limit stop, and Device Diagnostics State of Health / cycle count verified.",
    },
    {
      subsystem: "Wi-Fi 7, Bluetooth & NFC",
      status: "Verified",
      implementation: "qca_cld3_peach_v2.ko, Bluetooth AIDL audio, NXP NFC HAL with ODM RF config symlink.",
      notes: "Wi-Fi WPA3-SAE, Bluetooth headphones, and NFC tag detection verified.",
    },
    {
      subsystem: "Telephony, 5G/LTE & Sensors",
      status: "Verified",
      implementation: "QtiTelephony, cleaned global NTP gps.conf, proximity and multi-HAL sensors.",
      notes: "Voice calls, SMS, mobile data, and hardware sensors verified.",
    },
    {
      subsystem: "Axion Extras (Kernel Manager & AxDiagnostics)",
      status: "Verified",
      implementation: "SM8750 ax_kernel_manager.xml and ThermalInfo filter for non-temperature Qualcomm zones.",
      notes: "Kernel Manager works and AxDiagnostics filters out bogus current/voltage thermal zones.",
    },
    {
      subsystem: "Built-in Dual-Channel OTA",
      status: "Verified",
      implementation: "Separate UpdaterOverlayMiro (Vanilla) and UpdaterOverlayMiroPrivacy (Privacy) overlays.",
      notes: "Updates arrive in Settings > System > Updater on isolated channels so flavors never mix.",
    },
    {
      subsystem: "Axion Recovery Navigation",
      status: "Known note",
      implementation: "Touch drivers are intentionally omitted from recovery to keep the image compact.",
      notes: "Use the Volume and Power buttons in recovery. Touch works normally once Android boots.",
    },
    {
      subsystem: "Privacy Overlay (vendor/privacy)",
      status: "Optional",
      implementation: "Vanadium WebView, GrapheneOS SUPL, captive portal, NTP, Quad9 DNS, and telemetry overrides.",
      notes: "Included in the Privacy build; omitted in the Vanilla build for MindTheGapps compatibility.",
    },
  ],
  knownQuirks: [
    {
      title: "Recovery uses physical buttons",
      detail:
        "Axion Recovery omits touchscreen modules to keep the recovery image small. Navigate recovery menus using Volume Up, Volume Down, and Power. Touch works normally in Android.",
    },
    {
      title: "Battery manufacturing date and serial show Unknown",
      detail:
        "Under System > Device Diagnostics > Component Health > Battery, State of Health (%) and cycle count display accurately. Manufacturing date, first usage, and serial remain Unknown because Xiaomi's fuel gauge driver does not expose them via standard Linux sysfs.",
    },
    {
      title: "AxDiagnostics memory warning threshold",
      detail:
        "AxDiagnostics flags any process above ~488 MB RSS as a 'Memory hog'. On a 12 GB or 16 GB Snapdragon 8 Elite phone running Android 16, system_server (~490 MB) and camera.provider (~500 MB) are normal.",
    },
  ],
  changelog: [
    {
      version: "AxionOS v2.9 NOESIS (Initial User Releases)",
      date: "2026-12-25",
      summary:
        "Initial Android 16 QPR2 (lineage-23.2) user builds for POCO F7 Ultra (miro) in Vanilla and Privacy flavors.",
      items: [
        "Aligned camera stack with stock HyperOS 3 (OS3.0.302.0.WOMIDXM), including 17 QNN libs, 14 qsn*.bin files, and all 68 SM8750 Hexagon v79 BitML NPU models.",
        "Fixed Camera2/Aperture session handling (local halSessionParams clientName copy + persist.vendor.camera.sdk.third.jpegr.enable=1) to prevent camera.provider crashes when switching apps.",
        "Added MiuiCameraOverlay RRO with an adaptive icon (including monochrome themed layer) and suppressed the Chinese IMiSysImpl toast.",
        "Verified ultrasonic fingerprint enrollment and unlock, SELinux Enforcing, volume stepping, haptics, NFC, Wi-Fi, Bluetooth, calls, and SMS.",
        "Wired Charging Control to Xiaomi's xm_power interface and added BatteryMonitor SOH fallback for Device Diagnostics.",
        "Filtered non-temperature Qualcomm zones (ibat, vbat, bcl, socd, lite_tz) in AxDiagnostics ThermalInfo.",
        "Added separate Updater RRO overlays so Vanilla and Privacy stay on isolated OTA channels.",
      ],
    },
  ],
  faq: [
    {
      id: "ota-channels",
      question: "How do OTA updates work between Vanilla and Privacy?",
      paragraphs: [
        "Both flavors check for updates through Settings > System > Updater. Each build ships with its own Updater overlay and feed, so a Privacy install will never offer a Vanilla update or vice versa.",
      ],
    },
    {
      id: "gapps-how",
      question: "How do I install MindTheGapps and keep it after OTA updates?",
      paragraphs: [
        "Use the Vanilla + MiuiCamera build, not the Privacy build (which includes Vanadium WebView and non-Google network overlays).",
        "After sideloading the AxionOS ZIP in recovery, go to Advanced > Reboot to Recovery so the newly flashed slot becomes active. Then sideload MindTheGapps-16.0.0-arm64-*.zip, accept the signature warning, format data on first install, and reboot.",
        "MindTheGapps includes an addon.d survival script, so future OTA updates preserve your Google apps automatically.",
      ],
    },
    {
      id: "rollback",
      question: "How do I return to stock HyperOS 3?",
      paragraphs: [
        "POCO F7 Ultra uses Virtual A/B partitions with one shared encrypted /data partition. Switching slots will not restore an earlier ROM once data is formatted.",
        "To go back to stock HyperOS 3, reboot to fastboot (Volume Down + Power), unpack the official OS3.0.302.0 fastboot package for your region, and run flash_all.sh (Linux/macOS) or flash_all.bat (Windows). Do not run flash_all_lock unless you intentionally want to relock the bootloader on matching regional stock firmware.",
      ],
    },
    {
      id: "build-wsl2",
      question: "How do I build from source on Windows 11 with WSL 2?",
      paragraphs: [
        "The 60 patches across 12 repositories, local manifest, tree validator, and build script are maintained in Advancefeescam/miro-axion-16.",
        "Keep the entire source tree inside native Linux ext4 (~/) rather than /mnt/c/. Allocate at least 24 GB RAM and 32 GB swap in .wslconfig along with a 50 GB ccache.",
      ],
      code: {
        label: "Sync, patch, validate, and build",
        content: `mkdir -p ~/axion && cd ~/axion
repo init -u https://github.com/AxionAOSP/android.git -b lineage-23.2 --git-lfs
mkdir -p .repo/local_manifests
cp ~/miro-axion-16/manifest/miro.xml .repo/local_manifests/miro.xml
repo sync -c -j8 --force-sync --no-clone-bundle --no-tags

~/miro-axion-16/patches/apply-patches.sh ~/axion
python3 ~/miro-axion-16/tools/validate-miro-tree.py --root ~/axion --manifest ~/miro-axion-16/manifest/miro.xml

# Privacy + MiuiCamera user build:
~/miro-axion-16/tools/build-axion-vanilla.sh ~/axion --variant user --jobs 16 --with-privacy --with-miuicamera

# Vanilla + MiuiCamera user build:
~/miro-axion-16/tools/build-axion-vanilla.sh ~/axion --variant user --jobs 16 --with-miuicamera`,
      },
    },
    {
      id: "logs",
      question: "How do I capture logs for a bug report?",
      paragraphs: [
        "If an app crashes or a hardware feature fails, capture logcat and dmesg over ADB before rebooting.",
      ],
      code: {
        label: "Capture logcat & dmesg",
        content: `adb logcat -d -b all > miro_logcat.txt
adb shell dmesg > miro_dmesg.txt`,
      },
    },
  ],
  credits: [
    {
      name: "AxionOS",
      role: "AxionOS v2.9 NOESIS (lineage-23.2 / Android 16 QPR2) ROM base",
      url: "https://www.axionos.org/",
    },
    {
      name: "LineageOS",
      role: "lineage-23.2 SM8750 QTI/CAF HALs, Aperture, Updater, hardware/xiaomi, and sepolicy_vndr",
      url: "https://lineageos.org/",
    },
    {
      name: "GrapheneOS",
      role: "Vanadium WebView, SUPL proxy (supl.grapheneos.org), and connectivity check endpoints",
      url: "https://grapheneos.org/",
    },
    {
      name: "sulthonuladib",
      role: "Initial miro / sm8750-common device, kernel, and OS3.0.302.0 vendor bring-up trees",
      url: "https://github.com/sulthonuladib",
    },
    {
      name: "MindTheGapps",
      role: "Recommended minimal Android 16 ARM64 GApps package for the Vanilla flavor",
      url: "https://wiki.lineageos.org/gapps/",
    },
    {
      name: "Quad9",
      role: "Fallback DNS resolver (9.9.9.9) used in the Privacy flavor",
      url: "https://www.quad9.net/",
    },
  ],
};
