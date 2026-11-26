import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDebounce } from "@/hooks/useDebounce";

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    vi.useRealTimers();
});

describe("useDebounce", () => {
    it("returns the initial value immediately", () => {
        const { result } = renderHook(() => useDebounce("play", 300));

        expect(result.current).toBe("play");
    });

    it("holds the old value until the delay elapses", () => {
        const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), {
            initialProps: { value: "p" },
        });

        rerender({ value: "pl" });
        act(() => vi.advanceTimersByTime(299));

        expect(result.current).toBe("p");

        act(() => vi.advanceTimersByTime(1));

        expect(result.current).toBe("pl");
    });

    it("emits only the last of a rapid burst of changes", () => {
        const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), {
            initialProps: { value: "p" },
        });

        // Each keystroke lands before the previous timer fires, so only "play" survives.
        for (const value of ["pl", "pla", "play"]) {
            act(() => vi.advanceTimersByTime(100));
            rerender({ value });
        }
        act(() => vi.advanceTimersByTime(300));

        expect(result.current).toBe("play");
    });

    it("uses the 500ms default delay", () => {
        const { result, rerender } = renderHook(({ value }) => useDebounce(value), {
            initialProps: { value: "p" },
        });

        rerender({ value: "play" });
        act(() => vi.advanceTimersByTime(499));

        expect(result.current).toBe("p");

        act(() => vi.advanceTimersByTime(1));

        expect(result.current).toBe("play");
    });
});
