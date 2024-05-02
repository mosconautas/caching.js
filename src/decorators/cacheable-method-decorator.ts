import { ArgumentNullException } from "@mosconautas/error";
import type { ICaching } from "../caching";

export function Cacheable(settings?: Cacheable.Settings) {
    return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
        if (process.env.NODE_ENV === "test" && (settings?.ignoreInTests ?? true)) {
            return;
        }

        const originalMethod = descriptor.value;
        const methodName = `${target.constructor.name}.${propertyKey}`;
        const resolver = settings?.key ?? ((...args: any[]) => `${methodName}:${JSON.stringify(args)}`);

        descriptor.value = async function (...args: any[]) {
            const key = typeof resolver === "string" ? resolver : resolver(...args);
            const cache = settings?.factory ? settings?.factory() : Cacheable.get();

            return await cache.wrap(
                settings?.prefix ? `${settings.prefix}:${key}` : key,
                () => originalMethod.call(this, ...args),
                {
                    parse: settings?.parse,
                    stringify: settings?.stringify,
                    timeToLiveInSeconds: settings?.timeToLiveInSeconds,
                }
            );
        };
    };
}

export namespace Cacheable {
    let _caching: ICaching | null;

    export function get() {
        if (!_caching) {
            throw new ArgumentNullException("caching");
        }

        return _caching;
    }

    export function set(caching: ICaching) {
        _caching = caching;
    }

    export interface Settings {
        key?: string | ((...args: any[]) => string);
        prefix?: string;
        parse?: (value: string) => any;
        factory?: () => ICaching;
        timeToLiveInSeconds?: number;
        stringify?: (value: any) => string;
        ignoreInTests?: boolean;
    }
}
