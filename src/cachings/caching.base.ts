import type { ICaching } from "../caching";

export abstract class CachingBase implements ICaching {
    public abstract get(key: string): Promise<string | null>;
    public abstract get<T = object>(key: string, options?: { parse?(value: string): T }): Promise<T | null>;
    public abstract get<T = object>(key: string, options?: { default: T; parse?(value: string): T }): Promise<T>;
    public abstract set<T = string | object>(
        key: string,
        value: T,
        options?: {
            timeToLiveInSeconds?: number;
            stringify?(value: T): string;
        }
    ): Promise<boolean>;
    public abstract has(key: string): Promise<boolean>;
    public abstract delete(key: string): Promise<boolean>;
    public abstract keys(): Promise<string[]>;
    public abstract stats(): Promise<{ keys: number; size: number }>;
    public abstract stats(key: string): Promise<{ value: string; storedAt: number; expiresAt: number | null } | null>;
    public abstract clear(): Promise<void>;

    public async wrap<T = object>(
        key: string,
        callback: () => Promise<T> | T,
        options?: {
            timeToLiveInSeconds?: number;
            parse?(value: string): T;
            stringify?(value: T): string;
        }
    ): Promise<T> {
        const value = await this.get<T>(key, {
            parse: options?.parse,
        });
        if (value !== null) {
            return value;
        }

        const output = await callback();
        if (output === null || output === undefined) {
            return output;
        }

        const saved = await this.set(key, output, {
            stringify: options?.stringify,
            timeToLiveInSeconds: options?.timeToLiveInSeconds,
        });
        if (saved === false) {
            throw new Error(`Unable to save cache for key: ${key}`);
        }

        return output;
    }

    public cleanup(): Promise<void> {
        return Promise.resolve();
    }

    protected stringify<T = object>(value: T, transform?: (value: T) => string): string {
        if (transform) {
            return transform(value);
        }

        return typeof value === "string" ? value : JSON.stringify(value);
    }
}
