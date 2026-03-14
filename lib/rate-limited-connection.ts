import { Connection, ConnectionConfig } from "@solana/web3.js";

interface RateLimitConfig {
  maxRequestsPerSecond: number;
  maxConcurrentRequests: number;
  retryDelay: number;
  maxRetries: number;
}

class RateLimitedFetch {
  private requestQueue: Array<() => Promise<unknown>> = [];
  private activeRequests = 0;
  private requestTimestamps: number[] = [];
  private readonly config: RateLimitConfig;

  constructor(config?: RateLimitConfig) {
    this.config = config || {
      maxRequestsPerSecond: 8,
      maxConcurrentRequests: 3,
      retryDelay: 500,
      maxRetries: 5,
    };
  }

  private throttleRequest<T>(requestFn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.requestQueue.push(async () => {
        try {
          resolve(await requestFn());
        } catch (e) {
          reject(e);
        }
      });
      this.processQueue();
    });
  }

  private processQueue(): void {
    if (this.activeRequests >= this.config.maxConcurrentRequests) return;
    const now = Date.now();
    this.requestTimestamps = this.requestTimestamps.filter((t) => now - t < 1000);
    if (this.requestTimestamps.length >= this.config.maxRequestsPerSecond) {
      const waitTime = 1000 - (now - this.requestTimestamps[0]) + 50;
      if (waitTime > 0) {
        setTimeout(() => this.processQueue(), waitTime);
        return;
      }
    }
    const next = this.requestQueue.shift();
    if (!next) return;
    this.activeRequests++;
    this.requestTimestamps.push(Date.now());
    next().finally(() => {
      this.activeRequests--;
      setTimeout(() => this.processQueue(), 0);
    });
  }

  async fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    let retries = 0;
    while (retries <= this.config.maxRetries) {
      try {
        const response = (await this.throttleRequest(() => fetch(input, init))) as Response;
        if (response.status === 429 && retries < this.config.maxRetries) {
          retries++;
          await new Promise((r) => setTimeout(r, this.config.retryDelay * Math.pow(2, retries - 1)));
          continue;
        }
        return response;
      } catch (e: unknown) {
        const err = e as { message?: string; code?: number; status?: number };
        const is429 = err?.message?.includes("429") || err?.code === 429 || err?.status === 429;
        if (is429 && retries < this.config.maxRetries) {
          retries++;
          await new Promise((r) => setTimeout(r, this.config.retryDelay * Math.pow(2, retries - 1)));
          continue;
        }
        throw e;
      }
    }
    throw new Error("Max retries exceeded");
  }
}

export function createRateLimitedConnection(
  endpoint: string,
  commitment: "confirmed" | "finalized" | "processed" = "confirmed",
  config?: RateLimitConfig
): Connection {
  const wrapper = new RateLimitedFetch(config);
  return new Connection(endpoint, {
    commitment,
    fetch: wrapper.fetch.bind(wrapper),
  } as ConnectionConfig);
}
