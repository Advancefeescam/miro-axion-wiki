// Streaming Android Sparse Image v1.0 resparser (matches AOSP libsparse / simg2simg).
// Splits arbitrary multi-GB pre-sparsed images (CHUNK_RAW / CHUNK_FILL / CHUNK_DONT_CARE / CHUNK_CRC32)
// into standalone <= maxOutputBytes Android Sparse v1.0 payloads on exact block boundaries
// using a single fixed-size reusable staging buffer (no multi-GB RAM spikes in Chromium).

export const SPARSE_MAGIC = 0xed26ff3a;
export const SPARSE_HEADER_SIZE = 28;
export const SPARSE_CHUNK_HEADER_SIZE = 12;
export const SPARSE_BLOCK_SIZE = 4096;

export const CHUNK_RAW = 0xcac1;
export const CHUNK_FILL = 0xcac2;
export const CHUNK_DONT_CARE = 0xcac3;
export const CHUNK_CRC32 = 0xcac4;

export interface SparseHeader {
  majorVersion: number;
  minorVersion: number;
  fileHdrSz: number;
  chunkHdrSz: number;
  blkSz: number;
  totalBlks: number;
  totalChunks: number;
  imageChecksum: number;
  rawSizeBytes: number;
}

export interface EmittedSparseSliceInfo {
  sliceIndex: number;
  outBlockCursor: number;
  totalBlocks: number;
  payloadBytes: number;
}

export function isSparseMagic(bytes: Uint8Array): boolean {
  if (bytes.byteLength < 4) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, 4);
  return view.getUint32(0, true) === SPARSE_MAGIC;
}

export function parseSparseHeader(bytes: Uint8Array): SparseHeader {
  if (bytes.byteLength < SPARSE_HEADER_SIZE) {
    throw new Error(`Sparse header truncated (${bytes.byteLength} bytes).`);
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, SPARSE_HEADER_SIZE);
  const magic = view.getUint32(0, true);
  if (magic !== SPARSE_MAGIC) {
    throw new Error(`Invalid Android sparse magic: 0x${magic.toString(16)}`);
  }
  const majorVersion = view.getUint16(4, true);
  const minorVersion = view.getUint16(6, true);
  const fileHdrSz = view.getUint16(8, true);
  const chunkHdrSz = view.getUint16(10, true);
  const blkSz = view.getUint32(12, true);
  const totalBlks = view.getUint32(16, true);
  const totalChunks = view.getUint32(20, true);
  const imageChecksum = view.getUint32(24, true);

  if (majorVersion !== 1) {
    throw new Error(`Unsupported Android sparse version ${majorVersion}.${minorVersion}`);
  }
  if (fileHdrSz < SPARSE_HEADER_SIZE || chunkHdrSz < SPARSE_CHUNK_HEADER_SIZE) {
    throw new Error(`Invalid sparse header sizes: file=${fileHdrSz}, chunk=${chunkHdrSz}`);
  }
  if (blkSz === 0 || blkSz % 4 !== 0) {
    throw new Error(`Invalid sparse block size: ${blkSz}`);
  }
  if (totalBlks === 0) {
    throw new Error("Sparse image declares 0 total blocks.");
  }

  return {
    majorVersion,
    minorVersion,
    fileHdrSz,
    chunkHdrSz,
    blkSz,
    totalBlks,
    totalChunks,
    imageChecksum,
    rawSizeBytes: totalBlks * blkSz,
  };
}

interface OutChunk {
  type: number;
  blocks: number;
  rawStart?: number;
  rawLen?: number;
  fillVal?: number;
}

const enum ParserState {
  SkipFileHdrExtra = 0,
  ReadChunkHdr = 1,
  ReadFillData = 2,
  SkipCrcData = 3,
  StreamRawData = 4,
  Done = 5,
}

/**
 * Feeds bytes of an Android Sparse v1.0 stream (starting immediately after the initial 28-byte
 * file header) and emits standalone, spec-compliant sparse sub-images each <= maxOutputBytes.
 */
export class StreamingSparseResparser {
  private readonly header: SparseHeader;
  private readonly maxOutputBytes: number;
  private readonly onEmitSlice: (
    buf: ArrayBuffer,
    info: EmittedSparseSliceInfo,
  ) => Promise<void>;

  private readonly rawStaging: Uint8Array;
  private readonly hdrBuf: Uint8Array;
  private hdrBufLen = 0;

  private readonly smallBuf = new Uint8Array(4);
  private smallBufLen = 0;

  private state: ParserState;
  private skipExtraRemaining: number;
  private chunksRead = 0;

  // Current input chunk tracking
  private curChunkBlocks = 0;
  private rawBytesRemaining = 0;
  private activeRawBytesLeftInSlice = 0;
  private activeRawChunk: OutChunk | null = null;

  // Current output slice state
  private outChunks: OutChunk[] = [];
  private outOverheadBytes = SPARSE_HEADER_SIZE;
  private rawUsed = 0;
  private hasPayload = false;
  private currentOutBlock = 0;
  private emittedCount = 0;

  constructor(
    header: SparseHeader,
    maxOutputBytes: number,
    onEmitSlice: (buf: ArrayBuffer, info: EmittedSparseSliceInfo) => Promise<void>,
  ) {
    const minNeeded = SPARSE_HEADER_SIZE + SPARSE_CHUNK_HEADER_SIZE * 3 + header.blkSz;
    if (maxOutputBytes < minNeeded) {
      throw new Error(
        `maxOutputBytes (${maxOutputBytes}) is too small for block size ${header.blkSz}.`,
      );
    }
    this.header = header;
    this.maxOutputBytes = maxOutputBytes;
    this.onEmitSlice = onEmitSlice;

    // Worst-case RAW payload inside a single slice fits within maxOutputBytes - header - 3 chunk headers
    const maxRawCap = Math.max(
      header.blkSz,
      maxOutputBytes - SPARSE_HEADER_SIZE - SPARSE_CHUNK_HEADER_SIZE * 2,
    );
    this.rawStaging = new Uint8Array(maxRawCap);
    this.hdrBuf = new Uint8Array(header.chunkHdrSz);

    this.skipExtraRemaining = header.fileHdrSz - SPARSE_HEADER_SIZE;
    this.state =
      this.skipExtraRemaining > 0
        ? ParserState.SkipFileHdrExtra
        : header.totalChunks > 0
          ? ParserState.ReadChunkHdr
          : ParserState.Done;
  }

  private ensureLeadingSkip(): void {
    if (this.outChunks.length === 0 && this.currentOutBlock > 0) {
      this.outChunks.push({ type: CHUNK_DONT_CARE, blocks: this.currentOutBlock });
      this.outOverheadBytes += SPARSE_CHUNK_HEADER_SIZE;
    }
  }

  private appendDontCare(blocks: number): void {
    if (blocks === 0) return;
    const last = this.outChunks[this.outChunks.length - 1];
    if (last && last.type === CHUNK_DONT_CARE) {
      last.blocks += blocks;
    } else {
      this.outChunks.push({ type: CHUNK_DONT_CARE, blocks });
      this.outOverheadBytes += SPARSE_CHUNK_HEADER_SIZE;
    }
  }

  private resetSliceState(): void {
    this.outChunks = [];
    this.outOverheadBytes = SPARSE_HEADER_SIZE;
    this.rawUsed = 0;
    this.hasPayload = false;
    this.activeRawChunk = null;
    this.activeRawBytesLeftInSlice = 0;
  }

  private async emitCurrentSlice(forceEmitEmpty = false): Promise<void> {
    if (!this.hasPayload && !forceEmitEmpty) {
      this.resetSliceState();
      return;
    }

    if (forceEmitEmpty && this.outChunks.length === 0) {
      this.appendDontCare(this.header.totalBlks);
    } else if (this.currentOutBlock < this.header.totalBlks) {
      this.appendDontCare(this.header.totalBlks - this.currentOutBlock);
    }

    let totalSize = SPARSE_HEADER_SIZE;
    let totalBlocksCheck = 0;
    for (const c of this.outChunks) {
      totalBlocksCheck += c.blocks;
      if (c.type === CHUNK_RAW) {
        totalSize += SPARSE_CHUNK_HEADER_SIZE + (c.rawLen ?? 0);
      } else if (c.type === CHUNK_FILL) {
        totalSize += SPARSE_CHUNK_HEADER_SIZE + 4;
      } else {
        totalSize += SPARSE_CHUNK_HEADER_SIZE;
      }
    }

    if (totalBlocksCheck !== this.header.totalBlks) {
      throw new Error(
        `Internal sparse resparser block mismatch: emitted ${totalBlocksCheck} vs expected ${this.header.totalBlks}`,
      );
    }
    if (totalSize > this.maxOutputBytes) {
      throw new Error(
        `Internal sparse resparser exceeded maxOutputBytes (${totalSize} > ${this.maxOutputBytes})`,
      );
    }

    const out = new ArrayBuffer(totalSize);
    const view = new DataView(out);
    const arr = new Uint8Array(out);

    view.setUint32(0, SPARSE_MAGIC, true);
    view.setUint16(4, 1, true);
    view.setUint16(6, 0, true);
    view.setUint16(8, SPARSE_HEADER_SIZE, true);
    view.setUint16(10, SPARSE_CHUNK_HEADER_SIZE, true);
    view.setUint32(12, this.header.blkSz, true);
    view.setUint32(16, this.header.totalBlks, true);
    view.setUint32(20, this.outChunks.length, true);
    view.setUint32(24, 0, true);

    let offset = SPARSE_HEADER_SIZE;
    for (const c of this.outChunks) {
      let payloadLen = 0;
      if (c.type === CHUNK_RAW) payloadLen = c.rawLen ?? 0;
      else if (c.type === CHUNK_FILL) payloadLen = 4;

      view.setUint16(offset, c.type, true);
      view.setUint16(offset + 2, 0, true);
      view.setUint32(offset + 4, c.blocks, true);
      view.setUint32(offset + 8, SPARSE_CHUNK_HEADER_SIZE + payloadLen, true);
      offset += SPARSE_CHUNK_HEADER_SIZE;

      if (c.type === CHUNK_RAW && payloadLen > 0) {
        const start = c.rawStart ?? 0;
        arr.set(this.rawStaging.subarray(start, start + payloadLen), offset);
        offset += payloadLen;
      } else if (c.type === CHUNK_FILL) {
        view.setUint32(offset, c.fillVal ?? 0, true);
        offset += 4;
      }
    }

    const sliceIndex = ++this.emittedCount;
    const outBlockCursor = this.currentOutBlock;
    this.resetSliceState();

    await this.onEmitSlice(out, {
      sliceIndex,
      outBlockCursor,
      totalBlocks: this.header.totalBlks,
      payloadBytes: totalSize,
    });
  }

  private advanceToNextChunk(): void {
    this.chunksRead++;
    this.hdrBufLen = 0;
    this.smallBufLen = 0;
    this.state =
      this.chunksRead >= this.header.totalChunks ? ParserState.Done : ParserState.ReadChunkHdr;
  }

  private async openRawSegmentInSlice(): Promise<void> {
    const needLeading = this.outChunks.length === 0 && this.currentOutBlock > 0 ? SPARSE_CHUNK_HEADER_SIZE : 0;
    // Budget reserves: leading skip (if empty), new RAW chunk header, and trailing skip
    const availForRaw =
      this.maxOutputBytes -
      this.outOverheadBytes -
      this.rawUsed -
      needLeading -
      SPARSE_CHUNK_HEADER_SIZE * 2;
    let maxBlocks = Math.floor(availForRaw / this.header.blkSz);

    if (maxBlocks <= 0) {
      await this.emitCurrentSlice();
      const freshLeading = this.currentOutBlock > 0 ? SPARSE_CHUNK_HEADER_SIZE : 0;
      const freshAvail =
        this.maxOutputBytes -
        SPARSE_HEADER_SIZE -
        freshLeading -
        SPARSE_CHUNK_HEADER_SIZE * 2;
      maxBlocks = Math.floor(freshAvail / this.header.blkSz);
      if (maxBlocks <= 0) {
        throw new Error("maxOutputBytes too small to fit a single sparse RAW block.");
      }
    }

    this.ensureLeadingSkip();
    const seg: OutChunk = {
      type: CHUNK_RAW,
      blocks: 0,
      rawStart: this.rawUsed,
      rawLen: 0,
    };
    this.outChunks.push(seg);
    this.outOverheadBytes += SPARSE_CHUNK_HEADER_SIZE;
    this.hasPayload = true;
    this.activeRawChunk = seg;
    this.activeRawBytesLeftInSlice = maxBlocks * this.header.blkSz;
  }

  public async push(chunk: Uint8Array): Promise<void> {
    let pos = 0;
    while (pos < chunk.byteLength) {
      if (this.state === ParserState.SkipFileHdrExtra) {
        const skip = Math.min(this.skipExtraRemaining, chunk.byteLength - pos);
        this.skipExtraRemaining -= skip;
        pos += skip;
        if (this.skipExtraRemaining === 0) {
          this.state =
            this.header.totalChunks > 0 ? ParserState.ReadChunkHdr : ParserState.Done;
        }
        continue;
      }

      if (this.state === ParserState.ReadChunkHdr) {
        const need = this.header.chunkHdrSz - this.hdrBufLen;
        const take = Math.min(need, chunk.byteLength - pos);
        this.hdrBuf.set(chunk.subarray(pos, pos + take), this.hdrBufLen);
        this.hdrBufLen += take;
        pos += take;

        if (this.hdrBufLen < this.header.chunkHdrSz) continue;

        const chView = new DataView(this.hdrBuf.buffer, this.hdrBuf.byteOffset, 12);
        const chunkType = chView.getUint16(0, true);
        const chunkSz = chView.getUint32(4, true);
        const totalSz = chView.getUint32(8, true);
        const dataLen = totalSz - this.header.chunkHdrSz;

        if (totalSz < this.header.chunkHdrSz) {
          throw new Error(
            `Corrupt sparse chunk #${this.chunksRead}: total_sz=${totalSz} < chunk_hdr_sz=${this.header.chunkHdrSz}`,
          );
        }

        this.curChunkBlocks = chunkSz;

        if (chunkType === CHUNK_DONT_CARE) {
          if (dataLen !== 0) {
            throw new Error(`Corrupt DONT_CARE chunk #${this.chunksRead}: dataLen=${dataLen}`);
          }
          if (this.hasPayload && chunkSz > 0) {
            // Check whether appending this DONT_CARE header (plus a trailing DONT_CARE) still fits
            const lastIsSkip =
              this.outChunks.length > 0 &&
              this.outChunks[this.outChunks.length - 1].type === CHUNK_DONT_CARE;
            const extraHdr = lastIsSkip ? 0 : SPARSE_CHUNK_HEADER_SIZE;
            if (
              this.outOverheadBytes + this.rawUsed + extraHdr + SPARSE_CHUNK_HEADER_SIZE >
              this.maxOutputBytes
            ) {
              await this.emitCurrentSlice();
            } else {
              this.appendDontCare(chunkSz);
            }
          }
          this.currentOutBlock += chunkSz;
          this.advanceToNextChunk();
          continue;
        }

        if (chunkType === CHUNK_FILL) {
          if (dataLen !== 4) {
            throw new Error(`Corrupt FILL chunk #${this.chunksRead}: dataLen=${dataLen}`);
          }
          this.smallBufLen = 0;
          this.state = ParserState.ReadFillData;
          continue;
        }

        if (chunkType === CHUNK_CRC32) {
          if (dataLen !== 4) {
            throw new Error(`Corrupt CRC32 chunk #${this.chunksRead}: dataLen=${dataLen}`);
          }
          this.smallBufLen = 0;
          this.state = ParserState.SkipCrcData;
          continue;
        }

        if (chunkType === CHUNK_RAW) {
          const expectedDataLen = chunkSz * this.header.blkSz;
          if (dataLen !== expectedDataLen) {
            throw new Error(
              `Corrupt RAW chunk #${this.chunksRead}: dataLen=${dataLen} != chunk_sz*blk_sz (${expectedDataLen})`,
            );
          }
          if (expectedDataLen === 0) {
            this.advanceToNextChunk();
            continue;
          }
          this.rawBytesRemaining = expectedDataLen;
          this.activeRawChunk = null;
          this.activeRawBytesLeftInSlice = 0;
          this.state = ParserState.StreamRawData;
          continue;
        }

        throw new Error(
          `Unknown Android sparse chunk type 0x${chunkType.toString(16)} at chunk #${this.chunksRead}`,
        );
      }

      if (this.state === ParserState.ReadFillData) {
        const take = Math.min(4 - this.smallBufLen, chunk.byteLength - pos);
        this.smallBuf.set(chunk.subarray(pos, pos + take), this.smallBufLen);
        this.smallBufLen += take;
        pos += take;

        if (this.smallBufLen < 4) continue;

        const fillVal = new DataView(this.smallBuf.buffer, 0, 4).getUint32(0, true);
        if (this.curChunkBlocks > 0) {
          const needLeading =
            this.outChunks.length === 0 && this.currentOutBlock > 0 ? SPARSE_CHUNK_HEADER_SIZE : 0;
          const fillBytes = SPARSE_CHUNK_HEADER_SIZE + 4;
          if (
            this.outOverheadBytes +
              this.rawUsed +
              needLeading +
              fillBytes +
              SPARSE_CHUNK_HEADER_SIZE >
            this.maxOutputBytes
          ) {
            await this.emitCurrentSlice();
          }
          this.ensureLeadingSkip();
          this.outChunks.push({ type: CHUNK_FILL, blocks: this.curChunkBlocks, fillVal });
          this.outOverheadBytes += fillBytes;
          this.hasPayload = true;
          this.currentOutBlock += this.curChunkBlocks;
        }
        this.advanceToNextChunk();
        continue;
      }

      if (this.state === ParserState.SkipCrcData) {
        const take = Math.min(4 - this.smallBufLen, chunk.byteLength - pos);
        this.smallBufLen += take;
        pos += take;
        if (this.smallBufLen === 4) {
          this.advanceToNextChunk();
        }
        continue;
      }

      if (this.state === ParserState.StreamRawData) {
        if (!this.activeRawChunk || this.activeRawBytesLeftInSlice === 0) {
          await this.openRawSegmentInSlice();
        }

        const take = Math.min(
          chunk.byteLength - pos,
          this.activeRawBytesLeftInSlice,
          this.rawBytesRemaining,
        );
        this.rawStaging.set(chunk.subarray(pos, pos + take), this.rawUsed);
        this.rawUsed += take;
        this.activeRawChunk!.rawLen = (this.activeRawChunk!.rawLen ?? 0) + take;
        this.activeRawBytesLeftInSlice -= take;
        this.rawBytesRemaining -= take;
        pos += take;

        if (this.rawBytesRemaining === 0) {
          const segBytes = this.activeRawChunk!.rawLen ?? 0;
          const segBlocks = segBytes / this.header.blkSz;
          this.activeRawChunk!.blocks = segBlocks;
          this.currentOutBlock += segBlocks;
          this.activeRawChunk = null;
          this.activeRawBytesLeftInSlice = 0;
          this.advanceToNextChunk();
        } else if (this.activeRawBytesLeftInSlice === 0) {
          const segBytes = this.activeRawChunk!.rawLen ?? 0;
          const segBlocks = segBytes / this.header.blkSz;
          this.activeRawChunk!.blocks = segBlocks;
          this.currentOutBlock += segBlocks;
          await this.emitCurrentSlice();
        }
        continue;
      }

      if (this.state === ParserState.Done) {
        // Ignore any trailing zero-padding beyond declared chunks if present, or break
        break;
      }
    }
  }

  public async finish(): Promise<number> {
    if (this.state !== ParserState.Done || this.chunksRead !== this.header.totalChunks) {
      throw new Error(
        `Truncated sparse image stream: parsed ${this.chunksRead}/${this.header.totalChunks} chunks (state=${this.state}).`,
      );
    }
    if (this.currentOutBlock !== this.header.totalBlks) {
      throw new Error(
        `Sparse image block count mismatch: read ${this.currentOutBlock} blocks, header declared ${this.header.totalBlks}.`,
      );
    }

    if (this.hasPayload) {
      await this.emitCurrentSlice();
    } else if (this.emittedCount === 0) {
      await this.emitCurrentSlice(true);
    }
    return this.emittedCount;
  }
}
