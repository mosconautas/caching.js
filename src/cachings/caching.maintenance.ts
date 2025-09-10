import { ICachingCleanup } from "../caching";

export class CachingMaintenance {
    private _interval: number | null;
    private readonly _cleanups: ICachingCleanup[] = [];

    constructor(private readonly _intervalInSeconds: number) {
        this._interval = null;
    }

    public start() {
        if (this._interval) {
            return;
        }

        this._interval = setInterval(async () => {
            await Promise.all(this._cleanups.map((c) => c.cleanup()));
        }, this._intervalInSeconds * 1000) as unknown as number;
    }

    public stop(): void {
        if (!this._interval) {
            return;
        }

        clearInterval(this._interval);
    }

    public attach(_caching: ICachingCleanup): void {
        if (!_caching.cleanup || typeof _caching.cleanup !== "function") {
            throw new Error("Caching instance must implement ICachingCleanup interface.");
        }

        this._cleanups.push(_caching);
    }

    public detach(_caching: ICachingCleanup): void {
        const index = this._cleanups.indexOf(_caching);
        if (index === -1) {
            return;
        }

        this._cleanups.splice(index, 1);
    }
}
