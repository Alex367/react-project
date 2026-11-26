import type { Mock } from "vitest";

/** The only fields the services read off a generated-client result. */
export interface ApiStub {
    status: number;
    data?: unknown;
    error?: { message?: string };
}

/**
 * The generated client resolves to an Axios response union that is impractical to build in full.
 * Services touch `status`, `data` and `error` only, so tests stub those three and cast here.
 */
export function stub(fn: unknown): Mock {
    return fn as Mock;
}
