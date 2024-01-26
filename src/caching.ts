export interface ICaching
	extends ICachingGetter,
		ICachingSetter,
		ICachingWrapper,
		ICachingHas,
		ICachingDelete,
		ICachingClear {}

export type CachingTransform<T> = (value: string) => T;

export interface ICachingGetter {
	/**
	 * @description Get cache value by key
	 */
	get(key: string): Promise<string | null>;
	get<T = string | object>(key: string, options?: { parse?(value: string): T }): Promise<T | null>;
	get<T = string | object>(key: string, options?: { defaultValue: T; parse?(value: string): T }): Promise<T>;
}

export interface ICachingSetter {
	/**
	 * @description Set cache value by key
	 */
	set<T = string | object>(
		key: string,
		value: T,
		options?: {
			timeToLiveInSeconds?: number;
			stringify?(value: T): string;
		},
	): Promise<boolean>;
}

export interface ICachingWrapper {
	/**
	 * @description Wrap callback with cache
	 */
	wrap<T = object>(
		key: string,
		callback: () => Promise<T> | T,
		options?: {
			timeToLiveInSeconds?: number;
			parse?(value: string): T;
			stringify?(value: T): string;
		},
	): Promise<T>;
}

export interface ICachingHas {
	/**
	 * @description Check if cache key exists
	 */
	has(key: string): Promise<boolean>;
}

export interface ICachingDelete {
	/**
	 * @description Delete cache key
	 */
	delete(key: string): Promise<boolean>;
}

export interface ICachingClear {
	/**
	 * @description Clear all cache
	 */
	clear(): Promise<void>;
}
