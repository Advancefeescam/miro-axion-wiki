import { FastbootDevice, FastbootError, UsbError } from "android-fastboot";
import {
  BlobReader,
  BlobWriter,
  TextWriter,
  ZipReader,
  configure as configureZipJs,
  type Entry,
} from "@zip.js/zip.js";

import {
  CHUNK_DONT_CARE,
  CHUNK_RAW,
  SPARSE_BLOCK_SIZE,
  SPARSE_CHUNK_HEADER_SIZE,
  SPARSE_HEADER_SIZE,
  SPARSE_MAGIC,
  StreamingSparseResparser,
  isSparseMagic,
  parseSparseHeader,
} from "./sparseResparser";

// Keep zip.js strictly single-threaded without blob: Web Workers so strict CSP (script-src 'self') always holds.
configureZipJs({ useWebWorkers: false });

export const EXPECTED_PRODUCT = "miro";
export const INIT_BOOT_EXPECTED_BYTES = 8 * 1024 * 1024; // 8,388,608 bytes on miro

export interface InitBootValidation {
  valid: boolean;
  fileName: string;
  fileSizeBytes: number;
  hasAndroidMagic: boolean;
  error: string | null;
}

/**
 * Validates that a locally selected file is a genuine 8 MB Android init_boot image
 * (checks the 8-byte "ANDROID!" header magic and exact miro init_boot partition size).
 */
export async function validateInitBootImage(file: File): Promise<InitBootValidation> {
  const head = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const expectedMagic = [0x41, 0x4e, 0x44, 0x52, 0x4f, 0x49, 0x44, 0x21]; // "ANDROID!"
  const hasAndroidMagic =
    head.length === 8 && expectedMagic.every((b, idx) => head[idx] === b);

  if (!hasAndroidMagic) {
    return {
      valid: false,
      fileName: file.name,
      fileSizeBytes: file.size,
      hasAndroidMagic: false,
      error:
        "Missing 'ANDROID!' boot image header. Select the patched init_boot .img file (not a .zip archive).",
    };
  }

  if (file.size !== INIT_BOOT_EXPECTED_BYTES) {
    const hint =
      file.size >= 64 * 1024 * 1024
        ? " This looks like boot.img, vendor_boot.img, or recovery.img; never flash those to init_boot."
        : "";
    return {
      valid: false,
      fileName: file.name,
      fileSizeBytes: file.size,
      hasAndroidMagic: true,
      error: `Expected an 8.00 MB init_boot image (${INIT_BOOT_EXPECTED_BYTES.toLocaleString()} bytes), got ${formatBytes(file.size)}.${hint}`,
    };
  }

  return {
    valid: true,
    fileName: file.name,
    fileSizeBytes: file.size,
    hasAndroidMagic: true,
    error: null,
  };
}

export const BOOTLOADER_PARTITIONS = [
  "boot",
  "init_boot",
  "vendor_boot",
  "dtbo",
  "vbmeta",
  "vbmeta_system",
  "recovery",
] as const;

export const DYNAMIC_PARTITIONS = [
  "system",
  "system_dlkm",
  "system_ext",
  "product",
  "vendor",
  "odm",
  "vendor_dlkm",
  "odm_dlkm",
] as const;

export const VBMETA_PARTITIONS = new Set<string>(["vbmeta", "vbmeta_system"]);

export interface PartitionEntryInfo {
  partition: string;
  filename: string;
  sizeBytes: number;
  phase: "bootloader" | "super" | "dynamic";
  entry: Entry;
}

export interface InspectedFastbootZip {
  fileName: string;
  fileSizeBytes: number;
  androidInfoText: string | null;
  targetBoard: string | null;
  bootloaderEntries: PartitionEntryInfo[];
  superEmptyEntry: PartitionEntryInfo | null;
  dynamicEntries: PartitionEntryInfo[];
  missingCritical: string[];
  warnings: string[];
  reader: ZipReader<Blob>;
}

export interface ConnectedDeviceInfo {
  product: string;
  unlocked: string;
  currentSlot: string;
  isUserspace: boolean;
  serialno: string;
  maxDownloadSize: number;
}

export interface FlashCheckpoint {
  version: 1;
  serialno: string;
  fileName: string;
  fileSizeBytes: number;
  slot: string;
  updatedAt: number;
  bootloaderDone: string[];
  superWiped: boolean;
  dynamicDone: string[];
}

const CHECKPOINT_STORAGE_KEY = "axion_miro_webusb_checkpoint_v1";
const CHECKPOINT_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export function loadFlashCheckpoint(): FlashCheckpoint | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CHECKPOINT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FlashCheckpoint>;
    if (
      parsed.version !== 1 ||
      typeof parsed.serialno !== "string" ||
      typeof parsed.fileName !== "string" ||
      typeof parsed.fileSizeBytes !== "number" ||
      typeof parsed.slot !== "string" ||
      typeof parsed.updatedAt !== "number" ||
      !Array.isArray(parsed.bootloaderDone) ||
      !Array.isArray(parsed.dynamicDone)
    ) {
      return null;
    }
    if (Date.now() - parsed.updatedAt > CHECKPOINT_TTL_MS) {
      window.localStorage.removeItem(CHECKPOINT_STORAGE_KEY);
      return null;
    }
    return {
      version: 1,
      serialno: parsed.serialno,
      fileName: parsed.fileName,
      fileSizeBytes: parsed.fileSizeBytes,
      slot: parsed.slot,
      updatedAt: parsed.updatedAt,
      bootloaderDone: parsed.bootloaderDone.filter((x): x is string => typeof x === "string"),
      superWiped: Boolean(parsed.superWiped),
      dynamicDone: parsed.dynamicDone.filter((x): x is string => typeof x === "string"),
    };
  } catch {
    return null;
  }
}

export function saveFlashCheckpoint(checkpoint: FlashCheckpoint): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      CHECKPOINT_STORAGE_KEY,
      JSON.stringify({ ...checkpoint, updatedAt: Date.now() }),
    );
  } catch {
    // Ignore storage quota / private browsing errors
  }
}

export function clearFlashCheckpoint(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(CHECKPOINT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function createFlashCheckpoint(
  deviceInfo: ConnectedDeviceInfo,
  pkg: InspectedFastbootZip,
): FlashCheckpoint {
  return {
    version: 1,
    serialno: deviceInfo.serialno,
    fileName: pkg.fileName,
    fileSizeBytes: pkg.fileSizeBytes,
    slot: deviceInfo.currentSlot,
    updatedAt: Date.now(),
    bootloaderDone: [],
    superWiped: false,
    dynamicDone: [],
  };
}

export function isMatchingCheckpoint(
  cp: FlashCheckpoint | null,
  deviceInfo: ConnectedDeviceInfo | null,
  pkg: InspectedFastbootZip | null,
): cp is FlashCheckpoint {
  if (!cp || !deviceInfo || !pkg) return false;
  return (
    cp.serialno === deviceInfo.serialno &&
    cp.fileName === pkg.fileName &&
    cp.fileSizeBytes === pkg.fileSizeBytes &&
    cp.slot === deviceInfo.currentSlot
  );
}

export type FlashStage =
  | "idle"
  | "bootloader"
  | "rebooting-fastbootd"
  | "waiting-fastbootd"
  | "super"
  | "wiping"
  | "complete"
  | "error";

export interface FlashProgressEvent {
  stage: FlashStage;
  partition: string;
  action: "unpack" | "flash" | "reboot" | "wipe" | "verify";
  /** 0..1 progress for the current step */
  stepProgress: number;
  /** 0..1 overall progress */
  overallProgress: number;
  message: string;
}

// Keep streaming sparse slices under 128 MiB so browser RAM stays modest even for 3.5 GB images
const STREAM_SLICE_CAP = 128 * 1024 * 1024;

export function isWebUsbSupported(): boolean {
  if (typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search);
    if (params.get("webusb") === "0") return false;
  }
  return typeof navigator !== "undefined" && "usb" in navigator;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let idx = 0;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx++;
  }
  return `${value.toFixed(value >= 100 ? 0 : value >= 10 ? 1 : 2)} ${units[idx]}`;
}

function baseName(path: string): string {
  const parts = path.split("/");
  return parts[parts.length - 1] ?? path;
}

/**
 * Inspects a local *-fastboot.zip file using zip.js BlobReader without extracting data into RAM.
 */
export async function inspectFastbootZip(file: File): Promise<InspectedFastbootZip> {
  const reader = new ZipReader(new BlobReader(file));
  const entries = await reader.getEntries();

  const fileMap = new Map<string, Entry>();
  for (const entry of entries) {
    if (entry.directory) continue;
    const name = baseName(entry.filename).toLowerCase();
    if (!fileMap.has(name)) {
      fileMap.set(name, entry);
    }
  }

  let androidInfoText: string | null = null;
  let targetBoard: string | null = null;
  const infoEntry = fileMap.get("android-info.txt");
  if (infoEntry && "getData" in infoEntry && typeof infoEntry.getData === "function") {
    androidInfoText = await infoEntry.getData(new TextWriter());
    const match = androidInfoText.match(/require\s+(?:board|product)\s*=\s*([^\r\n]+)/i);
    if (match?.[1]) {
      targetBoard = match[1].trim();
    }
  }

  const bootloaderEntries: PartitionEntryInfo[] = [];
  for (const part of BOOTLOADER_PARTITIONS) {
    const entry = fileMap.get(`${part}.img`);
    if (entry) {
      bootloaderEntries.push({
        partition: part,
        filename: entry.filename,
        sizeBytes: entry.uncompressedSize,
        phase: "bootloader",
        entry,
      });
    }
  }

  const superEntry = fileMap.get("super_empty.img");
  const superEmptyEntry: PartitionEntryInfo | null = superEntry
    ? {
        partition: "super",
        filename: superEntry.filename,
        sizeBytes: superEntry.uncompressedSize,
        phase: "super",
        entry: superEntry,
      }
    : null;

  const dynamicEntries: PartitionEntryInfo[] = [];
  for (const part of DYNAMIC_PARTITIONS) {
    const entry = fileMap.get(`${part}.img`);
    if (entry) {
      dynamicEntries.push({
        partition: part,
        filename: entry.filename,
        sizeBytes: entry.uncompressedSize,
        phase: "dynamic",
        entry,
      });
    }
  }

  const missingCritical: string[] = [];
  const warnings: string[] = [];

  if (!infoEntry) {
    missingCritical.push("android-info.txt");
  }
  for (const req of ["boot", "init_boot", "vendor_boot", "vbmeta", "recovery"]) {
    if (!bootloaderEntries.some((item) => item.partition === req)) {
      missingCritical.push(`${req}.img`);
    }
  }
  if (dynamicEntries.length === 0) {
    missingCritical.push("dynamic super images (system.img, vendor.img, odm.img, ...)");
  }

  if (targetBoard) {
    const allowed = targetBoard
      .split("|")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (!allowed.includes(EXPECTED_PRODUCT)) {
      missingCritical.push(`Package targets '${targetBoard}', not '${EXPECTED_PRODUCT}'`);
    }
  } else if (infoEntry) {
    warnings.push("android-info.txt does not list a board/product requirement.");
  }

  if (!superEmptyEntry) {
    warnings.push(
      "super_empty.img is not in this archive. Existing logical partitions in super will be resized in place.",
    );
  }

  return {
    fileName: file.name,
    fileSizeBytes: file.size,
    androidInfoText,
    targetBoard,
    bootloaderEntries,
    superEmptyEntry,
    dynamicEntries,
    missingCritical,
    warnings,
    reader,
  };
}

/**
 * Rewrites AVB v2 header flags at offset 123 (|= 0x03) to match:
 * fastboot --disable-verity --disable-verification
 */
async function patchVbmetaDisableVerity(blob: Blob): Promise<Blob> {
  const buf = await blob.arrayBuffer();
  const bytes = new Uint8Array(buf);
  if (
    bytes.length >= 128 &&
    bytes[0] === 0x41 && // 'A'
    bytes[1] === 0x56 && // 'V'
    bytes[2] === 0x42 && // 'B'
    bytes[3] === 0x30 // '0'
  ) {
    bytes[123] = bytes[123] | 0x03;
  }
  return new Blob([bytes], { type: "application/octet-stream" });
}

/**
 * Checks whether a Blob starts with the Android Sparse image magic header.
 */
async function isSparseBlob(blob: Blob): Promise<boolean> {
  if (blob.size < SPARSE_HEADER_SIZE) return false;
  const header = await blob.slice(0, 4).arrayBuffer();
  return new DataView(header).getUint32(0, true) === SPARSE_MAGIC;
}

/**
 * Wraps one raw slice of a large unsparsed partition image into a standalone
 * Android Sparse v1.0 image: [SKIP(startBlock), RAW(sliceData), SKIP(remainingBlocks)].
 * This lets us stream multi-gigabyte raw EROFS images (e.g. odm.img) in ~128 MiB slices
 * without ever allocating a full multi-GB ArrayBuffer in browser RAM.
 */
function buildSparseSlice(
  sliceBytes: Uint8Array,
  totalBlocks: number,
  startBlock: number,
): ArrayBuffer {
  const paddedLen = Math.ceil(sliceBytes.byteLength / SPARSE_BLOCK_SIZE) * SPARSE_BLOCK_SIZE;
  const rawBlocks = paddedLen / SPARSE_BLOCK_SIZE;
  const endBlocks = Math.max(0, totalBlocks - startBlock - rawBlocks);

  const chunks: Array<{ type: number; blocks: number; payloadLen: number; data?: Uint8Array }> = [];
  if (startBlock > 0) {
    chunks.push({ type: CHUNK_DONT_CARE, blocks: startBlock, payloadLen: 0 });
  }
  chunks.push({ type: CHUNK_RAW, blocks: rawBlocks, payloadLen: paddedLen, data: sliceBytes });
  if (endBlocks > 0) {
    chunks.push({ type: CHUNK_DONT_CARE, blocks: endBlocks, payloadLen: 0 });
  }

  const totalSize =
    SPARSE_HEADER_SIZE +
    chunks.reduce((sum, c) => sum + SPARSE_CHUNK_HEADER_SIZE + c.payloadLen, 0);

  const out = new ArrayBuffer(totalSize);
  const view = new DataView(out);
  const arr = new Uint8Array(out);

  // Sparse file header (28 bytes)
  view.setUint32(0, SPARSE_MAGIC, true);
  view.setUint16(4, 1, true); // major version 1
  view.setUint16(6, 0, true); // minor version 0
  view.setUint16(8, SPARSE_HEADER_SIZE, true);
  view.setUint16(10, SPARSE_CHUNK_HEADER_SIZE, true);
  view.setUint32(12, SPARSE_BLOCK_SIZE, true);
  view.setUint32(16, totalBlocks, true);
  view.setUint32(20, chunks.length, true);
  view.setUint32(24, 0, true); // checksum unused

  let offset = SPARSE_HEADER_SIZE;
  for (const chunk of chunks) {
    view.setUint16(offset, chunk.type, true);
    view.setUint16(offset + 2, 0, true);
    view.setUint32(offset + 4, chunk.blocks, true);
    view.setUint32(offset + 8, SPARSE_CHUNK_HEADER_SIZE + chunk.payloadLen, true);
    offset += SPARSE_CHUNK_HEADER_SIZE;
    if (chunk.data) {
      arr.set(chunk.data, offset);
      offset += chunk.payloadLen;
    }
  }
  return out;
}

/**
 * Streams a raw or sparse Blob to a Fastboot partition within max-download-size.
 */
async function flashBlobSafe(
  device: FastbootDevice,
  partition: string,
  blob: Blob,
  maxDownloadSize: number,
  onProgress: (p: number) => void,
  onLog: (line: string) => void,
): Promise<void> {
  const sparse = await isSparseBlob(blob);

  // Sparse images or raw images that fit inside a single payload use android-fastboot directly
  if (sparse || blob.size <= maxDownloadSize) {
    await device.flashBlob(partition, blob, onProgress);
    return;
  }

  // Raw image larger than maxDownloadSize: stream in 4096-aligned sparse slices
  let targetPart = partition;
  if ((await device.getVariable(`has-slot:${partition}`)) === "yes") {
    const slot = (await device.getVariable("current-slot")) ?? "a";
    targetPart = `${partition}_${slot}`;
  }

  const totalBlocks = Math.ceil(blob.size / SPARSE_BLOCK_SIZE);
  const totalBytes = totalBlocks * SPARSE_BLOCK_SIZE;

  if ((await device.getVariable(`is-logical:${targetPart}`)) === "yes") {
    onLog(`Resizing logical partition ${targetPart} to ${formatBytes(totalBytes)}`);
    await device.runCommand(`resize-logical-partition:${targetPart}:0`);
    await device.runCommand(`resize-logical-partition:${targetPart}:${totalBytes}`);
  }

  const safePayloadCap = Math.min(maxDownloadSize, STREAM_SLICE_CAP);
  const maxRawChunkBytes =
    Math.floor((safePayloadCap - SPARSE_HEADER_SIZE - SPARSE_CHUNK_HEADER_SIZE * 3) / SPARSE_BLOCK_SIZE) *
    SPARSE_BLOCK_SIZE;

  const totalSlices = Math.ceil(blob.size / maxRawChunkBytes);
  onLog(
    `Streaming raw ${targetPart} (${formatBytes(blob.size)}) in ${totalSlices} sparse chunks`,
  );

  let offset = 0;
  let sliceIdx = 0;
  while (offset < blob.size) {
    const end = Math.min(blob.size, offset + maxRawChunkBytes);
    const startBlock = offset / SPARSE_BLOCK_SIZE;
    const rawBuf = await blob.slice(offset, end).arrayBuffer();
    const sparseSlice = buildSparseSlice(new Uint8Array(rawBuf), totalBlocks, startBlock);

    const baseOffset = offset;
    const sliceLen = end - offset;
    await device.upload(targetPart, sparseSlice, (chunkProgress) => {
      onProgress((baseOffset + chunkProgress * sliceLen) / blob.size);
    });
    await device.runCommand(`flash:${targetPart}`);

    sliceIdx++;
    offset = end;
    onProgress(offset / blob.size);
    onLog(`  [${targetPart}] chunk ${sliceIdx}/${totalSlices} written`);
  }
}

export function formatWebUsbError(error: unknown): string {
  if (error instanceof FastbootError) {
    return `Device replied with ${error.status}: ${error.bootloaderMessage}`;
  }
  if (error instanceof UsbError) {
    return error.message;
  }
  if (typeof ProgressEvent !== "undefined" && error instanceof ProgressEvent) {
    const targetErr = (error.target as { error?: unknown } | null)?.error;
    if (targetErr) return formatWebUsbError(targetErr);
    return `Browser stream error (${error.type || "unknown"}).`;
  }
  if (error instanceof DOMException) {
    if (error.name === "NotFoundError") {
      return "No Fastboot device was selected. Put your POCO F7 Ultra into Fastboot mode (Volume Down + Power) and try again.";
    }
    if (error.name === "SecurityError" || /access denied/i.test(error.message)) {
      return "USB access denied. On Windows, install the Google USB Driver or WinUSB driver (via Zadig) for the Android Bootloader Interface, and close adb or MiFlash.";
    }
    if (/claim interface/i.test(error.message)) {
      return "Unable to claim the USB interface. Close any terminal running adb, fastboot, or MiFlash, reconnect the USB cable, and try again.";
    }
    if (error.name === "NetworkError") {
      return "USB transfer interrupted. Use a direct data-capable USB cable (avoid unpowered hubs) and reconnect in Fastboot mode.";
    }
    return `${error.name}: ${error.message}`;
  }
  if (error instanceof Error) {
    return error.message;
  }
  if (error === undefined || error === null) {
    return "Unexpected browser memory or USB stream error. Try again or reload the page.";
  }
  return String(error);
}

/**
 * Streams a large raw OR pre-sparsed partition image directly from a zip.js Entry into Fastboot
 * in <= 128 MiB sparse slices without ever buffering the full multi-GB image in RAM.
 * Avoids Chromium's ~2 GB single-Blob allocation limit and matches PC fastboot resparsing
 * for pre-sparsed ext4 images (system.img, system_ext.img, product.img) as well as raw images.
 */
async function streamZipEntryToFastboot(
  device: FastbootDevice,
  item: PartitionEntryInfo,
  maxDownloadSize: number,
  onProgress: (fraction: number) => void,
  onLog: (line: string) => void,
): Promise<void> {
  const entry = item.entry;
  if (!("getData" in entry) || typeof entry.getData !== "function") {
    throw new Error(`Archive entry ${item.filename} cannot be read.`);
  }

  let targetPart = item.partition;
  if ((await device.getVariable(`has-slot:${item.partition}`)) === "yes") {
    const slot = (await device.getVariable("current-slot")) ?? "a";
    targetPart = `${item.partition}_${slot}`;
  }
  const isLogical = (await device.getVariable(`is-logical:${targetPart}`)) === "yes";

  const safePayloadCap = Math.min(maxDownloadSize, STREAM_SLICE_CAP);
  const maxRawChunkBytes =
    Math.floor(
      (safePayloadCap - SPARSE_HEADER_SIZE - SPARSE_CHUNK_HEADER_SIZE * 3) / SPARSE_BLOCK_SIZE,
    ) * SPARSE_BLOCK_SIZE;

  const resizeLogicalIfNeeded = async (logicalBytes: number) => {
    if (!isLogical) return;
    onLog(`Resizing logical partition ${targetPart} to ${formatBytes(logicalBytes)}`);
    await device.runCommand(`resize-logical-partition:${targetPart}:0`);
    await device.runCommand(`resize-logical-partition:${targetPart}:${logicalBytes}`);
  };

  // Peek the first 28 bytes before deciding RAW vs SPARSE (logical size comes from sparse header when pre-sparsed)
  const headBuf = new Uint8Array(SPARSE_HEADER_SIZE);
  let headLen = 0;
  let mode: "detecting" | "raw" | "sparse" = "detecting";

  // Raw-mode state (allocated lazily only for RAW images)
  let rawStaging: Uint8Array | null = null;
  let rawStagedLen = 0;
  let rawBytesFlushed = 0;
  let rawSliceIdx = 0;
  let rawTotalBlocks = 0;
  let rawTotalSlices = 0;

  // Sparse-mode state (allocated lazily only for SPARSE images)
  let sparseResparser: StreamingSparseResparser | null = null;
  let sparsePrevProgress = 0;

  const flushRawStaging = async () => {
    if (!rawStaging || rawStagedLen === 0) return;

    const startBlock = rawBytesFlushed / SPARSE_BLOCK_SIZE;
    const sliceView = rawStaging.subarray(0, rawStagedLen);
    const sparseSlice = buildSparseSlice(sliceView, rawTotalBlocks, startBlock);

    const baseOffset = rawBytesFlushed;
    const sliceLen = rawStagedLen;
    await device.upload(targetPart, sparseSlice, (chunkProgress) => {
      onProgress(Math.min(1, (baseOffset + chunkProgress * sliceLen) / item.sizeBytes));
    });
    await device.runCommand(`flash:${targetPart}`);

    rawBytesFlushed += rawStagedLen;
    rawStagedLen = 0;
    rawSliceIdx++;
    onProgress(Math.min(1, rawBytesFlushed / item.sizeBytes));
    onLog(`  [${targetPart}] chunk ${rawSliceIdx}/${rawTotalSlices} written`);
  };

  const writeRawBytes = async (data: Uint8Array) => {
    let offset = 0;
    while (offset < data.byteLength) {
      const space = maxRawChunkBytes - rawStagedLen;
      const take = Math.min(space, data.byteLength - offset);
      rawStaging!.set(data.subarray(offset, offset + take), rawStagedLen);
      rawStagedLen += take;
      offset += take;

      if (rawStagedLen === maxRawChunkBytes) {
        await flushRawStaging();
      }
    }
  };

  const initMode = async () => {
    if (headLen >= SPARSE_HEADER_SIZE && isSparseMagic(headBuf)) {
      mode = "sparse";
      const header = parseSparseHeader(headBuf);
      await resizeLogicalIfNeeded(header.rawSizeBytes);
      onLog(
        `Streaming sparse ${targetPart} (${formatBytes(item.sizeBytes)} sparse -> ${formatBytes(header.rawSizeBytes)} logical) in <=${formatBytes(safePayloadCap)} chunks`,
      );
      sparseResparser = new StreamingSparseResparser(
        header,
        safePayloadCap,
        async (sparseBuf, info) => {
          const targetFraction = Math.min(1, info.outBlockCursor / info.totalBlocks);
          const baseFraction = sparsePrevProgress;
          const span = Math.max(0, targetFraction - baseFraction);
          await device.upload(targetPart, sparseBuf, (chunkProgress) => {
            onProgress(Math.min(1, baseFraction + chunkProgress * span));
          });
          await device.runCommand(`flash:${targetPart}`);
          sparsePrevProgress = targetFraction;
          onProgress(targetFraction);
          onLog(
            `  [${targetPart}] sparse chunk #${info.sliceIndex} (${formatBytes(info.payloadBytes)}) written`,
          );
        },
      );
    } else {
      mode = "raw";
      rawTotalBlocks = Math.ceil(item.sizeBytes / SPARSE_BLOCK_SIZE);
      const rawTotalBytes = rawTotalBlocks * SPARSE_BLOCK_SIZE;
      rawTotalSlices = Math.ceil(item.sizeBytes / maxRawChunkBytes);
      await resizeLogicalIfNeeded(rawTotalBytes);
      onLog(
        `Streaming raw ${targetPart} (${formatBytes(item.sizeBytes)}) directly from ZIP in ${rawTotalSlices} sparse chunks`,
      );
      rawStaging = new Uint8Array(maxRawChunkBytes);
      if (headLen > 0) {
        await writeRawBytes(headBuf.subarray(0, headLen));
      }
    }
  };

  const writable = new WritableStream<Uint8Array>({
    async write(chunk) {
      let offset = 0;
      if (mode === "detecting") {
        const take = Math.min(SPARSE_HEADER_SIZE - headLen, chunk.byteLength);
        headBuf.set(chunk.subarray(0, take), headLen);
        headLen += take;
        offset += take;
        if (headLen < SPARSE_HEADER_SIZE) return;
        await initMode();
      }

      if (offset >= chunk.byteLength) return;
      const tail = offset === 0 ? chunk : chunk.subarray(offset);

      if (mode === "sparse") {
        await sparseResparser!.push(tail);
      } else {
        await writeRawBytes(tail);
      }
    },
    async close() {
      if (mode === "detecting") {
        await initMode();
      }
      if (mode === "sparse") {
        const totalEmitted = await sparseResparser!.finish();
        onProgress(1);
        onLog(`  [${targetPart}] completed (${totalEmitted} sparse upload${totalEmitted === 1 ? "" : "s"})`);
      } else {
        await flushRawStaging();
      }
    },
  });

  await entry.getData(writable);
}

/**
 * High-level session manager for the POCO F7 Ultra (miro) WebUSB Installer.
 */
export class MiroFastbootSession {
  public readonly device = new FastbootDevice();
  private info: ConnectedDeviceInfo | null = null;

  public get isConnected(): boolean {
    return this.device.isConnected;
  }

  public get deviceInfo(): ConnectedDeviceInfo | null {
    return this.info;
  }

  public async connectAndVerify(onLog: (line: string) => void): Promise<ConnectedDeviceInfo> {
    onLog("Requesting Fastboot USB device...");
    await this.device.connect();

    const product = (await this.device.getVariable("product")) ?? "";
    const unlocked = (await this.device.getVariable("unlocked")) ?? "";
    const currentSlot = (await this.device.getVariable("current-slot")) ?? "a";
    const isUserspace = (await this.device.getVariable("is-userspace")) === "yes";
    const serialno = (await this.device.getVariable("serialno")) ?? "unknown";
    const maxDlHex = await this.device.getVariable("max-download-size");
    const parsedMax = maxDlHex ? Number.parseInt(maxDlHex, 16) : 256 * 1024 * 1024;
    const maxDownloadSize =
      Number.isFinite(parsedMax) && parsedMax > 0
        ? Math.min(parsedMax, 512 * 1024 * 1024)
        : 256 * 1024 * 1024;

    onLog(
      `Connected: serial=${serialno} product=${product || "unknown"} slot=${currentSlot} unlocked=${unlocked || "unknown"} mode=${isUserspace ? "fastbootd" : "bootloader"}`,
    );

    if (product.toLowerCase() !== EXPECTED_PRODUCT) {
      throw new Error(
        `Connected device reports product '${product || "unknown"}'. This installer only supports Xiaomi POCO F7 Ultra / Redmi K80 Pro ('${EXPECTED_PRODUCT}').`,
      );
    }

    if (unlocked.toLowerCase() !== "yes") {
      throw new Error(
        `Bootloader reports unlocked='${unlocked || "no"}'. Unlock the bootloader before flashing.`,
      );
    }

    this.info = {
      product,
      unlocked,
      currentSlot,
      isUserspace,
      serialno,
      maxDownloadSize,
    };
    return this.info;
  }

  /**
   * Manually reconnects after a reboot (e.g. bootloader -> fastbootd) when the browser
   * requires a fresh user gesture to claim the re-enumerated USB device.
   */
  public async reconnectManual(onLog: (line: string) => void): Promise<ConnectedDeviceInfo> {
    onLog("Reconnecting to USB device...");
    return this.connectAndVerify(onLog);
  }

  private async extractEntry(
    info: PartitionEntryInfo,
    onProgress: (fraction: number) => void,
  ): Promise<Blob> {
    const entry = info.entry;
    if (!("getData" in entry) || typeof entry.getData !== "function") {
      throw new Error(`Archive entry ${info.filename} cannot be read.`);
    }
    return entry.getData(new BlobWriter("application/octet-stream"), {
      onprogress: (written: number, total: number) => {
        if (total > 0) onProgress(written / total);
      },
    });
  }

  /**
   * Executes Phase 1 (Bootloader partitions) and triggers reboot into fastbootd.
   * Returns true if the device automatically reconnected in fastbootd, or false if
   * the UI should prompt the user to click "Reconnect in fastbootd".
   */
  public async runBootloaderPhase(
    pkg: InspectedFastbootZip,
    onProgress: (ev: FlashProgressEvent) => void,
    onLog: (line: string) => void,
    options?: {
      checkpoint?: FlashCheckpoint | null;
      onCheckpoint?: (cp: FlashCheckpoint) => void;
    },
  ): Promise<boolean> {
    const totalSteps =
      pkg.bootloaderEntries.length +
      (pkg.superEmptyEntry ? 1 : 0) +
      pkg.dynamicEntries.length +
      2; // reboot + wipe
    let completed = 0;

    // Ensure we start in bare-metal bootloader
    if ((await this.device.getVariable("is-userspace")) === "yes") {
      onLog("Device is in fastbootd; rebooting to bootloader for Phase 1...");
      await this.device.reboot("bootloader", false);
      return false;
    }

    // Cancel any leftover snapshot update if present
    const snapshot = await this.device.getVariable("snapshot-update-status");
    if (snapshot && snapshot !== "none") {
      onLog(`Canceling pending snapshot update (${snapshot})...`);
      await this.device.runCommand("snapshot-update:cancel");
    }

    const maxDl = this.info?.maxDownloadSize ?? 256 * 1024 * 1024;
    const cp: FlashCheckpoint | null =
      options?.checkpoint ?? (this.info ? createFlashCheckpoint(this.info, pkg) : null);
    const skipSet = new Set(cp?.bootloaderDone ?? []);

    for (const item of pkg.bootloaderEntries) {
      if (skipSet.has(item.partition)) {
        completed++;
        onLog(`Skipping ${item.partition} (already completed in checkpoint).`);
        onProgress({
          stage: "bootloader",
          partition: item.partition,
          action: "verify",
          stepProgress: 1,
          overallProgress: completed / totalSteps,
          message: `Skipped ${item.partition} (checkpoint)`,
        });
        continue;
      }

      onLog(`Unpacking ${item.filename} (${formatBytes(item.sizeBytes)})...`);
      let blob = await this.extractEntry(item, (p) => {
        onProgress({
          stage: "bootloader",
          partition: item.partition,
          action: "unpack",
          stepProgress: p * 0.35,
          overallProgress: (completed + p * 0.35) / totalSteps,
          message: `Unpacking ${item.partition}.img`,
        });
      });

      if (VBMETA_PARTITIONS.has(item.partition)) {
        onLog(`Rewriting ${item.partition} flags (--disable-verity --disable-verification)`);
        blob = await patchVbmetaDisableVerity(blob);
      }

      onLog(`Flashing ${item.partition}...`);
      await flashBlobSafe(
        this.device,
        item.partition,
        blob,
        maxDl,
        (p) => {
          onProgress({
            stage: "bootloader",
            partition: item.partition,
            action: "flash",
            stepProgress: 0.35 + p * 0.65,
            overallProgress: (completed + 0.35 + p * 0.65) / totalSteps,
            message: `Flashing ${item.partition}`,
          });
        },
        onLog,
      );

      completed++;
      onLog(`Finished ${item.partition}.`);
      if (cp) {
        if (!cp.bootloaderDone.includes(item.partition)) {
          cp.bootloaderDone.push(item.partition);
        }
        saveFlashCheckpoint(cp);
        options?.onCheckpoint?.({ ...cp });
      }
    }

    onLog("Phase 1 complete. Rebooting into fastbootd...");
    onProgress({
      stage: "rebooting-fastbootd",
      partition: "fastbootd",
      action: "reboot",
      stepProgress: 0.2,
      overallProgress: completed / totalSteps,
      message: "Rebooting into fastbootd...",
    });

    try {
      await this.device.reboot("fastboot", false);
    } catch {
      // Device resets USB immediately when rebooting to fastbootd
    }

    // Try automatic reconnect for up to 12 seconds before asking for a user click
    try {
      await new Promise<void>((resolve, reject) => {
        const timer = window.setTimeout(() => reject(new Error("RECONNECT_PROMPT")), 12000);
        this.device
          .waitForConnect()
          .then(() => {
            window.clearTimeout(timer);
            resolve();
          })
          .catch((err) => {
            window.clearTimeout(timer);
            reject(err);
          });
      });

      const isUserspace = (await this.device.getVariable("is-userspace")) === "yes";
      if (isUserspace) {
        onLog("Reconnected automatically in fastbootd (is-userspace=yes).");
        return true;
      }
    } catch {
      // Expected on Windows/browsers that require a fresh user gesture when PID changes
    }

    onLog("Waiting for fastbootd connection. Click 'Reconnect in fastbootd' once the fastbootd screen appears.");
    return false;
  }

  /**
   * Executes Phase 2 in fastbootd (super_empty + dynamic partitions + clean wipe).
   * When a matching checkpoint is provided, safely skips already-completed super layout
   * and logical partitions (verifying non-zero partition-size on device first).
   */
  public async runFastbootdPhase(
    pkg: InspectedFastbootZip,
    onProgress: (ev: FlashProgressEvent) => void,
    onLog: (line: string) => void,
    options?: {
      checkpoint?: FlashCheckpoint | null;
      onCheckpoint?: (cp: FlashCheckpoint) => void;
    },
  ): Promise<void> {
    const isUserspace = (await this.device.getVariable("is-userspace")) === "yes";
    if (!isUserspace) {
      throw new Error(
        "Device is not in fastbootd (getvar is-userspace != yes). Make sure the phone shows the fastbootd screen and reconnect.",
      );
    }

    const verifiedProduct = (await this.device.getVariable("product")) ?? "";
    if (verifiedProduct.toLowerCase() !== EXPECTED_PRODUCT) {
      throw new Error(`Device product mismatch in fastbootd: '${verifiedProduct}'.`);
    }

    const totalSteps =
      pkg.bootloaderEntries.length +
      (pkg.superEmptyEntry ? 1 : 0) +
      pkg.dynamicEntries.length +
      2;
    let completed = pkg.bootloaderEntries.length + 1;

    const maxDlHex = await this.device.getVariable("max-download-size");
    const parsedMax = maxDlHex ? Number.parseInt(maxDlHex, 16) : 256 * 1024 * 1024;
    const maxDl =
      Number.isFinite(parsedMax) && parsedMax > 0
        ? Math.min(parsedMax, 512 * 1024 * 1024)
        : 256 * 1024 * 1024;

    const currentSlot = (await this.device.getVariable("current-slot")) ?? this.info?.currentSlot ?? "a";
    const cp: FlashCheckpoint | null =
      options?.checkpoint ??
      (this.info ? createFlashCheckpoint({ ...this.info, currentSlot }, pkg) : null);

    if (pkg.superEmptyEntry) {
      if (cp?.superWiped) {
        completed++;
        onLog("Skipping super_empty layout wipe (already initialized in checkpoint).");
      } else {
        onLog(`Unpacking ${pkg.superEmptyEntry.filename}...`);
        const superBlob = await this.extractEntry(pkg.superEmptyEntry, (p) => {
          onProgress({
            stage: "super",
            partition: "super",
            action: "unpack",
            stepProgress: p * 0.4,
            overallProgress: (completed + p * 0.4) / totalSteps,
            message: "Preparing super partition table",
          });
        });

        const superName = (await this.device.getVariable("super-partition-name")) || "super";
        onLog(`Updating ${superName} partition layout (wipe)...`);
        await this.device.upload(superName, await superBlob.arrayBuffer(), (p) => {
          onProgress({
            stage: "super",
            partition: superName,
            action: "wipe",
            stepProgress: 0.4 + p * 0.6,
            overallProgress: (completed + 0.4 + p * 0.6) / totalSteps,
            message: `Updating ${superName} layout`,
          });
        });
        await this.device.runCommand(`update-super:${superName}:wipe`);
        completed++;
        onLog(`Updated ${superName} partition table.`);
        if (cp) {
          cp.superWiped = true;
          cp.dynamicDone = [];
          saveFlashCheckpoint(cp);
          options?.onCheckpoint?.({ ...cp });
        }
      }
    }

    const dynamicSkipSet = new Set(cp?.superWiped ? (cp?.dynamicDone ?? []) : []);

    for (const item of pkg.dynamicEntries) {
      if (dynamicSkipSet.has(item.partition)) {
        // Hardware sanity check: confirm the logical partition actually exists with expected size
        const targetPart =
          (await this.device.getVariable(`has-slot:${item.partition}`)) === "yes"
            ? `${item.partition}_${currentSlot}`
            : item.partition;
        const sizeHex = await this.device.getVariable(`partition-size:${targetPart}`);
        const onDeviceBytes = sizeHex ? Number.parseInt(sizeHex, 16) : 0;
        const expectedBytes = Math.ceil(item.sizeBytes / SPARSE_BLOCK_SIZE) * SPARSE_BLOCK_SIZE;

        if (onDeviceBytes >= expectedBytes && onDeviceBytes > 0) {
          completed++;
          onLog(
            `Skipping ${item.partition} (verified in checkpoint & device size ${formatBytes(onDeviceBytes)}).`,
          );
          onProgress({
            stage: "super",
            partition: item.partition,
            action: "verify",
            stepProgress: 1,
            overallProgress: completed / totalSteps,
            message: `Skipped ${item.partition} (checkpoint)`,
          });
          continue;
        }
        onLog(
          `Checkpoint listed ${item.partition}, but device size mismatch (${onDeviceBytes} vs ${expectedBytes}); reflashing.`,
        );
      }

      if (item.sizeBytes > Math.min(maxDl, STREAM_SLICE_CAP)) {
        // Stream directly from ZIP -> <=128 MiB sparse slices -> USB (supports both raw and pre-sparsed images)
        await streamZipEntryToFastboot(
          this.device,
          item,
          maxDl,
          (p) => {
            onProgress({
              stage: "super",
              partition: item.partition,
              action: "flash",
              stepProgress: p,
              overallProgress: (completed + p) / totalSteps,
              message: `Streaming ${item.partition} (${formatBytes(item.sizeBytes)})`,
            });
          },
          onLog,
        );
      } else {
        onLog(`Unpacking ${item.filename} (${formatBytes(item.sizeBytes)})...`);
        const blob = await this.extractEntry(item, (p) => {
          onProgress({
            stage: "super",
            partition: item.partition,
            action: "unpack",
            stepProgress: p * 0.25,
            overallProgress: (completed + p * 0.25) / totalSteps,
            message: `Reading ${item.partition}.img`,
          });
        });

        onLog(`Flashing logical partition ${item.partition}...`);
        await flashBlobSafe(
          this.device,
          item.partition,
          blob,
          maxDl,
          (p) => {
            onProgress({
              stage: "super",
              partition: item.partition,
              action: "flash",
              stepProgress: 0.25 + p * 0.75,
              overallProgress: (completed + 0.25 + p * 0.75) / totalSteps,
              message: `Writing ${item.partition}`,
            });
          },
          onLog,
        );
      }

      completed++;
      onLog(`Finished ${item.partition}.`);
      if (cp) {
        if (!cp.dynamicDone.includes(item.partition)) {
          cp.dynamicDone.push(item.partition);
        }
        saveFlashCheckpoint(cp);
        options?.onCheckpoint?.({ ...cp });
      }
    }

    // Clean wipe: erase userdata & metadata (never skipped)
    onLog("Wiping userdata and metadata...");
    onProgress({
      stage: "wiping",
      partition: "userdata",
      action: "wipe",
      stepProgress: 0.3,
      overallProgress: (totalSteps - 0.6) / totalSteps,
      message: "Erasing userdata",
    });
    await this.device.runCommand("erase:userdata");

    onProgress({
      stage: "wiping",
      partition: "metadata",
      action: "wipe",
      stepProgress: 0.75,
      overallProgress: (totalSteps - 0.2) / totalSteps,
      message: "Erasing metadata",
    });
    await this.device.runCommand("erase:metadata");
    clearFlashCheckpoint();
    onLog("Erased userdata and metadata. Installation complete.");

    onProgress({
      stage: "complete",
      partition: "complete",
      action: "verify",
      stepProgress: 1,
      overallProgress: 1,
      message: "AxionOS v2.9 installed cleanly.",
    });
  }

  public async flashInitBootImage(
    file: File,
    onProgress: (fraction: number) => void,
    onLog: (line: string) => void,
  ): Promise<void> {
    const verifiedProduct = (await this.device.getVariable("product")) ?? "";
    if (verifiedProduct.toLowerCase() !== EXPECTED_PRODUCT) {
      throw new Error(
        `Connected device reports product '${verifiedProduct || "unknown"}', expected '${EXPECTED_PRODUCT}'.`,
      );
    }

    const unlocked = (await this.device.getVariable("unlocked")) ?? "";
    if (unlocked.toLowerCase() !== "yes") {
      throw new Error(`Bootloader reports unlocked='${unlocked || "no"}'.`);
    }

    onLog(`Flashing ${file.name} (${formatBytes(file.size)}) to init_boot...`);
    await this.device.flashBlob("init_boot", file, (p) => {
      onProgress(p);
    });
    onLog("Finished flashing init_boot.");
  }

  public async rebootToSystem(onLog: (line: string) => void): Promise<void> {
    onLog("Rebooting to AxionOS...");
    try {
      await this.device.reboot("", false);
    } catch {
      // Normal when device immediately disconnects on reboot
    }
  }

  public async rebootToRecovery(onLog: (line: string) => void): Promise<void> {
    onLog("Rebooting to Axion Recovery for MindTheGapps...");
    try {
      await this.device.reboot("recovery", false);
    } catch {
      // Normal when device immediately disconnects on reboot
    }
  }
}
