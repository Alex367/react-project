import type { InternalAxiosRequestConfig } from "axios";
import { createClient } from "./schema/client";

const baseConfig = {
    baseURL: globalThis._env_?.VITE_APP_BACKEND_URL || import.meta.env.VITE_APP_BACKEND_URL,
};

export const clientWithCredentials = createClient({
    ...baseConfig,
    withCredentials: true,
    withXSRFToken: true,
});

type SessionExpiredHandler = () => void;

let sessionExpiredHandler: SessionExpiredHandler | null = null;

/**
 * Registers the callback fired when the API reports that the current session is
 * no longer valid — an HTTP 401 whose body is flagged `SessionExpired` (e.g. the
 * account signed in on another device). Pass `null` to unregister.
 *
 * Any authenticated request can be the one that discovers this, so it is
 * detected once here rather than in every caller.
 */
export function setSessionExpiredHandler(handler: SessionExpiredHandler | null) {
    sessionExpiredHandler = handler;
}

/** The CSRF cookie axios mirrors into `X-XSRF-TOKEN` when `withXSRFToken` is on. */
const XSRF_COOKIE_NAME = "XSRF-TOKEN";

function readXsrfCookie(): string | undefined {
    return document.cookie
        .split("; ")
        .find((entry) => entry.startsWith(`${XSRF_COOKIE_NAME}=`))
        ?.slice(XSRF_COOKIE_NAME.length + 1);
}

/**
 * The error's `name`, wherever the body landed. A request made for text (the CSV
 * export) gets its JSON error back as an unparsed string, and a session that
 * ended must still be recognised there.
 */
function errorNameOf(data: unknown): unknown {
    if (typeof data !== "string") return (data as { name?: unknown } | undefined)?.name;
    try {
        return (JSON.parse(data) as { name?: unknown } | null)?.name;
    } catch {
        return undefined;
    }
}

/** Our own bookkeeping, carried on the request config across the retry. */
type TrackedRequest = InternalAxiosRequestConfig & {
    xsrfTokenWhenSent?: string;
    xsrfRetried?: boolean;
};

// Remember which CSRF token a request went out with, so the response side can
// tell a rotated token apart from a genuine authorisation failure.
clientWithCredentials.instance.interceptors.request.use((config) => {
    (config as TrackedRequest).xsrfTokenWhenSent = readXsrfCookie();
    return config;
});

clientWithCredentials.instance.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error?.response?.status;
        const errorName = errorNameOf(error?.response?.data);
        const config = error?.config as TrackedRequest | undefined;

        // Logging out deletes the CSRF cookie, so the next state-changing request
        // carries no token and Spring's CsrfFilter rejects it with 403 — before the
        // controller, which is why endpoints never document that status. The rejected
        // response hands back a fresh token, so replaying the request once succeeds.
        //
        // Only a *changed* token triggers the replay: a real authorisation 403 (a
        // client session calling an employee endpoint, say) leaves it untouched and
        // is passed straight through.
        if (status === 403 && config && !config.xsrfRetried) {
            const currentToken = readXsrfCookie();

            if (currentToken && currentToken !== config.xsrfTokenWhenSent) {
                config.xsrfRetried = true;
                return clientWithCredentials.instance.request(config);
            }
        }

        if (status === 401 && errorName === "SessionExpired") {
            // The handler clears the session; calling it again once logged out
            // is a no-op, so a burst of parallel 401s is harmless.
            sessionExpiredHandler?.();
        }

        // Re-reject unchanged: local error handling (toasts, form messages) still runs.
        return Promise.reject(error);
    },
);
