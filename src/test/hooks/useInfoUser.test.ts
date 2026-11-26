import { describe, expect, it } from "vitest";
import { sessionPingDelay } from "@/hooks/useInfoUser";
import { ApiError } from "@/util/ApiError";
import Properties from "@/config/properties";

const PING = Properties.repeatRequest;

describe("sessionPingDelay — who gets pinged", () => {
    it("pings a signed-in client", () => {
        expect(sessionPingDelay("CLIENT", null)).toBe(PING);
    });

    it("pings a signed-in employee", () => {
        expect(sessionPingDelay("EMPLOYEE", null)).toBe(PING);
    });

    it("does not ping a signed-out visitor", () => {
        // Nothing to keep alive, and the endpoint would only answer 401.
        expect(sessionPingDelay(null, null)).toBe(false);
    });
});

describe("sessionPingDelay — surviving failures", () => {
    /**
     * The backend session is idle-timed, so a stopped poll means the session
     * expires under a working user. Only a dead session may stop it.
     */
    it("stops once the session is gone (401)", () => {
        expect(sessionPingDelay("CLIENT", new ApiError("Unauthorized", 401))).toBe(false);
    });

    it("keeps pinging after a 403 — the cookie is still valid, just the wrong role", () => {
        expect(sessionPingDelay("CLIENT", new ApiError("Forbidden", 403))).toBe(PING);
    });

    it("keeps pinging after a 429 — a rate limit expires, the session should not", () => {
        expect(sessionPingDelay("CLIENT", new ApiError("Too many requests", 429))).toBe(PING);
    });

    it("keeps pinging after a server error", () => {
        expect(sessionPingDelay("EMPLOYEE", new ApiError("Server error", 500))).toBe(PING);
    });

    it("keeps pinging after a transport failure that carries no status", () => {
        expect(sessionPingDelay("CLIENT", new Error("Network down"))).toBe(PING);
    });

    it("stops for a signed-out visitor even without an error", () => {
        expect(sessionPingDelay(null, new ApiError("Server error", 500))).toBe(false);
    });
});
