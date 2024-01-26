import type { ICaching } from "../caching";
import { CachingBase } from "./caching-base";

export class InMemoryCaching extends CachingBase implements ICaching {
	private static _global: InMemoryCaching;
	public static get global(): InMemoryCaching {
		if (!InMemoryCaching._global) {
			InMemoryCaching._global = new InMemoryCaching();
		}

		return InMemoryCaching._global;
	}

	public readonly cache: Map<string, InMemoryCache.Value>;

	constructor(cache?: Map<string, InMemoryCache.Value>) {
		super();

		this.cache = cache ?? new Map<string, InMemoryCache.Value>();
	}

	public async get(key: string): Promise<string | null>;
	public async get<T = object>(key: string, options?: { parse?(value: string): T }): Promise<T | null>;
	public async get<T = object>(key: string, options?: { defaultValue: T; parse?(value: string): T }): Promise<T>;
	public async get<T = object>(
		key: string,
		options?: { defaultValue?: T; parse?(value: string): T },
	): Promise<T | string | null> {
		const value = this.cache.get(key);
		if (!value) {
			return options?.defaultValue ?? null;
		}

		if (value.expires !== null && value.expires < Date.now()) {
			this.delete(key);

			return options?.defaultValue ?? null;
		}

		return options?.parse ? options.parse(value.value) : value.value;
	}

	public async set<T = string | object>(
		key: string,
		value: T,
		options?: {
			stringify?(value: T): string;
			timeToLiveInSeconds?: number;
		},
	): Promise<boolean> {
		const timeToLiveInSeconds = options?.timeToLiveInSeconds ?? null;

		const val = options?.stringify ? options.stringify(value) : value;
		if (val === null || val === undefined) {
			return false;
		}

		try {
			this.cache.set(key, {
				value: val,
				expires: timeToLiveInSeconds ? Date.now() + timeToLiveInSeconds * 1000 : null,
			});

			return true;
		} catch (error) {
			return false;
		}
	}

	public async has(key: string): Promise<boolean> {
		return this.cache.has(key);
	}

	public async delete(key: string): Promise<boolean> {
		return this.cache.delete(key);
	}

	public async clear(): Promise<void> {
		this.cache.clear();
	}
}

export namespace InMemoryCache {
	export interface Value {
		value: any;
		expires: number | null;
	}
}
