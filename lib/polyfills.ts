// Load before Solana/other libs. Sets Buffer and util on globalThis/window/global.
import { Buffer } from "buffer";
import { inspect, format } from "./util-polyfill";

if (typeof globalThis !== "undefined") {
  (globalThis as unknown as { Buffer: typeof Buffer }).Buffer = Buffer;
  (globalThis as unknown as { global: typeof globalThis }).global = globalThis;
  if (!(globalThis as unknown as { util?: { inspect: unknown; format: unknown } }).util) {
    (globalThis as unknown as { util: { inspect: typeof inspect; format: typeof format } }).util = {
      inspect,
      format,
    };
  }
}
if (typeof window !== "undefined") {
  (window as unknown as { Buffer: typeof Buffer }).Buffer = Buffer;
  (window as unknown as { global: Window }).global = window;
  if (!(window as unknown as { util?: unknown }).util) {
    (window as unknown as { util: { inspect: typeof inspect; format: typeof format } }).util = {
      inspect,
      format,
    };
  }
}
if (typeof global !== "undefined") {
  (global as unknown as { Buffer: typeof Buffer }).Buffer = Buffer;
  if (!(global as unknown as { util?: unknown }).util) {
    (global as unknown as { util: { inspect: typeof inspect; format: typeof format } }).util = {
      inspect,
      format,
    };
  }
}
export { Buffer };
export { inspect, format };
