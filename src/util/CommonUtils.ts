import axios from "axios";
import type { SyntheticEvent } from "react";
import placeholder from "@/assets/images/placeholder-image.jpg";
import OrderStatusEnum from "@/enum/OrderStatusEnum";

export interface ErrorResult {
    httpStatus: number;
    message: string;
    data: null;
}

/** Reads a message off an unknown thrown value, for `catch (error)` where error is `unknown`. */
export function toErrorMessage(error: unknown, fallback = "An unexpected error occurred."): string {
    const message = (error as { message?: unknown } | null | undefined)?.message;
    if (!message) return fallback;
    if (typeof message === "string") return message;
    if (typeof message === "number" || typeof message === "boolean" || typeof message === "bigint") {
        return String(message);
    }
    return fallback;
}

/** Logs and throws. Returns `never`, so it can terminate a branch without a local `throw`. */
export function fail(context: string, message: string): never {
    console.error(context, message);
    throw new Error(message);
}

const CommonUtils = {
    handleError(error: unknown, defaultMessage: string): ErrorResult {
        if (axios.isAxiosError<{ message?: string }>(error)) {
            return {
                httpStatus: error.response?.status || 500,
                message: error.response?.data?.message || defaultMessage,
                data: null,
            };
        }
        return {
            httpStatus: 500,
            message: "An unexpected error occurred.",
            data: null,
        };
    },

    /** The image URL as-is, or the placeholder when the item has none. */
    imageSrc(url: string | null | undefined): string {
        return url || placeholder;
    },

    /** Swaps in the placeholder when an image URL fails to load (object gone from storage). */
    onImageError(event: SyntheticEvent<HTMLImageElement>): void {
        const img = event.currentTarget;
        img.onerror = null; // one attempt; never loop if the placeholder itself fails
        img.src = placeholder;
    },

    // Enum keys and values differ only in case, so fromString covers the former key lookup too.
    getStandardizedOrderStatus(status: unknown): string | null {
        if (!status) return null;
        if (typeof status !== "string") return status as string;

        try {
            return OrderStatusEnum.fromString(status);
        } catch (e) {
            console.warn(`Could not standardize status: ${status}`, e);
            return status;
        }
    },
};

export default CommonUtils;
