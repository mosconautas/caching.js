import type { IJsonWebTokenVerifier } from "@mosconautas/crypto";
import { DomainError } from "@mosconautas/error";
import { IBearerToken } from "../authorization";

export class JsonWebTokenBearerToken implements IBearerToken {
    constructor(
        private readonly _jsonWebTokenVerifier: IJsonWebTokenVerifier,
        private readonly _settings?: {
            secret?: string;
        }
    ) {}

    public async verify(token: string, secret?: string): Promise<boolean> {
        if (!token.startsWith("Bearer ")) {
            return false;
        }

        const secretOrSettings = secret || this._settings?.secret;
        if (!secretOrSettings) {
            throw new DomainError(
                "json-web-token-bearer-token/missing-secret",
                "Secret is required to verify the token"
            );
        }

        return await this._jsonWebTokenVerifier
            .verify({
                token: token.split(" ")[1],
                secret: secretOrSettings,
            })
            .catch(() => null);
    }
}
