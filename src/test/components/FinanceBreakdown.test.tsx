import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type * as api from "@/api/shared/schema";
import FinanceBreakdown from "@/components/adminFinance/FinanceBreakdown";
import { breakdownKeyLabel, humanizeEnum } from "@/components/adminFinance/financeFormat";

const { state } = vi.hoisted(() => ({ state: { data: undefined as api.FinanceBreakdownResponseDto | undefined } }));

vi.mock("@/hooks/useOwnerFinance", () => ({
    useFinanceBreakdown: () => ({ data: state.data, isPending: false, error: null, refetch: vi.fn() }),
}));

const PERIOD = { from: "2026-09-01", to: "2026-09-23" };

afterEach(() => {
    cleanup();
    state.data = undefined;
});

describe("FinanceBreakdown", () => {
    it("ranks the slices with their share of the period", () => {
        state.data = {
            ...PERIOD,
            dimension: "CATEGORY",
            rows: [
                { key: "ENTERTAINMENT", amount: "3000000" },
                { key: "OTHER", amount: "1000000" },
                { key: "CLIMATE", amount: "-200000" },
            ],
        };
        render(<FinanceBreakdown period={PERIOD} />);

        expect(screen.getByText("Entertainment")).toBeTruthy();
        expect(screen.getByText("75%")).toBeTruthy();
        expect(screen.getByText("Delivery")).toBeTruthy();
        // A slice netted below zero by reversals keeps its row and gets no share.
        expect(screen.getByText("-IDR 200,000")).toBeTruthy();
        expect(screen.getByText("0%")).toBeTruthy();
    });

    it("says when nothing was billed", () => {
        state.data = { ...PERIOD, dimension: "CATEGORY", rows: [] };
        render(<FinanceBreakdown period={PERIOD} />);

        expect(screen.getByText("Nothing billed in this period.")).toBeTruthy();
    });
});

describe("breakdown labels", () => {
    it("makes enum keys readable and leaves names and serials alone", () => {
        expect(humanizeEnum("WAREHOUSE_RENT")).toBe("Warehouse rent");
        expect(breakdownKeyLabel("TIER", "TWO_MONTHS")).toBe("Two months");
        expect(breakdownKeyLabel("PAYMENT_METHOD", "CASH")).toBe("Cash");
        expect(breakdownKeyLabel("ITEM", "PlayStation 5")).toBe("PlayStation 5");
        expect(breakdownKeyLabel("INSTANCE", "PS5-12345")).toBe("PS5-12345");
    });

    it("names what OTHER holds in each dimension", () => {
        expect(breakdownKeyLabel("CATEGORY", "OTHER")).toBe("Delivery");
        expect(breakdownKeyLabel("ITEM", "OTHER")).toBe("Delivery");
        expect(breakdownKeyLabel("TIER", "OTHER")).toBe("Delivery and installation");
        expect(breakdownKeyLabel("PAYMENT_METHOD", "OTHER")).toBe("No method (owner corrections)");
    });
});
