import type { ICaching } from "../caching";
import { InMemoryCaching } from "../cachings";

export function Cacheable(options?: Cacheable.Options) {
	return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
		if (process.env.NODE_ENV === "test" && (options?.ignoreInTests ?? true)) {
			return;
		}

		const originalMethod = descriptor.value;
		const methodName = `${target.constructor.name}.${propertyKey}`;

		descriptor.value = async function (...args: any[]) {
			const key = options?.key ?? `${methodName}:${JSON.stringify(args)}`;
			const cache = options?.factory ? options?.factory() : InMemoryCaching.global;

			return await cache.wrap(
				options?.prefix ? `${options.prefix}:${key}` : key,
				() => originalMethod.call(this, ...args),
				{
					parse: options?.parse,
					stringify: options?.stringify,
					timeToLiveInSeconds: options?.timeToLiveInSeconds,
				},
			);
		};
	};
}

export namespace Cacheable {
	export interface Options {
		key?: string;
		prefix?: string;
		parse?: (value: string) => any;
		factory?: () => ICaching;
		timeToLiveInSeconds?: number;
		stringify?: (value: any) => string;
		ignoreInTests?: boolean;
	}
}
