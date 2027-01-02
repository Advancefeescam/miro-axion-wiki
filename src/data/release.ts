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
  mirrorUrl?: string | null;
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
    nikgappsUrl: string;
    nikgappsReleasesUrl: string;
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
    releaseDate: "2027-01-02 (r2)",
    otaHost: "Dual-channel OTA live (glimp.sophty.com metadata + SourceForge mirrors)",
    otaVanillaUrl: "https://glimp.sophty.com/ota/axion/miro.json",
    otaPrivacyUrl: "https://glimp.sophty.com/ota/axion/miro-privacy.json",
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
      { label: "Updates", value: "Built-in dual-channel OTA via System updates (SourceForge mirrors)" },
      { label: "Maintainer", value: "Advancefeescam" },
    ],
  },
  gapps: {
    recommendedPackage: "MindTheGapps-16.0.0-arm64",
    filenamePattern: "MindTheGapps-16.0.0-arm64-*.zip",
    wikiUrl: "https://wiki.lineageos.org/gapps/",
    nikgappsUrl: "https://nikgapps.com/downloads",
    nikgappsReleasesUrl: "https://sourceforge.net/projects/nikgapps/files/Releases/Android-16/",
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
      filename: "axion-2.9-NOESIS-20270102-r2-UNOFFICIAL-PRIVACY-miro-fastboot.zip",
      size: "4.34 GB",
      sha256: "48e601c6464caa01ef444e65308aab690110d26d6392c182c82c578ec518c689",
      url: "https://sourceforge.net/projects/axion-miro/files/privacy/axion-2.9-NOESIS-20270102-r2-UNOFFICIAL-PRIVACY-miro-fastboot.zip/download",
      mirrorUrl: "https://drive.google.com/uc?export=download&id=1wXW2ekGNDm0iMZXZp_SlwY88GGqRcTfV",
    },
    {
      id: "axion-vanilla-fastboot",
      flavor: "vanilla",
      label: "AxionOS v2.9 NOESIS (Vanilla + MiuiCamera · Fastboot Package)",
      summary:
        "Complete WebUSB / fastboot package with standard AOSP WebView and network defaults. Use directly with the Web Installer (MindTheGapps or NikGapps can be sideloaded right after).",
      filename: "axion-2.9-NOESIS-20270102-r2-UNOFFICIAL-VANILLA-miro-fastboot.zip",
      size: "4.39 GB",
      sha256: "baf28001844930f6df165b818ad03dd01c22dcaa47c399b5272da6be3ca53e70",
      url: "https://sourceforge.net/projects/axion-miro/files/vanilla/axion-2.9-NOESIS-20270102-r2-UNOFFICIAL-VANILLA-miro-fastboot.zip/download",
      mirrorUrl: "https://drive.google.com/uc?export=download&id=1bu9xKQBptpkjODIzdhRhfX7OnEci9kfM",
    },
    {
      id: "axion-privacy",
      flavor: "privacy",
      label: "AxionOS v2.9 NOESIS (Privacy + MiuiCamera · Recovery OTA ZIP)",
      summary:
        "Recovery sideload / OTA archive with stock MiuiCamera, Dolby Atmos (M3E), PowerShare, 240 Hz HTPR, Vanadium WebView, GrapheneOS SUPL proxy, Quad9 DNS, and DSU Loader blocked.",
      filename: "axion-2.9-NOESIS-20270102-r2-UNOFFICIAL-PRIVACY-miro.zip",
      size: "3.65 GB",
      sha256: "f0d087285c6c149f0d36af42f96731b9fa06742366e3b69d6e998ca02898e7e5",
      url: "https://sourceforge.net/projects/axion-miro/files/privacy/axion-2.9-NOESIS-20270102-r2-UNOFFICIAL-PRIVACY-miro.zip/download",
      mirrorUrl: "https://drive.google.com/uc?export=download&id=1UfwEqm1Nda7BPMGwbsvL2-Mqjhymeo5j",
    },
    {
      id: "axion-vanilla",
      flavor: "vanilla",
      label: "AxionOS v2.9 NOESIS (Vanilla + MiuiCamera · Recovery OTA ZIP)",
      summary:
        "Recovery sideload / OTA archive with stock MiuiCamera, Dolby Atmos (M3E), PowerShare, 240 Hz HTPR, and standard AOSP network and WebView defaults. Ideal base for MindTheGapps or NikGapps.",
      filename: "axion-2.9-NOESIS-20270102-r2-UNOFFICIAL-VANILLA-miro.zip",
      size: "3.68 GB",
      sha256: "0618718e36221d0408eac4118865e05090c26971ff561638ae5f25896877cd39",
      url: "https://sourceforge.net/projects/axion-miro/files/vanilla/axion-2.9-NOESIS-20270102-r2-UNOFFICIAL-VANILLA-miro.zip/download",
      mirrorUrl: "https://drive.google.com/uc?export=download&id=1c5HcB4X1igqHWZATrarful9Yvq0WGld5",
    },
    {
      id: "boot-images",
      flavor: "images",
      label: "Fastboot Boot & Recovery Images (Manual CLI)",
      summary:
        "Standalone boot.img, init_boot.img, vendor_boot.img, dtbo.img, vbmeta.img, vbmeta_system.img, and recovery.img for manual CLI installation (Privacy and Vanilla folders).",
      filename: "boot.img, init_boot.img, vendor_boot.img, dtbo.img, vbmeta*.img, recovery.img",
      size: "317 MB per flavor",
      sha256: "Included in SHA256SUMS",
      url: "https://sourceforge.net/projects/axion-miro/files/",
      mirrorUrl: "https://drive.google.com/drive/folders/17kcV1y_x4wxtAmSvRvf-bQL8eUaQrd65",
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
      implementation: "Local halSessionParams clientName injection, jpegr enabled, and open AUX lens exposure (vendor.camera.aux.packagelist unset).",
      notes: "MiuiCamera, Aperture, GCam, and third-party camera apps can all access ultrawide and telephoto AUX lenses without provider crashes.",
    },
    {
      subsystem: "Display, 60 / 90 / 120 Hz, HBM & 240 Hz Touch",
      status: "Verified",
      implementation: "QTI Composer3, stock o11u 14-bit displayconfig & tapered HDR curve, native QDCM color profiles (Original Color PRO / Vivid / Saturated / sRGB / DCI-P3), OLED burn-in protection, native Min/Peak refresh rate (60/90/120 Hz), HBM, and native IHighTouchPollingRate AIDL HAL (FocalTech FT3683 / ITouchFeature).",
      notes: "Smooth 60 Hz idle / 120 Hz peak (plus optional 90 Hz), Adaptive Brightness learner, and native 240 Hz High Touch Polling Rate toggle in Display Settings.",
    },
    {
      subsystem: "Dolby Atmos (M3E), Audio & Vibration",
      status: "Verified",
      implementation: "AudioReach with V6 shim, stock DAX 3.12 blobs + modular AxionDolby (org.axion.dolby) M3E frontend (Dynamic/Movie/Music/Voice/Custom) with privacy-hardened on-demand AutoEQ, 25 media volume steps, QTI AIDL Vibrator, and 3-level Vibration & Haptics intensity sliders.",
      notes: "Stereo speakers, Dolby Atmos in Sound Settings & QS tile, hardware volume steps, Bluetooth audio, and per-category haptic intensity sliders.",
    },
    {
      subsystem: "Charging Control, PowerShare & Battery Health",
      status: "Verified",
      implementation: "Lineage IChargingControl wired to xm_power, Lineage IPowerShare AIDL HAL wired to /sys/class/qcom-battery/reverse_chg_mode, and BatteryMonitor SOH fallback in healthd.",
      notes: "120W/50W stock MCA charging, charge limit stop, Reverse Wireless PowerShare QS tile, and accurate Device Diagnostics State of Health / cycle count.",
    },
    {
      subsystem: "Wi-Fi 7, Bluetooth & NFC",
      status: "Verified",
      implementation: "qca_cld3_peach_v2.ko, Bluetooth AIDL audio, NXP NFC HAL with ODM RF config symlink.",
      notes: "Wi-Fi WPA3-SAE, Bluetooth headphones, and NFC tag detection verified.",
    },
    {
      subsystem: "Telephony, VoLTE/IMS, VoWiFi & Sensors",
      status: "Verified",
      implementation: "QtiTelephony, fixed CarrierConfig XML + vendor.qti.iwlan, cleaned global NTP gps.conf, proximity and multi-HAL sensors.",
      notes: "IMS/VoLTE registration, IWLAN, voice calls, SMS, 5G/LTE data, and hardware sensors verified.",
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
      version: "AxionOS v2.9 NOESIS (OTA Update r2)",
      date: "2027-01-02 (r2)",
      summary:
        "Fixes Ultra HDR / preview brightness dimming with stock o11u display calibration, adds native stock QDCM color profiles, enables OLED burn-in protection, switches Dolby to privacy-hardened AxionDolby (org.axion.dolby), and raises media volume to 25 steps.",
      items: [
        "Aligned display_id_*.xml with stock o11u 129-point panel calibration knee points (2-3200 nits), raised transitionPoint (~600 nits), added a tapered sdrHdrRatioMap, and set minimumHdrPercentOfScreen=0.2 to fix Ultra HDR / Facebook / MiuiCamera preview dimming.",
        "Exposed stock calibrated QDCM color profiles natively in Settings > Display > Colors (Original Color PRO, Vivid, Saturated, sRGB, DCI-P3), defaulting to Original Color PRO with full Night Light support.",
        "Enabled native Android OLED Burn-in Protection in FrameworksResMiro.",
        "Renamed the modular Dolby Atmos frontend to AxionDolby (org.axion.dolby), removed Credits UI / GitHub avatar requests, and locked on-demand AutoEQ strictly to HTTPS-only raw.githubusercontent.com with zero background traffic.",
        "Increased media volume steps from 15 to 25 (ro.config.media_vol_steps=25).",
      ],
    },
    {
      version: "AxionOS v2.9 NOESIS (OTA Update)",
      date: "2027-01-02",
      summary:
        "Adds modular Material 3 Expressive Dolby Atmos on stock DAX 3.12 blobs, fixes PowerShare (reverse wireless), wires native 240 Hz High Touch Polling Rate, unlocks 3-level Vibration & Haptics sliders, and opens Camera AUX lenses to all apps.",
      items: [
        "Added modular LunarisDolby (Material 3 Expressive) frontend isolated via soong_namespace on top of stock miro DAX 3.12 audio blobs, aligned to stock profile IDs (Dynamic, Movie, Music, Voice, Custom) and cleanly replacing AudioFX.",
        "Fixed PowerShare (reverse wireless charging) AIDL HAL packaging and added vendor SELinux policy for /sys/class/qcom-battery/reverse_chg_mode.",
        "Implemented native vendor.lineage.touch-service.xiaomi_sm8750 (IHighTouchPollingRate) wired to FocalTech FT3683 / ITouchFeature (240 Hz / 135 Hz) for the native Display Settings High touch polling rate toggle.",
        "Unlocked native Android 16 3-level Vibration & Haptics intensity sliders (Ring, Notification, Alarm, Touch feedback, Media) in SettingsOverlayMiro.",
        "Dropped vendor.camera.aux.packagelist so MiuiCamera, Aperture, GCam, and third-party camera apps all have clean access to ultrawide and telephoto AUX lenses.",
      ],
    },
    {
      version: "AxionOS v2.9 NOESIS (OTA Update)",
      date: "2026-12-30",
      summary:
        "Fixes VoLTE/IMS registration and voice calling across carriers, wires Qualcomm IWLAN for Wi-Fi Calling, and adds full partition headroom for MindTheGapps and NikGapps.",
      items: [
        "Fixed CarrierConfig XML parsing where aapt2 stripped leading zeros from 2-digit MNCs (00-09) and rejected non-AOSP Xiaomi <map> blocks, restoring VoLTE/IMS registration and calling.",
        "Wired Qualcomm vendor.qti.iwlan for WLAN network, data, and qualified networks services, eliminating NRM-I errors and enabling VoWiFi.",
        "Enabled global VoLTE/VoWiFi/VT/VoNR defaults, platform IMS availability properties, and AxionOS IMS CarrierConfig overrides.",
        "Reserved 2 GiB free space on /product and 512 MiB each on /system_ext and /system with automatic mke2fs inode allocation (167k+ free inodes on /product) so MindTheGapps and NikGapps (Core through Full) sideload cleanly.",
      ],
    },
    {
      version: "AxionOS v2.9 NOESIS (OTA Update)",
      date: "2026-12-28",
      summary:
        "First live SourceForge OTA update: calibrated auto-brightness, native 60/90/120 Hz refresh rate controls, Privacy DSU hardening, and leaner recovery ramdisk.",
      items: [
        "Calibrated auto-brightness by removing the legacy 14-bit backlight fallback array so AOSP uses stock nits + 14-bit displayconfig mapping with Adaptive Brightness learning and calmer debounce/hysteresis.",
        "Replaced the single Smooth Display toggle with native LineageOS Minimum & Peak refresh rate selectors (60 / 90 / 120 Hz), idling at 60 Hz with 120 Hz peak by default.",
        "Privacy flavor: fixed NetworkStack captive portal RRO (targetName=\"NetworkStackConfig\") and blocked Developer Options DSU Loader from contacting dl.google.com.",
        "Removed unused THP touch modules and firmware from vendor_ramdisk for a leaner recovery ramdisk (kept in vendor_dlkm and /odm/firmware for Android).",
        "Switched primary downloads and built-in System updates OTA delivery to SourceForge mirrors, keeping Google Drive as a secondary mirror.",
      ],
    },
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
        "The 83 patches across 13 repositories, local manifest, tree validator, and build script are maintained in Advancefeescam/miro-axion-16.",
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
