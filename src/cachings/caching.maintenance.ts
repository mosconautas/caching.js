import { ICaching, ICachingCleanup, ICachingClear } from "../caching";

export class CachingMaintenance implements ICachingCleanup, ICachingClear {
    private _interval: number | null;

    public readonly caching: ICaching[] = [];

    constructor(private readonly _intervalInSeconds: number) {
        this._interval = null;
    }

    public start() {
        if (this._interval) {
            return;
        }

        this._interval = setInterval(async () => this.cleanup(), this._intervalInSeconds * 1000) as unknown as number;
    }

    public stop(): void {
        if (!this._interval) {
            return;
        }

        clearInterval(this._interval);
    }

    public attach(_caching: ICaching): void {
        if (!_caching.cleanup || typeof _caching.cleanup !== "function") {
            throw new Error("Caching instance must implement ICachingCleanup | interface.");
        }

        this.caching.push(_caching);
    }

    public detach(caching: ICaching): void {
        const index = this.caching.indexOf(caching);
        if (index === -1) {
            return;
        }

        this.caching.splice(index, 1);
    }

    public async clear() {
        await Promise.all(this.caching.map(async (caching) => caching.clear()));
    }

    public async cleanup() {
        await Promise.all(this.caching.map(async (caching) => caching.cleanup()));
    }
}
