import { afterEach, describe, expect, it, vi } from "vitest";
import type { SyntheticEvent } from "react";
import { AxiosError, type AxiosResponse } from "axios";
import placeholder from "@/assets/images/placeholder-image.jpg";
import CommonUtils, { fail, toErrorMessage } from "@/util/CommonUtils";

/** An axios failure carrying a server response, as the client produces on a 4xx/5xx. */
function axiosFailure(status: number, data?: unknown): AxiosError {
    const error = new AxiosError("Request failed");
    error.response = { status, data } as AxiosResponse;
    return error;
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("toErrorMessage", () => {
    it("reads the message off a thrown Error", () => {
        expect(toErrorMessage(new Error("Network down"))).toBe("Network down");
    });

    it("falls back when the thrown value carries no message", () => {
        expect(toErrorMessage({})).toBe("An unexpected error occurred.");
    });

    it("falls back for null and undefined", () => {
        expect(toErrorMessage(null)).toBe("An unexpected error occurred.");
        expect(toErrorMessage(undefined)).toBe("An unexpected error occurred.");
    });

    it("falls back for an empty message", () => {
        expect(toErrorMessage(new Error(""))).toBe("An unexpected error occurred.");
    });

    it("uses the caller's fallback when given one", () => {
        expect(toErrorMessage(null, "Login failed")).toBe("Login failed");
    });

    it("stringifies a non-string message", () => {
        expect(toErrorMessage({ message: 404 })).toBe("404");
    });
});

describe("fail", () => {
    it("throws an error carrying the message", () => {
        vi.spyOn(console, "error").mockImplementation(() => {});

        expect(() => fail("Error logging in:", "Bad credentials")).toThrow("Bad credentials");
    });

    it("logs the context next to the message", () => {
        const logged = vi.spyOn(console, "error").mockImplementation(() => {});

        expect(() => fail("Error logging in:", "Bad credentials")).toThrow();
        expect(logged).toHaveBeenCalledWith("Error logging in:", "Bad credentials");
    });
});

describe("handleError", () => {
    it("takes the status and message from the server response", () => {
        const result = CommonUtils.handleError(axiosFailure(404, { message: "Item not found" }), "Fallback");

        expect(result).toEqual({ httpStatus: 404, message: "Item not found", data: null });
    });

    it("uses the caller's default message when the response carries none", () => {
        const result = CommonUtils.handleError(axiosFailure(400, {}), "Item creation failed.");

        expect(result).toEqual({ httpStatus: 400, message: "Item creation failed.", data: null });
    });

    it("reports 500 for a transport failure with no response", () => {
        const result = CommonUtils.handleError(new AxiosError("Network down"), "Item creation failed.");

        expect(result).toEqual({ httpStatus: 500, message: "Item creation failed.", data: null });
    });

    it("reports a generic 500 for an error that did not come from the API", () => {
        const result = CommonUtils.handleError(new Error("Boom"), "Item creation failed.");

        expect(result).toEqual({ httpStatus: 500, message: "An unexpected error occurred.", data: null });
    });
});

describe("imageSrc", () => {
    it("passes an image URL through untouched", () => {
        const url = "https://cdn.example.com/3f2c9a4e.jpg";

        expect(CommonUtils.imageSrc(url)).toBe(url);
    });

    it("falls back to the placeholder for a missing image", () => {
        expect(CommonUtils.imageSrc(null)).toBe(placeholder);
        expect(CommonUtils.imageSrc(undefined)).toBe(placeholder);
    });

    it("falls back to the placeholder for an empty string", () => {
        expect(CommonUtils.imageSrc("")).toBe(placeholder);
    });
});

describe("onImageError", () => {
    it("swaps in the placeholder and never retries", () => {
        const img = document.createElement("img");
        img.src = "https://cdn.example.com/gone.jpg";

        CommonUtils.onImageError({ currentTarget: img } as SyntheticEvent<HTMLImageElement>);

        expect(img.src).toContain(placeholder);
        expect(img.onerror).toBeNull();
    });
});

describe("getStandardizedOrderStatus", () => {
    it("maps the API status to the display value", () => {
        expect(CommonUtils.getStandardizedOrderStatus("ACTIVE")).toBe("Active");
    });

    it("maps every status the specification defines", () => {
        const specStatuses = ["PLACED", "DELIVERING", "ACTIVE", "RETURNING", "COMPLETED", "CANCELLED"];

        expect(specStatuses.map((status) => CommonUtils.getStandardizedOrderStatus(status))).toEqual([
            "Placed",
            "Delivering",
            "Active",
            "Returning",
            "Completed",
            "Cancelled",
        ]);
    });

    it("ignores case and surrounding whitespace", () => {
        expect(CommonUtils.getStandardizedOrderStatus(" active ")).toBe("Active");
    });

    it("returns null for a missing status", () => {
        expect(CommonUtils.getStandardizedOrderStatus(null)).toBeNull();
        expect(CommonUtils.getStandardizedOrderStatus(undefined)).toBeNull();
        expect(CommonUtils.getStandardizedOrderStatus("")).toBeNull();
    });

    it("keeps an unknown status instead of throwing", () => {
        vi.spyOn(console, "warn").mockImplementation(() => {});

        expect(CommonUtils.getStandardizedOrderStatus("SHIPPED")).toBe("SHIPPED");
    });

    it("passes a non-string status straight through", () => {
        expect(CommonUtils.getStandardizedOrderStatus(42)).toBe(42);
    });

    it("warns when it cannot standardize a status", () => {
        const warned = vi.spyOn(console, "warn").mockImplementation(() => {});

        CommonUtils.getStandardizedOrderStatus("SHIPPED");

        expect(warned).toHaveBeenCalled();
    });
});
