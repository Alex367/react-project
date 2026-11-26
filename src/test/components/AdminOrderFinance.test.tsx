import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type * as api from "@/api/shared/schema";
import AdminOrderFinance from "@/components/adminOrderDetail/AdminOrderFinance";
import { orderFinanceResponse } from "@/test/config/fixtures";

const { financeState } = vi.hoisted(() => ({
    financeState: { orderFinanceData: undefined as api.OrderFinanceResponseDto | undefined },
}));

vi.mock("@/hooks/useOrderFinance", () => ({
    useOrderFinance: () => ({
        orderFinanceData: financeState.orderFinanceData,
        isPending: false,
        isError: false,
        refetch: vi.fn(),
    }),
}));
vi.mock("@/hooks/useOrderMoneyActions", () => ({
    useOrderMoneyActions: () => ({ performMoneyActionAsync: vi.fn(), isPending: false }),
}));

function renderCard({ status = "DELIVERING" }: { status?: string } = {}) {
    financeState.orderFinanceData = orderFinanceResponse();
    return render(<AdminOrderFinance orderNumber="ORD-260923-52BAE" orderStatus={status} />);
}

function button(name: string) {
    return screen.getByRole("button", { name }) as HTMLButtonElement;
}

afterEach(cleanup);

describe("AdminOrderFinance", () => {
    it("shows the headline figures off the ledgers", () => {
        renderCard();

        expect(screen.getByText("Due")).toBeTruthy();
        expect(screen.getByText("IDR 1,800,000")).toBeTruthy();
        expect(screen.getByText("IDR 3,760,000")).toBeTruthy();
    });

    it("leads each statement with the step it asks for", () => {
        renderCard({ status: "DELIVERING" });

        expect(screen.getByText("Collect IDR 1,800,000")).toBeTruthy();
        expect(screen.getByText("Take deposit IDR 3,760,000")).toBeTruthy();
    });

    it("offers no movement before the courier leaves, and says when each one opens", () => {
        renderCard({ status: "PLACED" });

        for (const name of ["Record payment", "Receive", "Return", "Withhold"]) {
            expect(screen.queryByRole("button", { name })).toBeNull();
        }
        expect(screen.getByText("Payments open once the courier is on the way.")).toBeTruthy();
        expect(screen.getByText("The deposit is taken once the courier is on the way.")).toBeTruthy();
        expect(screen.getByText("The deposit is settled once the order is returning.")).toBeTruthy();
    });

    it("opens payment and deposit receipt with the delivery, but not the settlement", () => {
        // The fixture still owes 1,800,000 and has not received the deposit, so both recordings apply;
        // nothing is held yet, so there is nothing to return or withhold.
        renderCard({ status: "DELIVERING" });

        expect(button("Record payment").disabled).toBe(false);
        expect(button("Receive").disabled).toBe(false);
        expect(screen.queryByRole("button", { name: "Return" })).toBeNull();
        expect(screen.queryByRole("button", { name: "Withhold" })).toBeNull();
        // Return and Withhold share one reason, so they share one line.
        expect(screen.getAllByText("The deposit is settled once the order is returning.")).toHaveLength(1);
        expect(screen.getByText("Return · Withhold:")).toBeTruthy();
    });

    it("keeps deposit receipt off once the whole deposit went through, even after a return", () => {
        // Received in full and later returned: nothing is held, yet nothing is uncollected either —
        // the cap is charged − received, not a guess from the held figure. RETURNING is inside the
        // receipt window, so only the cap can be keeping Receive away.
        financeState.orderFinanceData = orderFinanceResponse({
            depositReceived: "3760000",
            depositReturned: "3760000",
            depositHeld: "0",
        });
        render(<AdminOrderFinance orderNumber="ORD-260923-52BAE" orderStatus="RETURNING" />);

        expect(screen.queryByRole("button", { name: "Receive" })).toBeNull();
        expect(screen.getByText("Deposit settled")).toBeTruthy();
    });

    it("settles a held deposit at pickup", () => {
        financeState.orderFinanceData = orderFinanceResponse({ depositReceived: "3760000", depositHeld: "3760000" });
        render(<AdminOrderFinance orderNumber="ORD-260923-52BAE" orderStatus="RETURNING" />);

        expect(screen.getByText("Return or withhold IDR 3,760,000")).toBeTruthy();
        expect(button("Return").disabled).toBe(false);
        expect(button("Withhold").disabled).toBe(false);
        expect(screen.queryByRole("button", { name: "Receive" })).toBeNull();
    });

    it("says a fully paid rental is done instead of explaining the missing button", () => {
        financeState.orderFinanceData = orderFinanceResponse({ paid: "2800000", due: "0" });
        render(<AdminOrderFinance orderNumber="ORD-260923-52BAE" orderStatus="ACTIVE" />);

        expect(screen.getByText("Paid in full")).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Record payment" })).toBeNull();
        expect(screen.queryByText("Nothing is due — the order is fully paid.")).toBeNull();
    });

    it("promises no deposit step on an order that takes no deposit", () => {
        for (const status of ["PLACED", "ACTIVE"]) {
            financeState.orderFinanceData = orderFinanceResponse({ depositCharged: "0" });
            const { unmount } = render(<AdminOrderFinance orderNumber="ORD-260923-52BAE" orderStatus={status} />);

            expect(screen.getByText("No deposit on this order")).toBeTruthy();
            expect(screen.queryByText("The deposit is taken once the courier is on the way.")).toBeNull();
            expect(screen.queryByText("The deposit is settled once the order is returning.")).toBeNull();
            unmount();
        }
    });

    it("still settles a deposit held after a correction, even with no deposit charged", () => {
        financeState.orderFinanceData = orderFinanceResponse({
            depositCharged: "0",
            depositReceived: "500000",
            depositHeld: "500000",
        });
        render(<AdminOrderFinance orderNumber="ORD-260923-52BAE" orderStatus="RETURNING" />);

        expect(screen.getByText("Return or withhold IDR 500,000")).toBeTruthy();
        expect(button("Return").disabled).toBe(false);
    });

    it("names both steps when a partly taken deposit can be topped up and settled", () => {
        financeState.orderFinanceData = orderFinanceResponse({
            depositReceived: "1000000",
            depositHeld: "1000000",
        });
        render(<AdminOrderFinance orderNumber="ORD-260923-52BAE" orderStatus="RETURNING" />);

        expect(screen.getByText("Take deposit IDR 2,760,000 · settle IDR 1,000,000 held")).toBeTruthy();
        expect(button("Receive").disabled).toBe(false);
        expect(button("Return").disabled).toBe(false);
    });

    it("promises no later step on a cancelled order", () => {
        renderCard({ status: "CANCELLED" });

        for (const name of ["Record payment", "Receive", "Return", "Withhold"]) {
            expect(screen.queryByRole("button", { name })).toBeNull();
        }
        expect(screen.getByText("Money actions are closed for a cancelled order.")).toBeTruthy();
        expect(screen.queryByText("Payments open once the courier is on the way.")).toBeNull();
    });

    it("prefills the payment modal with the amount still due", () => {
        renderCard();

        fireEvent.click(screen.getByRole("button", { name: "Record payment" }));

        expect((screen.getByLabelText(/Amount received/) as HTMLInputElement).value).toBe("1800000");
    });
});
