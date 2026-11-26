export class ApiError extends Error {
    status?: number;
    retryValue?: number;
    errorName?: string;

    constructor(message: string, status?: number, retryValue?: number, errorName?: string) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.retryValue = retryValue;
        this.errorName = errorName;
    }
}

/**
 * Reads a `Retry-After` header value and returns whole seconds to wait.
 * Only the delta-seconds form is supported (the API documents seconds); an
 * HTTP-date, an empty value, or anything non-positive yields `undefined` so
 * callers fall back to their own default cooldown.
 */
export function parseRetryAfterSeconds(headerValue: string | null | undefined): number | undefined {
    if (!headerValue) return undefined;

    const seconds = Number.parseInt(headerValue, 10);
    if (!Number.isFinite(seconds) || seconds <= 0) return undefined;

    return seconds;
}
