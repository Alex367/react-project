import { describe, expect, it } from "vitest";
import { ApiError, parseRetryAfterSeconds } from "@/util/ApiError";

describe("ApiError", () => {
    it("carries status, retry value and error name", () => {
        const error = new ApiError("nope", 429, 30, "RateLimited");

        expect(error).toBeInstanceOf(Error);
        expect(error.name).toBe("ApiError");
        expect(error.message).toBe("nope");
        expect(error.status).toBe(429);
        expect(error.retryValue).toBe(30);
        expect(error.errorName).toBe("RateLimited");
    });
});

describe("parseRetryAfterSeconds", () => {
    it("reads a whole number of seconds", () => {
        expect(parseRetryAfterSeconds("30")).toBe(30);
        expect(parseRetryAfterSeconds("120")).toBe(120);
    });

    it("tolerates surrounding whitespace and trailing text", () => {
        expect(parseRetryAfterSeconds(" 45 ")).toBe(45);
    });

    it("returns undefined for missing, empty or non-positive values", () => {
        expect(parseRetryAfterSeconds(null)).toBeUndefined();
        expect(parseRetryAfterSeconds(undefined)).toBeUndefined();
        expect(parseRetryAfterSeconds("")).toBeUndefined();
        expect(parseRetryAfterSeconds("0")).toBeUndefined();
        expect(parseRetryAfterSeconds("-5")).toBeUndefined();
    });

    it("returns undefined for an HTTP-date value (unsupported form)", () => {
        expect(parseRetryAfterSeconds("Wed, 21 Oct 2015 07:28:00 GMT")).toBeUndefined();
    });
});
