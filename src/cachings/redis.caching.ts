import type { RedisClientType } from "redis";
import type { ICaching } from "../caching";
import { ItemStat } from "../facade";
import { CachingBase } from "./caching.base";

export class RedisCaching extends CachingBase implements ICaching {
    private _isConnected = false;

    constructor(private readonly _client: RedisClientType<any>) {
        super();
    }

    public async get(key: string): Promise<string | null>;
    public async get<T = object>(key: string, options?: { parse?(value: string): T }): Promise<T | null>;
    public async get<T = object>(key: string, options?: { defaultValue: T; parse?(value: string): T }): Promise<T>;
    public async get<T = object>(
        key: string,
        options?: { defaultValue?: T; parse?(value: string): T }
    ): Promise<T | string | null> {
        await this.checkConnection();

        const value = await this._client.get(key);
        if (!value) {
            return options?.defaultValue ?? null;
        }

        return options?.parse ? options.parse(value) : JSON.parse(value);
    }

    public async set<T = string | object>(
        key: string,
        value: T,
        options?: {
            stringify?(value: T): string;
            timeToLiveInSeconds?: number;
        }
    ): Promise<boolean> {
        await this.checkConnection();

        const val = this.stringify(value, options?.stringify);
        if (!val) {
            return false;
        }

        return this._client.set(key, val, { EX: options?.timeToLiveInSeconds }).then((result) => result === "OK");
    }

    public async has(key: string): Promise<boolean> {
        return this.checkConnection().then(() => this._client.exists(key).then((exists) => exists === 1));
    }

    public async delete(key: string): Promise<boolean> {
        return this.checkConnection().then(() => this._client.del(key).then((deleted) => deleted === 1));
    }

    public async clear(): Promise<void> {
        await this.checkConnection().then(() => this._client.flushAll());
    }

    public async keys(): Promise<string[]> {
        await this.checkConnection();

        return this._client.keys("*");
    }

    public async stats(): Promise<{ keys: number; size: number }>;
    public async stats(key: string): Promise<ItemStat | null>;
    public async stats(key?: string): Promise<{ keys: number; size: number } | ItemStat | null> {
        return Promise.resolve({ keys: 0, size: 0 });
    }

    private async checkConnection(): Promise<void> {
        if (this._isConnected) {
            return;
        }

        const isConnected = await this._client
            .ping()
            .then((ping: any) => ping === "PONG")
            .catch(() => false);
        if (!isConnected) {
            await this._client.connect();
        }

        this._isConnected = isConnected;
    }
}
