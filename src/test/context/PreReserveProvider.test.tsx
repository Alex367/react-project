import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearPreReservation } from "@/service/ClientService";
import Properties from "@/config/properties";
import type { CartItem } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContextProvider";
import { CartProvider } from "@/context/CartContextProvider";
import { PreReserveProvider } from "@/context/PreReserveProvider";
import { useCartContext } from "@/context/useCartContext";
import { usePreReserveActions } from "@/context/usePreReserveActions";
import { usePreReserveState } from "@/context/usePreReserveState";

vi.mock("@/service/ClientService", () => ({
    clearPreReservation: vi.fn(),
}));

const MINUTE = 60_000;

function cartItem(): CartItem {
    return {
        name: "drill",
        description: "a drill",
        category: "WORKSPACE",
        pricings: [],
        files: [],
        instances: [{ serialNumber: "SN-1", enabled: true, unavailablePeriods: [] }],
        unitRentalCost: "100",
        unitSecurityDeposit: "50",
    };
}

/** Expiry `msFromNow` in the future, in the ISO format the API hands over. */
function expiryIn(msFromNow: number): string {
    return new Date(Date.now() + msFromNow).toISOString();
}

function mount() {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <CartProvider>
                    <PreReserveProvider>{children}</PreReserveProvider>
                </CartProvider>
            </AuthProvider>
        </QueryClientProvider>
    );
    return renderHook(
        () => ({
            actions: usePreReserveActions(),
            state: usePreReserveState(),
            cart: useCartContext(),
        }),
        { wrapper },
    );
}

beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    localStorage.setItem("authType", "CLIENT");
    vi.mocked(clearPreReservation).mockResolvedValue(undefined);
});

afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
});

describe("PreReserveProvider — countdown", () => {
    it("restores the stored expiry and counts down every second", () => {
        localStorage.setItem("preReserveExpiredDate", expiryIn(10 * MINUTE));

        const { result } = mount();

        expect(result.current.state.timeLeft).toBe(10 * MINUTE);
        expect(result.current.state.isWarningOpen).toBe(false);

        act(() => vi.advanceTimersByTime(1000));

        expect(result.current.state.timeLeft).toBe(10 * MINUTE - 1000);
    });

    it("does not count down for a logged-out visitor", () => {
        localStorage.removeItem("authType");
        localStorage.setItem("preReserveExpiredDate", expiryIn(10 * MINUTE));

        const { result } = mount();
        act(() => vi.advanceTimersByTime(3000));

        expect(result.current.state.timeLeft).toBe(0);
    });

    it("starts the countdown and persists the expiry on createPreReserve", () => {
        const { result } = mount();
        const expiresAt = expiryIn(15 * MINUTE);

        act(() => result.current.actions.createPreReserve(expiresAt));

        expect(localStorage.getItem("preReserveExpiredDate")).toBe(expiresAt);
        expect(result.current.state.timeLeft).toBe(15 * MINUTE);
        expect(result.current.state.preReserveDate).toBe(new Date(expiresAt).getTime());
    });
});

describe("PreReserveProvider — expiry warning", () => {
    it("opens the warning once five minutes remain and records it", () => {
        localStorage.setItem(
            "preReserveExpiredDate",
            expiryIn(Properties.business.reservation.expiryWarningMs + MINUTE),
        );

        const { result } = mount();

        expect(result.current.state.isWarningOpen).toBe(false);

        act(() => vi.advanceTimersByTime(MINUTE));

        expect(result.current.state.isWarningOpen).toBe(true);
        expect(localStorage.getItem("warningExpireDate")).toBe(String(result.current.state.preReserveDate));
    });

    it("does not reopen the warning after the user closes it", () => {
        localStorage.setItem(
            "preReserveExpiredDate",
            expiryIn(Properties.business.reservation.expiryWarningMs + MINUTE),
        );
        const { result } = mount();

        act(() => vi.advanceTimersByTime(MINUTE));
        act(() => result.current.state.setIsWarningOpen(false));
        act(() => vi.advanceTimersByTime(5000));

        expect(result.current.state.isWarningOpen).toBe(false);
    });

    it("does not reshow an already-acknowledged warning after a reload", () => {
        // A page reload remounts the provider; the stored marker is what keeps the modal away.
        const expiresAt = expiryIn(2 * MINUTE);
        localStorage.setItem("preReserveExpiredDate", expiresAt);
        localStorage.setItem("warningExpireDate", String(new Date(expiresAt).getTime()));

        const { result } = mount();
        act(() => vi.advanceTimersByTime(1000));

        expect(result.current.state.isWarningOpen).toBe(false);
    });
});

describe("PreReserveProvider — expiry", () => {
    it("clears the reservation, the cart and the stored keys when time runs out", async () => {
        const { result } = mount();

        act(() => result.current.cart.addToCart(cartItem()));
        act(() => result.current.actions.createPreReserve(expiryIn(3000)));

        expect(result.current.state.isWarningOpen).toBe(true);

        await act(async () => {
            await vi.advanceTimersByTimeAsync(3000);
        });

        expect(clearPreReservation).toHaveBeenCalledTimes(1);
        expect(result.current.cart.cartEntries).toEqual([]);
        expect(result.current.state.timeLeft).toBe(0);
        expect(result.current.state.isWarningOpen).toBe(false);
        expect(result.current.state.preReserveDate).toBeNull();
        expect(localStorage.getItem("preReserveExpiredDate")).toBeNull();
        expect(localStorage.getItem("warningExpireDate")).toBeNull();
    });

    it("releases the reservation on the server exactly once", async () => {
        const { result } = mount();

        act(() => result.current.actions.createPreReserve(expiryIn(2000)));

        await act(async () => {
            // Run well past the expiry: extra ticks must not release it again.
            await vi.advanceTimersByTimeAsync(10_000);
        });

        expect(clearPreReservation).toHaveBeenCalledTimes(1);
    });

    it("wipes state and storage on clearPreReserve without touching the server", () => {
        const { result } = mount();

        act(() => result.current.actions.createPreReserve(expiryIn(10 * MINUTE)));
        act(() => result.current.actions.clearPreReserve());

        expect(result.current.state.preReserveDate).toBeNull();
        expect(result.current.state.timeLeft).toBe(0);
        expect(localStorage.getItem("preReserveExpiredDate")).toBeNull();
        expect(localStorage.getItem("warningExpireDate")).toBeNull();
        expect(clearPreReservation).not.toHaveBeenCalled();
    });
});
