declare module "android-fastboot" {
  export type FlashProgressCallback = (progress: number) => void;
  export type ReconnectCallback = () => void;

  export interface CommandResponse {
    text: string;
    dataSize?: string;
  }

  export class UsbError extends Error {
    constructor(message: string);
  }

  export class FastbootError extends Error {
    status: string;
    bootloaderMessage: string;
    constructor(status: string, message: string);
  }

  export class TimeoutError extends Error {
    timeout: number;
    constructor(timeout: number);
  }

  export class FastbootDevice {
    device: USBDevice | null;
    readonly isConnected: boolean;
    connect(): Promise<void>;
    waitForDisconnect(): Promise<void>;
    waitForConnect(onReconnect?: ReconnectCallback): Promise<void>;
    runCommand(command: string): Promise<CommandResponse>;
    getVariable(varName: string): Promise<string | null>;
    upload(
      partition: string,
      buffer: ArrayBuffer,
      onProgress?: FlashProgressCallback,
    ): Promise<void>;
    reboot(target?: string, wait?: boolean, onReconnect?: ReconnectCallback): Promise<void>;
    flashBlob(
      partition: string,
      blob: Blob,
      onProgress?: FlashProgressCallback,
    ): Promise<void>;
    bootBlob(
      blob: Blob,
      onProgress?: FlashProgressCallback,
    ): Promise<void>;
  }

  export function setDebugLevel(level: number): void;
}
