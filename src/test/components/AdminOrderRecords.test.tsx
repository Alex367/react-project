import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type * as api from "@/api/shared/schema";
import AdminOrderRecords from "@/components/adminOrderDetail/AdminOrderRecords";
import { orderFinanceResponse } from "@/test/config/fixtures";

const { userState } = vi.hoisted(() => ({ userState: { role: "ADMIN" } }));

vi.mock("@/hooks/useOrderFinance", () => ({
    useOrderFinance: () => ({
        orderFinanceData: orderFinanceResponse(),
        isPending: false,
        isError: false,
        refetch: vi.fn(),
    }),
}));
vi.mock("@/hooks/useOrderMoneyActions", () => ({
    useOrderMoneyActions: () => ({ performMoneyActionAsync: vi.fn(), isPending: false }),
}));
vi.mock("@/hooks/useInfoUser", () => ({
    useInfoUser: () => ({ data: { role: userState.role }, isPending: false }),
}));

const history: api.OrderStatusHistoryResponseDto[] = [
    {
        toStatus: "PLACED",
        toProcessingState: "NORMAL",
        actorRole: "CLIENT",
        actorEmail: "client@example.com",
        forced: false,
        changedAt: "2026-09-18T09:12:00.000Z",
    },
    {
        fromStatus: "PLACED",
        toStatus: "DELIVERING",
        fromProcessingState: "NORMAL",
        toProcessingState: "NORMAL",
        actorRole: "ADMIN",
        actorEmail: "admin@equiply.rent",
        forced: false,
        changedAt: "2026-09-20T08:00:00.000Z",
    },
];

function renderRecords(role = "ADMIN") {
    userState.role = role;
    return render(<AdminOrderRecords orderNumber="ORD-260923-52BAE" history={history} isHistoryPending={false} />);
}

afterEach(cleanup);

describe("AdminOrderRecords", () => {
    it("opens on the money movements and counts every list in its tab", () => {
        renderRecords();

        expect(screen.getByRole("tab", { name: "Movements 3" }).getAttribute("aria-selected")).toBe("true");
        expect(screen.getByRole("tab", { name: "Billed 1" })).toBeTruthy();
        expect(screen.getByRole("tab", { name: "History 2" })).toBeTruthy();
        expect(screen.getAllByText("Payment")).toHaveLength(3);
    });

    it("switches to the billed charges", () => {
        renderRecords();

        fireEvent.click(screen.getByRole("tab", { name: "Billed 1" }));

        expect(screen.getByText("PlayStation 5 · PS5-12345")).toBeTruthy();
    });

    it("keeps the ledger fixes away from an admin", () => {
        renderRecords("ADMIN");

        expect(screen.queryByRole("button", { name: "Correction" })).toBeNull();
        expect(screen.queryByRole("button", { name: "Reverse" })).toBeNull();
    });

    it("lets the owner reverse only rows that are not reversals and not reversed already", () => {
        renderRecords("OWNER");

        expect(screen.getByRole("button", { name: "Correction" })).toBeTruthy();
        // Three payment rows: one already reversed, one a reversal itself, one still open.
        expect(screen.getAllByRole("button", { name: "Reverse" })).toHaveLength(1);
    });

    it("opens the reversal for the row it was pressed on", () => {
        renderRecords("OWNER");

        fireEvent.click(screen.getByRole("button", { name: "Reverse" }));

        expect(screen.getByText("Reverse money row")).toBeTruthy();
        expect(screen.getByText("Payment · IDR 500,000")).toBeTruthy();
    });
});
