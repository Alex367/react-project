import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type * as api from "@/api/shared/schema";
import FinanceUnits from "@/components/adminFinance/FinanceUnits";

const { performActionAsync } = vi.hoisted(() => ({ performActionAsync: vi.fn() }));

const units: api.FinanceUnitDto[] = [
    {
        serialNumber: "PS5-12345",
        itemName: "PlayStation 5",
        category: "ENTERTAINMENT",
        purchaseCost: "5000000",
        purchasedAt: "2026-01-15",
        revenueInPeriod: "1400000",
        rentedDaysInPeriod: 10,
        lifetimeRevenue: "7400000",
        roiPercent: 148,
    },
    {
        serialNumber: "MP-12345",
        itemName: "MacBook Pro",
        category: "WORKSPACE",
        revenueInPeriod: "1300000",
        rentedDaysInPeriod: 1,
        lifetimeRevenue: "1300000",
    },
    {
        serialNumber: "AC-7781",
        itemName: "Air Conditioner",
        category: "CLIMATE",
        purchaseCost: "0",
        purchasedAt: "2025-11-02",
        revenueInPeriod: "0",
        rentedDaysInPeriod: 0,
        lifetimeRevenue: "900000",
    },
];

vi.mock("@/hooks/useOwnerFinance", () => ({
    useFinanceUnits: () => ({ data: { units }, isPending: false, error: null, refetch: vi.fn() }),
}));
vi.mock("@/hooks/useOwnerFinanceActions", () => ({
    useOwnerFinanceActions: () => ({ performActionAsync, isPending: false }),
}));

const PERIOD = { from: "2026-09-01", to: "2026-09-23" };

function rowOf(itemName: string) {
    return screen.getByText(itemName).closest("li") as HTMLElement;
}

afterEach(() => {
    cleanup();
    performActionAsync.mockReset();
});

describe("FinanceUnits", () => {
    it("shows ROI against the cost, or that no cost is set", () => {
        render(<FinanceUnits period={PERIOD} />);

        expect(within(rowOf("PlayStation 5")).getByText("148%")).toBeTruthy();
        expect(within(rowOf("PlayStation 5")).getByText("10 days rented")).toBeTruthy();
        expect(within(rowOf("MacBook Pro")).getByText("No cost set")).toBeTruthy();
        expect(within(rowOf("MacBook Pro")).getByText("1 day rented")).toBeTruthy();
    });

    it("keeps the cost of a free unit on show, with no ROI to report", () => {
        render(<FinanceUnits period={PERIOD} />);

        const row = within(rowOf("Air Conditioner"));
        expect(row.getByText("No ROI")).toBeTruthy();
        expect(row.getByText("of IDR 0 · 02/11/2025")).toBeTruthy();
        expect(row.queryByText("No cost set")).toBeNull();
    });

    // The server overwrites the purchase date too, so an untouched date must go back as it was.
    it("keeps the saved purchase date when only the cost changes", async () => {
        performActionAsync.mockResolvedValue(undefined);
        render(<FinanceUnits period={PERIOD} />);

        fireEvent.click(within(rowOf("PlayStation 5")).getByRole("button", { name: "Edit cost" }));
        const dialog = await screen.findByRole("dialog");
        fireEvent.change(within(dialog).getByLabelText(/Purchase cost/), { target: { value: "5200000" } });
        fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));

        expect(performActionAsync).toHaveBeenCalledWith({
            action: "setUnitCost",
            body: { serialNumber: "PS5-12345", purchaseCost: "5200000", purchasedAt: "2026-01-15" },
        });
    });

    it("accepts a zero cost, as the server does", async () => {
        performActionAsync.mockResolvedValue(undefined);
        render(<FinanceUnits period={PERIOD} />);

        fireEvent.click(within(rowOf("MacBook Pro")).getByRole("button", { name: "Set cost" }));
        const dialog = await screen.findByRole("dialog");
        fireEvent.change(within(dialog).getByLabelText(/Purchase cost/), { target: { value: "0" } });
        fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));

        expect(performActionAsync).toHaveBeenCalledWith({
            action: "setUnitCost",
            body: { serialNumber: "MP-12345", purchaseCost: "0" },
        });
    });
});
