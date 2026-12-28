export type GuideCategory =
  | "Backup & Migration"
  | "Root & Security"
  | "Apps & Extras"
  | "Updates & Recovery";

export interface GuideDownloadCard {
  badge: string;
  size: string;
  title: string;
  description: string;
  filename: string;
  sha256: string;
  downloadUrl: string;
  releaseUrl: string;
  repoUrl: string;
}

export interface GuideSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  command?: {
    label: string;
    code: string;
  };
  alert?: {
    tone: "warning" | "important" | "note" | "tip";
    prefix: string;
    text: string;
  };
}

export interface GuideArticle {
  slug: string;
  title: string;
  category: GuideCategory;
  summary: string;
  readTime: string;
  audience: string;
  icon: string;
  keywords: string[];
  /** Optional direct route override (e.g. rooting guide lives at #/root) */
  directRoute?: "root" | "install" | "build";
  /** Flag for the rich interactive Backup & Migration view */
  isBackupGuide?: boolean;
  /** Optional featured APK/package download card rendered at top of article */
  downloadCard?: GuideDownloadCard;
  sections?: GuideSection[];
}

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    slug: "backup-migration",
    title: "Backup & Migration Guide",
    category: "Backup & Migration",
    summary:
      "How to back up your data before flashing AxionOS from stock HyperOS 3, or migrate apps and data cleanly between custom ROMs (unrooted or rooted with NeoBackup).",
    readTime: "6 min read",
    audience: "Stock HyperOS & Custom ROM users",
    icon: "settings_backup_restore",
    keywords: [
      "backup",
      "restore",
      "neobackup",
      "seedvault",
      "migrate",
      "hyperos",
      "localsend",
      "rsaf",
      "rclone",
      "whatsapp",
      "signal",
      "2fa",
      "aegis",
      "sms",
      "contacts",
      "swift backup",
      "rooted",
      "unrooted",
    ],
    isBackupGuide: true,
  },
  {
    slug: "rooting-miro",
    title: "Rooting Guide (KernelSU-Next & Magisk)",
    category: "Root & Security",
    summary:
      "Interactive 5-step guide with a built-in WebUSB init_boot flasher for KernelSU-Next (GKI LKM) and Magisk, plus OTA root survival and 1-click unrooting.",
    readTime: "4 min read",
    audience: "Power users & NeoBackup users",
    icon: "verified_user",
    keywords: [
      "root",
      "kernelsu",
      "kernelsu-next",
      "magisk",
      "lkm",
      "init_boot",
      "zygisk",
      "unroot",
      "webusb",
      "localsend",
    ],
    directRoute: "root",
  },
  {
    slug: "google-markup",
    title: "Google Markup (Zero-Permission Screenshot Editor)",
    category: "Apps & Extras",
    summary:
      "Clean offline repack of Google Markup (com.google.android.markup 1.0-232) stripped down to zero permissions for annotating and cropping screenshots on de-Googled AxionOS v2.9.",
    readTime: "2 min read",
    audience: "Privacy & Vanilla users",
    icon: "draw",
    keywords: [
      "markup",
      "google markup",
      "screenshot",
      "editor",
      "annotate",
      "crop",
      "draw",
      "zero permission",
      "stripped",
      "apk",
      "privacy",
    ],
    downloadCard: {
      badge: "Zero Permissions · arm64-v8a",
      size: "7.2 MB",
      title: "Google Markup 1.0-232 (Stripped)",
      description:
        "Signed with a personal release key (APK Signature Scheme v3) and verified live on POCO F7 Ultra (miro) running Android 16.",
      filename: "Markup-stripped-arm64.apk",
      sha256: "5229e18333fab928f1e01a02c21b7e3aaaf591522b47fe548c7d2907dfd6af0c",
      downloadUrl:
        "https://github.com/Advancefeescam/markup-stripped/releases/download/v1.0-232-stripped/Markup-stripped-arm64.apk",
      releaseUrl:
        "https://github.com/Advancefeescam/markup-stripped/releases/tag/v1.0-232-stripped",
      repoUrl: "https://github.com/Advancefeescam/markup-stripped",
    },
    sections: [
      {
        heading: "Why use this build",
        paragraphs: [
          "AxionOS ships strictly Vanilla without Google apps, which leaves out Google's smooth screenshot annotation editor. This stripped repack of com.google.android.markup (1.0-232, minAPI 35, arm64-v8a) gives you the native pen, highlighter, text, and crop tools completely offline with zero permissions and no Play Services dependency.",
        ],
      },
      {
        heading: "What was stripped from AndroidManifest.xml",
        bullets: [
          "Removed com.google.android.markup.remix.permission.SAVE_STICKER (declared and requested).",
          "Removed legacy com.google.android.markup.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION (unused on Android 15+).",
          "Removed the <queries> block for com.google.android.apps.pixel.creativeassistant (handled cleanly in code when absent).",
          "Removed exported com.google.android.markup.sticker.StickerActivity.",
          "Removed com.google.android.gms.version metadata and com.google.android.build.data.PropertiesServiceHolder service.",
          "Kept only AnnotateActivity (ACTION_EDIT for image/*) and androidx.core.content.FileProvider so saving and returning edited screenshots works normally.",
        ],
        command: {
          label: "Verified with aapt2 dump permissions",
          code: "package: com.google.android.markup\n# (0 declared permissions, 0 requested permissions)",
        },
      },
      {
        heading: "How to install and use",
        bullets: [
          "Download Markup-stripped-arm64.apk above and install it directly on your phone, or install over USB via ADB.",
          "Take a screenshot and tap Edit (or choose Edit from your gallery app), then pick Markup as the image editor.",
          "Markup has no launcher icon on the home screen by design; it activates whenever an app fires an image ACTION_EDIT intent.",
        ],
        command: {
          label: "Install via ADB (optional)",
          code: "adb install -r Markup-stripped-arm64.apk",
        },
        alert: {
          tone: "note",
          prefix: "Verify or rebuild yourself:",
          text: "The exact manifest patch and PowerShell repack script are published in the public Advancefeescam/markup-stripped repository if you prefer to strip and sign the APK with your own keystore.",
        },
      },
    ],
  },
  {
    slug: "ota-updates",
    title: "Dual-Channel OTA Updates (Vanilla vs Privacy)",
    category: "Updates & Recovery",
    summary:
      "How built-in updates work in Settings > System > Updater, why Vanilla and Privacy never cross-flash, and how to preserve MindTheGapps or root across OTAs.",
    readTime: "3 min read",
    audience: "All AxionOS v2.9 users",
    icon: "system_update_alt",
    keywords: [
      "ota",
      "updater",
      "update",
      "channel",
      "addon.d",
      "mindthegapps",
      "inactive slot",
      "dirty flash",
    ],
    sections: [
      {
        heading: "Isolated update channels",
        paragraphs: [
          "Vanilla and Privacy builds ship separate Updater overlay packages (UpdaterOverlayMiro and UpdaterOverlayMiroPrivacy). Your phone only checks the feed for the flavor you installed, so a Privacy install will never offer a Vanilla build or vice versa.",
          "Future updates arrive directly in Settings > System > Updater and install to the inactive Virtual A/B slot in the background while you keep using the phone.",
        ],
        alert: {
          tone: "tip",
          prefix: "Keep 'Delete updates when installed' OFF:",
          text: "In System updates > menu (⋮) > Preferences, leave 'Delete updates when installed' disabled. With auto-delete enabled, an upstream Updater UI quirk resets the finished card from Reboot back to Download right after installation completes. If you ever see that happen, the new slot is already installed — cancel/delete the duplicate download and reboot normally.",
        },
      },
      {
        heading: "Preserving GApps (MindTheGapps / NikGapps) on Vanilla",
        paragraphs: [
          "Both MindTheGapps and NikGapps include addon.d survival scripts that automatically back up and restore Google apps during every OTA update. You do not need to re-sideload GApps after an OTA.",
        ],
        alert: {
          tone: "note",
          prefix: "Switching flavors:",
          text: "Moving from Vanilla to Privacy (or Privacy to Vanilla) always requires a clean flash with Format Data because system WebView providers, GApps signatures, and network overlays differ.",
        },
      },
      {
        heading: "Keeping KernelSU-Next or Magisk across OTAs",
        bullets: [
          "Download and install the OTA normally in Settings > System > Updater.",
          "When Updater finishes and prompts to reboot, do not tap Reboot yet.",
          "Open KernelSU-Next or Magisk, tap Install, and choose Install to Inactive Slot (After OTA).",
          "Once patching finishes, reboot. Root will remain active on the new slot without needing a PC.",
        ],
      },
    ],
  },
  {
    slug: "rollback-hyperos",
    title: "Rolling Back to Stock HyperOS 3",
    category: "Updates & Recovery",
    summary:
      "How to cleanly return your POCO F7 Ultra (miro) to official Xiaomi HyperOS 3 firmware without bricking or accidentally relocking on the wrong region.",
    readTime: "3 min read",
    audience: "Recovery & stock restore",
    icon: "restart_alt",
    keywords: [
      "rollback",
      "stock",
      "hyperos",
      "miui",
      "flash_all",
      "relock",
      "bootloader",
      "unbrick",
      "restore",
    ],
    sections: [
      {
        heading: "Why switching A/B slots does not restore HyperOS",
        paragraphs: [
          "POCO F7 Ultra uses Virtual A/B partitions with a single shared encrypted /data partition. Once you format data for AxionOS, switching back to the previous slot will not boot your old HyperOS setup.",
        ],
      },
      {
        heading: "Flashing official HyperOS 3 Fastboot firmware",
        bullets: [
          "Back up all personal files first (flashing stock wipes internal storage).",
          "Download the official HyperOS 3 (OS3.0.302.0 or newer) Fastboot .tgz package matching your phone's region (Global, EEA, Indonesia, Taiwan, etc.) and extract it to a folder without spaces.",
          "Reboot your phone into Fastboot mode (hold Volume Down + Power) and connect via USB.",
          "Run flash_all.bat (Windows) or flash_all.sh (Linux / macOS) and wait until the phone reboots into HyperOS.",
        ],
        command: {
          label: "Verify Fastboot before running flash_all",
          code: "fastboot devices\n# Then run flash_all.bat (Windows) or ./flash_all.sh (Linux/macOS)",
        },
        alert: {
          tone: "warning",
          prefix: "Do not relock carelessly:",
          text: "Never run flash_all_lock unless you intentionally want to relock the bootloader AND the firmware region matches your device's original factory region. Relocking on a mismatched region will refuse to boot.",
        },
      },
    ],
  },
  {
    slug: "troubleshooting-logs",
    title: "Troubleshooting, USB Drivers & Bug Reports",
    category: "Updates & Recovery",
    summary:
      "Fixing Windows WebUSB AccessDenied errors, recovering from a bad root module, and capturing clean logcat and dmesg files for XDA bug reports.",
    readTime: "4 min read",
    audience: "Support & debugging",
    icon: "terminal",
    keywords: [
      "troubleshooting",
      "logcat",
      "dmesg",
      "bug report",
      "winusb",
      "zadig",
      "accessdenied",
      "driver",
      "bootloop",
      "fastboot",
      "adb",
    ],
    sections: [
      {
        heading: "Windows WebUSB driver issues (AccessDenied / Unable to claim interface)",
        bullets: [
          "Close any running terminal or tool holding the USB interface: run adb kill-server and close MiFlash before clicking Connect in the browser.",
          "If Chrome shows AccessDenied or does not list your phone in Fastboot mode, open Windows Update > Optional Updates and install the Google Android Bootloader Interface driver, or bind WinUSB to Android Bootloader Interface using Zadig.",
          "Use a direct USB-A or USB-C data port on your computer and avoid unpowered USB hubs.",
        ],
      },
      {
        heading: "Recovering from a broken root module",
        paragraphs: [
          "If a Magisk or KernelSU-Next module causes a bootloop, hold Volume Down + Power to enter Fastboot and flash your unpatched stock 8 MB init_boot.img (either via the WebUSB Flasher on the Root page or via CLI). Your data remains completely intact.",
        ],
        command: {
          label: "Restore stock init_boot.img",
          code: "fastboot flash init_boot init_boot.img\nfastboot reboot",
        },
      },
      {
        heading: "Capturing logs for an XDA bug report",
        paragraphs: [
          "Reproduce the issue first, then immediately capture logcat and kernel dmesg over ADB before rebooting and attach the text files to your post.",
        ],
        command: {
          label: "Capture logcat and dmesg",
          code: "adb logcat -d -b all > miro_logcat.txt\nadb shell dmesg > miro_dmesg.txt",
        },
      },
    ],
  },
];
