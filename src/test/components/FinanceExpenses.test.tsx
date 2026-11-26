import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type * as api from "@/api/shared/schema";
import FinanceExpenses from "@/components/adminFinance/FinanceExpenses";
import { toIsoDate } from "@/util/DateTimeUtils";

const { state, performActionAsync } = vi.hoisted(() => ({
    state: { expenses: undefined as api.ExpensesResponseDto | undefined },
    performActionAsync: vi.fn(),
}));

vi.mock("@/hooks/useOwnerFinance", () => ({
    useExpenses: () => ({ data: state.expenses, isPending: false, error: null, refetch: vi.fn() }),
    useFinanceUnits: () => ({
        data: {
            units: [
                {
                    serialNumber: "PS5-12345",
                    itemName: "PlayStation 5",
                    category: "ENTERTAINMENT",
                    revenueInPeriod: "0",
                    rentedDaysInPeriod: 0,
                    lifetimeRevenue: "0",
                },
            ],
        },
    }),
}));
vi.mock("@/hooks/useOwnerFinanceActions", () => ({
    useOwnerFinanceActions: () => ({ performActionAsync, isPending: false }),
}));

const PERIOD = { from: "2026-09-01", to: "2026-09-23" };

function expense(id: string, category: api.ExpenseCategoryEnum, amount: string, description: string) {
    return {
        id,
        category,
        amount,
        currency: "IDR" as const,
        occurredOn: "2026-09-10",
        description,
        recordedAt: "2026-09-10T03:00:00Z",
    };
}

afterEach(() => {
    cleanup();
    performActionAsync.mockReset();
    state.expenses = undefined;
});

describe("FinanceExpenses", () => {
    it("lists the entries and adds them up by category, largest first", () => {
        state.expenses = {
            ...PERIOD,
            total: "1850000",
            expenses: [
                expense("e1", "REPAIR", "450000", "HDMI port"),
                expense("e2", "WAREHOUSE_RENT", "1200000", "Warehouse rent"),
                expense("e3", "REPAIR", "200000", "Controller"),
            ],
        };
        render(<FinanceExpenses period={PERIOD} />);

        const categories = within(screen.getByRole("heading", { name: "By category" }).parentElement!);
        const labels = categories.getAllByRole("term").map((term) => term.textContent);
        expect(labels).toEqual(["Warehouse rent", "Repair", "Total"]);
        expect(categories.getByText("IDR 650,000")).toBeTruthy();
        expect(categories.getByText("IDR 1,850,000")).toBeTruthy();
    });

    it("deletes an entry only after it is confirmed", async () => {
        state.expenses = { ...PERIOD, total: "450000", expenses: [expense("e1", "REPAIR", "450000", "HDMI port")] };
        performActionAsync.mockResolvedValue(undefined);
        render(<FinanceExpenses period={PERIOD} />);

        fireEvent.click(screen.getByRole("button", { name: "Delete" }));
        expect(performActionAsync).not.toHaveBeenCalled();

        const dialog = await screen.findByRole("dialog");
        fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));

        expect(performActionAsync).toHaveBeenCalledWith({ action: "deleteExpense", expenseId: "e1" });
    });

    it("says when the period has no expenses", () => {
        state.expenses = { ...PERIOD, total: "0", expenses: [] };
        render(<FinanceExpenses period={PERIOD} />);

        expect(screen.getByText("No expenses recorded in this period.")).toBeTruthy();
    });

    it("records an expense in the business currency, with no unit unless one is picked", async () => {
        state.expenses = { ...PERIOD, total: "0", expenses: [] };
        performActionAsync.mockResolvedValue(undefined);
        render(<FinanceExpenses period={PERIOD} />);

        fireEvent.click(screen.getByRole("button", { name: "Add expense" }));
        const dialog = await screen.findByRole("dialog");
        const submit = within(dialog).getByRole("button", { name: "Add expense" }) as HTMLButtonElement;
        expect(submit.disabled).toBe(true);

        fireEvent.change(within(dialog).getByLabelText(/Amount \(IDR\)/), { target: { value: "300000" } });
        fireEvent.change(within(dialog).getByLabelText(/Description/), { target: { value: "Van fuel" } });
        expect(submit.disabled).toBe(false);
        fireEvent.click(submit);

        const input = performActionAsync.mock.calls[0][0];
        expect(input).toMatchObject({
            action: "createExpense",
            body: { category: "OTHER", amount: "300000", currency: "IDR", description: "Van fuel" },
        });
        expect(input.body).not.toHaveProperty("serialNumber");
        // Today as the business counts it, in Bali.
        expect(input.body.occurredOn).toBe(toIsoDate(new Date()));
    });
});
