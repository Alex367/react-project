import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from "axios";
import { clientWithCredentials, setSessionExpiredHandler } from "@/api/shared/clientManager";

const XSRF_COOKIE_NAME = "XSRF-TOKEN";

function setXsrfCookie(value: string | null) {
    document.cookie =
        value === null
            ? `${XSRF_COOKIE_NAME}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
            : `${XSRF_COOKIE_NAME}=${value}; path=/`;
}

/** The token the request actually went out with, as the request interceptor recorded it. */
function tokenSentWith(config: InternalAxiosRequestConfig): string | undefined {
    return (config as InternalAxiosRequestConfig & { xsrfTokenWhenSent?: string }).xsrfTokenWhenSent;
}

function forbidden(config: InternalAxiosRequestConfig) {
    return new AxiosError("Forbidden", AxiosError.ERR_BAD_REQUEST, config, null, {
        status: 403,
        statusText: "Forbidden",
        data: {},
        headers: {},
        config,
    });
}

const originalAdapter = clientWithCredentials.instance.defaults.adapter;

beforeEach(() => {
    setXsrfCookie(null);
});

afterEach(() => {
    clientWithCredentials.instance.defaults.adapter = originalAdapter;
    setXsrfCookie(null);
});

describe("CSRF token rotation", () => {
    it("replays a request once when the rejection hands back a new token", async () => {
        // Logging out deletes the cookie, so the login POST goes out with no token.
        const tokensSent: (string | undefined)[] = [];

        const adapter: AxiosAdapter = async (config) => {
            tokensSent.push(tokenSentWith(config));

            if (tokensSent.length === 1) {
                // Spring's CsrfFilter rejects and issues a fresh token on the way out.
                setXsrfCookie("rotated-token");
                return Promise.reject(forbidden(config));
            }

            return { status: 200, statusText: "OK", data: { ok: true }, headers: {}, config };
        };
        clientWithCredentials.instance.defaults.adapter = adapter;

        const response = await clientWithCredentials.instance.post("/api/v1/public/employee/authenticate", {});

        expect(response.status).toBe(200);
        expect(tokensSent).toEqual([undefined, "rotated-token"]);
    });

    it("does not replay a genuine authorisation 403", async () => {
        // A client session calling an employee endpoint: the token is fine, the role is not.
        setXsrfCookie("stable-token");
        let attempts = 0;

        const adapter: AxiosAdapter = async (config) => {
            attempts += 1;
            return Promise.reject(forbidden(config));
        };
        clientWithCredentials.instance.defaults.adapter = adapter;

        await expect(clientWithCredentials.instance.get("/api/v1/employee/info")).rejects.toThrow("Forbidden");
        expect(attempts).toBe(1);
    });

    it("gives up after a single replay rather than looping", async () => {
        let attempts = 0;

        const adapter: AxiosAdapter = async (config) => {
            attempts += 1;
            // A server that rotates the token on every rejection would loop forever
            // without the one-shot guard.
            setXsrfCookie(`token-${attempts}`);
            return Promise.reject(forbidden(config));
        };
        clientWithCredentials.instance.defaults.adapter = adapter;

        await expect(clientWithCredentials.instance.post("/api/v1/public/employee/authenticate", {})).rejects.toThrow(
            "Forbidden",
        );
        expect(attempts).toBe(2);
    });
});

function unauthorized(config: InternalAxiosRequestConfig, data: unknown) {
    return new AxiosError("Unauthorized", AxiosError.ERR_BAD_REQUEST, config, null, {
        status: 401,
        statusText: "Unauthorized",
        data,
        headers: {},
        config,
    });
}

describe("session expiry", () => {
    afterEach(() => {
        setSessionExpiredHandler(null);
    });

    it.each`
        body                                          | expired
        ${{ name: "SessionExpired" }}                 | ${true}
        ${JSON.stringify({ name: "SessionExpired" })} | ${true}
        ${{ name: "Unauthorized" }}                   | ${false}
        ${"<html>Unauthorized</html>"}                | ${false}
    `("recognises a displaced session from a $body body: $expired", async ({ body, expired }) => {
        // A request made for text, like the CSV export, gets its JSON error back unparsed.
        const handler = vi.fn();
        setSessionExpiredHandler(handler);
        clientWithCredentials.instance.defaults.adapter = async (config) => Promise.reject(unauthorized(config, body));

        await expect(clientWithCredentials.instance.get("/api/v1/owner/finance/events/export")).rejects.toThrow();

        expect(handler).toHaveBeenCalledTimes(expired ? 1 : 0);
    });
});
