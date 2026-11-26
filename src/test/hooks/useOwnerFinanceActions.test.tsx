import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createExpense, deleteExpense, setUnitPurchaseCost } from "@/service/OwnerService";
import { useOwnerFinanceActions } from "@/hooks/useOwnerFinanceActions";
import { financeExportFileName } from "@/hooks/useFinanceExport";

vi.mock("@/service/OwnerService", () => ({
    createExpense: vi.fn(),
    deleteExpense: vi.fn(),
    setUnitPurchaseCost: vi.fn(),
}));
vi.mock("notistack", () => ({ enqueueSnackbar: vi.fn() }));

function mount() {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    return { invalidate, ...renderHook(() => useOwnerFinanceActions(), { wrapper }) };
}

function invalidatedReports(invalidate: ReturnType<typeof mount>["invalidate"]) {
    return invalidate.mock.calls.map(([filters]) => (filters?.queryKey as string[])[1]);
}

afterEach(() => {
    vi.clearAllMocks();
});

describe("useOwnerFinanceActions", () => {
    it("refreshes expenses and profit after an expense is recorded", async () => {
        vi.mocked(createExpense).mockResolvedValue({ httpStatus: 201, message: "", data: null });
        const { result, invalidate } = mount();

        await act(() =>
            result.current.performActionAsync({
                action: "createExpense",
                body: { category: "OTHER", amount: "1", currency: "IDR", description: "Tape" },
            }),
        );

        expect(invalidatedReports(invalidate).sort()).toEqual(["expenses", "profit"]);
    });

    it("refreshes the units and the profit after a purchase cost is saved", async () => {
        vi.mocked(setUnitPurchaseCost).mockResolvedValue({ httpStatus: 200, message: "", data: null });
        const { result, invalidate } = mount();

        await act(() =>
            result.current.performActionAsync({
                action: "setUnitCost",
                body: { serialNumber: "PS5-1", purchaseCost: "5000000", purchasedAt: "2026-09-10" },
            }),
        );

        expect(invalidatedReports(invalidate).sort()).toEqual(["profit", "units"]);
    });

    it("rejects with the backend's reason and refreshes nothing", async () => {
        vi.mocked(deleteExpense).mockResolvedValue({ httpStatus: 404, message: "Expense not found", data: null });
        const { result, invalidate } = mount();

        await expect(
            act(() => result.current.performActionAsync({ action: "deleteExpense", expenseId: "e-1" })),
        ).rejects.toThrow("Expense not found");
        expect(invalidate).not.toHaveBeenCalled();
    });
});

describe("financeExportFileName", () => {
    it("names the file after the period, as the server does", () => {
        expect(financeExportFileName({ from: "2026-09-01", to: "2026-09-23" })).toBe(
            "finance-events_2026-09-01_2026-09-23.csv",
        );
    });
});
